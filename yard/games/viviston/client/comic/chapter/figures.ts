// Everybody who can come aboard, as one figure set into a picture: her or his own painting from the rest of the game, so
// that who stands in a door on a page is who came through it. Whoever is not painted in the comic's hand yet is given
// flat colours and an ink line, as ships are.

import { HEADS } from "../../heads.ts";
import type { Lay, Point } from "../page.ts";

/** What all figures are fitted into, standing on its foot. */
export const FIGURE = { w: 640, h: 1280 } as const;
/** Width to height, of those who are not simply somebody upright. */
const BROAD: Readonly<Record<string, number>> = { abernathys: 0.94, bernadette: 1.09, claire: 0.64, colin: 0.51, esperanza: 0.62, luis: 0.55, keepDry: 0.52, ngaire: 0.63, norm: 1.44, pim: 0.71, tam: 0.66, ulla: 1.51, warden: 1.07 };
/** The widest a figure gets beside its height: arms reach out of the frame. */
const MOST = 1.05;
export const isSomebody = (id: string): boolean => Object.hasOwn(HEADS, id);
export const INHAND: ReadonlySet<string> = new Set(["claire", "pim"]);

/** The figure's own size and place in its frame; a broad one hangs in the air and does not stand. */
export function fitted(w: number, h: number): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } {
  const k = Math.min(FIGURE.h / h, (MOST * FIGURE.h) / w), high = h * k;
  return { x: (FIGURE.w - w * k) / 2, y: w > 1.2 * h ? (FIGURE.h - high) / 2 : FIGURE.h - high, w: w * k, h: high };
}
/** Somebody with their feet at `foot`, `high` of the picture's height, and where their mouth is then. `shape`: the picture's width to height. */
export function stands(id: string, foot: Point, high: number, shape = 1.25): { readonly lay: Lay; readonly mouth: Point } {
  const w = (high * FIGURE.w) / FIGURE.h / shape, broad = BROAD[id] ?? 0.38, f = fitted(broad * FIGURE.h, FIGURE.h), [x, y, wide] = HEADS[id] ?? [0.5, 0.25, 0.5];
  return { lay: { put: `person:${id}`, at: [foot[0], foot[1] - high / 2], w }, mouth: [foot[0] + (((f.x + x * f.w) / FIGURE.w) - 0.5) * w, foot[1] - high + ((f.y + (y + 0.24 * wide) * f.w) / FIGURE.h) * high] };
}
