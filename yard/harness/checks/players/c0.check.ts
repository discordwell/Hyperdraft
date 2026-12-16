// C0, outcome against people (DESIGN 4.4, 4.6; BUILD.md Q5). Each player plays the start of every person's run on
// disk (the same game, seed and setup), and its rate of reaching each act's boss is set beside the people's. A census:
// it lists each run where a person got further than a player, and nothing else is done with the list. Under
// `cert.c0-runs` runs its reading is "n = k, not a measurement" and moves no flag (C0 as a gate is among the cuts,
// DESIGN 12, BC 6). `yard owner-runs` prints the same reading with the rest of what the runs say.

import type { Check, Ctx } from "../types.ts";

/** What C0 reads beyond the context: the folders people's runs are in, and the players (the reference first). A plant replaces them. */
export type C0Ctx = Ctx & { readonly humanRuns?: readonly string[]; readonly players?: readonly string[] };

/** The reference until Q4b's ladder names one: the shipped strongest preset. */
const REFERENCE = "expert";

const check: Check = {
  id: "players.c0",
  rows: ["B5.13-beat"],
  level: "reference",
  cls: "advisory",
  holds: { stage: false, why: "a list" },
  stages: ["T8", "A5", "J2", "F2", "F8"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  plants: ["players.weak-reference"],
  async run(game, ctx) {
    const { join } = await import("node:path");
    const { c0Of, certGap, humanRunFolders, loadHumanRuns, playerOf } = await import("../../cmd/owner-runs.ts");
    const c = ctx as C0Ctx;
    const found = await loadHumanRuns(game, ctx.root, c.humanRuns ?? humanRunFolders(ctx.root));
    const players = await Promise.all((c.players ?? [REFERENCE]).map((p) => playerOf(game, p)));
    const runs = found.runs.map((r) => r.run);
    const { c0 } = await c0Of(runs, players, certGap(join(ctx.root, "runs"), ctx.gameId));
    const entries = c0.ahead.map((a) => ({ path: `${a.run}: further than ${a.player} on its start (${a.human.result}, act ${a.human.act} day ${a.human.day}; ${a.player} ${a.bot.result}, act ${a.bot.act} day ${a.bot.day})` }));
    const bosses = c0.acts.map((act, i) => `act ${act}'s boss: ${Object.entries(c0.bosses).map(([who, xs]) => `${who} ${xs[i]!.reached} of ${c0.n}`).join(", ")}`);
    const refused = found.refused.length === 0 ? "" : `; ${found.refused.length} refused (a build this checkout cannot replay)`;
    const difficulties = [...new Set(runs.map((r) => r.log.header.setup.difficulty))];
    return {
      check: check.id,
      // An advisory check lists and blocks nothing; it is not `pass` while its list has entries, so a plant shows.
      state: entries.length === 0 ? "pass" : "fail",
      examined: c0.n,
      stamp: {
        ...ctx.stamp,
        player: players.map((p) => p.name).join(","),
        difficulty: difficulties.join(",") || "none",
        seeds: runs.map((r) => r.log.header.setup.seed).join(",") || "none",
      },
      entries,
      evidence: `${c0.why}${refused}${bosses.length > 0 ? `; ${bosses.join("; ")}` : ""}`,
    };
  },
};

export default check;
