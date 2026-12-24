// The game's own picture as a browser's tab, a phone's home screen and a sent link show it: cut at the build out of one the
// game has (its manifest's `icon`, `cover`; node/home-screen.ts), through ffmpeg as the pictures are (node/pictures.ts). A
// machine without ffmpeg, or without the picture, has the title's letter (node/icons.ts) and says so.

import { existsSync } from "node:fs";
import type { Size } from "./pictures.ts";
import { run, sizeOf } from "./pictures.ts";
import { TAB, rgbOf } from "./icons.ts";

/** A square of a picture, in its own pixels. */
export type Square = readonly [left: number, top: number, side: number];

/** How much of an icon's width a mask leaves whole wherever it stands (a phone's circle, iOS's round corners): what says what the game is lies in it. */
export const SAFE = 0.68;
/** The size of a sent link's picture, which every reader of links takes. */
export const LINK = { w: 1200, h: 630 } as const;

/** Where a picture is painted: the box of what is not clear, in its own pixels, and whether that is all of it. */
async function paintedIn(file: string, size: Size): Promise<{ readonly box: readonly [number, number, number, number]; readonly whole: boolean }> {
  const w = 256, h = Math.max(1, Math.round((size.h * w) / size.w));
  const alpha = await run("ffmpeg", ["-v", "error", "-i", file, "-vf", `format=yuva420p,alphaextract,scale=${w}:${h}:flags=area`, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "gray", "-"]);
  let [left, top, right, bottom, clear] = [w, h, 0, 0, 0];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (alpha[y * w + x]! < 16) clear++;
      else [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x + 1), Math.max(bottom, y + 1)];
    }
  const k = size.w / w;
  return { box: right === 0 ? [0, 0, size.w, size.h] : [left * k, top * k, right * k, bottom * k], whole: clear === 0 };
}

/** The square round a box, its middle the box's. */
const round = ([l, t, r, b]: readonly [number, number, number, number]): Square => {
  const side = Math.max(r - l, b - t);
  return [(l + r - side) / 2, (t + b - side) / 2, side];
};

/**
 * One part of a picture at a size, laid on the ground: what reaches past the picture's edge is ground. The colours are scaled
 * by how much of them shows, or a cut-out's edge would turn dark, and laid here: ffmpeg 6.1's own `overlay` takes 16 from
 * each such colour.
 */
async function laid(file: string, of: Size, part: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }, to: Size, ground: string, as: readonly string[]): Promise<Buffer> {
  const [x, y, w, h] = [Math.round(part.x), Math.round(part.y), Math.max(1, Math.round(part.w)), Math.max(1, Math.round(part.h))];
  const [left, top] = [Math.max(0, -x), Math.max(0, -y)];
  const [wide, high] = [left + Math.max(of.w, x + w), top + Math.max(of.h, y + h)];
  const cut = `format=gbrap,pad=${wide}:${high}:${left}:${top}:color=black@0,crop=${w}:${h}:${x + left}:${y + top},premultiply=inplace=1,scale=${to.w}:${to.h}:flags=lanczos`;
  const px = await run("ffmpeg", ["-v", "error", "-i", file, "-vf", cut, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgba", "-"]);
  const under = rgbOf(ground, [0, 0, 0]), rgb = Buffer.alloc(to.w * to.h * 3);
  for (let i = 0; i < to.w * to.h; i++) for (let c = 0; c < 3; c++) rgb[i * 3 + c] = Math.min(255, Math.round(px[i * 4 + c]! + (under[c]! * (255 - px[i * 4 + 3]!)) / 255));
  return run("ffmpeg", ["-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${to.w}x${to.h}`, "-i", "-", "-frames:v", "1", ...as, "-f", "image2pipe", "-"], rgb);
}

/** A picture and what of it is shown. */
export type Shown = { readonly file: string; readonly crop?: Square | undefined; readonly ground: string };

/**
 * The game's icons by their size, as PNG. The tab's is the square itself, edge to edge: 32 dots have no room for more. The
 * others have it in their middle (`SAFE`), and the picture goes on round it as far as it is painted.
 */
export async function cutIcons({ file, crop, ground }: Shown, sizes: readonly number[]): Promise<ReadonlyMap<number, Uint8Array>> {
  const of = existsSync(file) ? sizeOf(file) : null;
  if (of === null) throw new Error(`${file} is no picture here`);
  const [left, top, side] = crop ?? round((await paintedIn(file, of)).box);
  if (left >= of.w || top >= of.h || left + side <= 0 || top + side <= 0) throw new Error(`its crop ${JSON.stringify(crop)} lies outside a picture ${of.w} by ${of.h}`);
  const cut = await Promise.all(
    sizes.map(async (size) => {
      const wide = size === TAB ? side : side / SAFE, off = (wide - side) / 2;
      return [size, await laid(file, of, { x: left - off, y: top - off, w: wide, h: wide }, { w: size, h: size }, ground, ["-c:v", "png", "-pred", "mixed"])] as const;
    }),
  );
  return new Map(cut);
}

/** A sent link's picture and its size. */
export type Card = Size & { readonly bytes: Uint8Array };

/**
 * A sent link's picture, as JPEG, which every reader of links takes: a picture painted to its edges fills it, its middle at a
 * third of what is too high; a cut-out stands whole on its ground. One too small to fill it is a square, which is shown small.
 */
export async function cutLink({ file, ground }: Shown): Promise<Card> {
  const of = existsSync(file) ? sizeOf(file) : null;
  if (of === null) throw new Error(`${file} is no picture here`);
  const { box: [l, t, r, b], whole } = await paintedIn(file, of);
  const to = whole && of.w < 0.8 * LINK.w ? { w: LINK.h, h: LINK.h } : LINK;
  const k = whole ? Math.min(of.w / to.w, of.h / to.h) : Math.max((r - l) / to.w, (b - t) / to.h) / 0.86, [w, h] = [to.w * k, to.h * k];
  const part = whole ? { x: (of.w - w) / 2, y: (of.h - h) / 3, w, h } : { x: (l + r - w) / 2, y: (t + b - h) / 2, w, h };
  return { ...to, bytes: await laid(file, of, part, to, ground, ["-c:v", "mjpeg", "-q:v", "3", "-pix_fmt", "yuvj420p"]) };
}
