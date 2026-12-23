// A whole run through the real page by drag and click, a picture at each new page. node mouse-run.ts --seed N --hard|--regular --size WxH --out DIR [--cap N] [--every fights]
import { mkdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
const Y = (process.env.YARD || "~/Hyperdraft/yard") + "/";
const imp = (p: string) => import(Y + p);
const { launch } = await imp("packages/shell/gfx/browser.ts"); const { perform, still } = await imp("packages/shell/gfx/drive.ts"); const { serve } = await imp("packages/shell/gfx/serve.ts");
const { loadShellClient } = await imp("packages/shell/node/load.ts"); const { gameRefOf, loadGame, makeBot, parseFlags } = await imp("packages/sim/src/index.ts");
const { enginePlayer } = await imp("loops/player.ts"); const { loopGame } = await imp("loops/steps.ts");
const arg = (n: string, d: string) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]!; };
const m = loopGame(["--game", "mothlight"]); const size = arg("--size", "1728x934").split("x").map(Number); const seed = Number(arg("--seed", "1"));
const difficulty = process.argv.includes("--regular") ? "regular" : "hard"; const out = arg("--out", `~/moth-tools/runs/${difficulty}-${seed}`); const cap = Number(arg("--cap", "900")); const speed = arg("--speed", "instant");
mkdirSync(out, { recursive: true }); writeFileSync(out + "/log.txt", ""); const say = (s: string) => { appendFileSync(out + "/log.txt", s + "\n"); };
const client = await loadShellClient(m) as any; const pack = (await import(Y + "packages/core/src/index.ts")).gameForRun(await loadGame(gameRefOf(m)), arg("--deal", "") === "" ? {} : { tuning: arg("--deal", "") }); const bot = makeBot(pack, parseFlags(["--skill", arg("--skill", "expert"), "--game", m.id]).spec); const keys = arg("--keys", ""); const player = keys === "" ? enginePlayer(client.engine, pack, bot) : { next: () => keys.split(";") }; // --keys "a;b": these actions and then no more
const server = await serve(Number(arg("--port", "4870")), arg("--dist", Y + "packages/shell/dist/mothlight/")); const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: size[0]!, height: size[1]! }, deviceScaleFactor: Number(arg("--dpr", "0.5")) })).newPage(); const errs: string[] = [];
page.on("console", (c: any) => { if (c.type() === "error") errs.push(c.text()); }); page.on("pageerror", (e: any) => errs.push("PAGEERR " + e.message));
page.setDefaultTimeout(180000); const e = client.engine; let s = e.newRun({ seed, difficulty, variant: arg("--deal", "") || null }, e.profiles.fresh); let shots = 0;
const seen = new Set<string>(); const t0 = Date.now(); let result = "no end";
const pic = async (tag: string) => { await page.waitForTimeout(250); const f = `${String(++shots).padStart(3, "0")}-${tag}.png`; await page.screenshot({ path: `${out}/${f}` }); say(`  [${f}]`); };
const past = async () => { for (let i = 0; i < 8; i++) { const over = await page.evaluate(() => document.body.getAttribute("data-page-over")); if (over === null || over.startsWith("drawer:")) return; await pic("over-" + over.replace(/\W+/g, "_").slice(0, 20)); const own = page.locator("[data-move-on]:not([disabled])"); if (await own.count() > 0) await own.last().click(); else await page.mouse.click(5, 5); await still(page); } };
try {
  await page.goto(`${server.url}index.html?hooks=1&seed=${seed}`); await page.waitForFunction(() => "__yard" in window); await page.evaluate(() => (window as any).__yard.ready()); await pic("title");
  await page.locator('[data-control="new-run"]').click(); await pic("newrun"); await page.locator(`[data-setting="difficulty-${difficulty}"]`).click(); await page.locator('[data-control="start"]').click();
  await page.evaluate((v: string) => (window as any).__yard.setSpeed(v), speed); await still(page); await past(); let n = 0;
  // --save FILE: goes on from a saved turn.
  if (arg("--save", "") !== "" || arg("--deal", "") !== "") { const save = arg("--save", "") === "" ? s : JSON.parse(readFileSync(arg("--save", ""), "utf8")); s = save; await page.evaluate(async (v: any) => { await (window as any).__yard.loadSave(v, []); await (window as any).__yard.settled?.(); }, save); await still(page); }
  run: while (n < (keys === "" ? cap : 1)) for (const key of player.next(s)) {
    const o = e.observe(s); const v = o.screen; const tag = v.view === "encounter" ? `a${o.run.act}-${v.case.name.replace(/\W+/g, "")}${v.turn === 1 ? "" : v.enemies.some((x: any) => x.maxHp > 150) ? "-T" + v.turn : "-later"}` : `a${o.run.act}d${o.run.day}-${v.view}${v.view === "reward" ? "-" + v.choice.choice : ""}`;
    if (!seen.has(tag)) { seen.add(tag); await pic(tag); }
    say(`${n} [${tag}] hp ${o.run.hp} gold ${o.run.gold} deck ${o.run.deck.length}${v.view === "encounter" ? ` T${v.turn} E${v.energy} fl ${v.statuses.grit ?? 0} foes ${v.enemies.map((x: any) => x.name + ":" + x.hp).join(",")}` : ""} lantern ${o.lantern?.lit ?? "-"} -> ${key}`);
    await perform(page, key); const r = e.step(s, key); if (!r.ok) throw new Error("refused " + key); s = r.state; n++; await still(page); 
    const ended = e.ended(r.log); if (ended !== null) { result = ended; await page.waitForTimeout(1500); await pic("ending-" + ended); break run; }
    if (keys !== "") await pic(`key${n}`);
    await past();
    const same = await page.evaluate(() => JSON.stringify((window as any).__yard.observation())); if (same !== JSON.stringify(e.observe(s))) throw new Error(`the page parted from the engine after ${key}`);
  }
  console.log(`${difficulty} seed ${seed}: ${result} in ${n} actions, act ${e.observe(s).run.act}, ${shots} pictures, ${((Date.now() - t0) / 1000).toFixed(0)} s; page errors ${JSON.stringify([...new Set(errs)]).slice(0, 600)}`);
} catch (x: any) { await pic("stopped").catch(() => {}); console.log(`${difficulty} seed ${seed}: STOPPED ${x.stack ?? x}; errors ${JSON.stringify(errs).slice(0, 600)}`); }
await browser.close(); server.close(); process.exit(0);
