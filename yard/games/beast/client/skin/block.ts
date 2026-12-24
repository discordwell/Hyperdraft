import type { Pt } from "../lines.ts";
import { box, ellipse, flat, n, poly, stroke } from "../lines.ts";
import { INK } from "./after_you.ts";

// His block from its own floor, in the hand and the measure (1672 by 941) of the opening's paintings (2026-12-23): its wall
// and its lamps, a door, a cage. The story's pictures with no painting of their own stand in it.

export const line = (d: string, w = 5): string => stroke(d, INK, w);
export const inked = (d: string, fill: string, w = 5): string => flat(d, fill) + line(d, w);

const PINK = "#e23aae", PINK_LIT = "#f8aade";
export const chalk = (d: string, w: number): string => stroke(d, PINK, w) + stroke(d, PINK_LIT, w * 0.28);

export const RAIL = "#f2ede1";
const GREEN = "#b1d4b6", GREEN_LIT = "#c8e6ca", GREEN_HIGH = "#aed3b9", TILE = "#71dcd9", TILE_JOINT = "#3f9fa0", TILE_LIT = "#a5f0ec";
export const FLOOR_BACK = "#4b7695";
const FLOOR = "#5c839b", FLOOR_LIT = "#7298ad";
export const DOOR = "#517b9e", DOOR_LIT = "#7ea3c0", DOOR_SHADE = "#3b5f80", DARK = "#01342e", BAR = "#a7b0b6", BAR_LIT = "#dfe3e2", BAR_SHADE = "#7f8b93";

/** The wall of the block and its floor, whose foot is at `foot`: green gloss over tiles, and the lights on their rods. */
export function block(foot: number, lamps: readonly number[]): string {
  let out = flat(box(0, 0, 1672, 941), GREEN) + flat(box(0, 0, 1672, 96), GREEN_HIGH) + flat(box(0, 96, 1672, 22), RAIL) + stroke("M0 96H1672M0 118H1672", INK, 3);
  for (const [x, y, w] of [[60, 158, 210], [560, 180, 170], [1010, 150, 230], [1380, 190, 200]] as const) out += flat(`M${x} ${y}l${w} -10l-14 12l${-w} 12Z`, GREEN_LIT);
  out += flat(box(0, 330, 1672, foot - 330), TILE);
  for (let x = 30; x < 1672; x += 64) out += stroke(`M${x} 330V${foot}`, TILE_JOINT, 2.4) + stroke(`M${x + 3} 332V${foot}`, TILE_LIT, 1.6);
  for (let y = 330 + 62; y < foot; y += 62) out += stroke(`M0 ${y}H1672`, TILE_JOINT, 2.4) + stroke(`M0 ${y + 3}H1672`, TILE_LIT, 1.6);
  out += line("M0 330H1672", 4) + flat(box(0, foot - 26, 1672, 26), "#3f8f96") + line(`M0 ${foot - 26}H1672`, 3);
  out += flat(box(0, foot, 1672, 941 - foot), FLOOR) + flat(box(0, foot, 1672, 26), FLOOR_BACK) + line(`M0 ${foot}H1672`, 5);
  for (const [x, y, w] of [[90, 60, 300], [700, 120, 360], [1200, 50, 260], [420, 180, 240]] as const) out += flat(`M${x} ${foot + y}h${w}l-30 8h${-w}Z`, FLOOR_LIT);
  for (const x of lamps) out += line(`M${x + 50} 0V40M${x + 250} 0V40`, 5) + inked(box(x, 38, 300, 30), "#fdfefd", 5) + inked(box(x - 4, 34, 26, 38), BAR_SHADE, 4.4) + inked(box(x + 278, 34, 26, 38), BAR_SHADE, 4.4);
  return out;
}

/** A window of a cell's door, `see` behind its bars. */
export function barred(x: number, y: number, w: number, h: number, bars: number, see = ""): string {
  let out = flat(box(x, y, w, h), DARK) + see;
  for (let i = 1; i <= bars; i++) { const at = x + (w * i) / (bars + 1); out += inked(box(at - 5, y, 10, h), DOOR, 3.6) + flat(box(at - 3, y, 3, h), DOOR_LIT); }
  return out + line(box(x, y, w, h), 5);
}

