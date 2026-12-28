// Lines ruled by hand, and paper: small drawings that the sheets use as backgrounds and borders. Each is made in code, and the same every time.

import { styleA } from "../../look/dress.ts";
import { INKS } from "./inks.ts";

/** So far the hand strays, and so far the lines of a frame cross past its corners: in the clear line hardly, and not at all. */
const STRAY = styleA ? 0.16 : 1, OVER = styleA ? 0 : 2;
const wobble = (seed: number): (() => number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s / 2147483647 - 0.5) * STRAY; }; };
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
  const r = wobble(seed), a = 5, b = size - 5, side = (n: number): string => { const m = size / 2, [p, q, s] = [r() * 1.4, r() * 1.4, r() * 1.6]; return n === 0 ? `M${a - OVER} ${a + p}Q${m} ${a + s} ${b + OVER} ${a + q}` : n === 1 ? `M${b + p} ${a - OVER}Q${b + s} ${m} ${b + q} ${b + OVER}` : n === 2 ? `M${b + OVER} ${b + p}Q${m} ${b + s} ${a - OVER} ${b + q}` : `M${a + p} ${b + OVER}Q${a + s} ${m} ${a + q} ${a - OVER}`; };
  return svg(size, size, [0, 1, 2, 3].map((n) => line(side(n), wide, ink)).join(""));
}
export const FRAME = frame(INKS.black, styleA ? 1.9 : 2.1, 3), FRAME_BLUE = frame(INKS.blue, styleA ? 2.8 : 3, 9), FRAME_RED = frame(INKS.red, 2.6, 21);
/** One of her containers from the side, drawn and coloured flat, with a bare plate in the middle for a word. It is stretched to its place: `wide` by `high` are its shape there. */
export function container(colour: string, plate: string, wide = 246, high = 107): string {
  if (styleA) {
    // One even line round each part of it, and no shade.
    const n = Math.round(wide / 14), box = (x: number, y: number): string => `M${x} ${y}H${wide - x}V${high - y}H${x}Z`, inner = `M4 11H${wide - 4}M4 ${high - 11}H${wide - 4}`, ribs = Array.from({ length: n - 1 }, (_, i) => `M${(8 + ((wide - 16) * (i + 1)) / n).toFixed(1)} 11V${high - 11}`).join(""), face = box(Math.round(wide * 0.13), Math.round(high * 0.21));
    return svg(wide, high, `<path d='${box(4, 4)}' fill='${colour}'/>${line(ribs, 1.1)}${line(`${box(4, 4)}${inner}`, 1.9)}<path d='${face}' fill='${plate}'/>${line(face, 1.9)}`, " preserveAspectRatio='none'");
  }
  const r = wobble(17), n = Math.round(wide / 12), rib = Array.from({ length: n - 1 }, (_, i) => { const x = 8 + ((wide - 16) * (i + 1)) / n; return `M${(x + r()).toFixed(1)} 11L${(x + r()).toFixed(1)} ${high - 11}`; }).join(""), [l, t] = [wide * 0.13, high * 0.21];
  return svg(wide, high, `<path d='M4 5L${wide - 4} 4L${wide - 4} ${high - 4}L4 ${high - 5}Z' fill='${colour}'/><path d='M4 ${high - 16}H${wide - 4}V${high - 4}H4Z' fill='${INKS.black}' opacity='.16'/>${line(rib, 1.2)}${line(`M3 5L${wide - 3} 4M${wide - 4} 3L${wide - 4.6} ${high - 3}M${wide - 3} ${high - 4.4}L3 ${high - 5}M4 ${high - 3}L4.6 3M4 11H${wide - 4}M4 ${high - 11}H${wide - 4}`, 2.1)}<path d='M${l} ${t}L${wide - l} ${t - 1}L${wide - l + 0.8} ${high - t}L${l - 1} ${high - t + 1}Z' fill='${plate}'/>${line(`M${l - 2} ${t}L${wide - l + 2} ${t - 1}M${wide - l} ${t - 3}L${wide - l + 0.8} ${high - t + 2}M${wide - l + 3} ${high - t}L${l - 3} ${high - t + 1}M${l - 1} ${high - t + 3}L${l} ${t - 2}`, 1.8)}`, " preserveAspectRatio='none'");
}
/** `frame`: one of those. Its lines are as far outside the box as the paper goes. */
export const framed = (of: string): string => `border: 7px solid transparent; border-image: ${of} 7 / 7px / 1px stretch; background-clip: padding-box`;
