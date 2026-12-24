// Delve's deals (packages/core/src/deals.ts): Wren's wagers with the King Under, each a gift with a catch that a run on
// Hard plays under from start to end. One file a deal, named by its file (`double-or-nothing.ts` is "double-or-nothing"), in
// the order they are offered in.
//
// To add one: write `<id>.ts` with its `name`, its `face` (the gift and the catch, 35 words at most; every page reads it
// from there), what it `sets` in the pack and what it `leaves` out of every offer, and list it here. Where a deal is a
// rule and not a number, the mechanic that keeps the rule asks `playsDeal(game, "<id>")`. test/deals.test.ts holds the
// folder, the list and the flags to it.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { BORROW_WHAT_YOU_LIKE } from "./borrow-what-you-like.ts";
import { DOUBLE_OR_NOTHING } from "./double-or-nothing.ts";
import { JUST_THE_ONE } from "./just-the-one.ts";
import { PASS_IT_DOWN } from "./pass-it-down.ts";
import { STOP_HITTING_YOURSELF } from "./stop-hitting-yourself.ts";
import { YOU_BROKE_IT } from "./you-broke-it.ts";

export const DEALS: Readonly<Record<string, DealFile>> = {
  "double-or-nothing": DOUBLE_OR_NOTHING,
  "borrow-what-you-like": BORROW_WHAT_YOU_LIKE,
  "you-broke-it": YOU_BROKE_IT,
  "pass-it-down": PASS_IT_DOWN,
  "just-the-one": JUST_THE_ONE,
  "stop-hitting-yourself": STOP_HITTING_YOURSELF,
};
