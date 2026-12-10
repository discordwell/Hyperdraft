// Small picture operations: shrink, paste, crop, fill.
import { type Image, blank } from "./png.ts";

/** Area-average resize (premultiplied), for shrinking. */
export function resize(img: Image, w: number, h: number): Image {
  const out = blank(w, h);
  const sx = img.w / w;
  const sy = img.h / h;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const x0 = x * sx;
      const x1 = (x + 1) * sx;
      const y0 = y * sy;
      const y1 = (y + 1) * sy;
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      let area = 0;
      for (let Y = Math.floor(y0); Y < Math.ceil(y1); Y++) {
        const wy = Math.min(Y + 1, y1) - Math.max(Y, y0);
        for (let X = Math.floor(x0); X < Math.ceil(x1); X++) {
          const wx = Math.min(X + 1, x1) - Math.max(X, x0);
          const wgt = wx * wy;
          const i = (Math.min(img.h - 1, Y) * img.w + Math.min(img.w - 1, X)) * 4;
          const al = img.px[i + 3] / 255;
          r += img.px[i] * al * wgt;
          g += img.px[i + 1] * al * wgt;
          b += img.px[i + 2] * al * wgt;
          a += al * wgt;
          area += wgt;
        }
      }
      const o = (y * w + x) * 4;
      if (a > 0) {
        out.px[o] = r / a;
        out.px[o + 1] = g / a;
        out.px[o + 2] = b / a;
      }
      out.px[o + 3] = (a / area) * 255;
    }
  return out;
}

export function scaleToHeight(img: Image, h: number): Image {
  return resize(img, Math.max(1, Math.round((img.w * h) / img.h)), h);
}

/** Paste src over dst at (x, y), alpha over. */
export function paste(dst: Image, src: Image, x: number, y: number): void {
  for (let j = 0; j < src.h; j++) {
    const Y = y + j;
    if (Y < 0 || Y >= dst.h) continue;
    for (let i = 0; i < src.w; i++) {
      const X = x + i;
      if (X < 0 || X >= dst.w) continue;
      const s = (j * src.w + i) * 4;
      const d = (Y * dst.w + X) * 4;
      const a = src.px[s + 3] / 255;
      if (a === 0) continue;
      const da = dst.px[d + 3] / 255;
      const oa = a + da * (1 - a);
      for (let c = 0; c < 3; c++) dst.px[d + c] = (src.px[s + c] * a + dst.px[d + c] * da * (1 - a)) / oa;
      dst.px[d + 3] = oa * 255;
    }
  }
}

/** Tightest box around pixels with alpha, plus a margin. */
export function opaqueBounds(img: Image): { x0: number; y0: number; x1: number; y1: number } {
  let x0 = img.w;
  let y0 = img.h;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < img.h; y++)
    for (let x = 0; x < img.w; x++)
      if (img.px[(y * img.w + x) * 4 + 3] > 0) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  return { x0, y0, x1, y1 };
}

export function crop(img: Image, x0: number, y0: number, w: number, h: number): Image {
  const out = blank(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const X = x0 + x;
      const Y = y0 + y;
      if (X < 0 || Y < 0 || X >= img.w || Y >= img.h) continue;
      out.px.set(img.px.subarray((Y * img.w + X) * 4, (Y * img.w + X) * 4 + 4), (y * w + x) * 4);
    }
  return out;
}

/** Fill every pixel from a function of (x, y), as an opaque backdrop under img. */
export function underlay(img: Image, f: (x: number, y: number) => [number, number, number]): Image {
  const out = blank(img.w, img.h);
  for (let y = 0; y < img.h; y++)
    for (let x = 0; x < img.w; x++) {
      const [r, g, b] = f(x, y);
      const o = (y * img.w + x) * 4;
      out.px[o] = r * 255;
      out.px[o + 1] = g * 255;
      out.px[o + 2] = b * 255;
      out.px[o + 3] = 255;
    }
  paste(out, img, 0, 0);
  return out;
}
