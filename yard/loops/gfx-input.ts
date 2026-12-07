// `pnpm gfx:input`: the graphics loop's interaction checks (BRIEF 5.6), after a change to input. Owned by the graphics
// side (README.md). Builds the client, then runs packages/client/gfx/input/ (Playwright, four workers, port 4831): drag
// and click to play and to spend, aim and its tag, the kill guard, tooltips by hover, focus and long press, keys,
// touch, the drawers, a lead turned over, an upgrade, the Fence, motion stepped on a clock the test holds; each on a
// loaded state, never a whole game. Before them, the resize sweep (loops/resize.ts). Arguments go to Playwright (a
// file's name, -g "a title"), but for --game ID (default four-dollars; only a game the client draws, steps.ts needClient).

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { withoutGame } from "../packages/core/node/manifest.ts";
import { loopGame, needClient } from "./steps.ts";

const yard = fileURLToPath(new URL("..", import.meta.url));
needClient(loopGame(process.argv.slice(2)), "pnpm gfx:input");

function run(label: string, cmd: string, args: readonly string[], quiet = false): void {
  const t0 = performance.now();
  const r = spawnSync(cmd, args, { cwd: yard, stdio: quiet ? "pipe" : "inherit", encoding: "utf8" });
  const s = ((performance.now() - t0) / 1000).toFixed(1);
  if (r.status !== 0) {
    if (quiet) process.stderr.write(`${r.stdout}${r.stderr}`);
    console.error(`pnpm gfx:input: ${label} failed (${s} s)`);
    process.exit(r.status ?? 1);
  }
  console.log(`pnpm gfx:input: ${label} ${s} s`);
}

if (!existsSync(`${yard}loops/frames.jsonl`)) {
  console.error("pnpm gfx:input: no loops/frames.jsonl: run `pnpm game:frames` first (it records the states these tests open)");
  process.exit(1);
}

const t0 = performance.now();
run("client build", "pnpm", ["client:build"], true);
// The frames the tests open (gfx/input/frames.ts): the gameplay loop's file (pnpm game:frames) and the client's own.
run("client frames", "node", ["packages/client/gfx/client-frames.ts"], true);
// The resize sweep (BUILD.md S2, DESIGN 7.4): the one screen check that needs a live page. It writes
// loops/.cache/resize/record.json, which `screen.resize-sweep` reads. About 2 minutes on 2 pages.
run("resize sweep", "node", ["loops/resize.ts"]);
run("input", "pnpm", ["--filter", "@yard/client", "exec", "playwright", "test", "-c", "gfx/playwright.config.ts", "--project=input", ...withoutGame(process.argv.slice(2))]);
console.log(`pnpm gfx:input: green in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
