// `pnpm gfx`: the graphics loop (BRIEF 5.6), run after every change. Owned by the graphics side (README.md). It never
// plays the game: it typechecks the client, runs the client's unit tests, builds it, then draws every recorded frame
// (loops/frames.jsonl, which `pnpm game:frames` writes, and the client's own reference states and examples) with motion
// frozen, checks what each draws and photographs it (packages/client/gfx/run.ts), and draws what a hook
// draws with no save behind it (packages/client/gfx/drawn/).
//
//   pnpm gfx                          the whole loop
//   pnpm gfx --tag case:wine_cellar   one case's frames alone: build and draw only, no typecheck or unit tests
//   pnpm gfx --id ref/v2-boss         one frame alone (repeat --tag or --id; --frames <file>, --workers <n>)
//
// The art comes from YARD_ART_OUT when it is set (packages/client/scripts/sync-art.ts). Output: packages/client/gfx/out/.

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const yard = fileURLToPath(new URL("..", import.meta.url));
const GAME_FRAMES = `${yard}loops/frames.jsonl`;
const argv = process.argv.slice(2);
const only = argv.some((a) => a === "--tag" || a === "--id");

/** Runs a step; a quiet one prints its output only when it fails. */
function run(label: string, cmd: string, args: readonly string[], quiet = false): void {
  const t0 = performance.now();
  const r = spawnSync(cmd, args, { cwd: yard, stdio: quiet ? "pipe" : "inherit", encoding: "utf8" });
  const s = ((performance.now() - t0) / 1000).toFixed(1);
  if (r.status !== 0) {
    if (quiet) process.stderr.write(`${r.stdout}${r.stderr}`);
    console.error(`pnpm gfx: ${label} failed (${s} s)`);
    process.exit(r.status ?? 1);
  }
  console.log(`pnpm gfx: ${label} ${s} s`);
}

// The frames are the gameplay loop's to record; this loop draws them and never plays.
if (!existsSync(GAME_FRAMES)) {
  console.error(`pnpm gfx: no ${GAME_FRAMES}: run \`pnpm game:frames\` first (it records the frames this loop draws)`);
  process.exit(1);
}

const t0 = performance.now();
if (!only) {
  run("client typecheck", "npx", ["tsc", "-p", "packages/client"]);
  run("client unit tests", "npx", ["vitest", "run", "packages/client"], true);
}
run("client build", "pnpm", ["client:build"], true);
run("frames", "node", ["packages/client/gfx/run.ts", ...argv]);
// The states a hook draws with no save behind them: the card and lead galleries, the symbol sheet, the client's screens.
if (!only) run("drawn", "pnpm", ["--filter", "@yard/client", "exec", "playwright", "test", "-c", "gfx/playwright.config.ts", "--project", "drawn"]);
console.log(`pnpm gfx: green in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
