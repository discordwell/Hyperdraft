// `pnpm full`: integration, neither loop (BRIEF 5.6, the owner: "We'll do the full integration test once at the very
// end"). Whole runs clicked through a real browser and the independent looks that play the game in one. Run once
// before a review stop, never in a loop. Owned by the graphics side (README.md).
//
// It is the client's slow unit tests, then `pnpm client:e2e` (build the client, then packages/client/e2e/): what needs a game played through the page,
// the specs the graphics loop could not move onto frames (notes/loops-gfx.notes.md lists every test and where it went):
// the whole Act 1 runs and every example clicked with the cue census (act1.spec), SPEC §15's acceptance list
// (acceptance.spec), sound following a played run (audio.spec), and a lost run's account (run-screens, screens). Its
// arguments and environment pass through (YARD_ART_OUT, YARD_E2E_PORT, YARD_E2E_SKIN, a spec's name), but for --game ID
// (default four-dollars; a game whose client has its own build, steps.ts needClient).

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { ManifestError, withoutGame } from "../packages/core/node/manifest.ts";
import { loopGame, needClient } from "./steps.ts";

const yard = fileURLToPath(new URL("..", import.meta.url));
const game = loopGame(process.argv.slice(2));
// The whole runs clicked through a page are the first game's own client's (its e2e/); a game the shell draws has no
// lockstep e2e until its gesture table is filled (X4), so it is refused, never played as another game.
if (needClient(game, "pnpm full").kind === "shell") throw new ManifestError(`${game.id} is drawn by the shell, which has no whole runs clicked through a page yet (the lockstep e2e waits for its gesture table, X4), so pnpm full cannot play ${game.id}`);
// First the client's own slow tier (packages/client/test/**/*.soak.test.ts): its session over many played actions with
// the sim's players (save and resume, undo, the replay of whole runs, the guided cellar left at each action, the run's
// account, the cue table over four runs), which `pnpm gfx` leaves out because it never plays.
const soak = spawnSync(`${yard}node_modules/.bin/vitest`, ["run", "--project", "client", "soak.test"], { cwd: yard, stdio: "inherit" });
const r = spawnSync("pnpm", ["client:e2e", ...withoutGame(process.argv.slice(2))], { cwd: yard, stdio: "inherit" });
process.exit(soak.status !== 0 ? (soak.status ?? 1) : (r.status ?? 1));
