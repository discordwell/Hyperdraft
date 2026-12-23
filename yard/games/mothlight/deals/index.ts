// Mothlight's deals (packages/core/src/deals.ts): six other crossings, each a gift with a catch that a run on Hard plays
// under from start to end. One file a deal, named by its file (`two-moons.ts` is "two-moons"), in the order they are
// offered in.
//
// To add one: write `<id>.ts` with its `name`, its `face` (the gift and the catch, 35 words at most; every page reads it
// from there), what it `sets` in the pack and what it `leaves` out of every offer, and list it here. Where a deal is a
// rule and not a number, mechanics/deals.ts asks `playsDeal(game, "<id>")`. test/deals.test.ts holds the folder, the list
// and the rules to it.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { ALL_TO_ASH } from "./all-to-ash.ts";
import { KEEP_IT_LIT } from "./keep-it-lit.ts";
import { NOTHING_OVERBOARD } from "./nothing-overboard.ts";
import { STOLEN_LIGHT } from "./stolen-light.ts";
import { THE_LONG_NIGHT } from "./the-long-night.ts";
import { TWO_MOONS } from "./two-moons.ts";

export const DEALS: Readonly<Record<string, DealFile>> = {
  "all-to-ash": ALL_TO_ASH,
  "stolen-light": STOLEN_LIGHT,
  "the-long-night": THE_LONG_NIGHT,
  "nothing-overboard": NOTHING_OVERBOARD,
  "two-moons": TWO_MOONS,
  "keep-it-lit": KEEP_IT_LIT,
};
