// `pnpm gfx:input`: the graphics loop's interaction checks (BRIEF 5.6), after a change to input. Owned by the graphics
// side (README.md). Builds the game's client, runs the resize sweep (loops/resize.ts, which writes the record
// `screen.resize-sweep` reads), then the client's input specs (Playwright, four workers, port 4831): for the first
// game packages/client/gfx/input/ (drag and click to play and to spend, aim and its tag, the kill guard, tooltips by
// hover, focus and long press, keys, touch, the drawers, a lead turned over, an upgrade, the Fence, motion stepped on
// a clock the test holds), over its recorded frames (recorded first when loops/frames.jsonl is missing); for a game
// the shell draws, packages/shell/gfx/input/ over the frames its page scripts. Each on a loaded state, never a whole
// game. Arguments go to Playwright (a file's name, -g "a title"), but for --game ID (default four-dollars; any game
// whose manifest names a client) and --dry-run (prints what it would run). What it runs: loops/client.ts gfxInputPlan.

import { existsSync } from "node:fs";
import { withoutGame } from "../packages/core/node/manifest.ts";
import { gfxInputPlan, graphicsFor, planLines, runPlan } from "./client.ts";
import { loopGame } from "./steps.ts";
import { loopPort } from "./ports.ts";
import { withBrowser } from "../packages/lock/src/index.ts";

const g = graphicsFor(process.argv.slice(2), "pnpm gfx:input", loopGame);
const plan = gfxInputPlan(g, withoutGame(process.argv.slice(2)).filter((a) => a !== "--dry-run"), existsSync);
if (process.argv.includes("--dry-run")) {
  console.log(`pnpm gfx:input --game ${g.id}:`);
  for (const l of planLines(plan)) console.log(`  ${l}`);
  process.exit(0);
}

// Its servers take free ports (ports.ts; ask delve T7-input-port): a stray server never reads as a red spec.
const port = await loopPort();
if ("held" in port) {
  console.log(`FAIL pnpm gfx:input: ${port.held}`);
  process.exit(1);
}
process.env["YARD_GFX_PORT"] = String(port.port);
console.log(`pnpm gfx:input: ${port.said}`);
const t0 = performance.now();
// One browser job at a time on the machine (slots.browsers; ask delve T7-browser-slot): the loop holds the slot, and
// every step it starts is covered by it.
const ok = await withBrowser(`pnpm gfx:input --game ${g.id}`, (env) => {
  Object.assign(process.env, env);
  return runPlan("pnpm gfx:input", plan);
});
console.log(`pnpm gfx:input: ${ok ? "green" : "FAILED"} in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
process.exit(ok ? 0 : 1);
