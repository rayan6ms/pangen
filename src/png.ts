import type { PrimatePngBlob } from "./types.js";
import { MAX_PNG_SIZE } from "./validate.js";

function prepareSvgForRasterization(svg: string, px: number): string {
  let clipDef: { id: string; shape: string } | null = null;
  const sized = svg.replace(/<svg\b([^>]*?)(\/?)>/, (_match, attrs: string, selfClose: string) => {
    let cleaned = attrs
      .replace(/\s+width=(?:"[^"]*"|'[^']*')/g, "")
      .replace(/\s+height=(?:"[^"]*"|'[^']*')/g, "");
    const cssClipMatch = cleaned.match(
      /\s+clip-path=(?:"(circle\(50%\)|inset\(0 round 18\.75%\))"|'(circle\(50%\)|inset\(0 round 18\.75%\))')/,
    );
    if (cssClipMatch) {
      const val = cssClipMatch[1] ?? cssClipMatch[2];
      cleaned = cleaned
        .replace(cssClipMatch[0], "")
        .replace(/\s+filter=(?:"opacity\(1\)"|'opacity\(1\)')/g, "");
      clipDef =
        val === "circle(50%)"
          ? { id: "pg-png-clip-circle", shape: '<circle cx="128" cy="128" r="128"/>' }
          : { id: "pg-png-clip-rounded", shape: '<rect width="256" height="256" rx="48"/>' };
    }
    return `<svg${cleaned} width="${px}" height="${px}"${selfClose}>`;
  });

  if (!clipDef) return sized;
  const { id, shape } = clipDef;
  const openMatch = sized.match(/<svg\b[^>]*>/);
  const closeStart = sized.lastIndexOf("</svg>");
  if (!openMatch || openMatch.index === undefined) return sized;
  const openEnd = openMatch.index + openMatch[0].length;
  if (closeStart < openEnd) return sized;
  const prefix = sized.slice(0, openEnd);
  const inner = sized.slice(openEnd, closeStart);
  const suffix = sized.slice(closeStart);
  return `${prefix}<defs><clipPath id="${id}">${shape}</clipPath></defs><g clip-path="url(#${id})" filter="opacity(1)">${inner}</g>${suffix}`;
}

/**
 * Rasterizes a pangen SVG string into a PNG `Blob` using the browser Canvas API.
 * Only intended for browser environments with `document` and `Image`.
 */
export async function svgToPngBlob(svg: string, size = 512): Promise<PrimatePngBlob> {
  if (typeof svg !== "string") {
    throw new TypeError("svgToPngBlob expects an SVG string.");
  }
  if (
    typeof document === "undefined" ||
    typeof Image === "undefined" ||
    typeof Blob === "undefined" ||
    typeof URL === "undefined" ||
    typeof URL.createObjectURL !== "function"
  ) {
    throw new Error("svgToPngBlob requires a browser DOM environment (Canvas + Image).");
  }

  const px =
    Number.isFinite(size) && size > 0 ? Math.min(MAX_PNG_SIZE, Math.max(1, Math.round(size))) : 512;
  const sizedSvg = prepareSvgForRasterization(svg, px);
  const svgBlob = new Blob([sizedSvg], { type: "image/svg+xml;charset=utf-8" });
  const objectUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Failed to decode SVG image for PNG rasterization."));
      el.src = objectUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Unable to acquire 2D canvas context.");
    }
    ctx.drawImage(img, 0, 0, px, px);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Canvas failed to encode PNG blob."));
        }
      }, "image/png");
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
