// mouse-run.ts by one finger on a phone on its side (--size 844x390 --dpr 1), with a reload now and then. node touch-run.ts --seed N --hard|--regular --size WxH --out DIR [--cap N] [--every fights]
import { mkdirSync, writeFileSync, appendFileSync } from "node:fs";
const Y = (process.env.YARD || "~/Hyperdraft/yard") + "/";
const imp = (p: string) => import(Y + p);
const { launch } = await imp("packages/shell/gfx/browser.ts"); const { perform, still } = await imp("packages/shell/gfx/drive.ts"); const { tapOn } = await imp("packages/shell/gfx/drive.ts"); const { finger } = await imp("packages/shell/gfx/input/finger.ts"); const { serve } = await imp("packages/shell/gfx/serve.ts");
const { loadShellClient } = await imp("packages/shell/node/load.ts"); const { gameRefOf, loadGame, makeBot, parseFlags } = await imp("packages/sim/src/index.ts");
const { enginePlayer } = await imp("loops/player.ts"); const { loopGame } = await imp("loops/steps.ts");
const arg = (n: string, d: string) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]!; };
const m = loopGame(["--game", "mothlight"]); const size = arg("--size", "844x390").split("x").map(Number); const seed = Number(arg("--seed", "1"));
const difficulty = process.argv.includes("--regular") ? "regular" : "hard"; const out = arg("--out", `~/phone-runs/${difficulty}-${seed}`); const cap = Number(arg("--cap", "900")); const speed = arg("--speed", "instant");
mkdirSync(out, { recursive: true }); writeFileSync(out + "/log.txt", ""); const say = (s: string) => { appendFileSync(out + "/log.txt", s + "\n"); };
const client = await loadShellClient(m) as any; const pack = await loadGame(gameRefOf(m)); const bot = makeBot(pack, parseFlags(["--skill", arg("--skill", "expert"), "--game", m.id]).spec); const player = enginePlayer(client.engine, pack, bot);
const server = await serve(Number(arg("--port", "4870")), arg("--dist", Y + "packages/shell/dist/mothlight/")); const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: size[0]!, height: size[1]! }, deviceScaleFactor: Number(arg("--dpr", "1")), hasTouch: true, isMobile: true })).newPage(); const errs: string[] = [];
page.on("console", (c: any) => { if (c.type() === "error") errs.push(c.text()); }); page.on("pageerror", (e: any) => errs.push("PAGEERR " + e.message));
const e = client.engine; let s = e.newRun({ seed, difficulty, variant: null }, e.profiles.fresh); let shots = 0;
const by = { kind: "touch", finger: await finger(page, "chromium") }; const tap = (sel: string, nth = 0) => tapOn(page, by.finger, sel, nth); const small = new Set<string>();
// what is pressed under 44 px, what is written under 12, and a page wider than the glass, on every page pictured
const measure = async (tag: string) => { for (const f of await page.evaluate(() => { const out: string[] = []; const app = document.querySelector('[data-region="app"]')!; const shown = (e: Element) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight && (e as any).checkVisibility({ visibilityProperty: true, opacityProperty: true }); };
  const held = (e: Element) => { let r = e.getBoundingClientRect(), b = { l: r.left, t: r.top, r: r.right, b: r.bottom }; return b; };
  for (const e of app.querySelectorAll("button:not([disabled]), [role=button], [role=radio], [data-action-key]")) if (shown(e) && !e.closest("[inert]")) { const b = held(e), w = b.r - b.l, h = b.b - b.t; if (Math.min(w, h) < 43.5) out.push(`press ${Math.round(w)}x${Math.round(h)} ${e.getAttribute("aria-label") ?? e.getAttribute("data-control") ?? e.className}`); if (b.l < -1 || b.t < -1 || b.r > innerWidth + 1) out.push(`off the glass ${e.getAttribute("aria-label") ?? e.className}`); }
  const walk = document.createTreeWalker(app, NodeFilter.SHOW_TEXT); for (let n = walk.nextNode(); n; n = walk.nextNode()) { const e = n.parentElement!; if (n.textContent!.trim() === "" || !shown(e) || e.closest("svg, style, script, .sr-only, [aria-live]")) continue; const w = (e as HTMLElement).offsetWidth, k = w > 0 ? e.getBoundingClientRect().width / w : 1; const px = parseFloat(getComputedStyle(e).fontSize) * (k > 0.2 && k < 5 ? k : 1); if (px < 11.9) out.push(`words ${px.toFixed(1)} px "${n.textContent!.trim().slice(0, 24)}" ${e.className}`); }
  if (document.scrollingElement!.scrollWidth > innerWidth || visualViewport!.scale !== 1) out.push(`page ${document.scrollingElement!.scrollWidth} wide at zoom ${visualViewport!.scale}`); return [...new Set(out)]; })) if (!small.has(f)) { small.add(f); say(`  ! ${tag}: ${f}`); } };
