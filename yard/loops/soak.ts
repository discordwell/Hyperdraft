// `pnpm game:soak`: the gameplay loop's slow tier, run before a step is called done (BRIEF 5.6). Owned by the gameplay
// side (README.md). With no browser, side by side:
//   - the slow tests (vitest's `soak` project: `*.soak.test.ts` and the slow files that keep a fast name): whole runs,
//     thousands of encounters and searches;
//   - the trace gate (packages/sim/src/trace.ts) and the behaviour digest over its items (the `soak-trace` project, the
//     files that start YARD_TRACE_WORKERS threads), holding those threads' slots only while they run;
//   - the fire census at a small size (packages/sim/bin/coverage.ts 300 30 20): random and greedy encounters and runs
//     and T2 runs under Tier 0's deep checks; it fails on a crash, a broken invariant or a run that never ends; then, on
//     its slot, the sweeps (`sweeps` with `--tags-filter sweep`): the tests over the whole content whose sample is
//     `pnpm game`'s;
//   - the harness runner's dry run (harness/test/dryrun): the stage graph walked on stubs through real lanes, every
//     failure path;
//   - the lanes and `stage end` (harness/test/stage) on scratch repositories;
//   - `advance` running every stage in its lane (harness/test/lanes-run) on scratch repositories;
//   - the reaper, the disk plan, jobs, the bench and the browser guard (harness/test/machine).
// With --lab, also the strategy lab's acceptance (`lab-soak`: discover's `*.soak.test.ts`, lab passes on the planted
// and probe games at 2 workers each, 20 to 40 minutes), after a change to the lab, the pilots or the sim's search, and
// before a review stop. No 6-minute soak holds it (L1, 2026-12-07).
// The test steps hold the machine's worker lock (packages/lock) while they run.
// The fast tier is `pnpm game`.
//
//   pnpm game:soak [--workers N] [--lab] [--game ID] [--tuning NAME]     (default: the machine's fast cores less 4, 6
//                                                         minutes needs about 8; the game four-dollars, read once and
//                                                         handed to the census)
//
// --tuning plays the slow tests, the trace gate and the census under one of the game's named tunings (BRIEF 5.11;
// YARD_TUNING for the tests), the trace gate against that tuning's own record (packages/sim/test/trace/digest.<NAME>.txt).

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
const lab = argv.includes("--lab");
const t0 = performance.now();
// One slot for the census and then the sweeps; of the rest, the trace gate's threads take half, rounded down (1 of 3 on
// 4 workers, 3 of 7 on 8): its two files were about 570 of the slow work's 1420 thread-seconds (L1, 2026-12-07).
const trace = Math.max(1, Math.min(3, Math.floor((workers - 1) / 2)));
const tests = Math.max(1, workers - 1 - trace);
const census = join(tmpdir(), `yard-soak-census-${process.pid}.json`);
console.log(`pnpm game:soak: ${game.id}, ${workers} workers (slow tests ${tests}, the trace gate ${trace}, the census and then the sweeps 1)${lab ? ", and the lab's acceptance 2 more" : ""}${tuning === undefined ? "" : `, the ${tuning} tuning`}`);

const withArgs = (s: Step, ...more: string[]): Step => ({ ...s, args: [...s.args, ...more] });

const named: Record<string, string> = tuning === undefined ? {} : { YARD_TUNING: tuning };
const steps: Step[] = [
  vitest("slow tests", "soak", tests, named),
  // One vitest worker, idle while its file's threads play: the step holds the threads' slots.
  withArgs(vitest("trace gate", "soak-trace", 1, { YARD_TRACE_WORKERS: String(trace), ...named }, trace - 1), "--passWithNoTests"),
  // The runner's dry run (BUILD.md N1, N6): the whole stage graph with stub agents and a scripted registry, each lane
  // stage through a real lane of a scratch repository with a bare remote. About 4 minutes, the loop's longest step.
  { name: "harness dry run", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/test/dryrun/vitest.config.ts"] },
  // Lanes and `stage end` (BUILD.md N2) on scratch repositories in the OS temp folder: refusals, processes, pushes,
  // checkpoints. About 50 s, most of it git and the process scan.
  { name: "stage tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/test/stage/vitest.config.ts"] },
  // `advance` running each stage in its lane (BUILD.md N6), on scratch repositories with a bare remote: what holds
  // a landing and what does not, a landed commit's reading, a session killed mid-lane, a late row, park and resume. About
  // 20 minutes.
  { name: "lanes-run tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/test/lanes-run/vitest.config.ts"] },
  // The reaper, the disk plan, jobs, the bench and the browser guard (BUILD.md N4a), on processes and scratch
  // repositories in the OS temp folder, with a worker lock and a made-up volume of their own. About 35 s.
  { name: "machine tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/test/machine/vitest.config.ts"] },
  // Each lab pass starts 2 workers under the step's lease.
  ...(lab ? [vitest("lab acceptance", "lab-soak", 1, {}, 2)] : []),
];
const censusStep: Step = { name: "fire census (small)", cmd: "node", args: ["packages/sim/bin/coverage.ts", "300", "30", "20", "--workers", "1", "--out", census, "--game", game.id, ...(tuning === undefined ? [] : ["--tuning", tuning])], slots: { hold: 1 } };
const sweeps = withArgs(vitest("sweeps", "sweeps", 1), "--tags-filter", "sweep", "--passWithNoTests");
const censusThenSweeps = runStep(censusStep).then(async (c): Promise<Done[]> => [c, await runStep(sweeps)]);
const done = (await Promise.all([...steps.map(runStep), censusThenSweeps])).flat();
rmSync(census, { force: true });
process.exit(finish("pnpm game:soak", t0, await rerunTimeouts(done)));
