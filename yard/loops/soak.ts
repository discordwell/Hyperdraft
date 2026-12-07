// `pnpm game:soak`: the gameplay loop's slow tier, run before a step is called done (BRIEF 5.6). Owned by the gameplay
// side (README.md). With no browser, side by side:
//   - the slow tests (vitest's `soak` project, `*.soak.test.ts`): whole runs, thousands of encounters and searches,
//     and the trace gate (packages/sim/src/trace.ts), on its own 3 threads;
//   - the fire census at a small size (packages/sim/bin/coverage.ts 300 30 20): random and greedy encounters and runs
//     and T2 runs under Tier 0's deep checks; it fails on a crash, a broken invariant or a run that never ends.
//   - the harness runner's dry run (harness/test/dryrun): the stage graph walked on stubs through real lanes, every
//     failure path;
//   - the lanes and `stage end` (harness/test/stage) on scratch repositories;
//   - `advance` running every stage in its lane (harness/test/lanes-run) on scratch repositories;
//   - the reaper, the disk plan, jobs, the bench and the browser guard (harness/test/machine).
// The test steps hold the machine's worker lock (packages/lock) while they run.
// The fast tier is `pnpm game`.
//
//   pnpm game:soak [--workers N] [--tuning NAME]     (workers: the machine's fast cores less 4; at least 5 is best)
//
// --tuning plays the slow tests and the census under one of the game's named tunings (BRIEF 5.11; YARD_TUNING for the
// tests), the trace gate against that tuning's own record (packages/sim/test/trace/digest.<NAME>.txt).

import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { finish, runStep, vitest, workersOf } from "./steps.ts";
import type { Step } from "./steps.ts";

const argv = process.argv.slice(2);
const workers = workersOf(argv);
const ti = argv.indexOf("--tuning");
const tuning = ti < 0 ? undefined : argv[ti + 1];
if (ti >= 0 && (tuning === undefined || tuning.startsWith("--"))) throw new Error("--tuning needs a name");
const t0 = performance.now();
// The trace gate's own threads and the census's main thread, out of the vitest workers.
const trace = Math.max(1, Math.min(3, workers - 2));
const census = join(tmpdir(), `yard-soak-census-${process.pid}.json`);
console.log(`pnpm game:soak: ${workers} workers (tests ${Math.max(1, workers - trace - 1)}, the trace gate ${trace}, the census 1)${tuning === undefined ? "" : `, the ${tuning} tuning`}`);

const named: Record<string, string> = tuning === undefined ? {} : { YARD_TUNING: tuning };
const steps: Step[] = [
  vitest("slow tests", "soak", Math.max(1, workers - trace - 1), { YARD_TRACE_WORKERS: String(trace), ...named }, trace),
  { name: "fire census (small)", cmd: "node", args: ["packages/sim/bin/coverage.ts", "300", "30", "20", "--workers", "1", "--out", census, ...(tuning === undefined ? [] : ["--tuning", tuning])], slots: { hold: 1 } },
  // The runner's dry run (BUILD.md N1, N6): the whole stage graph with stub agents and a scripted registry, each lane
  // stage through a real lane of a scratch repository with a bare remote. About 4 minutes, the loop's longest step.
  { name: "harness dry run", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/test/dryrun/vitest.config.ts"] },
  // Lanes and `stage end` (BUILD.md N2) on scratch repositories in the OS temp folder: refusals, processes, pushes,
  // checkpoints. About 50 s, most of it git and the process scan.
  { name: "stage tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/test/stage/vitest.config.ts"] },
  // `advance` running each stage in its lane (BUILD.md N6), on scratch repositories with a bare remote: a check file
  // refused at run.stage-end, a session killed mid-lane, a late row, park and resume. About 35 s.
  { name: "lanes-run tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/test/lanes-run/vitest.config.ts"] },
  // The reaper, the disk plan, jobs, the bench and the browser guard (BUILD.md N4a), on processes and scratch
  // repositories in the OS temp folder, with a worker lock and a made-up volume of their own. About 35 s.
  { name: "machine tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/test/machine/vitest.config.ts"] },
];
const done = await Promise.all(steps.map(runStep));
rmSync(census, { force: true });
process.exit(finish("pnpm game:soak", t0, done));
