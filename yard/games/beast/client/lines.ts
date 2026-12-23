// The shapes the Beast's drawings are made of, as markup, with no ink of their own: what the page draws (ink.ts), and what
// the wiki's build, which has no page, draws too (skin/after_you.ts, skin/shut_in.ts).

import type { Size } from "../../../packages/shell/src/game.ts";

export type Pt = readonly [number, number];

/** Him as he is painted, by his pose: his feet's middle, how tall he stands, and whether he looks to screen-left. */
export type Him = (pose: string, x: number, foot: number, tall: number, left?: boolean) => string;
/** Everybody else who is painted, and a painting of the story's by its name in the art run. */
export type Others = { readonly as: (who: string, pose: string, x: number, foot: number, tall: number, left?: boolean) => string; readonly painting: (name: string) => string };
/** A story's picture drawn over a painting, or a plate, in its own measure. */
export type Drawn = (painting: string, size: { readonly w: number; readonly h: number }, him: Him, others: Others) => string;

export const n = (v: number): string => String(Math.round(v * 10) / 10);
/** The same to a thousandth, where a line has to end on a whole pixel. */
export const fine = (v: number): string => String(Math.round(v * 1000) / 1000);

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
/** The painting itself, under what is drawn over it. */
export const laid = (painting: string, { w, h }: { readonly w: number; readonly h: number }): string => `<image href="${painting}" width="${w}" height="${h}"/>`;
/** A shade under somebody's feet. */
export const under = (x: number, y: number, rx: number, ink = "#3c5686"): string => flat(ellipse(x, y, rx, rx * 0.12), ink);
