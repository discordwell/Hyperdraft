// The coordinator's own: one picture of each fight named. node games/moult/tools/see-fights.mjs OUT SIZE case...
import { mkdirSync } from "node:fs";
import { createLog, newRun, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { launch } from "../../../packages/shell/gfx/browser.ts";
import { serve } from "../../../packages/shell/gfx/serve.ts";
import { game } from "../content/index.ts";
const [out, size, ...ids] = process.argv.slice(2), [width, height] = size.split("x").map(Number);
mkdirSync(out, { recursive: true });
const site = await serve(0, new URL("../../../packages/shell/dist/moult", import.meta.url).pathname);
const browser = await launch(), ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
for (const id of ids) {
  const deck = ["cut", "plate", "crusher", "split", "brace", "elbow", "sit", "rivets", "cover"].filter((c) => c in game.content.cards).map((card) => ({ card, upgraded: false }));
  const state = newRun(game, { seed: seed(5), difficulty: "hard", deck });
  state.run.act = game.content.cases[id].act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: null });
  const page = await ctx.newPage();
  await page.goto(`${site.url.replace(/\/$/, "")}/index.html?hooks=1`);
  await page.waitForFunction(() => window.__yard !== undefined);
  await page.evaluate((s) => window.__yard.loadSave(s), JSON.parse(JSON.stringify(state)));
  await page.waitForFunction(() => window.__yard.idle(), null, { timeout: 30000 }).catch(() => undefined);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/${id}.png` });
  await page.close();
}
await browser.close();
process.exit(0);
