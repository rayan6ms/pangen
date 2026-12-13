const MAX_PNG_SIZE = 4096;

function withExplicitSvgDimensions(svg: string, px: number): string {
  return svg.replace(/<svg\b([^>]*)>/, (_match, attrs: string) => {
    const cleaned = attrs.replace(/\s+width="[^"]*"/g, "").replace(/\s+height="[^"]*"/g, "");
    return `<svg${cleaned} width="${px}" height="${px}">`;
  });
}

/**
 * Rasterizes a pangen SVG string into a PNG `Blob` using the browser Canvas API.
 * Only intended for browser environments with `document` and `Image`.
 */
export async function svgToPngBlob(svg: string, size = 512): Promise<Blob> {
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
  const sizedSvg = withExplicitSvgDimensions(svg, px);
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
