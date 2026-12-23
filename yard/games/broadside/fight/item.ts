// The one item on the examiner's clipboard: something to do on the road, painted there from the first turn. It pays when
// it is done and does not wait for ever, and the drivers know the place as well as you do.

import { crosses, type Drive, norm, RAD } from "./geo.ts";
import { K } from "./numbers.ts";
import type { Fight, Item } from "./state.ts";
import type { Rank, Use } from "../../../packages/run/src/types.ts";

/** What the clipboard may hold, as data: the last turn an item can be done in, and what it pays, by the fight's rank. */
export type Clipboard = {
  readonly last: Readonly<Record<Rank, number>>;
  readonly pays: Readonly<Record<Rank, readonly (readonly Use[])[]>>;
};

export type ItemWords = {
  spot(): string;
  cones(): string;
  line(): string;
  pass(who: string, left: boolean): string;
  by(turn: number): string;
};

/** The two ends of a line across the road, `half` to each side of its middle. */
export function endsOf(i: Pick<Item, "x" | "y" | "h">, half: number): [number, number, number, number] {
  const c = Math.cos(i.h * RAD) * half;
  const s = Math.sin(i.h * RAD) * half;
  return [i.x + s, i.y - c, i.x - s, i.y + c];
}

/** Whether a drive does what the item asks. A pass is seen as it happens. */
export function doneBy(i: Item, b: Drive, last: number, { x, y } = { x: b.x[last]!, y: b.y[last]! }): boolean {
  if (i.kind === "spot") return Math.hypot(x - i.x, y - i.y) <= K.SPOT;
  if (i.kind === "pass") return false;
  const [x1, y1, x2, y2] = endsOf(i, i.kind === "cones" ? K.CONES : K.LINE);
  const p: number[] = [];
  for (let k = 0; k <= last; k++) p.push(b.x[k]!, b.y[k]!);
  const over = crosses(p, x1, y1, x2, y2);
  if (i.kind === "cones") return over;
  const t = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / (4 * K.LINE * K.LINE)));
  return !over && Math.hypot(x1 + (x2 - x1) * t - x, y1 + (y2 - y1) * t - y) <= K.SHORT;
}

/** Where a drive ends that does it, seen from where you are now: in the spot, just short of the line, beyond the cones. */
export function goal(s: Pick<Fight, "me">, i: Item): { x: number; y: number } {
  const more = i.kind === "cones" ? 1.2 : i.kind === "line" ? -0.5 : 0;
  const d = Math.hypot(i.x - s.me.x, i.y - s.me.y) || 1;
  return { x: i.x + ((i.x - s.me.x) / d) * more, y: i.y + ((i.y - s.me.y) / d) * more };
}

/** The even bend that leads to a place: how far, and how much it turns. */
export function bendTo(me: Fight["me"], x: number, y: number): { len: number; turn: number } {
  const a = norm(Math.atan2(y - me.y, x - me.x) / RAD - me.h);
  const d = Math.hypot(x - me.x, y - me.y);
  const r = a * RAD;
  return { len: Math.abs(r) < 0.01 ? d : (d * r) / Math.sin(r), turn: 2 * a };
}