/** A cell's door shut in its frame, from (`x`, `y`) to the floor, his mark on it. */
export function shutDoor(x: number, y: number, w: number, foot: number, window: string, mark: string): string {
  const h = foot - y;
  let out = inked(box(x - 18, y - 18, w + 36, h + 18), DOOR, 6) + flat(box(x - 13, y - 13, w + 26, 6), DOOR_LIT) + flat(box(x + w + 4, y - 6, 9, h), DOOR_SHADE);
  out += inked(box(x, y, w, h), DOOR, 5) + flat(box(x + 5, y + 5, 7, h - 8), DOOR_LIT) + flat(box(x + w - 14, y + 5, 10, h - 8), DOOR_SHADE);
  for (const at of [y + h * 0.16, y + h * 0.78]) out += inked(box(x + w - 6, at, 24, 58), BAR_SHADE, 4.4) + line(`M${x + w - 6} ${n(at + 29)}h24`, 3);
  out += inked(box(x + 16, y + h * 0.57, 34, 52), BAR_SHADE, 4.4) + inked(ellipse(x + 33, y + h * 0.57 + 20, 8, 8), BAR_LIT, 3.4);
  return out + window + mark;
}

/** A cage with `inside` in it: its back bars, its floor, its posts, its roof, and his tag. `x`, `y` its top left corner; `inks` its back and its floor; `open`: its front is a gate, swung out to the right. */
export function cage(x: number, y: number, w: number, h: number, gaps: number, inside: string, tag: Pt, inks: readonly [string, string] = ["#2f6470", "#456f85"], open = false): string {
  const bar = (at: number, wide: number, top: number, foot: number, ink: string, lit: string): string => inked(box(at - wide / 2, top, wide, foot - top), ink, wide > 12 ? 5 : 3.6) + flat(box(at - wide * 0.26, top + 2, wide * 0.28, foot - top - 4), lit);
  let out = flat(box(x, y + 12, w, h - 24), inks[0]) + flat(box(x, y + h * 0.88, w, h * 0.12 - 12), inks[1]) + stroke(`M${x} ${n(y + h * 0.88)}h${w}`, INK, 4);
  for (let i = 0; i < gaps; i++) out += bar(x + 10 + ((i + 0.5) * (w - 20)) / gaps, 9, y + 20, y + h * 0.88, "#5d7d8b", "#7f9ca7");
  out += inside + inked(box(x - 10, y + h - 30, w + 20, 34), BAR, 6) + flat(box(x - 5, y + h - 25, w + 10, 8), BAR_LIT);
  for (let i = 0; i <= gaps; i += open ? gaps : 1) out += bar(x + 10 + (i * (w - 20)) / gaps, 16, y + 20, y + h - 28, BAR, BAR_LIT);
  out += inked(box(x - 10, y, w + 20, 34), BAR, 6) + flat(box(x - 5, y + 5, w + 10, 8), BAR_LIT);
  return out + (open ? swung(x + w + 4, y + 44, h - 84) : "") + tagged(tag, 1);
}

/** A cage's gate swung out toward us, hung at `x` from `y` down, `h` tall there and taller at its near edge. */
function swung(x: number, y: number, h: number): string {
  const wide = 138, near = 34, at = (share: number, down: number): Pt => [x + wide * share, y - near * share + (h + 2 * near * share) * down];
  const upright = (share: number, thick: number): string => { const [[a, top], [, foot]] = [at(share, 0), at(share, 1)]; return inked(box(a - thick / 2, top, thick, foot - top), BAR, thick > 12 ? 5 : 3.6) + flat(box(a - thick * 0.26, top + 2, thick * 0.28, foot - top - 4), BAR_LIT); };
  const rail = (from: number, to: number): string => inked(poly([at(0, from), at(1, from), at(1, to), at(0, to)]), BAR, 5);
  return [0.33, 0.66].map((share) => upright(share, 11)).join("") + rail(0, 0.055) + rail(0.945, 1) + upright(0, 14) + upright(1, 16);
}

/** His pink tag, hung by its string from (`x`, `y`). */
export function tagged([x, y]: Pt, k: number): string {
  const string = "M0 0C-14 20 -6 34 2 40M0 0C14 16 10 34 2 40";
  return `<g transform="translate(${x} ${y}) scale(${k})">${stroke(string, INK, 8) + stroke(string, RAIL, 3.4) + inked(poly([[-26, 50], [-10, 32], [16, 32], [32, 50], [32, 116], [-26, 116]]), PINK, 5) + flat(ellipse(3, 46, 5, 5), RAIL)}</g>`;
}

/** The edge of a cell's bunk, in its doorway. */
export const bunkIn = (x: number, y: number, w: number): string =>
  inked(box(x, y, w, 26), "#e6e1d0", 5) + flat(box(x + 3, y + 14, w - 6, 10), "#a3aca1") + inked(box(x, y + 26, w, 20), DOOR, 5) + inked(box(x + w - 34, y + 46, 16, 86), DOOR, 5);
