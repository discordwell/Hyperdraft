// What is said while they fight: at most one line for an act, beside whoever says it, for as long as it takes to read.

import type { Eye } from "./kinds.ts";
import { C, quote, speech } from "./ink.ts";
import type { Mark } from "./marks.ts";
import type { Spot } from "./arms-types.ts";
import type { Fight } from "./seam.ts";
import { foeOf } from "./seam.ts";
import type { Line, Moment } from "./speak.ts";

export type Speak = (m: Moment) => Line | null;

const LEFT = ["One left.", "Two left.", "Three left."] as const;
/** The biggest ship broke and the fight goes on: she counts who is left, each time, for it is news and no remark (asked for in these words by the lead, 2026-12-22: a boss broke, its Clerk stayed, and nothing said so). */
export function counts(m: Pick<Moment, "events" | "before" | "after">): Line | null {
  const most = Math.max(...m.before.foes.map((f) => f.max)), at = m.events.findLastIndex((e) => e.t === "break" && foeOf(m.before, e.id)?.max === most), left = m.after.foes.filter((f) => f.kind !== "station").length;
  const says = at < 0 || m.after.over !== null ? undefined : LEFT[left - 1];
  return says === undefined ? null : { who: "her", says, at };
}
/** Whether a line is told even where it can only lie on something. */
export const news = (says: string): boolean => (LEFT as readonly string[]).includes(says);

/** Seconds it takes to read. */
export const reads = (text: string): number => 1.5 + 0.055 * text.length;

type Corner = Spot & { readonly w: number; readonly h: number; readonly lines: readonly string[]; readonly px: number };
const HERS = "her";
/** Where a line stands: on no number, no ring and no hand (`read`), inside the page. Null: there is no such place, and it is not said. `must`: it is said all the same, where it lies on least. */
export function stand(t: CanvasRenderingContext2D, v: Fight, line: Line, e: Eye, read: readonly Mark[], page: { readonly top: number; readonly right: number; readonly phone: boolean }, must: boolean): Corner | null {
  let least = Infinity, poor: Corner | null = null;
  const { z } = e, px = page.phone ? 11.5 : 18 * z, clear = (x: number, y: number, it: Pick<Corner, "w" | "h" | "lines">): boolean => {
    const { w, h } = it, out = Math.max(0, 8 - x) + Math.max(0, x + w - page.right + 8) + Math.max(0, page.top + 4 - y), on = read.reduce((n, m) => n + Math.max(0, m.r - Math.hypot(Math.max(x - m.x, 0, m.x - x - w), Math.max(y - m.y, 0, m.y - y - h))), 0);
    if (must && out === 0 && on < least) { least = on; poor = { x, y, px, ...it }; }
    return out === 0 && on === 0;
  };
  if (line.who === HERS) {
    // Where the page's own line of hers stands (board.css.ts): in one line, for a second one lies on the wrecks that are hers (players six and seven, 2026-12-22).
    for (const wide of page.phone ? [330, 190, 120] : [640 * z, 330 * z, 190 * z]) { const it = speech(t, line.says, wide, px), x = page.phone ? 90 : 150 * z, y = page.top + (page.phone ? 6 : 12 * z); if (clear(x, y, it)) return { x, y, px, ...it }; }
    return poor;
  }
  const f = foeOf(v, line.who);
  if (f === undefined) return poor;
  const p = e.p(f.id), r = e.r(f.id);
  for (const wide of [230 * z, 160 * z]) {
    const it = speech(t, line.says, page.phone ? wide * 1.1 : wide, px), { w, h } = it, right = p.x + r + 20 * z, left = p.x - r - 20 * z - w, mid = p.x - w / 2;
    const at = [[right, p.y - h / 2], [left, p.y - h / 2], [right, p.y + r * 0.6], [left, p.y + r * 0.6], [right, p.y - r * 0.9], [left, p.y - r * 0.9], [mid, p.y + r + 48 * z], [mid, p.y - r - 16 * z - h], [right, p.y + r], [left, p.y + r], [mid, p.y + r + 90 * z]].find(([x = 0, y = 0]) => clear(x, y, it));
    if (at !== undefined) return { x: at[0] as number, y: at[1] as number, px, ...it };
  }
  return poor;
}
export const tell = (t: CanvasRenderingContext2D, at: Corner, who: string): void => quote(t, at.lines, at.x, at.y, at.px, who === HERS ? C.chalk : "#f3d9c4");
