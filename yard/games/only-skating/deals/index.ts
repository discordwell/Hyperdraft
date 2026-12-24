// The boards Wheels lends out (packages/core/src/deals.ts): each a gift with a catch that a run on Hard plays by from
// start to end. One file a board, named by its file (`hold-it.ts` is "hold-it"), in the order she offers them.
//
// To add one: write `<id>.ts` with its `name`, its `face` (every page says the board in these words), what it `sets` in the
// pack and what it `leaves` out of every offer, and list it here; draw it in client/skin/boards.tsx. Where a board is a rule and
// not a number, mechanics/line/boards.ts asks `playsDeal(game, "<id>")`. test/boards.test.ts holds them to it.

import type { Content, DealFile } from "../../../packages/core/src/index.ts";
import { allTheSkin } from "./all-the-skin.ts";
import { encore } from "./encore.ts";
import { EVERYTHING_MUST_GO } from "./everything-must-go.ts";
import { HOLD_IT } from "./hold-it.ts";
import { NO } from "./no.ts";
import { ONE_TRICK_PONY } from "./one-trick-pony.ts";
import { theSameTen } from "./the-same-ten.ts";

export const boards = (base: Content): Readonly<Record<string, DealFile>> => ({
  "hold-it": HOLD_IT,
  no: NO,
  "everything-must-go": EVERYTHING_MUST_GO,
  encore: encore(base),
  "all-the-skin": allTheSkin(base),
  "the-same-ten": theSameTen(base),
  "one-trick-pony": ONE_TRICK_PONY,
});
