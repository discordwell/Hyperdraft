// The game's words held to its research's list of what belongs to one work (ask T1-tools, 2026-12-10): every match
// string of `<docs>/research/belongs/*.json` found in the bible, the pack, the wiki or the client fails, with the row's
// use instead. A gate at the integration, the one stage that holds the finished game's words at one head; before it,
// `research.names-list` lists the same hits and blocks nothing (run.ts says why). A game's rows that name this check as
// their holder are held by it (Check.gameRows): the harness names no game.

import type { Check } from "../types.ts";
import { listVerdict } from "./run.ts";

const check: Check = {
  id: "research.names",
  rows: [],
  gameRows: true,
  level: "data",
  cls: "gate",
  stages: ["F6"],
  plants: ["research.listed-name"],
  run: (_game, ctx) => listVerdict("names", check, ctx, true),
};

export default check;
