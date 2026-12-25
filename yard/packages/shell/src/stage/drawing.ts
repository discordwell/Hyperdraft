// A figure's or a place's drawing before any canvas has it: a picture's file or a drawing made in code as an address,
// rasterized once and measured once (where its feet, its head and its far ends stand). The page draws with these alone
// until the stage's canvas is here (fallback.tsx), so nothing in this file, or in light.ts and place.ts beside it, may
// load pixi: it would come before the title (test/first-script.test.ts).

import { askFor, hasLanded } from "../art/coming.ts";
import type { ArtTable, StageFigure } from "../game.ts";
import { keepPainted } from "./graphics.ts";

/** Where a figure sits in its drawing, in the drawing's pixels. */
export type Measured = {
  /** The alpha box. */
  readonly top: number;
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
  /** The middle of the feet: the alpha in the box's bottom rows. */
  readonly feetX: number;
  /** The head: the alpha's left and right in the box's top 15%. */
  readonly headLeft: number;
  readonly headRight: number;
  readonly width: number;
  readonly height: number;
  /** The height (pixels from the top) at which the alpha reaches furthest left and furthest right: a weapon's end. */
  readonly ends: { readonly left: number; readonly right: number };
  /** The alpha's left and right in each of `BANDS` even bands of the box, from its top down; null in one with none. */
  readonly bands: readonly (readonly [left: number, right: number] | null)[];
};

const BANDS = 16;

/** How far a drawing reaches left and right in the band its row `y` is in, or null where nothing of it is. */
export function acrossAt(d: Pick<Measured, "top" | "bottom" | "bands">, y: number): readonly [left: number, right: number] | null {
  return d.bands[Math.floor(((y - d.top) / Math.max(1, d.bottom - d.top)) * d.bands.length)] ?? null;
}

/** The box a stand-in is drawn for: a figure about twice as tall as it is wide. */
export const STAND_IN_BOX = { w: 240, h: 480 } as const;

/** Whether a figure's picture in a pose is drawn left for right: the scene has it face the other way than it does (game.ts `ArtTable.drawnFacing`). */
export function turnsAbout(art: Pick<ArtTable, "drawnFacing">, key: string, pose: string, faces: StageFigure["faces"] | undefined): boolean {
  const way = art.drawnFacing?.(key, pose) ?? null;
  return way !== null && faces !== undefined && way !== faces;
}

/** A drawing made in code as an image's address. */
export function svgUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * An image as a canvas: a drawing made in code (an SVG) is rasterized at `k` times its size so its alpha survives the
 * upload. `mirrored`: left for right (`turnsAbout`), so all that is measured on it is as it is drawn. Not `shown`: the page
 * stands without it (art/coming.ts `askFor`).
 */
export function raster(url: string, k = url.startsWith("data:image/svg") ? 2 : 1, mirrored = false, shown = true): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const over = askFor(url, shown && "stage");
    img.decoding = "async";
    img.onload = () => {
      hasLanded(url);
      over();
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round((img.naturalWidth || 100) * k));
      c.height = Math.max(1, Math.round((img.naturalHeight || 200) * k));
      // To be read (`measure`). Regression (2026-12-25, after "2.3 seconds in which no picture is drawn" at the press on HARD on the owner's
      // Mac): from the graphics card it was read back, and the page stood still until the card had done all it had to do, the programs of the next page among it.
      keepPainted(
        c,
        (g) => {
          if (mirrored) g.setTransform(-1, 0, 0, 1, c.width, 0);
          g.drawImage(img, 0, 0, c.width, c.height);
        },
        true,
      );
      resolve(c);
    };
    img.onerror = () => {
      over();
      reject(new Error(`failed to load ${url.startsWith("data:") ? "a drawing" : url}`));
    };
    img.src = url;
  });
}

/** A canvas left for right. */
export function turnedAbout(from: HTMLCanvasElement): HTMLCanvasElement {
  const c = document.createElement("canvas");
  [c.width, c.height] = [from.width, from.height];
  const g = c.getContext("2d");
  g?.setTransform(-1, 0, 0, 1, c.width, 0);
  g?.drawImage(from, 0, 0);
  return c;
}

/** The head's share of a figure's height, from its top. */
const HEAD_DEEP = 0.15;

/** The alpha box, the feet's middle, the head, the far ends and each band's sides, read from a copy at most 256 px on its long side. */
export function measure(c: HTMLCanvasElement): Measured {
  const w = c.width;
  const h = c.height;
  const s = Math.min(1, 256 / Math.max(w, h));
  const cw = Math.max(1, Math.round(w * s));
  const ch = Math.max(1, Math.round(h * s));
  const small = document.createElement("canvas");
  small.width = cw;
  small.height = ch;
  const g = small.getContext("2d", { willReadFrequently: true });
  const whole = { top: 0, bottom: h, left: 0, right: w, feetX: w / 2, headLeft: 0, headRight: w, ends: { left: h / 2, right: h / 2 }, bands: [], width: w, height: h };
  if (g === null) return whole;
  g.drawImage(c, 0, 0, cw, ch);
  const a = g.getImageData(0, 0, cw, ch).data;
  const solid = (x: number, y: number) => a[(y * cw + x) * 4 + 3]! > 16;
  let top = ch;
  let bottom = -1;
  let left = cw;
  let right = -1;
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++)
      if (solid(x, y)) {
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (x < left) left = x;
        if (x > right) right = x;
      }
  if (bottom < 0) return whole;
  // The feet: the alpha in the bottom 6% of the figure.
  const band = Math.max(1, Math.round((bottom - top) * 0.06));
  let sum = 0;
  let n = 0;
  for (let y = bottom - band + 1; y <= bottom; y++)
    for (let x = left; x <= right; x++)
      if (solid(x, y)) {
        sum += x;
        n++;
      }
  const feet = n > 0 ? sum / n + 0.5 : (left + right + 1) / 2;
  let headLeft = right;
  let headRight = left;
  for (let y = top; y <= top + Math.max(1, Math.round((bottom - top) * HEAD_DEEP)); y++)
    for (let x = left; x <= right; x++)
      if (solid(x, y)) {
        if (x < headLeft) headLeft = x;
        if (x > headRight) headRight = x;
      }
  // The ends: the alpha's middle height in the outermost 3% of its width on each side.
  const edge = Math.max(1, Math.round((right - left) * 0.03));
  const endAt = (x0: number, x1: number) => {
    let ys = 0;
    let k = 0;
    for (let x = x0; x <= x1; x++)
      for (let y = top; y <= bottom; y++)
        if (solid(x, y)) {
          ys += y;
          k++;
        }
    return (k > 0 ? ys / k + 0.5 : (top + bottom + 1) / 2) / s;
  };
  const ends = { left: endAt(left, left + edge - 1), right: endAt(right - edge + 1, right) };
  const bands = Array.from({ length: BANDS }, (_, i) => {
    let [from, to] = [right + 1, left - 1];
    for (let y = top + Math.floor((i * (bottom + 1 - top)) / BANDS); y < top + ((i + 1) * (bottom + 1 - top)) / BANDS; y++)
      for (let x = left; x <= right; x++)
        if (solid(x, y)) {
          if (x < from) from = x;
          if (x > to) to = x;
        }
    return from > to ? null : ([from / s, (to + 1) / s] as const);
  });
  return { top: top / s, bottom: (bottom + 1) / s, left: left / s, right: (right + 1) / s, feetX: feet / s, headLeft: headLeft / s, headRight: (headRight + 1) / s, ends, bands, width: w, height: h };
}
