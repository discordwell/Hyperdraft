import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { tmpTest } from "./packages/tmp/src/vitest.ts";

// The test tiers (loops-game, 2026-12-05; L1, 2026-12-07; loops/README.md):
//   fast  the gameplay packages' fast tests, each game's own (games/<id>/test, where `pnpm yard new` puts the scaffold
//         pack's) and the loops' own (loops/*.test.ts), which `pnpm game` runs after every change (`--project
//         'game*'`): `game`, whose files share a worker, and `game-isolated`, the files that mock a module, each in a
//         worker of its own. A test tagged `sweep` is skipped there.
//   slow  their slow tests (`*.soak.test.ts`: whole runs, thousands of encounters, the trace gate), which `pnpm
//         game:soak` runs before a step is called done: `soak`, `soak-trace` (the files that start the trace gate's
//         threads) and `sweeps` (the tagged tests); `lab-soak`, the strategy lab's acceptance, with `--lab`.
//   client the client's tests (`pnpm client:test`), the graphics side's.
// A test that plays runs carries its own timeout; the tiers' defaults are long so that a loaded machine slows a test
// and never fails it (a worker shared by a dozen builders takes six times as long as an idle one). Which file goes where is read from the files themselves, so a new file needs no line here.
const YARD = fileURLToPath(new URL(".", import.meta.url));
const GAMEPLAY = ["core", "mechanics", "content-noir", "content-plant", "content-probe", "protocol", "sim", "discover", "players", "wiki", "lint", "lookback", "lock", "tmp", "run", "count"];
const FAST = [...GAMEPLAY.map((p) => `packages/${p}/test/**/*.test.ts`), "games/*/test/**/*.test.ts", "loops/*.test.ts"];
const read = (f: string): string => readFileSync(join(YARD, f), "utf8");

// Slow files that keep a fast name: none. fight-log.test.ts, which plays 9 whole T2 runs (40 s), was one until the
// retune merged; it is `fight-log-runs.soak.test.ts` now (L2, 2026-12-08). The fight log's fast sample is
// players.test.ts and run-policy.test.ts, which book whole greedy runs through it.
const SLOW_BY_NAME: string[] = [];

// Without isolation a worker evaluates the engine, the content and the sim once for all its files, where an isolated
// file evaluates them again. A file that mocks a module (vi.mock) cannot share them: the module it mocks is already
// loaded, and its mock would reach the files after it. So each of those runs isolated and every other fast file shares;
// `loops/shared-worker.ts` fails a shared file that leaves the process's environment changed.
const fastFiles = globSync(FAST, { cwd: YARD }).filter((f) => !f.endsWith(".soak.test.ts") && !SLOW_BY_NAME.includes(f));
const MOCKS = fastFiles.filter((f) => /\bvi\.(?:do)?[mM]ock\(/.test(read(f))).sort();

// A sweep is one test of a fast file that checks the whole content or many runs, where the file's other tests are its
// fast sample: lints.test.ts' fast fills over every case version, content.test.ts' lint 6 over the whole content's run
// model. A test can also run twice in its file, on the whole input as a sweep and on a small one as its sample (L2,
// 2026-12-08: damage-census, behaviour-digest, spread, elite-take). It carries the `sweep` tag; `pnpm game` skips it
// (`--tags-filter '!sweep'`) and `pnpm game:soak` runs it (`sweeps`, with `--tags-filter sweep`). Its work must be
// inside the test: a tag cannot skip a describe body.
const SWEEPS = fastFiles.filter((f) => /tags: \[[^\]]*"sweep"/.test(read(f))).sort();

// The slow files, in three steps of `pnpm game:soak`. The strategy lab's acceptance (lab passes on the planted and probe
// games, 20 to 40 minutes at 2 workers) fits no 6-minute soak: `--lab` adds it. The files that start the trace gate's
// threads (YARD_TRACE_WORKERS) hold those slots only while they run, apart from the rest.
const LAB_SOAK = globSync("packages/discover/test/**/*.soak.test.ts", { cwd: YARD }).sort();
const soakFiles = [...globSync([...GAMEPLAY.map((p) => `packages/${p}/test/**/*.soak.test.ts`), "games/*/test/**/*.soak.test.ts"], { cwd: YARD }), ...SLOW_BY_NAME].filter((f) => !LAB_SOAK.includes(f));
const SOAK_TRACE = soakFiles.filter((f) => read(f).includes("YARD_TRACE_WORKERS")).sort();
const SOAK = soakFiles.filter((f) => !SOAK_TRACE.includes(f)).sort();

export default defineConfig({
  test: {
    globalSetup: tmpTest.globalSetup,
    tags: [{ name: "sweep", description: "a check over the whole content or many runs, whose file holds its fast sample: pnpm game:soak runs it, pnpm game skips it" }],
    projects: [
      {
        test: {
          name: "game",
          include: FAST,
          exclude: ["**/*.soak.test.ts", "**/node_modules/**", ...SLOW_BY_NAME, ...MOCKS],
          isolate: false,
          setupFiles: ["loops/shared-worker.ts", ...tmpTest.setupFiles],
          testTimeout: 600_000,
        },
      },
      { test: { name: "game-isolated", setupFiles: tmpTest.setupFiles, include: MOCKS, testTimeout: 600_000 } },
      { test: { name: "soak", setupFiles: tmpTest.setupFiles, include: SOAK, testTimeout: 600_000 } },
      { test: { name: "soak-trace", setupFiles: tmpTest.setupFiles, include: SOAK_TRACE, testTimeout: 1_200_000 } },
      { test: { name: "sweeps", setupFiles: tmpTest.setupFiles, include: SWEEPS, testTimeout: 600_000 } },
      { test: { name: "lab-soak", setupFiles: tmpTest.setupFiles, include: LAB_SOAK, testTimeout: 600_000 } },
      { test: { name: "client", setupFiles: tmpTest.setupFiles, include: ["packages/client/test/**/*.test.ts"], testTimeout: 600_000 } },
    ],
  },
});
