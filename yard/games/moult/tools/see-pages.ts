/// <reference lib="dom" />
// The coordinator's own: one picture of each kind of page of a run, at two sizes. node games/moult/tools/see-pages.ts OUT [size,...] [player] [seeds a-b]
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { loadShellClient } from "../../../packages/shell/node/load.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { actionKey } from "../../../packages/core/src/index.ts";
import { launch } from "../../../packages/shell/gfx/browser.ts";
import { serve } from "../../../packages/shell/gfx/serve.ts";
import { game } from "../content/index.ts";
import { PILOTS } from "../players/run.ts";
const [out = "/tmp/see-pages", sizes = "1280x720", who = "blind", seeds = "1-6", only = ""] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const client: any = await loadShellClient(readManifest("moult")), e = client.engine;
const kinds = new Map<string, any>(), shapes: string[] = [];
const CACHE = `/tmp/states-${who}-${seeds}.json`;
if (existsSync(CACHE)) for (const [k, v] of JSON.parse(readFileSync(CACHE, "utf8"))) kinds.set(k, v);
const had = kinds.size > 0;
const [a, b] = seeds.split("-").map(Number) as [number, number];
if (!had) for (let seed = a; seed <= b; seed++) {
  let s: any = e.newRun({ seed, difficulty: "hard", variant: null }, e.profiles.fresh), x = (seed * 7919) >>> 0;
  const roll = (n: number) => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return (x >>> 8) % n; };
  const pilot: any = (PILOTS as any)[who]();
  for (let n = 0; n < 2500; n++) {
    const o = e.observe(s), k = `${o.screen.view}${o.screen.view === "encounter" ? "" : ""}`;
    const id = `${s.run.act}-${k}${k === "encounter" ? "-" + (s.screen.enc?.caseId ?? s.screen.enc?.case ?? "") : ""}${k === "encounter" || k === "board" ? "" : "-" + (s.screen.event ?? s.screen.eventId ?? s.screen.id ?? (s.screen.queue?.[0]?.kind ?? s.screen.queue?.[0]?.t ?? ""))}`;
    if (!kinds.has(id)) shapes.push(`${id}: ${JSON.stringify(s.screen).slice(0, 220)}`);
    if (!kinds.has(id)) kinds.set(id, structuredClone(s));
    const m = o.screen.view === "encounter" ? pilot.fight(game, s, o, roll) : pilot.road(game, s, o, roll);
    const r = e.step(s, typeof m === "string" ? m : actionKey(m));
    if (!r.ok) break;
    s = r.state; s.run.hp = Math.min(s.run.maxHp, s.run.hp + 25);
    if (e.ended(r.log) !== null) { kinds.set(`end-${seed}`, structuredClone(s)); break; }
  }
}
writeFileSync(CACHE, JSON.stringify([...kinds]));
console.log(shapes.filter((x) => !/encounter/.test(x)).join("\n"));
const site = await serve(0, new URL("../../../packages/shell/dist/moult", import.meta.url).pathname) as any;
const url = site.url ?? site;
const browser = await launch() as any;
for (const size of sizes.split(",")) {
  const [width, height] = size.split("x").map(Number) as [number, number];
  const phone = Math.min(width, height) < 500;
  for (const [id, state] of kinds) {
    if (only !== "" && !new RegExp(only).test(id)) continue;
    const ctx = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    try {
      await page.goto(`${url.endsWith("/") ? url : url + "/"}index.html?hooks=1`);
      await page.waitForFunction(() => (window as any).__yard !== undefined);
      await page.evaluate((s: any) => (window as any).__yard.loadSave(s), JSON.parse(JSON.stringify(state)));
      await page.waitForFunction(() => (window as any).__yard.idle(), null, { timeout: 20000 }).catch(() => undefined);
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${out}/${size}-${id}.png` });
    } catch (x) { console.log(id, String(x).split("\n")[0]); }
    await ctx.close();
  }
}
await browser.close();
process.exit(0);
