// A run through the real page by drag and click at normal speed, its real output recorded fight by fight and its audio log kept.
// node sound-run.ts --seed N --out DIR [--fights K] [--state FILE --keys "a b c"]
import { mkdirSync, writeFileSync, appendFileSync, readFileSync } from "node:fs";
const Y = (process.env.YARD || "") + "/"; const imp = (p: string) => import(Y + p);
const { launch } = await imp("packages/shell/gfx/browser.ts"); const { perform, still } = await imp("packages/shell/gfx/drive.ts"); const { serve } = await imp("packages/shell/gfx/serve.ts");
const { loadShellClient } = await imp("packages/shell/node/load.ts"); const { gameRefOf, loadGame, makeBot, parseFlags } = await imp("packages/sim/src/index.ts");
const { enginePlayer } = await imp("loops/player.ts"); const { loopGame } = await imp("loops/steps.ts");
const arg = (n: string, d: string) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]!; };
const m = loopGame(["--game", "mothlight"]); const seed = Number(arg("--seed", "1")); const out = arg("--out", "/tmp/sr"); const fights = Number(arg("--fights", "99")); const cap = Number(arg("--cap", "900"));
mkdirSync(out, { recursive: true }); writeFileSync(out + "/log.txt", ""); const say = (s: string) => appendFileSync(out + "/log.txt", s + "\n");
const client = await loadShellClient(m) as any; const pack = await loadGame(gameRefOf(m)); const player = enginePlayer(client.engine, pack, makeBot(pack, parseFlags(["--skill", arg("--skill", "expert"), "--game", m.id]).spec));
const server = await serve(Number(arg("--port", "4871")), arg("--dist", Y + "packages/shell/dist/mothlight/")); const browser = await launch();
const [w, h] = arg("--size", "1024x640").split("x").map(Number);
const page = await (await browser.newContext({ viewport: { width: w!, height: h! }, deviceScaleFactor: 0.5 })).newPage(); const errs: string[] = [];
page.on("console", (c: any) => { if (c.type() === "error") errs.push(c.text()); }); page.on("pageerror", (e: any) => errs.push("PAGEERR " + e.message));
await page.addInitScript(readFileSync(new URL("./recinit.js", import.meta.url), "utf8"));
const count = new Map<string, number>(); const bad: string[] = []; const beds: string[] = []; let faults: string[] = [];
const drain = async () => { const a = await page.evaluate(() => (window as any).__yard.audio(true)); faults = a.errors; const now = a.beds.filter((b: any) => b.playing).map((b: any) => b.id).join("+"); if (now !== beds.at(-1)) { beds.push(now); say("  beds " + now); }
  for (const l of a.log) { count.set(l.sound, (count.get(l.sound) ?? 0) + 1); if (l.outcome !== "played") bad.push(`${l.sound}:${l.outcome}`); }
  if (a.log.length > 0) say("  " + a.log.map((l: any) => l.sound + (l.rate ? "@" + l.rate.toFixed(2) : "") + (l.gain ? "/" + l.gain.toFixed(1) : "") + (l.outcome === "played" ? "" : ":" + l.outcome)).join(" ")); };
