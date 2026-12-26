// Where a small screen stops as it goes over a page: panel after panel, as an eye does, each so large that its balloons
// can be read. A panel that is too wide for that is gone over from left to right.

import { LETTER } from "./letter.ts";
import { type Box, PAGE, type Page, type Panel } from "./page.ts";

export type Look = {
  /** What is in view, in the page's units. */
  readonly box: Box;
  /** The panels that are looked at; all others are dark. */
  readonly on: readonly string[];
};
export type Screen = { readonly w: number; readonly h: number };

/** How large letters must be on the screen, in its own dots: on a page seen whole, and where one has gone closer to read. */
export const LEAST = { whole: 11, near: 13.5 } as const;
/** The largest a unit gets: a small panel does not fill a large screen. */
const MOST = 1.15;

/** So many dots of the screen a unit has, where all of `box` is seen. */
export const scaleOf = ([, , w, h]: Box, { w: W, h: H }: Screen): number => Math.min(W / w, H / h, MOST);
/** Whether the page can be read as a whole. */
export const readsWhole = (screen: Screen): boolean => LETTER * Math.min(screen.w / PAGE.w, screen.h / PAGE.h) >= LEAST.whole;

const round = (boxes: readonly Box[], more: number): Box => { const x = Math.min(...boxes.map((b) => b[0])) - more, y = Math.min(...boxes.map((b) => b[1])) - more; return [x, y, Math.max(...boxes.map((b) => b[0] + b[2])) + more - x, Math.max(...boxes.map((b) => b[1] + b[3])) + more - y]; };

/** The stops of one panel. */
function over(p: Panel, screen: Screen): readonly Look[] {
  const on = [p.id], whole: Look = { box: round([p.box], p.line === "bare" ? 0 : 5), on }, k = scaleOf(whole.box, screen);
  const near = (p.near ?? []).filter((box) => scaleOf(box, screen) > 1.25 * k).map((box): Look => ({ box, on }));
  const says = (p.says ?? []).filter((b) => b.faint !== true), least = LETTER * Math.min(...says.map((b) => b.size ?? 1));
  if (p.line === "bare" || says.length === 0 || least * k >= LEAST.near) return [whole, ...near];
  // Closer, and from left to right: each stop shows as much as fits.
  const s = LEAST.near / least, [x, y, w, h] = whole.box, wide = Math.min(w, screen.w / s), many = Math.ceil(w / wide - 0.04);
  if (many <= 1) return [whole, ...near];
  return Array.from({ length: many }, (_, i): Look => ({ box: [x + ((w - wide) * i) / (many - 1), y, wide, h], on }));
}

/** All stops of a page, in the order it is read. */
export function looks(page: Page, screen: Screen): readonly Look[] {
  const strips = page.strips ?? [], out: Look[] = [];
  for (const p of page.panels) {
    const strip = strips.find((s) => s.includes(p.id));
    if (strip === undefined) { out.push(...over(p, screen)); continue; }
    if (strip[0] !== p.id) continue;
    const its = page.panels.filter((q) => strip.includes(q.id)), box = round(its.map((q) => q.box), 5);
    // The strip fills the height and the eye goes along it. Each press brings one panel more, and those before it stay: so nobody sees how it ends before he is there.
    const wide = screen.w / Math.min(screen.h / box[3], MOST), stays = wide >= box[2] * 0.92;
    its.forEach((q, i) => { const half = Math.min(wide, box[2]) / 2, from = Math.max(box[0], Math.min(box[0] + box[2] - 2 * half, q.box[0] + q.box[2] / 2 - half)); out.push({ box: stays ? box : [from, box[1], 2 * half, box[3]], on: strip.slice(0, i + 1) }); });
  }
  return out;
}
