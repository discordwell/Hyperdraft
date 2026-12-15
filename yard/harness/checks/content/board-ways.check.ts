// The ways on that the run's own board offers, read through the engine with no page (ask delve T7-pay-order; BRIEF 5.24,
// "I don't know what the hard fight is"). `screen.harder-way` read it first at T7, from the recorded pages, where neither
// the content nor the core could be mended. Here it is the content's, held at the stages that write it (board-walk.ts
// reads the boards of whole walked runs):
//
// - **A harder fight never offered beside a plain one** fails: a game whose content has fights of the elite tier
//   offers at least one of them on a board beside a plain way, so a player can choose it.
// - **One way on is fine** (BRIEF 5.46, LN379, the owner 2026-12-14: "One way on is fine. Look at the Slay the Spire
//   maps. Often you make a choice and that locks you in for a little bit."): a day or a stretch of a map that offers one
//   way on is counted and named in the evidence, and fails nothing. Before 2026-12-14 such a day failed here (row
//   B5.21-one-way-board), and the second game's T7 failed two rounds on a forced day's one way. What stays a fault is a
//   page that draws a single option as if it were a choice, which the screen reads (`screen.harder-way`).
//
// What it cannot see: a page that draws a way the board does not offer, and what the page says of each way (the screen
// checks' at T7 and after).

import type { Check, Fault, Verdict } from "../types.ts";
import { LIMITS } from "../../targets.ts";

const ROW = "B5.24-harder-offered";

const check: Check = {
  id: "content.board-ways",
  rows: [ROW],
  level: "engine",
  cls: "gate",
  holds: { stage: false, why: "a harder fight not offered; a way on remains" },
  stages: ["T4", "T5", "A1", "A4", "F1", "F6"],
  plants: ["content.harder-never-beside"],
  needs: "A harder fight the content has is offered on a board of the run beside a plain way. A day or a stretch with one way on is fine (LN379).",
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const { greedyPolicy, rand } = await import("../../../packages/sim/src/bot.ts");
    const { readBoards } = await import("./board-walk.ts");
    const r = rand(1);
    const seeds = LIMITS["board.walks"].value;
    const read = readBoards(game, seeds, (legal, state, g) => greedyPolicy(r, legal, state, g));
    const faults: Fault[] = [];
    const runs = game.content.map === undefined ? `${read.runs} walked runs` : `the act maps of ${read.runs} runs`;
    const harder = Object.values(game.content.cases).filter((c) => c.tier === "elite").length;
    if (harder > 0 && read.harderBeside === 0)
      faults.push({
        code: "content.harder-unoffered",
        path: "content",
        message: `the content has ${harder} harder fights and no board of ${runs} (${read.boards} boards) offers one beside a plain way${read.harderOffered > 0 ? `: ${read.harderOffered} boards offer one alone` : ""}`,
        row: ROW,
        fix: "let a harder fight's lead arrive while a plain one is open (its days, the act's elites), or stand a harder stop beside a plain one on the map, so a player chooses it",
      });
    const first = read.lone[0];
    const evidence = `${runs}, ${read.boards} boards: ${read.harderBeside} offer a harder way beside a plain one (${read.harderOffered} offer one); ${read.lone.length} offer one way on and nothing else, which is fine (LN379)${first === undefined ? "" : `, the first ${first.difficulty} run ${first.seed}, act ${first.act} day ${first.day}, only ${first.way}`}`;
    return {
      check: check.id,
      state: faults.length > 0 || read.boards < 1 ? "fail" : "pass",
      examined: read.boards,
      stamp: { ...ctx.stamp, player: "greedy, the midpoint and harder fights put off, health topped up", difficulty: "both", acts: "all", seeds: `${seeds} a difficulty` },
      faults,
      evidence,
    };
  },
};

export default check;
