// How much a planned route beats a random one for a player, on a game travelled on a map (src/route-gain.ts): the
// same seeds played twice, once with the route the bot plans and once at random, paired by seed.
//
//   pnpm sim:route-gain --game ID [--skill expert] [--runs N] [--seeds dev|confirm] [--hard] [--workers N] [--out PATH]
//
// Every other flag is the sim's (src/cli.ts); the reference player of a game with its fitted run policy is
// `--bot t2 --policy <the game's players/run-policy.json>`, as the ladder's reference rung (harness/jobs/ladder.ts).
// It writes `runs/<game>/lab/route-gain.json` (or --out): the result the band `content.route-gain` reads, with every
// run of both arms beside it.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { contentHash } from "@yard/core";
import { loadGame } from "../src/task.ts";
import type { RouteGainMeasured, RunRow, Task, TaskResult } from "../src/index.ts";
import { chunk, describeSpec, formatRouteGain, parseFlags, routeGain, runPool, runTask, seedsOf } from "../src/index.ts";

const flags = parseFlags(process.argv.slice(2));
const game = await loadGame(flags.game);
if (game.content.map === undefined) {
  console.log(`${flags.gameId} is not travelled on a map: there is no route to plan`);
  process.exit(0);
}
const seeds = seedsOf(flags.pool, flags.runs, flags.from);
const arm = (route: boolean): Task[] =>
  chunk(seeds, flags.taskSize).map((s) => ({ game: flags.game, spec: route ? { ...flags.spec, route: { salt: flags.spec.spread?.salt ?? flags.spec.fallible?.salt ?? 17 } } : flags.spec, seeds: s, difficulty: flags.difficulty, overrides: flags.overrides, tier0: flags.tier0 }));
const play = async (tasks: Task[]): Promise<RunRow[]> => {
  const results: (TaskResult | undefined)[] = flags.workers === 0 ? await Promise.all(tasks.map(runTask)) : await runPool(tasks, flags.workers, () => {});
  return results.flatMap((r) => r?.rows ?? []);
};

const t0 = performance.now();
const planned = await play(arm(false));
const random = await play(arm(true));
const g = routeGain(planned, random);
const label = `${describeSpec(flags)} on ${flags.pool}[${flags.from}..${flags.from + flags.runs})${flags.difficulty === "hard" ? ", hard" : ""}`;
console.log(formatRouteGain(g, label));
console.log(`wall ${((performance.now() - t0) / 1000).toFixed(1)} s`);
const out = resolve(flags.out ?? join("runs", flags.gameId, "lab", "route-gain.json"));
const measured: RouteGainMeasured = { tool: "sim:route-gain", game: flags.gameId, contentHash: contentHash(game.content), difficulty: flags.difficulty, player: describeSpec(flags), seeds: `${flags.pool}[${flags.from}..${flags.from + flags.runs})`, gain: g };
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ ...measured, label, planned, random }, null, 1));
console.log(`JSON: ${out}`);
