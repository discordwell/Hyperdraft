// The Extra Dog (2026-12-22): it sits as long as it has company in the room, so somebody small is worth leaving loose.

import type { Foe, FoeCtx } from "./foe.ts";

/** What it hits for, three times, once it is the only thing loose. */
const FETCH = { regular: 8, hard: 9, times: 3 } as const;
const fetch = (hard: boolean): number => (hard ? FETCH.hard : FETCH.regular);
const SIT = "Sit and Stare";
const GET_UP = "Fetch";
const alone = (x: FoeCtx): boolean => x.kit.loose().every((th) => th.uid === x.uid);

export const extraDog: Foe = {
  says: (hard) => `It sits while anything else is loose, but left alone it gets up and hits ${fetch(hard)} three times.`,
  more: [
    "It looks round as its move comes, after your door: what is in a cell or still in your cage is not loose, and what has just got out is.",
    "Things that have not come in yet do not count.",
  ],
  // The door that leaves it alone shows it getting up at once, as any door in the middle of a turn does.
  shows: (x) => (alone(x) ? GET_UP : SIT),
  noOrder: true,
  shut: (x) => {
    if (alone(x)) x.show(GET_UP);
  },
  blow: (x) => (alone(x) ? { amount: fetch(x.hard), times: FETCH.times } : { amount: 0, times: 1 }),
  acts: (x) => {
    if (alone(x)) return false;
    x.sign("sits", { thing: x.uid });
    return true;
  },
};
