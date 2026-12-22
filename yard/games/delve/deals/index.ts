// Delve's deals (packages/core/src/deals.ts): Wren's wagers with the King Under, each a gift with a catch that a run on
// Hard plays under from start to end. One file a deal, named by its file (`the-kings-purse.ts` is "the-kings-purse"), in
// the order they are offered in.
//
// To add one: write `<id>.ts` with its `name`, its `face` (the gift and the catch, 35 words at most; every page reads it
// from there) and what it `sets` in the pack, and list it here. Where a deal is a rule and not a number, the mechanic
// that keeps the rule asks `playsDeal(game, "<id>")`. test/deals.test.ts holds the folder, the list and the flags to it.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { THE_KINGS_PURSE } from "./the-kings-purse.ts";
import { THREE_LAMPSTONES } from "./three-lampstones.ts";

export const DEALS: Readonly<Record<string, DealFile>> = {
  "three-lampstones": THREE_LAMPSTONES,
  "the-kings-purse": THE_KINGS_PURSE,
};
