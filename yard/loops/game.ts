// `pnpm game`: the gameplay loop, run after every change (BRIEF 5.6). Owned by the gameplay side (README.md). With no
// browser and without building or testing the client, side by side:
//   - typechecks the gameplay packages, their tests and bins, and the loops, and compiles the client against them
//     (tsc -p packages/client: the contract check, so a protocol change never leaves the trunk uncompiled);
//   - runs the fast tests of the gameplay packages (vitest's `game` project): the engine, the content and every
//     content lint, the rules' examples, the text game, the simulated players' and the sims' unit tests;
//   - checks the rules' text (wiki:check).
//   - runs the harness's fast checks: the ledger as a test, its own tests, the screen checks' and the art check's.
// The slow tests that play whole runs are `pnpm game:soak`.
//
//   pnpm game [--workers N] [--game ID]     (default: the machine's fast cores less 4; the game four-dollars)
//
// --game is read once, here, and handed to the steps that read a game. A step that needs a part the game does not
// have (a wiki) is listed as not run; the game's pack is always typechecked (steps.ts forGame).

import { YARD, finish, forGame, loopGame, runStep, tsc, vitest, workersOf } from "./steps.ts";
import type { Step } from "./steps.ts";

const argv = process.argv.slice(2);
const game = loopGame(argv);
const workers = workersOf(argv);
const t0 = performance.now();
console.log(`pnpm game: ${game.id} in ${YARD} on ${workers} workers`);

const steps: Step[] = [
  vitest("fast tests", "game", Math.max(1, workers - 1)),
  { name: "wiki:check", cmd: "node", args: ["packages/wiki/bin/check.ts", "--game", game.id], needs: "wiki" },
  // The run log's server (tools/play-server, BRIEF 5.13): its handler is the hosted site's too.
  { name: "play-server tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "tools/play-server/vitest.config.ts"] },
  tsc("tools/play-server"),
  ...["core", "mechanics", "content-noir", "content-anchor", "content-plant", "content-probe", "protocol", "sim", "discover", "players", "wiki", "lock"].map((p) => tsc(`packages/${p}`)),
  tsc("tsconfig.test.json"),
  tsc("loops"),
  // The harness (docs/yard/harness/BUILD.md H1): the ledger as a test (DESIGN 3.8), its own tests, its types.
  { name: "yard ledger check", cmd: "node", args: ["harness/bin/yard.ts", "ledger", "check"] },
  { name: "harness tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/test/vitest.config.ts"] },
  tsc("harness"),
  // The nine stage shapes, generated briefs and the late notes (BUILD.md N3): the shape check, every seat's brief,
  // the red rule, and `advance` with a stage killed mid-run and revived by the skill's own script. About 2 s.
  { name: "harness shapes and briefs", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/brief/test/vitest.config.ts"] },
  // Intake, the stop page and the restart job (BUILD.md N5): the four messages of DESIGN 1.5 with a recorded judge, a
  // stop page from a run folder, a restart tick against a stand-in session. No browser, no model call. About 3 s.
  { name: "intake, stop page, restart job", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/intake/test/vitest.config.ts"] },
  // The standing screen checks on frame facts and the readers' cache (BUILD.md S2); no browser, no model call.
  { name: "screen check tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/checks/screen/test/vitest.config.ts"] },
  // `art check` (BUILD.md M1): its rules and measure.py on controls it draws (python3 with numpy, scipy and Pillow).
  // The tests on the first game's pictures run only when YARD_ART_RUNS names its art run.
  { name: "art check tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "tools/art/check/vitest.config.ts"] },
  tsc("tools/art/check"),
  { ...tsc("packages/client"), name: "tsc packages/client (the contract)" },
];
process.exit(finish("pnpm game", t0, await Promise.all(forGame(steps, game).map(runStep))));
