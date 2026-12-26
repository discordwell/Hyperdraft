// `pnpm game:soak`: the gameplay loop's slow tier, run before a step is called done (BRIEF 5.6). Owned by the gameplay
// side (README.md). With no browser, side by side:
//   - the slow tests (vitest's `soak` project: `*.soak.test.ts` and the slow files that keep a fast name): whole runs,
//     thousands of encounters and searches;
//   - the fire census at a small size (packages/sim/bin/coverage.ts 300 30 20): random and greedy encounters and runs
//     and T2 runs under Tier 0's deep checks; it fails on a crash, a broken invariant or a run that never ends; then, on
//     its slot, the sweeps (`sweeps` with `--tags-filter sweep`): the tests over the whole content whose sample is
//     `pnpm game`'s;
//   - the harness's slower tests (harness/test/machine): the bench, the disk floor, `playable` on a stub game, and the
//     touch walk's page code.
// The test steps hold the machine's worker lock (packages/lock) while they run.
// The fast tier is `pnpm game`.
//
//   pnpm game:soak [--workers N] [--game ID] [--tuning NAME]     (default: the machine's fast cores less 4, 6
//                                                         minutes needs about 8; the game four-dollars, read once and
//                                                         handed to the census)
//
// --tuning plays the slow tests and the census under one of the game's named tunings (BRIEF 5.11; YARD_TUNING for the tests).

import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { finish, loopGame, rerunTimeouts, runStep, vitest, workersOf } from "./steps.ts";
import type { Done, Step } from "./steps.ts";

const argv = process.argv.slice(2);
const game = loopGame(argv);
const workers = workersOf(argv);
const ti = argv.indexOf("--tuning");
const tuning = ti < 0 ? undefined : argv[ti + 1];
if (ti >= 0 && (tuning === undefined || tuning.startsWith("--"))) throw new Error("--tuning needs a name");
const t0 = performance.now();
// One slot for the census and then the sweeps, the rest for the slow tests.
const tests = Math.max(1, workers - 1);
const census = join(tmpdir(), `yard-soak-census-${process.pid}.json`);
console.log(`pnpm game:soak: ${game.id}, ${workers} workers (slow tests ${tests}, the census and then the sweeps 1)${tuning === undefined ? "" : `, the ${tuning} tuning`}`);

const withArgs = (s: Step, ...more: string[]): Step => ({ ...s, args: [...s.args, ...more] });

const named: Record<string, string> = tuning === undefined ? {} : { YARD_TUNING: tuning };
const steps: Step[] = [
  vitest("slow tests", "soak", tests, named),
  // On processes and scratch repositories in the OS temp folder, with a worker lock of their own.
  { name: "machine tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/test/machine/vitest.config.ts"] },
];
const censusStep: Step = { name: "fire census (small)", cmd: "node", args: ["packages/sim/bin/coverage.ts", "300", "30", "20", "--workers", "1", "--out", census, "--game", game.id, ...(tuning === undefined ? [] : ["--tuning", tuning])], slots: { hold: 1 } };
const sweeps = withArgs(vitest("sweeps", "sweeps", 1), "--tags-filter", "sweep", "--passWithNoTests");
const censusThenSweeps = runStep(censusStep).then(async (c): Promise<Done[]> => [c, await runStep(sweeps)]);
const done = (await Promise.all([...steps.map(runStep), censusThenSweeps])).flat();
rmSync(census, { force: true });
process.exit(finish("pnpm game:soak", t0, await rerunTimeouts(done)));
