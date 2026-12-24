// `pnpm gfx`: the graphics loop (BRIEF 5.6), run after every change. Owned by the graphics side (README.md). It never
// plays the game: it typechecks the game's client, then side by side runs the client's unit tests and builds it, draws
// every frame with motion frozen, checks what each draws and photographs it, writes each frame's facts at five sizes
// (loops/facts.ts), and, for the first game, draws what a hook draws with no save behind it. Every part runs to its
// end, so a failing unit test never hides a failing frame's id. What it runs for a game is loops/client.ts `gfxPlan`:
//
// - the first game's own client (packages/client): its typecheck, unit tests, build, frames pass (gfx/run.ts) over the
//   recorded frames (loops/frames.jsonl, which `pnpm game:frames` writes, recorded first here when it is missing) and
//   its own, facts and drawn suite, as before the shell;
// - a game the shell draws: the shell's typecheck and unit tests, the game's build (packages/shell/bin/build.ts), the
//   shell's frames pass (packages/shell/gfx/run.ts) over the frames the page scripts, and the facts (which read a
//   phone-form game on a phone too, loops/phone-facts.ts); and for a client drawn in the phone form, the phone run: the
//   game played by a finger alone at a phone's size in Chromium and WebKit, and its frame record (`phoneRun`).
//
//   pnpm gfx                          the whole loop
//   pnpm gfx --tag case:wine_cellar   one case's frames alone: build and draw only, no typecheck or unit tests
//   pnpm gfx --id ref/v2-boss         one frame alone (repeat --tag or --id; --frames <file>, --workers <n>)
//   --game ID                         the game (default four-dollars): any game whose manifest names a client
//   --dry-run                         prints what it would run, and runs nothing
//
// The art comes from YARD_ART_OUT when it is set (packages/client/scripts/sync-art.ts). Output: the client's gfx/out/
// (the shell's: packages/shell/gfx/out/<id>/) and loops/.cache/<id>/.

import { existsSync } from "node:fs";
import { readManifest, withoutGame } from "../packages/core/node/manifest.ts";
import { gfxPlan, graphicsFor, phoneOf, planLines, runPlan, tsProjects } from "./client.ts";
import { loopGame } from "./steps.ts";
import { loopPort } from "./ports.ts";
import { withBrowser } from "../packages/lock/src/index.ts";

const g = graphicsFor(process.argv.slice(2), "pnpm gfx", loopGame);
const argv = withoutGame(process.argv.slice(2)).filter((a) => a !== "--dry-run");
// Whether its client is drawn in the phone form: read off the client module (a few seconds), for a shell game only.
const forms = g.client.kind === "shell" ? await phoneOf(readManifest(g.id)) : { phone: false, note: null };
const plan = gfxPlan(g, argv, existsSync, tsProjects, forms.phone);
if (forms.note !== null) console.log(`pnpm gfx: ${forms.note}`);
if (process.argv.includes("--dry-run")) {
  console.log(`pnpm gfx --game ${g.id} (${g.client.kind === "app" ? `its own client, ${g.client.dir}` : `drawn by the shell, ${g.client.module}`}):`);
  for (const l of planLines(plan)) console.log(`  ${l}`);
  process.exit(0);
}

// Its servers take free ports (ports.ts; ask delve T7-input-port): a stray server never reads as a red spec.
const port = await loopPort();
if ("held" in port) {
  console.log(`FAIL pnpm gfx: ${port.held}`);
  process.exit(1);
}
process.env["YARD_GFX_PORT"] = String(port.port);
console.log(`pnpm gfx: ${port.said}`);
const t0 = performance.now();
// One browser job at a time on the machine (slots.browsers; ask delve T7-browser-slot): the loop holds the slot, and
// every step it starts is covered by it.
const ok = await withBrowser(`pnpm gfx --game ${g.id}`, (env) => {
  Object.assign(process.env, env);
  return runPlan("pnpm gfx", plan);
});
const secs = ((performance.now() - t0) / 1000).toFixed(1);
if (ok) console.log(`pnpm gfx: green in ${secs} s`);
else {
  console.log(`pnpm gfx: FAILED in ${secs} s`);
  process.exit(1);
}
