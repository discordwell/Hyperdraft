// Everybody who can come aboard, as one figure set into a picture. All of them are drawn in the comic's hand, each at what they
// do all day (client/art/whole; how they were ordered and cut: look/crew). The numbers here are read off those pictures.

import { HEADS } from "../../heads.ts";
import { INK, shaken } from "../draw.ts";
import type { Lay, Point } from "../page.ts";

/** What all figures are fitted into, standing on its foot. */
export const FIGURE = { w: 640, h: 1280 } as const;
/** How high somebody is drawn, where that is not all of it: bent over, or small. A small one beside a giant is small in every door. */
const TALL: Readonly<Record<string, number>> = { abernathys: 1.03, achille: 1.1, agnieszka: 0.92, ambrose: 1.02, bashir: 0.95, breshka: 1.1, buzz: 1, claire: 1.06, colin: 0.97, doreen: 0.95, dot: 0.93, esperanza: 1, fatoumata: 0.97, gwen: 1, haroldIris: 0.93, junho: 0.95, keepDry: 1.06, kostas: 0.98, lucian: 0.98, luis: 0.94, maud: 0.88, moira: 0.95, nasrin: 0.88, ngaire: 0.86, norm: 1.05, obuya: 0.93, oksana: 0.56, petty: 0.95, sixtieth: 1.06, sunny: 1.04, szabo: 0.98, tam: 0.95, tariq: 0.96, ulla: 1.05, usher: 1.06, verity: 1.05, warden: 1.04, wiebke: 0.96, wilf: 0.93 };
/** Width to height, of those who are not simply somebody upright. */
const BROAD: Readonly<Record<string, number>> = { abernathys: 0.89, achille: 0.47, agnieszka: 0.43, ambrose: 0.44, bashir: 0.53, bernadette: 0.78, breshka: 0.65, buzz: 0.58, claire: 0.64, colin: 0.53, doreen: 0.34, dot: 1.12, esperanza: 0.49, fatoumata: 0.38, gwen: 0.49, haroldIris: 0.54, ifeoma: 0.53, junho: 0.38, keepDry: 0.58, kostas: 0.49, lucian: 0.48, luis: 0.57, lunt: 0.31, maud: 0.5, moira: 0.43, nasrin: 0.38, ngaire: 0.5, norm: 0.89, obuya: 0.5, oksana: 1.88, petty: 0.52, pim: 0.8, sixtieth: 0.39, sunny: 0.45, szabo: 0.58, tam: 0.59, tariq: 0.72, ulla: 0.65, usher: 0.56, verity: 0.58, warden: 1.06, wiebke: 0.47, wilf: 0.39 };
/** From where to where their feet stand, in widths of the picture: under them lies the shadow. */
const FEET: Readonly<Record<string, readonly [from: number, to: number]>> = { abernathys: [0.06, 0.92], achille: [0.59, 0.90], agnieszka: [0.00, 0.94], ambrose: [0.10, 0.74], bashir: [0.06, 0.93], bernadette: [0.08, 0.90], breshka: [0.04, 0.98], buzz: [0.01, 0.18], claire: [0.27, 0.98], colin: [0.28, 0.68], doreen: [0.10, 0.71], dot: [0.07, 0.96], esperanza: [0.20, 0.81], fatoumata: [0.10, 0.60], gwen: [0.01, 0.93], haroldIris: [0.11, 0.85], ifeoma: [0.06, 0.70], junho: [0.34, 0.62], keepDry: [0.15, 0.77], kostas: [0.05, 0.90], lucian: [0.00, 0.62], luis: [0.03, 0.76], lunt: [0.31, 0.61], maud: [0.17, 0.61], moira: [0.00, 1.00], nasrin: [0.24, 0.50], ngaire: [0.32, 0.74], norm: [0.05, 0.95], obuya: [0.02, 0.67], oksana: [0.01, 0.83], petty: [0.52, 0.75], pim: [0.09, 0.83], sixtieth: [0.26, 0.40], sunny: [0.10, 0.79], szabo: [0.09, 0.67], tam: [0.03, 0.76], tariq: [0.16, 0.87], ulla: [0.15, 0.77], usher: [0.38, 0.76], verity: [0.00, 1.00], warden: [0.00, 0.81], wiebke: [0.11, 0.88], wilf: [0.21, 0.41] };
/** The widest a figure gets beside its height: arms reach out of the frame. */
const MOST = 1.05;
export const isSomebody = (id: string): boolean => Object.hasOwn(HEADS, id);

/** The slim ones first: in the long passage they stand in the nearest doors, or whoever is broad would hide all behind them. */
export const slimFirst = (ids: readonly string[]): readonly string[] => ids.toSorted((a, b) => Number(isLow(a)) - Number(isLow(b)) || (BROAD[a] ?? 0.38) - (BROAD[b] ?? 0.38));

/** The figure's own size and place in its frame: its feet are on the lower edge. */
export function fitted(id: string, w: number, h: number): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } {
  const k = Math.min(((TALL[id] ?? 1) * FIGURE.h) / h, (MOST * FIGURE.h) / w), high = h * k;
  return { x: (FIGURE.w - w * k) / 2, y: FIGURE.h - high, w: w * k, h: high };
}
/** The short hatched shadow under whoever stands on a floor, as the painted panels have it; the light comes from the upper left. */
export function shadow(id: string, w: number, h: number): string {
  const f = fitted(id, w, h), [from, to] = FEET[id] ?? [0.2, 0.8], half = ((to - from) / 2) * f.w + 24, mid = f.x + ((from + to) / 2) * f.w + 20, r = shaken(id);
  const lines = Array.from({ length: 6 }, (_, i) => { const t = (i - 2.3) / 3.6, long = half * Math.sqrt(Math.max(0.05, 1 - t * t)), y = FIGURE.h - 8 + i * 9 - 18; return `M${(mid - long + 14 * r()).toFixed(1)} ${(y + r()).toFixed(1)}L${(mid + long + 30 + 22 * r()).toFixed(1)} ${(y + r()).toFixed(1)}`; });
  return `<path d="${lines.join("")}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-opacity=".78"/>`;
}
/** Somebody with their feet at `foot`, `high` of the picture's height, and where their mouth is then. `shape`: the picture's width to height. */
export function stands(id: string, foot: Point, high: number, shape = 1.25): { readonly lay: Lay; readonly mouth: Point } {
  const w = (high * FIGURE.w) / FIGURE.h / shape, broad = BROAD[id] ?? 0.38, f = fitted(id, broad * FIGURE.h, FIGURE.h), [x, y, wide] = HEADS[id] ?? [0.5, 0.25, 0.5];
  return { lay: { put: `person:${id}`, at: [foot[0], foot[1] - high / 2], w }, mouth: [foot[0] + (((f.x + x * f.w) / FIGURE.w) - 0.5) * w, foot[1] - high + ((f.y + (y + 0.24 * wide) * f.w) / FIGURE.h) * high] };
}
/** Hardly half as high as the others: in a door their face is where the words of others stand. */
export const isLow = (id: string): boolean => (TALL[id] ?? 1) < 0.75;
/** How broad somebody is, by their height. */
export const broadOf = (id: string): number => (BROAD[id] ?? 0.38) * (TALL[id] ?? 1);
/** Of a common build. The cabin and the long passage are made for such: whoever is low has their face among the words there, or outside the picture (Oksana, 2026-12-27), and whoever is very broad hides the others. */
export const isUpright = (id: string): boolean => !isLow(id) && broadOf(id) <= 0.85;
