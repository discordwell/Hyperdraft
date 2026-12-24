// Things more than one card shows, so that a lantern or a moth is the same one everywhere. Each stands around 0 0; put it in
// its place with the pen's `at`.

import { oval, type Pen } from "./kit.ts";

const r1 = (n: number): string => String(Math.round(n * 10) / 10);
/** Pines, each `[x, foot, height]`. */
export const pines = (...at: readonly (readonly [number, number, number])[]): string => at.map(([x, y, h]) => `M${x} ${r1(y - h)}l${r1(h * 0.24)} ${r1(h * 0.4)}h${r1(-h * 0.1)}l${r1(h * 0.18)} ${r1(h * 0.34)}h${r1(-h * 0.1)}l${r1(h * 0.16)} ${r1(h * 0.36)}h${r1(-h * 0.96)}l${r1(h * 0.16)} ${r1(-h * 0.36)}h${r1(-h * 0.1)}l${r1(h * 0.18)} ${r1(-h * 0.34)}h${r1(-h * 0.1)}Z`).join("");

/** Pip's lantern, 68 wide and 90 tall. A dark one has a cold glass and a burnt wick. */
export function lantern(p: Pen, lit = true): string {
  const { c } = p;
  return p.line("M-19-34C-24-70 24-70 19-34", c.body, 5) + p.line("M-20.5-35C-25-71 22-71 18-36", c.rim, 1.2, 0.8) +
    p.fill("M-22-28H22L27 32H-27Z", lit ? p.rad(0, 12, 46, [0, c.hot], [0.4, c.glow], [1, c.warm]) : p.lin(-20, -28, 24, 32, [0, c.low], [1, c.top])) + (lit ? p.flame(0, 32, 50) : p.line("M0 32V20C0 17 3 17 3 14", c.ink, 3)) +
    p.line("M-23-27L-28 32M23-27L28 32", c.ink, 5) + p.line("M-25.5-26L-30.5 32", c.rim, 1.2, 0.9) +
    p.solid("M-34-24C-26-28-18-36-13-43H13C18-36 26-28 34-24Z", c.body, { on: p.fill("M-34-24L34-24 13-43C14-34 0-28-34-24Z", c.ink, 0.45) }) + p.solid("M-34 31H34L39 46H-39Z", c.body, { on: lit ? p.fill("M-20 31H20L10 36H-10Z", c.warm, 0.8) : "" });
}

/** A moth from above, its wings open, 92 wide and 62 tall, flying up. `eye` is the spot on each wing. */
export function moth(p: Pen, o: { readonly wing: string; readonly under: string; readonly body: string; readonly vein?: string; readonly eye?: string }): string {
  const side = p.fill("M3-2C10 6 26 4 32 14C32 26 18 34 9 28C4 22 2 12 3-2Z", o.under) + p.fill("M2-6C8-24 30-36 46-32C46-16 36 2 18 6C10 8 4 4 2-6Z", o.wing) +
    (o.vein === undefined ? "" : p.line("M5-5L38-27M6-3L38-14M6-1L27 0", o.vein, 1.1, 0.6)) + (o.eye === undefined ? "" : p.fill("M22-17a5 5 0 1 0 10 0a5 5 0 1 0-10 0M15 17a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0-7 0", o.eye));
  return side + `<g transform="scale(-1 1)">${side}</g>` + p.line("M2-14C5-24 12-28 18-28M-2-14C-5-24-12-28-18-28", o.body, 1.6) + p.fill("M0-17C5-17 5-10 4-7C6 2 4 16 0 24C-4 16-6 2-4-7C-5-10-5-17 0-17Z", o.body);
}

/** A plaited rope along a line, `wide` across, in one colour with the shadows of its strands in a darker one. */
export function rope(p: Pen, d: string, wide: number, color: string, lay: string): string {
  const gap = wide * 0.62, strand = (share: number, dash: string): string => p.line(d, lay, wide * share, 0.7, dash);
  return p.line(d, p.c.ink, wide + 2.4) + p.line(d, color, wide) + `<g stroke-linecap="butt">${strand(1, `1.3 ${r1(gap - 1.3)}`)}${p.line(d, color, wide * 0.62)}${strand(0.62, `0 ${r1(gap / 4)} 1.3 ${r1(gap * 0.75 - 1.3)}`)}${p.line(d, color, wide * 0.3)}${strand(0.3, `0 ${r1(gap / 2)} 1.3 ${r1(gap / 2 - 1.3)}`)}</g>`;
}

/** Fireflies alight, each 31 long at size 1 and flying the way of its turn (0 is right). `wings`: how pale they stand, less against a dark sky, or it is a flower. */
export function fireflies(p: Pen, places: readonly (readonly [x: number, y: number, turn: number, size: number])[], wings = 0.8): string {
  const { c } = p;
  return p.many(p.fill(oval(0, 0, 11), c.glow, 0.3) + p.glow(0, 0, 20, c.warm, 0.8) + p.fill("M4-1C-4-6-8-14-4-19C3-17 7-9 6-1ZM6-1C6-9 12-16 18-16C19-9 14-3 7 0Z", c.hot, wings) + p.fill(oval(9, 1, 5, 2.8), c.ink) + p.fill(oval(-1, 1.5, 6.5, 5), c.hot), places);
}
