// A picture as a canvas, for either stage to draw from. Apart from actors.ts so the title, which draws one body and no
// painted figure, comes without the 2D library.

import { ahead } from "../shared/assets/ahead.ts";

/** An image as a canvas: a code drawing (an SVG data URL) is rasterized at 3 times its size so its alpha survives the upload to WebGL. */
export function raster(url: string): Promise<HTMLCanvasElement> {
  const p = new Promise<HTMLCanvasElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.fetchPriority = "high";
    img.onload = () => {
      const k = url.startsWith("data:image/svg") ? 3 : 1;
      const c = document.createElement("canvas");
      c.width = Math.max(1, (img.naturalWidth || 100) * k);
      c.height = Math.max(1, (img.naturalHeight || 200) * k);
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      resolve(c);
    };
    img.onerror = () => reject(new Error(`failed to load ${url.startsWith("data:") ? "a drawing" : url}`));
    img.src = url;
  });
  return url.startsWith("data:") ? p : ahead.hold(p);
}
