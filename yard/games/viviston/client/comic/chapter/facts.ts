// An act in facts: what the ledger wrote down, put together with how she stands at its end. The beats ask this and nothing
// else, so whatever a page of the comic says is true of this run.

import type { Observation } from "../../../rules/observe.ts";
import type { Rank } from "../../../rules/types.ts";
import type { Asks, Back, Began, Choice, Ledger, Note } from "./ledger.ts";

export type FightTold = {
  readonly group: string; readonly rank: Rank; readonly day: number; readonly turns: number;
  readonly lost: number; readonly low: number; readonly max: number; readonly boxes: number;
  readonly broke: readonly string[]; readonly met: readonly (readonly [string, string])[]; readonly hit: readonly string[]; readonly robbed: readonly string[];
};
export type Facts = {
  readonly act: number;
  readonly day: number;
  /** How the act began; null: nobody wrote it down from its first day on, and then only what the state itself says is known. */
  readonly began: Began | null;
  readonly fights: readonly FightTold[];
  readonly choices: readonly Choice[];
  readonly back: readonly Back[];
  readonly docks: readonly { readonly day: number; readonly paid: number; readonly took: boolean }[];
  readonly lit: readonly { readonly day: number; readonly by: number }[];
  /** How she stands at the end of the act, and as the next began. */
  readonly end: Observation;
  readonly next: Observation | null;
  /** How long a choice of this sort usually takes this player, in ms; null: too few to say. */
  readonly usual: (asks: Asks) => number | null;
};

export function factsOf(l: Ledger, end: Observation, next: Observation | null): Facts {
  const notes: readonly Note[] = l.steps.flatMap((s) => s.notes ?? []), fights: FightTold[] = [];
  type Open = { -readonly [K in keyof FightTold]: FightTold[K] extends readonly (infer T)[] ? T[] : FightTold[K] };
  let open: Open | null = null;
  for (const x of notes) {
    if (x.n === "begun") open = { group: x.group, rank: x.rank, day: x.day, turns: 0, lost: 0, low: x.blood, max: x.max, boxes: 0, broke: [], met: [], hit: [], robbed: [] };
    else if (x.n === "blow" && open !== null) {
      open.lost += x.it.lost ?? 0; open.low = Math.min(open.low, x.it.low ?? open.low);
      open.broke.push(...(x.it.broke ?? [])); open.met.push(...(x.it.met ?? [])); open.hit.push(...(x.it.hit ?? [])); open.robbed.push(...(x.it.robbed ?? []));
    } else if (x.n === "won" && open !== null) { fights.push({ ...open, turns: x.turns, boxes: x.boxes }); open = null; }
  }
  const known = l.began !== null && l.began.act === end.act && l.began.whole;
  return {
    act: end.act, day: end.day, began: known ? l.began : null, fights, choices: notes.flatMap((x) => (x.n === "choice" ? [x.it] : [])), back: l.back, docks: notes.flatMap((x) => (x.n === "undocked" ? [x] : [])), lit: notes.flatMap((x) => (x.n === "lights" ? [x] : [])), end, next,
    usual: (asks) => { const all = [...(l.took[asks] ?? [])].sort((a, b) => a - b); return all.length < 4 ? null : all[Math.floor(all.length / 2)]!; },
  };
}