let returned = 0; const leave = Number(arg("--leave", "60"));
const seen = new Set<string>(); const t0 = Date.now(); let result = "no end";
const pic = async (tag: string) => { await page.waitForTimeout(250); const f = `${String(++shots).padStart(3, "0")}-${tag}.png`; await page.screenshot({ path: `${out}/${f}` }); say(`  [${f}]`); await measure(tag); };
const past = async () => { for (let i = 0; i < 8; i++) { const over = await page.evaluate(() => document.body.getAttribute("data-page-over")); if (over === null || over.startsWith("drawer:")) return; await pic("over-" + over.replace(/\W+/g, "_").slice(0, 20)); const own = page.locator("[data-move-on]:not([disabled])"); if (await own.count() > 0) await tap("[data-move-on]:not([disabled])", -1); else await tap("body"); await still(page); } };
try {
  await page.goto(`${server.url}index.html?hooks=1&seed=${seed}`); await page.waitForFunction(() => "__yard" in window); await page.evaluate(() => (window as any).__yard.ready()); await pic("title");
  await tap('[data-control="new-run"]'); await page.waitForTimeout(200); await pic("newrun"); await tap(`[data-setting="difficulty-${difficulty}"]`); await tap('[data-control="start"]');
  await page.evaluate((v: string) => (window as any).__yard.setSpeed(v), speed); await still(page); await past(); let n = 0;
  run: while (n < cap) for (const key of player.next(s)) {
    const o = e.observe(s); const v = o.screen; const tag = v.view === "encounter" ? `a${o.run.act}-${v.case.name.replace(/\W+/g, "")}${v.turn === 1 ? "" : v.enemies.some((x: any) => x.maxHp > 150) ? "-T" + v.turn : "-later"}` : `a${o.run.act}d${o.run.day}-${v.view}${v.view === "reward" ? "-" + v.choice.choice : ""}`;
    if (!seen.has(tag)) { seen.add(tag); await pic(tag); }
    say(`${n} [${tag}] hp ${o.run.hp} gold ${o.run.gold} deck ${o.run.deck.length}${v.view === "encounter" ? ` T${v.turn} E${v.energy} fl ${v.statuses.grit ?? 0} foes ${v.enemies.map((x: any) => x.name + ":" + x.hp).join(",")}` : ""} lantern ${o.lantern?.lit ?? "-"} -> ${key}`);
    await perform(page, key, by); const r = e.step(s, key); if (!r.ok) throw new Error("refused " + key); s = r.state; n++; await still(page); 
    const ended = e.ended(r.log); if (ended !== null) { result = ended; await page.waitForTimeout(1500); await pic("ending-" + ended); break run; }
    await past();
    if (n % leave === 0) { await page.reload(); await page.waitForFunction(() => "__yard" in window); await page.evaluate(() => (window as any).__yard.ready()); await page.waitForTimeout(300); await tap('[data-control="continue"]'); await page.evaluate((v: string) => (window as any).__yard.setSpeed(v), speed); await still(page); await past(); returned++; }
    const same = await page.evaluate(() => JSON.stringify((window as any).__yard.observation())); if (same !== JSON.stringify(e.observe(s))) throw new Error(`the page parted from the engine after ${key}`);
  }
  console.log(`${difficulty} seed ${seed}: ${result} in ${n} actions, act ${e.observe(s).run.act}, ${shots} pictures, left and came back ${returned} times, ${small.size} things too small, ${((Date.now() - t0) / 1000).toFixed(0)} s; page errors ${JSON.stringify([...new Set(errs)]).slice(0, 600)}`);
} catch (x: any) { await pic("stopped").catch(() => {}); console.log(`${difficulty} seed ${seed}: STOPPED ${x.stack ?? x}; errors ${JSON.stringify(errs).slice(0, 600)}`); }
await browser.close(); server.close(); process.exit(0);
