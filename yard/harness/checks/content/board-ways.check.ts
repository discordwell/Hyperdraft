// The ways on that the run's own board offers, read through the engine with no page (ask delve T7-pay-order;
// WORDS.md rule 8, "No screen with one choice"; BRIEF 5.24, "I don't know what the hard fight is"). `screen.harder-way`
// read both first at T7, from the recorded pages, where neither the content nor the core could be mended: delve's T7
// failed rounds 9 and 10 on a forced day's one way. Here they are the content's, held at the stages that write it
// (board-walk.ts reads the boards of whole walked runs):
//
// - **One way and nothing else** fails: a day of the lead board whose legal actions are one way on is a page with one
//   choice. The core goes straight on from such a day where the content says so (core content.ts `oneWay` "on"; a
//   run on a map goes on by its own rule), or the content leaves another way open that day.
// - **A harder fight never offered beside a plain one** fails: a game whose content has fights of the elite tier
//   offers at least one of them on a board beside a plain way, so a player can choose it.
//
// What it cannot see: a page that draws a way the board does not offer, and what the page says of each way (the screen
// checks' at T7 and after).

import type { Check, Fault, Verdict } from "../types.ts";
import { LIMITS } from "../../targets.ts";

const ROWS = ["B5.21-one-way-board", "B5.24-harder-offered"];

const RULE: Record<string, string> = {
  "120": "the act's midpoint, forced on its last free day",
  "132": "on Hard, the act's first harder fight, forced by its day",
  null: "no other lead open and no day off",
};

const check: Check = {
  id: "content.board-ways",
  rows: ROWS,
  level: "engine",
  cls: "gate",
  stages: ["T4", "T5", "A1", "A4", "F1", "F6"],
  plants: ["content.one-way-day", "content.harder-never-beside"],
  needs:
    "No day of the run's board offers one way on and nothing else: state `oneWay: \"on\"` in the content (core yard/packages/core/src/content.ts) so the run goes straight on to that fight as it goes to a boss, or keep another way open that day; and a harder fight the content has is offered on a board beside a plain way.",
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const { greedyPolicy, rand } = await import("../../../packages/sim/src/bot.ts");
    const { readBoards } = await import("./board-walk.ts");
    const r = rand(1);
    const seeds = LIMITS["board.walks"].value;
    const read = readBoards(game, seeds, (legal, state, g) => greedyPolicy(r, legal, state, g));
    const faults: Fault[] = [];
    const byRule = new Map<string, typeof read.lone>();
    for (const l of read.lone) byRule.set(String(l.rule), [...(byRule.get(String(l.rule)) ?? []), l]);
    for (const [rule, all] of byRule) {
      const l = all[0]!;
      faults.push({
        code: "content.one-way",
        path: "content",
        message: `${all.length} boards of ${read.boards} offer one way on and nothing else (${RULE[rule]}); the first: ${l.difficulty} run ${l.seed}, act ${l.act} day ${l.day}, only ${l.way}`,
        row: ROWS[0]!,
        fix: 'state oneWay: "on" in the content, so the run goes straight on to that fight from the step before as it does to a boss (the reward before it is where a client names the fight and the modules\' acts stand); or keep another way open that day',
      });
    }
    const runs = game.content.map === undefined ? `${read.runs} walked runs` : `the act maps of ${read.runs} runs`;
    const harder = Object.values(game.content.cases).filter((c) => c.tier === "elite").length;
    if (harder > 0 && read.harderBeside === 0)
      faults.push({
        code: "content.harder-unoffered",
        path: "content",
        message: `the content has ${harder} harder fights and no board of ${runs} (${read.boards} boards) offers one beside a plain way${read.harderOffered > 0 ? `: ${read.harderOffered} boards offer one alone` : ""}`,
        row: ROWS[1]!,
        fix: "let a harder fight's lead arrive while a plain one is open (its days, the act's elites), or stand a harder stop beside a plain one on the map, so a player chooses it",
      });
    const evidence = `${runs}, ${read.boards} boards: ${read.lone.length} with one way and nothing else; ${read.harderBeside} offer a harder way beside a plain one (${read.harderOffered} offer one)`;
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
