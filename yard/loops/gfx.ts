// `pnpm gfx`: the graphics loop (BRIEF 5.6), run after every change. Owned by the graphics side (README.md). It never
// plays the game: it typechecks the client, then side by side runs the client's unit tests and builds it, draws every
// recorded frame (loops/frames.jsonl, which `pnpm game:frames` writes, and the client's own reference states and
// examples) with motion frozen, checks what each draws and photographs it (packages/client/gfx/run.ts), and draws what
// a hook draws with no save behind it (packages/client/gfx/drawn/). Every part runs to its end, so a failing unit test
// never hides a failing frame's id. The client's unit tests that play the game with the sim's players
// (packages/client/test/**/*.soak.test.ts: a session over many actions) are `pnpm full`'s.
//
//   pnpm gfx                          the whole loop
//   pnpm gfx --tag case:wine_cellar   one case's frames alone: build and draw only, no typecheck or unit tests
//   pnpm gfx --id ref/v2-boss         one frame alone (repeat --tag or --id; --frames <file>, --workers <n>)
//   --game ID                         the game (default four-dollars); only a game the client draws (steps.ts needClient)
//
// The art comes from YARD_ART_OUT when it is set (packages/client/scripts/sync-art.ts). Output: packages/client/gfx/out/.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { withoutGame } from "../packages/core/node/manifest.ts";
import { loopGame, needClient } from "./steps.ts";

const yard = fileURLToPath(new URL("..", import.meta.url));
const GAME_FRAMES = `${yard}loops/frames.jsonl`;
needClient(loopGame(process.argv.slice(2)), "pnpm gfx");
const argv = withoutGame(process.argv.slice(2));
const only = argv.some((a) => a === "--tag" || a === "--id");

/** Runs a step to its end; a quiet one prints its output only when it fails. Whether it passed. */
function run(label: string, cmd: string, args: readonly string[], quiet = false): Promise<boolean> {
  const t0 = performance.now();
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd: yard, stdio: quiet ? "pipe" : "inherit" });
    let out = "";
    child.stdout?.on("data", (d: Buffer) => void (out += d.toString()));
    child.stderr?.on("data", (d: Buffer) => void (out += d.toString()));
    child.on("close", (code) => {
      const s = ((performance.now() - t0) / 1000).toFixed(1);
      if (code !== 0 && quiet) process.stderr.write(out);
      console.log(`pnpm gfx: ${label} ${code === 0 ? "" : "FAILED "}${s} s`);
      resolve(code === 0);
    });
  });
}

// The frames are the gameplay loop's to record; this loop draws them and never plays.
if (!existsSync(GAME_FRAMES)) {
  console.error(`pnpm gfx: no ${GAME_FRAMES}: run \`pnpm game:frames\` first (it records the frames this loop draws)`);
  process.exit(1);
}

const t0 = performance.now();
const bin = (name: string) => `${yard}node_modules/.bin/${name}`;
const results: boolean[] = [];
if (!only) results.push(await run("client typecheck", bin("tsc"), ["-p", "packages/client"]));
const drawing = async (): Promise<boolean> => {
  if (!(await run("client build", "pnpm", ["client:build"], true))) return false;
  const frames = await run("frames", "node", ["packages/client/gfx/run.ts", ...argv]);
  // Frame facts (docs/yard/harness/BUILD.md S1): one JSON file a frame at each size of the grid, held to the live checks.
  // After the frames pass, not beside it: both serve on YARD_GFX_PORT, and the frames pass refreshes the client frames
  // facts reads. About 4 minutes with nothing cached on 2 pages; seconds when the build and the frames are unchanged.
  const factsArgs = argv.flatMap((a, i) => (["--tag", "--id", "--frames", "--workers"].includes(a) && argv[i + 1] !== undefined ? [a, argv[i + 1]!] : []));
  const facts = await run("facts", "node", ["loops/facts.ts", ...factsArgs]);
  // The states a hook draws with no save behind them: the card and lead galleries, the symbol sheet, the client's screens.
  const drawn = only || (await run("drawn", "pnpm", ["--filter", "@yard/client", "exec", "playwright", "test", "-c", "gfx/playwright.config.ts", "--project", "drawn"]));
  return frames && facts && drawn;
};
results.push(...(await Promise.all([...(only ? [] : [run("client unit tests", bin("vitest"), ["run", "--project", "client", "--exclude", "**/*.soak.test.ts"], true)]), drawing()])));
const secs = ((performance.now() - t0) / 1000).toFixed(1);
if (results.every(Boolean)) console.log(`pnpm gfx: green in ${secs} s`);
else {
  console.log(`pnpm gfx: FAILED in ${secs} s`);
  process.exit(1);
}
