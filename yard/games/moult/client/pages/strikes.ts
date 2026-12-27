// An entry taken out of her deck: the pen goes through it to and fro, line by line, and the slip it is written on falls
// out of the leaf.

import { INK } from "../inks.ts";
import { stroke } from "../signs/brush.ts";
import { lift } from "./goes.tsx";
import { url } from "./leather.ts";
import { CUTS } from "./times.ts";
import { QUILL, tool } from "./tools.ts";
import { writtenOn } from "./written.ts";

/** One stroke of the pen in red, as wide as what it goes through. */
const STROKE = (box: string): string => url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" preserveAspectRatio="none"><path d="${stroke(4.6, 0.5, 7.4, 28, 4.8, 63, 7.2, 99.5, 4.2)}" fill="${INK.hornDark}" stroke="${INK.hornDark}" stroke-width="1"/></svg>`);
export const STRUCK = STROKE("0 0 100 12");
/** The same with a line's room about it: laid one under the other it goes through every line of a name. */
export const STRUCK_LINE = STROKE("0 -7 100 26");

/** Strikes `entry` out of `leaf`, which it is positioned in. `more`: others like it stay in its place. */
export function strikesOut(leaf: HTMLElement, entry: HTMLElement, pace: number, more: boolean): () => void {
  const { copy } = lift(leaf, entry, entry), w = copy.offsetWidth, h = copy.offsetHeight, e = parseFloat(getComputedStyle(entry).fontSize), slip = copy.firstElementChild as HTMLElement, ran: Animation[] = [];
  copy.classList.add("m-struck");
  const on = writtenOn(slip)!;
  if (!more) entry.style.visibility = "hidden";
  const ms = CUTS.cut * pace, fill = "both", high = 0.5 * e, rows = more ? [on.name, ...on.lines] : on.lines;
  const strikes = (r: (typeof rows)[number]): HTMLElement => {
    const s = document.createElement("i");
    s.style.cssText = `position:absolute;left:${r.x0 * w - 0.2 * e}px;top:${((r.y0 + r.y1) / 2) * h - 0.42 * high}px;width:${(r.x1 - r.x0) * w + 0.4 * e}px;height:${high}px;background:${STRUCK} 0 0 / 100% 100% no-repeat`;
    slip.append(s);
    return s;
  };
  // Its name was gone through as it was picked.
  if (!more) strikes(on.name);
  rows.forEach((r, i) => ran.push(strikes(r).animate([{ clipPath: i % 2 === 0 ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" }, { clipPath: "inset(0)" }], { duration: ms / rows.length, delay: (ms * i) / rows.length, fill })));
  slip.insertAdjacentHTML("beforeend", tool(QUILL, (10 * e) / 310));
  const quill = slip.lastElementChild as SVGElement, at = (x: number, r: (typeof rows)[number]): string => `translate(${x * w}px, ${((r.y0 + r.y1) / 2) * h}px)`;
  quill.style.position = "absolute";
  ran.push(
    quill.animate(rows.flatMap((r, i) => { const [a, b] = i % 2 === 0 ? [r.x0, r.x1] : [r.x1, r.x0]; return [{ offset: i / rows.length, transform: at(a, r) }, { offset: (i + 0.96) / rows.length, transform: at(b, r) }]; }), { duration: ms, fill }),
    quill.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 80 * pace, delay: ms, fill }),
    copy.animate([{ transform: "none", easing: "cubic-bezier(.45, 0, .9, .6)" }, { transform: `translate(${0.12 * w}px, ${leaf.offsetHeight - copy.offsetTop + 0.25 * w}px) rotate(13deg)` }], { duration: CUTS.falls * pace, delay: ms, fill }),
  );
  return () => {
    ran.forEach((a) => a.cancel());
    copy.remove();
    entry.style.visibility = "";
  };
}
