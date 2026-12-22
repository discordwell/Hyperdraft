// The drawing kit of everything the Beast's page draws in code (art.tsx, sets.ts): flat colour and one even ink line, as
// markup, every ink the skin's (skin.tsx `PALETTE`).

import type { Size } from "../../../packages/shell/src/game.ts";
import { PALETTE } from "./skin.tsx";

export type Pt = readonly [number, number];

export const n = (v: number): string => String(Math.round(v * 10) / 10);

/** `over`: what reaches past its box is drawn too. */
export function svg(size: Size, body: string, box = `0 0 ${n(size.w)} ${n(size.h)}`, aspect = "xMidYMax meet", over = false): string {
  return `<svg xmlns="http://www.w3.org/2000/svg"${over ? ' overflow="visible"' : ""} width="${Math.max(1, Math.round(size.w))}" height="${Math.max(1, Math.round(size.h))}" viewBox="${box}" preserveAspectRatio="${aspect}">${body}</svg>`;
}

/** A shape in its flat ink with the one ink line round it. */
export const inked = (d: string, fill: string, w = 3): string => `<path d="${d}" fill="${fill}" stroke="${PALETTE.ink}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
/** A shape in its flat ink alone: a step of shade, a mark inside a shape. */
export const flat = (d: string, fill: string): string => `<path d="${d}" fill="${fill}"/>`;
export const stroke = (d: string, ink: string, w: number): string => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const ellipse = (cx: number, cy: number, rx: number, ry: number): string => `M${n(cx - rx)} ${n(cy)}a${n(rx)} ${n(ry)} 0 1 0 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * rx)} 0Z`;
export const box = (x: number, y: number, w: number, h: number): string => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
export const poly = (pts: readonly Pt[]): string => `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}Z`;

/** His chalk: a pink stroke with its lighter core. */
export const chalk = (d: string, w: number): string => stroke(d, PALETTE.pink, w) + stroke(d, PALETTE.chalkLight, Math.max(0.6, w * 0.28));

/** An eye: white, ringed in the ink, its iris toward `look` (-1 left, 1 right), its pupil small when afraid. */
export function eye(cx: number, cy: number, r: number, iris: string, look: number, afraid = false): string {
  return inked(ellipse(cx, cy, r, r), PALETTE.paper, Math.max(1, r * 0.22)) + flat(ellipse(cx + look * r * 0.32, cy, r * 0.55, r * 0.55), iris) + flat(ellipse(cx + look * r * 0.4, cy, r * (afraid ? 0.18 : 0.28), r * (afraid ? 0.18 : 0.28)), PALETTE.ink);
}
