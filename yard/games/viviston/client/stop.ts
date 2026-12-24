// What the chart says of a stop, and at its head.

import { KINDS } from "../content/foes.ts";
import { type FoeKind, fullHull, onHard } from "../fight/types.ts";
import { fill } from "../rules/fill.ts";
import type { SeenStop } from "../rules/observe.ts";
import type { Difficulty } from "../rules/types.ts";
import { ROPES } from "./fight/chains.ts";
import { BERTH, BERTH_LINE, STOPS } from "./words.ts";

/** What a stop is called. */
const atBerth = (kind: SeenStop["kind"], act: number): boolean => kind === "boss" && act === 3;
export const stopName = (kind: SeenStop["kind"], act: number): string => (atBerth(kind, act) ? BERTH : STOPS[kind].name);
/** What one gets or risks there. */
export const stopLine = (kind: SeenStop["kind"], act: number): string => (atBerth(kind, act) ? BERTH_LINE : STOPS[kind].line);

/** The ships that stand there, each kind once and how many of it. What one of them is made fast to her by is no ship. */
export function whoOf(foes: SeenStop["foes"]): readonly { readonly id: string; readonly n: number }[] {
  const all = new Map<string, number>();
  for (const f of foes) if (ROPES[f.id] === undefined) all.set(f.id, (all.get(f.id) ?? 0) + 1);
  return [...all].map(([id, n]) => ({ id, n }));
}

/** The hull a kind of ship has before anybody has touched it, where every hull is multiplied by `share`; null where its number is none of plates. */
export const hullOf = (id: string, share: number, difficulty: Difficulty): number | null => { const k = KINDS[id]; return k === undefined || k.tally === true ? null : fullHull(difficulty === "hard" ? onHard(k) : k, share); };
/** What a kind of ship asks for that the first hands do not have, and its own line; null: nothing. Where it is a grip, that is what catches it, which can be another on Hard. */
export function asksOf(id: string, difficulty: Difficulty): (NonNullable<FoeKind["asks"]> & { readonly says: string }) | null {
  const own = KINDS[id], k = own !== undefined && difficulty === "hard" ? onHard(own) : own;
  return k?.asks === undefined ? null : { icon: k.asks.icon, n: k.asks.icon === "catch" ? k.pull : k.asks.n, says: fill(k.text, k.n as Record<string, number>) };
}
