// What each card's painting is about, and how a ticket hangs the painting so that it is seen: its name lies on the
// painting's upper part, and a low strip of it is all that a long sentence leaves.

import type { Rect } from "../../../packages/shell/src/game.ts";
import SUBJECTS from "./subjects.json" with { type: "json" };

/**
 * A painting's subject, read off it by eye, in shares of the painting: its middle across and down, and half its height; then
 * the painting's width over its height. `strip`: how far down lies what tells it in a window too low for the whole of it,
 * where that is not its upper part (a face mostly is).
 */
export type Subject = readonly [x: number, y: number, half: number, aspect: number, strip?: number];

export const subjectOf = (card: string | undefined): Subject | null => (card === undefined ? null : ((SUBJECTS as unknown as Readonly<Record<string, Subject>>)[card] ?? null));

/** The least of a window, against its subject's own height, that shows it: a lower one shows it beside the name, where it is painted there. */
const ROOM = 1.1;

/**
 * Where a painting hangs in a window `w` by `h`, which it covers from side to side: its subject in the part of it the name
 * leaves `free`, from there down to there, moved no further than that takes; as painted where that shows it to the right
 * of the name's end (`beside`). Its top may come to stand under the window's, over which the ground is then the ticket's
 * own. Pure.
 */
export function hangs([x, y, half, aspect, strip = y - 0.35 * half]: Subject, w: number, h: number, free: { readonly from: number; readonly to: number }, beside: number): Rect {
  const across = Math.max(w, h * aspect);
  const high = across / aspect;
  const left = Math.min(0, Math.max(w - across, w / 2 - x * across));
  const middle = Math.min(0, Math.max(h - high, h / 2 - y * high)) + y * high;
  const [lo, hi] = [free.from + half * high, free.to - half * high];
  const low = free.to - free.from < ROOM * half * high;
  const at = low && x * across + left > beside ? middle : lo > hi ? Math.max(middle, Math.min(lo, (free.from + free.to) / 2 + (y - strip) * high)) : Math.min(hi, Math.max(lo, middle));
  return { x: left, y: Math.max(h - high, at - y * high), w: across, h: high };
}
