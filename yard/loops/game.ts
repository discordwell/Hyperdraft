// `pnpm game`: the gameplay loop, run after every change (BRIEF 5.6). Owned by the gameplay side (README.md). With no
// browser and without building or testing the client, side by side:
//   - typechecks the gameplay packages, their tests and bins, and the loops, and compiles the client against them
//     (tsc -p packages/client: the contract check, so a protocol change never leaves the trunk uncompiled);
//   - runs the fast tests of the gameplay packages (vitest's `game` and `game-isolated` projects): the engine, the
//     content and every content lint, the rules' examples, the text game, the simulated players' and the sims' unit
//     tests, and the rules' text (packages/wiki/test/build.test.ts builds the first game's wiki with every check);
//   - runs the harness's fast checks: the ledger as a test, its own tests, the screen checks' and the art check's;
//   - runs the art tool's and the audio report's tests, and the game's own art and audio tables' where it has them;
//   - for a game whose client the shell draws, that client's types and unit tests (games/<id>/client);
//   - for a game whose manifest names a wiki, that wiki's check (`pnpm wiki:check --game <id>`: built in memory from the
//     game's wiki module with every check of its build); a game with none lists the step as not run.
// The slow tests that play whole runs, and the sweeps whose samples run here, are `pnpm game:soak`. Its budget is 120 s
// (DESIGN 2.5): 62 s on 4 workers at ordinary load, from 117 s before L1 (2026-12-07); the retune's tests took it to
// 198 s, and L2 back to 66 to 68 s on four-dollars and 65 to 67 s on delve (2026-12-08, notes/harness-L2.notes.md).
//
//   pnpm game [--workers N] [--game ID] [--rerun-failed-alone] [--stage-changed FILE]
//                                           (default: the machine's fast cores less 4; the game four-dollars. A failed
//                                           step is run again alone when its failures are all timeouts; with the flag,
//                                           whatever they are: yard new's proof, steps.ts rerunFailures; with
//                                           --stage-changed, a stage's end: a crashed test worker, or a failing file
//                                           the stage did not change (FILE lists the stage's changed paths, one a line),
//                                           is run again alone, and exit 75 says the machine alone failed it)
//
// --game is read once, here, and handed to the steps that read a game. A step that needs a part the game does not
// have is listed as not run; the game's pack is always typechecked (steps.ts forGame).

import type { Manifest } from "../packages/core/node/manifest.ts";
import { readFileSync } from "node:fs";
import { YARD, clientSteps, finish, forGame, gameTableSteps, loopGame, rerunFailures, rerunTimeouts, rerunUnderLoad, runStep, tsc, vitest, workersOf } from "./steps.ts";
import type { Step } from "./steps.ts";

const withArgs = (s: Step, ...more: string[]): Step => ({ ...s, args: [...s.args, ...more] });

/** Every step `pnpm game` lists for a game on `workers` workers, before forGame drops those whose part the game lacks. */
export function gameSteps(game: Manifest, workers: number): Step[] {
  return [
    // Both fast projects: `game`, whose files share a worker, and `game-isolated`, the files that mock a module. A test
    // tagged `sweep` is the soak's; its file's other tests are the sample run here (vitest.config.ts).
    withArgs(vitest("fast tests", "game*", Math.max(1, workers - 1)), "--tags-filter", "!sweep"),
    // The run log's server (tools/play-server, BRIEF 5.13): its handler is the hosted site's too.
    { name: "play-server tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "tools/play-server/vitest.config.ts"] },
    tsc("tools/play-server"),
    ...["core", "mechanics", "content-noir", "content-anchor", "content-plant", "content-probe", "protocol", "sim", "discover", "players", "wiki", "lock", "lint"].map((p) => tsc(`packages/${p}`)),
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
    // The story checks (BUILD.md D2): the fifteen rules on Four Dollars' bible and on the trunk's content, each against
    // its plant, and the story library's own tests. About 2 s; the likeness test runs only when YARD_ART_RUNS names the
    // art run.
    { name: "story check tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "harness/checks/story/test/vitest.config.ts"] },
    // `art check` (BUILD.md M1): its rules and measure.py on controls it draws (python3 with numpy, scipy and Pillow).
    // The tests on the first game's pictures run only when YARD_ART_RUNS names its art run.
    { name: "art check tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "tools/art/check/vitest.config.ts"] },
    tsc("tools/art/check"),
    // The art catalog and plan read from a game's tables through its manifest, and the audio report's rules (BUILD.md M2).
    // About 1 s each. tools/art's finals.test.ts (about 60 s: it runs python on pictures) is not run here.
    { name: "art tool tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "tools/art/vitest.config.ts", "catalog.test.ts"] },
    tsc("tools/art"),
    { name: "audio report tests", cmd: "node_modules/.bin/vitest", args: ["run", "--config", "tools/audio/vitest.config.ts"] },
    tsc("tools/audio"),
    // The game's own art and audio tables, where it has them (games/<id>/art, games/<id>/audio).
    ...gameTableSteps(game),
    // The game's wiki, where its manifest names one: built in memory from its wiki module with every check its build runs
    // (every keyword linked, every number on a page the game's data, every rule's text the bible's, every link to a page).
    { name: "wiki check", cmd: "node", args: ["packages/wiki/bin/check.ts", "--game", game.id], needs: "wiki" },
    { ...tsc("packages/client"), name: "tsc packages/client (the contract)" },
    // The shell and the client template a game's T7 copies (X5): both read core's and the protocol's types.
    tsc("packages/shell"),
    tsc("harness/scaffold/client"),
    // The game's own client the shell draws, where it has one: its types, its tests' types and its unit tests.
    ...clientSteps(game),
  ];
}

if (import.meta.main) {
  const argv = process.argv.slice(2);
  const game = loopGame(argv);
  const workers = workersOf(argv);
  const t0 = performance.now();
  console.log(`pnpm game: ${game.id} in ${YARD} on ${workers} workers`);
  // `--rerun-failed-alone` (yard new's proof): every failed step is run again alone, not only a timed-out one.
  // `--stage-changed` (a stage's end, run/stage.ts): what failed for the machine is run again alone (rerunUnderLoad).
  const at = argv.indexOf("--stage-changed");
  const changed = at < 0 ? null : new Set(readFileSync(argv[at + 1]!, "utf8").split("\n").filter(Boolean));
  const ran = await Promise.all(forGame(gameSteps(game, workers), game).map(runStep));
  const rerun = argv.includes("--rerun-failed-alone") ? rerunFailures(ran) : changed !== null ? rerunUnderLoad(ran, changed) : rerunTimeouts(ran);
  process.exit(finish("pnpm game", t0, await rerun));
}
