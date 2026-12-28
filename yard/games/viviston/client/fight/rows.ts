// As a turn ends her hands squeeze one after the other, in one row over all the ships they hold: each closes by itself,
// takes its own part off the hull, and is heard a step higher than the one before; then a ship's parts run together
// into what was done to it (asked for so, 2026-12-23).

import { passes } from "./crack-time.ts";
import type { Ev } from "./seam.ts";

/** Milliseconds: a hand opens and clenches; until the next one's; from the last one's of a ship until they are one; and what that takes. */
export const CLENCH = 190, EACH = 100, SUMS = 200, LANDS = 90;
/** All of a chain that pulls, however long it is. */
const UP = 1000;
/** One hand's part. `n`: what the hull loses by it. `more`: the same hand's once more. `step`: its place in the row, or null: there is no other. `after`: ms after the row of its ship begins. `stays`: ms from when it gives until the parts of its ship are one. */
export type Part = { readonly arm: string | null; readonly n: number; readonly more: boolean; readonly step: number | null; readonly after: number; readonly stays: number };
/** A ship's part of the row. `takes`: ms until it has all of it; `soon`: how much sooner it begins than the ship before is through. */
export type Row = { readonly takes: number; readonly soon: number; readonly parts: readonly Part[] };

/** What each takes off the hull, so that all of them are what was done to it: armour takes its share from the last ones, and what comes on top is one more. */
function shares(hands: readonly (readonly [string | null, number])[], n: number): readonly (readonly [string | null, number])[] {
  let left = n;
  const cut = hands.map(([arm, x]) => { const y = Math.min(x, left); left -= y; return [arm, y] as const; });
  return left > 0 ? [...cut, [null, left]] : cut;
}

/** For every squeeze of these its row; one of a build that did not say whose hands is a single part. */
export function rows(events: readonly Ev[]): ReadonlyMap<Ev, Row> {
  const all = events.flatMap((e, i) => { const hit = events[i + 1], n = hit?.n ?? 0; return e.t === "squeeze" && hit?.t === "hurt" && hit.by === "hands" && hit.id === e.id ? [{ e, i, parts: shares(e.hands ?? [[null, n]], n) }] : []; });
  const many = all.reduce((n, r) => n + r.parts.length, 0) > 1, out = new Map<Ev, Row>(); let step = 0;
  for (const { e, i, parts } of all) {
    // Where a whole chain pulls (Tug of War) it goes up from hand to hand, each sooner than the one before, as a crack does (asked for so, 2026-12-27).
    const at = e.chained === true ? passes(parts.length, UP) : parts.map((_, j) => EACH * j), takes = CLENCH + (at.at(-1) ?? 0) + (parts.length > 1 ? SUMS : 0), before = out.get(events[i - 2] as Ev);
    // Where nothing came of the ship before, its last hand and the first of this one follow each other as any two do.
    const soon = before === undefined ? 0 : (before.parts.length > 1 ? SUMS : 0) + LANDS + CLENCH - EACH;
    out.set(e, { takes, soon, parts: parts.map(([arm, n], j) => ({ arm, n, more: arm !== null && parts[j - 1]?.[0] === arm, step: many ? step++ : null, after: at[j]!, stays: takes - CLENCH - at[j]! })) });
  }
  return out;
}
