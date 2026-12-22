// When each step of a play happens once it is let go. The first few joinings in full; the more there are, the closer they
// follow, until they are only counted. Pure: a list of steps in, seconds out.

import type { Flood, Flow, Step } from "./rule.ts";

/** How long each joining takes, the first, the second, and on: a share of the first's. */
const PACE = [1, 0.68, 0.48, 0.32, 0.22, 0.16, 0.13] as const;
/** From where it was let go, or from who brought it, to its place; and what follows on that. */
export const SWIM = 0.44;
const [ANSWER, DRAW, SINK, GROW, BITE, REST] = [0.07, 0.15, 0.16, 0.16, 0.32, 0.72];
/** A fry that only passes through is this long on its way however fast they come, and this long going down. */
export const PASS = { swim: 0.42, fall: 0.3 } as const;

export type Score = { readonly at: readonly number[]; readonly end: number; /** From which joining on they are counted. */ readonly fast: number };
export function scoreOf(steps: readonly Step[]): Score {
  const at: number[] = [];
  let [t, q, joins, sunk] = [0, 1, 0, 0];
  for (const s of steps) {
    if (s.t === "join") {
      q = PACE[Math.min(joins, PACE.length - 1)]!;
      if (joins++ > 0) t += 0.07 * q;
      at.push(t);
      t += SWIM * q;
      continue;
    }
    if (s.t === "food") t += ANSWER * q;
    if (s.t === "draw") t += DRAW * Math.max(q, 0.6);
    if (s.t === "sink") sunk = t += SINK * q;
    if (s.t === "grow") t = Math.max(t, sunk + GROW * q);
    if (s.t === "hit") t = Math.max(t, sunk + BITE * q);
    at.push(t);
  }
  return { at, end: Math.max(t + 0.1, sunk + REST), fast: 3 };
}

/** Who joins and sinks again in one breath without a place of its own, and so is no more than a fry going by. */
export const passing = (r: Flood): ReadonlySet<number> => new Set(r.passed.filter((x) => x.key === "fry").map((x) => x.id));
/** Who makes room, those going by left out, in the order they sink. */
export const goers = (r: Flood): readonly number[] => {
  const by = passing(r);
  return r.steps.flatMap((s) => (s.t === "sink" && !by.has(s.id) ? [s.id] : []));
};
/** Whom this brought that was not there before. */
export const newcomers = (r: Flood, before: Flow): ReadonlySet<number> => new Set(r.steps.flatMap((s) => (s.t === "join" && !before.fish.some((x) => x.id === s.id) ? [s.id] : [])));
