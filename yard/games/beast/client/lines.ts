// The shapes the Beast's drawings are made of, as markup, with no ink of their own: what the page draws (ink.ts), and what
// the wiki's build, which has no page, draws too (skin/after_you.ts, skin/shut_in.ts).

import type { Size } from "../../../packages/shell/src/game.ts";

export type Pt = readonly [number, number];

export const n = (v: number): string => String(Math.round(v * 10) / 10);

/** `over`: what reaches past its box is drawn too. */
export function svg(size: Size, body: string, box = `0 0 ${n(size.w)} ${n(size.h)}`, aspect = "xMidYMax meet", over = false): string {
  return `<svg xmlns="http://www.w3.org/2000/svg"${over ? ' overflow="visible"' : ""} width="${Math.max(1, Math.round(size.w))}" height="${Math.max(1, Math.round(size.h))}" viewBox="${box}" preserveAspectRatio="${aspect}">${body}</svg>`;
}

/** A shape in its flat ink alone: a step of shade, a mark inside a shape. */
export const flat = (d: string, fill: string): string => `<path d="${d}" fill="${fill}"/>`;
export const stroke = (d: string, ink: string, w: number): string => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const ellipse = (cx: number, cy: number, rx: number, ry: number): string => `M${n(cx - rx)} ${n(cy)}a${n(rx)} ${n(ry)} 0 1 0 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * rx)} 0Z`;
export const box = (x: number, y: number, w: number, h: number): string => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
export const poly = (pts: readonly Pt[]): string => `M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}Z`;