const save = async (name: string) => { const info = await page.evaluate(() => { const r = (window as any).__rec; const n = r.chunks.reduce((a: number, c: any) => a + c.length, 0); const o = new Int16Array(n); let k = 0; for (const c of r.chunks) for (const v of c) o[k++] = Math.max(-1, Math.min(1, v)) * 32767; r.out = new Uint8Array(o.buffer); r.chunks = []; return { n, rate: r.rate, draws: r.draws }; });
  const parts: Buffer[] = []; const total = info.n * 2; for (let at = 0; at < total; at += 3e6) parts.push(Buffer.from(await page.evaluate(([a, b]: number[]) => { const u = (window as any).__rec.out.subarray(a, b); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, [at, Math.min(total, at + 3e6)]), "base64"));
  const d = Buffer.concat(parts); const H = Buffer.alloc(44); H.write("RIFF", 0); H.writeUInt32LE(36 + d.length, 4); H.write("WAVEfmt ", 8); H.writeUInt32LE(16, 16); H.writeUInt16LE(1, 20); H.writeUInt16LE(2, 22); H.writeUInt32LE(info.rate, 24); H.writeUInt32LE(info.rate * 4, 28); H.writeUInt16LE(4, 32); H.writeUInt16LE(16, 34); H.write("data", 36); H.writeUInt32LE(d.length, 40); writeFileSync(`${out}/${name}.wav`, Buffer.concat([H, d])); say(`  [${name}.wav ${(info.n / 2 / info.rate).toFixed(1)} s] draws ${JSON.stringify(info.draws)}`); };
const past = async () => { for (let i = 0; i < 8; i++) { const over = await page.evaluate(() => document.body.getAttribute("data-page-over")); if (over === null || over.startsWith("drawer:")) return; await page.waitForTimeout(900); const own = page.locator("[data-move-on]:not([disabled])"); if (await own.count() > 0) await own.last().click(); else await page.mouse.click(5, 5); await still(page); } };
const e = client.engine; const t0 = Date.now(); let result = "stopped";
await page.goto(`${server.url}index.html?hooks=1&seed=${seed}`); await page.waitForFunction(() => "__yard" in window); await page.evaluate(() => (window as any).__yard.ready());
say("before a press: " + JSON.stringify(await page.evaluate(() => ({ ctxs: (window as any).__rec.ctxs, a: (window as any).__yard.audio(false) }))));
try {
  let s: any; await page.waitForTimeout(500);
  await page.locator('[data-control="new-run"]').click(); await page.waitForTimeout(Number(arg("--title", "3000"))); await drain(); await page.locator('[data-setting="difficulty-regular"]').click(); await page.locator('[data-control="start"]').click(); await still(page); await past();
  s = e.newRun({ seed, difficulty: "regular", variant: null }, e.profiles.fresh);
  if (arg("--state", "") !== "") { s = JSON.parse(readFileSync(arg("--state", ""), "utf8")); await page.evaluate(async (x: any) => { await (window as any).__yard.loadSave(x); await (window as any).__yard.settled(); }, s); await page.waitForTimeout(Number(arg("--hold", "9000"))); }
  let n = 0, f = 0; const given = arg("--keys", "").split(" ").filter(Boolean); await drain();
  const act = async (key: string) => { const o = e.observe(s), v = o.screen; say(`${n} a${o.run.act}d${o.run.day} ${v.view}${v.view === "encounter" ? ` T${v.turn} E${v.energy} hp ${o.run.hp} foes ${v.enemies.map((x: any) => x.name + ":" + x.hp).join(",")}` : ""} lantern ${o.lantern.lit}/${o.lantern.last} -> ${key}`);
    if (v.view !== "encounter") await page.waitForTimeout(700); else await page.waitForTimeout(Number(arg("--think", "150")));
    await perform(page, key); const r = e.step(s, key); if (!r.ok) throw new Error("refused " + key); s = r.state; n++; await still(page); await drain(); await past();
    const was = v.view === "encounter", is = e.observe(s).screen.view === "encounter"; const ended = e.ended(r.log);
    if (was && !is || ended !== null) { await page.waitForTimeout(ended !== null ? 12000 : 3500); await drain(); await save(`fight${String(++f).padStart(2, "0")}-a${o.run.act}d${o.run.day}`); }
    if (ended !== null) result = ended; return ended !== null || f >= fights; };
  if (given.length > 0) { for (const k of given) if (await act(k)) break; await page.waitForTimeout(4000); await drain(); await save("keys"); result = "keys"; }
  else run: while (n < cap) for (const key of player.next(s)) if (await act(key)) break run;
} catch (x: any) { say("STOPPED " + (x.stack ?? x)); result += " " + String(x).slice(0, 200); await page.screenshot({ path: out + "/stopped.png" }); await save("stopped").catch(() => {}); }
const line = `seed ${seed}: ${result}, ${((Date.now() - t0) / 1000).toFixed(0)} s; sounds ${[...count.values()].reduce((a, b) => a + b, 0)} of ${count.size} kinds; not played: ${JSON.stringify(bad)}; beds ${beds.join(" > ")}; faults ${JSON.stringify(faults)}; page errors ${JSON.stringify(errs)}`;
say(line); say([...count].sort((a, b) => b[1] - a[1]).map(([k, v]) => k + " " + v).join(", ")); console.log(line);
await browser.close(); server.close(); process.exit(0);
