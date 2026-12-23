// Films moments of the built page of Moult by mouse, with every sound asked for and when. node film-press.mjs OUTDIR STATE|- STEP...
// Env: SLOW=5 how many times slower the page's time runs, AT=0,40,80,... the moments filmed, W and H the window.
// STEP  "name = press TEXT|x,y|css:SEL"  or "name = key K" or "name = hover ..." or "wait MS" ; each named step gives OUTDIR/name-NN.jpg and a line of sounds
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
const Y = new URL("../../../yard/", import.meta.url).href;
const { launch } = await import(Y + "packages/shell/gfx/browser.ts"), { serve } = await import(Y + "packages/shell/gfx/serve.ts");
const [out, save, ...steps] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const W = Number(process.env.W ?? 1728), H = Number(process.env.H ?? 934), AT = (process.env.AT ?? "0,120,240,360,500,650,800,1000,1300,1700,2200,3000").split(",").map(Number);
const site = await serve(0, new URL("packages/shell/dist/moult", Y).pathname), b = await launch(["--autoplay-policy=no-user-gesture-required"]), c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }), p = await c.newPage();
const K = Number(process.env.SLOW ?? 5);
// The worker draws without a graphics card, some 60 ms a frame. So the page's own time runs K times slower than the wall's, animations too, and what is filmed is what a quick machine shows.
await p.addInitScript((k) => { const pn = performance.now.bind(performance), dn = Date.now.bind(Date), t0 = pn(), d0 = dn(); performance.now = () => t0 + (pn() - t0) / k; Date.now = () => Math.round(d0 + (dn() - d0) / k); const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => raf(() => f(performance.now())); const st = window.setTimeout.bind(window), si = window.setInterval.bind(window); window.__real = st; for (const e of ["pointerup", "keydown"]) document.addEventListener(e, () => { window.__at = [dn(), performance.now()]; }, true); window.setTimeout = (f, ms = 0, ...a) => st(f, ms * k, ...a); window.setInterval = (f, ms = 0, ...a) => si(f, ms * k, ...a); const ts = Object.getOwnPropertyDescriptor(Event.prototype, "timeStamp").get; Object.defineProperty(Event.prototype, "timeStamp", { get() { return t0 + (ts.call(this) - t0) / k; } }); }, K);
const errors = []; p.on("pageerror", (e) => errors.push(e.message.split("\n")[0]));
await p.addInitScript(() => { window.__snd = []; const poll = () => { const a = window.__yard?.audio?.(); if (a) for (const l of a.log) window.__snd.push({ t: performance.now(), s: l.sound, o: l.outcome, g: l.gain, from: l.from }); if (a && a.beds) window.__beds = a.beds.map((x) => x.id); window.__real(poll, 16); }; poll(); });
const cdp = await c.newCDPSession(p), frames = []; cdp.on("Page.screencastFrame", (f) => { frames.push([f.metadata.timestamp * 1000, f.data]); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => 0); });
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 70, maxWidth: 864, maxHeight: 467, everyNthFrame: 1 });
await cdp.send("Animation.enable"); await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 / K });
const t00 = Date.now(); await p.goto(site.url.replace(/\/$/, "") + "/index.html?hooks=1"); await p.waitForFunction(() => window.__yard !== undefined);
const find = async (w) => { if (/^\d+,\d+$/.test(w)) return w.split(",").map(Number); const l = w.startsWith("css:") ? p.locator(w.slice(4)) : p.getByText(w, { exact: false }); const n = await l.count(); for (let i = 0; i < n; i++) { const e = l.nth(i); if (await e.isVisible()) { const r = await e.boundingBox(); if (r) return [r.x + r.width / 2, r.y + r.height / 2]; } } throw new Error("not found: " + w); };
const film = async (name, act) => { frames.length = 0; await p.evaluate(() => { window.__snd.length = 0; window.__at = undefined; }); await p.waitForTimeout(60); let t0 = Date.now(), v0 = await p.evaluate(() => performance.now()); await act(); const at0 = await p.evaluate(() => window.__at); if (at0) [t0, v0] = at0; const end = AT.at(-1) * K; while (Date.now() - t0 < end + 200) await p.waitForTimeout(50);
  const all = frames.slice(), snd = await p.evaluate(() => window.__snd.splice(0)); if (all.length) AT.forEach((at, n) => { const f = all.reduce((x, y) => (y[0] - t0 <= at * K + 20 ? y : x), all[0]); writeFileSync(`${out}/${name}-${String(n).padStart(2, "0")}.jpg`, Buffer.from(f[1], "base64")); }); else console.log("nothing drawn");
  console.log(`${name}: ${all.length} frames | ${snd.map((s) => `${Math.round(s.t - v0)} ${s.s}${s.o === "played" ? "" : `(${s.o})`}${s.g && s.g !== 1 ? `*${s.g.toFixed(2)}` : ""}`).join(", ") || "NO SOUND"} | beds ${(await p.evaluate(() => window.__beds ?? [])).join("+")}`); };
if (save !== "-") { const s = JSON.parse(readFileSync(save, "utf8")); await p.evaluate((x) => window.__yard.loadSave(x), s); }
else { await p.waitForTimeout(200); }
await p.waitForFunction(() => window.__yard.idle(), null, { timeout: 30000 }).catch(() => 0); console.log("up after", Date.now() - t00); await p.waitForTimeout(500);
for (const s of steps) {
  try {
    if (s.startsWith("wait ")) { await p.waitForTimeout(Number(s.slice(5))); continue; }
    if (s === "text") { console.log("TEXT", (await p.evaluate(() => document.body.innerText)).replace(/\s+/g, " ").slice(0, 600)); continue; }
    if (s.startsWith("save ")) { continue; }
    const [name, act] = s.split(" = "); const [verb, ...rest] = act.split(" "), what = rest.join(" ");
    if (verb === "key") await film(name, () => p.keyboard.press(what));
    else { const [x, y] = await find(what); if (verb === "press") await film(name, async () => { await p.mouse.move(x, y, { steps: 4 }); await p.mouse.down(); await p.mouse.up(); }); else await film(name, () => p.mouse.move(x, y, { steps: 6 })); }
  } catch (e) { console.log(`${s}: ${e.message.split("\n")[0]}`); await p.screenshot({ path: `${out}/failed.jpg`, type: "jpeg", quality: 70 }); console.log("TEXT", (await p.evaluate(() => document.body.innerText)).replace(/\s+/g, " ").slice(0, 500)); break; }
}
if (errors.length) console.log("ERRORS", errors.join(" | ")); await p.screenshot({ path: `${out}/last.jpg`, type: "jpeg", quality: 75 }); await b.close(); process.exit(0);
