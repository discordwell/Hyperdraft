// hand-perf.mjs DIST STATE [phone]: what the page itself costs (style, layout, script) at rest and through a play, on the page's own clock.
import { createServer } from "node:http"; import { readFile } from "node:fs/promises"; import { readFileSync } from "node:fs"; import { join, extname } from "node:path"; import { createRequire } from "node:module"; import { homedir } from "node:os";
const [, , dist, st, form] = process.argv; const YARD = process.env.YARD; const req = createRequire(YARD + "/packages/shell/package.json"); const { chromium } = (() => { for (const n of ["playwright", "playwright-core", "@playwright/test"]) { try { return req(n); } catch {} } })();
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };
const srv = createServer(async (q, r) => { let f = decodeURIComponent(new URL(q.url, "http://x").pathname); if (f.endsWith("/")) f += "index.html"; try { const b = await readFile(join(dist, f)); r.writeHead(200, { "content-type": T[extname(f)] ?? "application/octet-stream" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0, "127.0.0.1"); await new Promise((ok) => srv.once("listening", ok));
const [W, H] = form === "phone" ? [844, 390] : [1728, 934];
const b = await chromium.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 0.5, hasTouch: form === "phone", isMobile: form === "phone" }); const p = await c.newPage(); const cdp = await c.newCDPSession(p); await cdp.send("Performance.enable");
await p.goto(`http://127.0.0.1:${srv.address().port}/?hooks=1&seed=11`); await p.waitForFunction(() => "__yard" in window); await p.waitForTimeout(2500);
await p.evaluate((v) => { window.__yard.loadSave(v); }, JSON.parse(readFileSync(`${homedir()}/moth-tools/states/${st}.json`, "utf8"))); await p.waitForTimeout(4000);
// The sea off: its own frames are the graphics card's, and here there is none.
await p.evaluate(() => { let n = 0; window.__frames = () => n; const f = () => { n++; requestAnimationFrame(f); }; f(); });
const m = async () => { const { metrics } = await cdp.send("Performance.getMetrics"); const o = Object.fromEntries(metrics.map((x) => [x.name, x.value])); o.frames = await p.evaluate(() => window.__frames()); return o; };
const over = async (name, ms, go = async () => {}) => { const a = await m(); await go(); await p.waitForTimeout(ms); const z = await m(), f = z.frames - a.frames, d = (k) => z[k] - a[k]; console.log(`${name}: ${f} frames; a frame: style ${(d("RecalcStyleDuration") * 1000 / f).toFixed(2)} ms, layout ${(d("LayoutDuration") * 1000 / f).toFixed(2)} ms (${d("LayoutCount")} layouts, ${d("RecalcStyleCount")} styles), script ${(d("ScriptDuration") * 1000 / f).toFixed(2)} ms`); };
await over("at rest", 6000);
const pick = await p.evaluate(() => { const r = document.querySelector('[data-hand-card="5"], .ph-slot[data-uid="5"], [data-card-uid="5"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
if (form !== "phone") await over("pointed at", 3000, async () => { await p.mouse.move(pick.x, pick.y, { steps: 4 }); });
await over("a play", 3000, async () => { await p.mouse.move(pick.x, pick.y); await p.mouse.down(); await p.mouse.move(W * 0.7, H * 0.35, { steps: 6 }); await p.mouse.up(); });
await b.close(); srv.close(); process.exit(0);
