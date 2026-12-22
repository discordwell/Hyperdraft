// What a hunter's own rule comes to on the page (mechanics/fall/own.ts): the count its plate says, the number its body wears,
// and what the plan makes of both (the owner, 2026-12-21: "I want to make the mechanic something that a human will infer,
// without text, simply from how the visual elements work"). Read from the observation and the engine's own run of the turn;
// no rule is worked out here, and no word is known but by what it counts.

import type { EnemyView, IntentView } from "../../../../packages/core/src/index.ts";
import type { HunterView } from "../../mechanics/fall/observe.ts";
import { FALL_EV } from "../../mechanics/types.ts";
import type { Ahead, Outcome } from "../shape.tsx";

type Said = NonNullable<HunterView["own"]>;
export type Own = {
  readonly word: Said["word"];
  readonly says: string;
  readonly count: Said["count"];
  /** What the count comes to with the key in the hand and by the end of the plan, where that is another number. */
  readonly then: number | null;
  /** What its body shows (skin/poses.ts `Motion.n`), now and by the plan. */
  readonly wears: number;
  readonly will: number;
};
/** What it does to each of hers that struck this turn, though nobody can guard it: how hard, and whom the plan has it hit. */
export type Tail = { readonly n: number; readonly on: readonly number[] };

const partOf = (i: IntentView | null, ev: string): number | null => {
  const p = i?.parts.find((x) => x.part === "mech" && x.ev === ev);
  return p === undefined || p.part !== "mech" ? null : (p.n ?? 0);
};
export const rests = (e: EnemyView): boolean => partOf(e.intent, "rest") !== null;

/** The number a body wears for a count: how many places the ring has taken, else the count itself. */
const worn = (own: Said, n: number): number => (own.count?.what === "places" ? own.count.of - n : n);

export function ownOf(view: HunterView | null, foe: EnemyView, key: Ahead["now"], out: Outcome | null): Own | null {
  const own = view?.own ?? null;
  if (own === null) return null;
  if (own.count === null) {
    const on = rests(foe) || partOf(foe.intent, "tail") !== null ? 1 : 0;
    return { ...own, then: null, wears: on, will: on };
  }
  const { n, what } = own.count;
  // With the key in the hand let go; then all the engine tells of the turn's end, the hunt's turn and what starts the next.
  let then = key?.fall.hunter?.own?.count?.n ?? n;
  for (const t of out?.told ?? []) {
    if (t.ev === FALL_EV.fewer) then = t.n;
    else if (t.ev === FALL_EV.huntEats && what === "food" && t.who !== undefined && "e" in t.who && t.who.e === (foe.uid as number)) then += t.n;
  }
  if (out?.ring != null) then = out.ring.places;
  // It may take more than it needs: the count is full at its number.
  then = Math.min(then, own.count.of);
  return { ...own, then: then === n ? null : then, wears: worn(own, n), will: worn(own, then) };
}

/** The tail of a hunter that shows it, and whom it will hit. */
export function tailOf(foe: EnemyView, out: Outcome | null): Tail | null {
  const n = partOf(foe.intent, "tail");
  if (n === null) return null;
  const on = (out?.told ?? []).flatMap((t) => (t.ev === FALL_EV.hurt && t.cause.by === "foe" && t.cause.id === (foe.uid as number) && t.who !== undefined && "f" in t.who ? [t.who.f] : []));
  return { n, on: [...new Set(on)] };
}

/** Whether the plan ends with it gone alive, and the hunt won. */
export const leavesBy = (out: Outcome | null): boolean => out?.told.some((t) => t.ev === FALL_EV.away) === true;
