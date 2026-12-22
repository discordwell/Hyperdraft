// The game's words held to its research's list of what belongs to one work (ask T1-tools, 2026-12-10): every match
// string of `<docs>/research/belongs/*.json` found in the bible, the pack, the wiki or the client fails, with the row's
// use instead. And its names held to the titles of the works its research says it must not take (ask T2-entry-titles,
// 2026-12-10): every name of the manifest, the bible, the pack or the client that equals a title of
// `<docs>/research/titles/*.json` fails, with where the title is from. A gate at the integration, the one stage that
// holds the finished game's words at one head; before it, `research.names-list` lists the same hits and blocks nothing
// (run.ts says why). A game's rows that name this check as their holder are held by it (Check.gameRows): the harness
// names no game.

import type { Check } from "../types.ts";
import { listVerdict } from "./run.ts";

const check: Check = {
  id: "research.names",
  rows: [],
  gameRows: true,
  level: "data",
  cls: "gate",
  side: { is: "advice", why: "a name; he wants no gate over names (BRIEF 5.48)" },
  stages: ["F6"],
  plants: ["research.listed-name", "research.titled-name"],
  run: (game, ctx) => listVerdict("names", check, ctx, true, game),
};

export default check;
