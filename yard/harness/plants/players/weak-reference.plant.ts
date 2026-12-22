// DESIGN 10, row 1: "The reference player is weak and every band is green." C0 is where a weak reference shows first:
// a person gets further on the same start. Planted: the reference rung is the random bot, and one person's run is on
// disk, the greedy bot's play recorded as a person's on Hard. `players.c0` must list the run as further than the
// reference. Robust to any retune: the random bot dies within days on any content the greedy bot can play.

import type { C0Ctx } from "../../checks/players/c0.check.ts";
import type { Plant } from "../../checks/types.ts";

const SEED = 1_000_003;
const RUN = "r-plant-weak-reference";

const plant: Plant = {
  id: "players.weak-reference",
  rows: ["B5.13-beat"],
  what: "the reference rung is the random bot, beside one person's run on Hard (the greedy bot's play recorded as a person's); C0 must list the run as further than the reference",
  async make(game, ctx) {
    const { mkdirSync, rmSync, writeFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const sim = await import("../../../packages/sim/src/index.ts");
    const { assembleLog, runLogText } = await import("../../../packages/protocol/src/index.ts");
    const dir = join(ctx.root, "loops", ".cache", "plants", plant.id);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const rec = sim.harnessRecorder(game, SEED, { difficulty: "hard" }, { kind: "human" }, { commit: "plant", runId: RUN, playerId: "p-plant-0000" });
    sim.playMeasuredRun(game, SEED, new sim.SearchBot(game, sim.defaultsFor(game), true), sim.newStats(), { ...sim.RUN_DEFAULTS, difficulty: "hard", onStep: rec.onStep });
    const lines = rec.finish();
    if (lines === null) throw new Error("the planted run took no action");
    writeFileSync(join(dir, `${RUN}.jsonl`), runLogText(assembleLog(lines)));
    const planted: C0Ctx = { ...ctx, plant: plant.id, humanRuns: [dir], players: ["random"] };
    return { game, ctx: planted };
  },
};

export default plant;
