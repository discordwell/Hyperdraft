// Where a small screen stops as it goes over a page: panel after panel, as an eye does, each so large that its balloons
// can be read. A panel that is too wide for that is gone over from left to right.

import { boxOf, lay } from "./draw.ts";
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
/** So wide a picture of a strip must be, in the screen's own dots, for all of the strip to be shown at once. */
const PICTURE = 165;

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

const inside = ([x, y, w, h]: Box, [a, b, c, d]: Box): boolean => x >= a && y >= b && x + w <= a + c && y + h <= b + d;
/** Whether a picture that is set into another one, and what is said in it, has been seen whole and read in this stop. It was a stop of its own all the same: the page rolled to a small picture that had just been there, over half a page of nothing (a player, 2026-12-28). */
function seenIn(p: Panel, look: Look | undefined, screen: Screen): boolean {
  if (p.inset === undefined || look === undefined || !inside(p.box, look.box)) return false;
  const says = (p.says ?? []).filter((b) => b.faint !== true); return says.length === 0 || LETTER * Math.min(...says.map((b) => b.size ?? 1)) * scaleOf(look.box, screen) >= LEAST.near;
}

/** All stops of a page, in the order it is read. */
export function looks(page: Page, screen: Screen): readonly Look[] {
  const strips = page.strips ?? [], out: Look[] = [];
  for (const p of page.panels) {
    const strip = strips.find((s) => s.includes(p.id));
    if (strip === undefined) { const before = out.at(-1); if (seenIn(p, before, screen)) out[out.length - 1] = { ...before!, on: [...before!.on, p.id] }; else out.push(...over(p, screen)); continue; }
    if (strip[0] !== p.id) continue;
    const its = page.panels.filter((q) => strip.includes(q.id)), box = round(its.map((q) => q.box), 5);
    // One movement, so all of it at once; where its pictures would be too small for that, two of them and then the next two. Never one alone: on a dark screen that looked like a page that had not come (two first readers, 2026-12-26).
    const many = Math.min(its.length, scaleOf(box, screen) * Math.min(...its.map((q) => q.box[2])) >= PICTURE ? its.length : 2);
    for (let i = 0; i < its.length; i += many) { const from = Math.min(i, its.length - many), now = its.slice(from, from + many); out.push({ box: round(now.map((q) => q.box), 5), on: now.map((q) => q.id) }); }
  }
  return out;
}

/** Where the words are that are read in this stop. */
export const wordsIn = (page: Page, { on, box: [x, y, w, h] }: Look): readonly Box[] => page.panels.flatMap((p) => (on.includes(p.id) ? (p.says ?? []).map((b) => boxOf(lay(b))) : [])).filter((b) => inside(b, [x - 12, y - 12, w + 24, h + 24]));

/** Where on the screen the page lies, so that this stop is in its room. */
export type Lies = { readonly s: number; readonly x: number; readonly y: number };
export type Room = Screen & { readonly x: number; readonly y: number };
/**
 * A stop in the middle of its room; and where words of it would lie under the two buttons in the upper right corner (`corner`: their left and their lower edge), so far
 * down or to the left as there is room for, and smaller only where there is none. They lay on the last words of a caption (a player, 2026-12-28).
 */
export function lying(box: Box, room: Room, words: readonly Box[] = [], corner: { readonly x: number; readonly y: number } | null = null): Lies {
  const at = (s: number, x = room.x + (room.w - box[2] * s) / 2, y = room.y + (room.h - box[3] * s) / 2): Lies => ({ s, x: x - box[0] * s, y: y - box[1] * s });
  const clear = ({ s, x, y }: Lies): boolean => corner === null || words.every(([a, b, c, d]) => x + (a + c) * s <= corner.x || y + b * s >= corner.y || y + (b + d) * s <= 0), s = scaleOf(box, room), middle = at(s); if (clear(middle)) return middle;
  const down = at(s, undefined, room.y + room.h - box[3] * s), left = at(s, room.x), both = at(s, room.x, room.y + room.h - box[3] * s); for (const one of [down, left, both]) if (clear(one)) return one;
  return at(Math.min(s, (corner!.x - room.x) / box[2]), room.x);
}

/** What a finger or the mouse meant that came up so far from where it went down. A finger that slips a little as it taps is no click any more for the browser, and no sweep yet: about every second tap did nothing (found by a player, 2026-12-26). Null: a click tells it, or nothing was meant. */
export const meantBy = (dx: number, dy: number, touch: boolean): "tap" | "on" | "back" | null =>
  touch && Math.hypot(dx, dy) >= 8 && Math.hypot(dx, dy) < 44 ? "tap" : Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.3 ? null : dx > 0 ? "back" : "on";
