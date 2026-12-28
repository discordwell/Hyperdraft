// Which of her free hands catch a ship together, and no more of them than it takes (asked for so, 2026-12-24): seen before one of them is let go of.

import type { Fight, Rules } from "./seam.ts";
import { foeOf } from "./seam.ts";

type Asks = Pick<Rules, "tries" | "can" | "caught" | "pull" | "power">;
const known = new WeakMap<Fight, Map<string, readonly string[]>>();
/** Empty: it is caught already, or all of them do not catch it. Of as many hands those with the least grip, so that the strong ones stay free. */
export function enough(rules: Asks, v: Fight, ship: string): readonly string[] {
  let all = known.get(v); if (all === undefined) known.set(v, (all = new Map()));
  let it = all.get(ship); if (it === undefined) all.set(ship, (it = found(rules, v, ship)));
  return it;
}
function found(rules: Asks, v: Fight, ship: string): readonly string[] {
  const is = (s: Fight): boolean => { const f = foeOf(s, ship); return f !== undefined && rules.caught(s, f); }, f = foeOf(v, ship), key = (id: string): string => `grab:${id}:${ship}`;
  if (f === undefined || v.over !== null || is(v) || rules.pull(v, f) === null) return [];
  const free = v.arms.filter((a) => a.on === null && rules.can(v, key(a.id))).toSorted((a, b) => rules.power(v, a) - rules.power(v, b)), grip = new Map(free.map((a) => [a.id, rules.power(v, a)]));
  // One hand more in each round, and each set of them once: what a hand is worth can hang on who else is there, so they are tried and not added up.
  let sets: readonly { readonly hands: readonly string[]; readonly next: number; readonly state: Fight }[] = [{ hands: [], next: 0, state: v }];
  while (sets.length > 0) {
    sets = sets.flatMap(({ hands, next, state }) => free.slice(next).flatMap((a, i) => (rules.can(state, key(a.id)) ? [{ hands: [...hands, a.id], next: next + i + 1, state: rules.tries(state, key(a.id)).state }] : [])));
    const sum = (hands: readonly string[]): number => hands.reduce((n, id) => n + (grip.get(id) ?? 0), 0), does = sets.filter((q) => is(q.state)).toSorted((a, b) => sum(a.hands) - sum(b.hands));
    if (does[0] !== undefined) return does[0].hands;
  }
  return [];
}
