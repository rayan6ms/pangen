/**
 * Rasterizes a pangen SVG string into a PNG `Blob` using the browser Canvas API.
 * Only intended for browser environments with `document` and `Image`.
 */
export async function svgToPngBlob(svg: string, size = 512): Promise<Blob> {
  if (
    typeof document === "undefined" ||
    typeof Image === "undefined" ||
    typeof Blob === "undefined" ||
    typeof URL === "undefined"
  ) {
    throw new Error("svgToPngBlob requires a browser DOM environment (Canvas + Image).");
  }

  const px = Number.isFinite(size) && size > 0 ? Math.max(1, Math.round(size)) : 512;
  const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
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
