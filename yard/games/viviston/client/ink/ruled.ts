// Lines ruled by hand, and paper: small drawings that the sheets use as backgrounds and borders. Each is made in code, and the same every time.

import { INKS } from "./inks.ts";

const wobble = (seed: number): (() => number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; }; };
const svg = (w: number, h: number, inside: string, more = ""): string => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'${more}>${inside}</svg>`)}")`;
/** A line from left to right that begins and ends at one height, so that many can lie one after the other. */
function way(w: number, y: number, seed: number, much: number, step = 26): string {
  const r = wobble(seed), n = Math.round(w / step), at = Array.from({ length: n + 1 }, (_, i) => [(i * w) / n, i === 0 || i === n ? y : y + r() * 2 * much] as const);
  return at.slice(1).reduce((d, [x, here], i) => { const [from, was] = at[i]!; return `${d}C${(from + (x - from) / 3).toFixed(1)} ${was.toFixed(1)} ${(x - (x - from) / 3).toFixed(1)} ${here.toFixed(1)} ${x.toFixed(1)} ${here.toFixed(1)}`; }, `M0 ${y}`);
}
const line = (d: string, wide: number, ink: string = INKS.black): string => `<path d='${d}' fill='none' stroke='${ink}' stroke-width='${wide}' stroke-linecap='round'/>`;
/** The lower edge of a strip of paper: the paper ends at the line. */
export const EDGE = svg(960, 8, `<path d='${way(960, 4, 11, 1.3)}V0H0Z' fill='${INKS.paper}'/>${line(way(960, 4, 11, 1.3), 1.9)}`);
/** One line, to lie under or over something. */
export const RULE = svg(420, 6, line(way(420, 3, 5, 0.9), 1.7));

/** A frame ruled by hand, to be cut into nine (`border-image`): the four lines cross a little past the corners. */
function frame(ink: string, wide: number, seed: number, size = 240): string {
  const r = wobble(seed), a = 5, b = size - 5, side = (n: number): string => { const m = size / 2, [p, q, s] = [r() * 1.4, r() * 1.4, r() * 1.6]; return n === 0 ? `M${a - 2} ${a + p}Q${m} ${a + s} ${b + 2} ${a + q}` : n === 1 ? `M${b + p} ${a - 2}Q${b + s} ${m} ${b + q} ${b + 2}` : n === 2 ? `M${b + 2} ${b + p}Q${m} ${b + s} ${a - 2} ${b + q}` : `M${a + p} ${b + 2}Q${a + s} ${m} ${a + q} ${a - 2}`; };
  return svg(size, size, [0, 1, 2, 3].map((n) => line(side(n), wide, ink)).join(""));
}
export const FRAME = frame(INKS.black, 2.1, 3), FRAME_BLUE = frame(INKS.blue, 3, 9), FRAME_RED = frame(INKS.red, 2.6, 21);
/** `frame`: one of those. Its lines are as far outside the box as the paper goes. */
export const framed = (of: string): string => `border: 7px solid transparent; border-image: ${of} 7 / 7px / 1px stretch; background-clip: padding-box`;
