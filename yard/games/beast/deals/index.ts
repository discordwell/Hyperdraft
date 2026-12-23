// The Beast's deals (packages/core/src/deals.ts): his sponsors' contracts, each a gift with a catch that a run on Hard
// plays under from start to end. One file a deal, named by its file (`enormous-trousers.ts` is "enormous-trousers"), in the
// order they are offered in.
//
// To add one: write `<id>.ts` with its `name`, its `face` (the gift and the catch, 35 words at most; every page reads it
// from there), what it `sets` in the pack and what it `leaves` out of every offer, and list it here. Where a deal is a
// rule and not a number, the mechanic that keeps the rule asks `playsDeal(game, "<id>")`. test/deals.test.ts holds the
// folder, the list and the flags to it.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { A_CELL_FOR_TWO } from "./a-cell-for-two.ts";
import { BACK_TO_FRONT_EARMUFFS } from "./back-to-front-earmuffs.ts";
import { ENORMOUS_TROUSERS } from "./enormous-trousers.ts";
import { ONE_MORE_CRISP } from "./one-more-crisp.ts";
import { SAME_AGAIN_PORRIDGE } from "./same-again-porridge.ts";
import { SHUSH_STORAGE } from "./shush-storage.ts";

export const DEALS: Readonly<Record<string, DealFile>> = {
  "enormous-trousers": ENORMOUS_TROUSERS,
  "same-again-porridge": SAME_AGAIN_PORRIDGE,
  "back-to-front-earmuffs": BACK_TO_FRONT_EARMUFFS,
  "one-more-crisp": ONE_MORE_CRISP,
  "a-cell-for-two": A_CELL_FOR_TWO,
  "shush-storage": SHUSH_STORAGE,
};
