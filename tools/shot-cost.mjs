import { createServer } from "node:http"; import { readFile } from "node:fs/promises"; import { readFileSync } from "node:fs"; import { join, extname } from "node:path"; import { createRequire } from "node:module"; import { homedir } from "node:os";
const YARD = homedir() + "/w/foes/yard"; const req = createRequire(YARD + "/packages/shell/package.json"); const { chromium } = (() => { for (const n of ["playwright", "playwright-core", "@playwright/test"]) { try { return req(n); } catch {} } })();
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };
const dist = process.argv[2];
const srv = createServer(async (q, r) => { let f = new URL(q.url, "http://x").pathname; if (f.endsWith("/")) f += "index.html"; try { const b = await readFile(join(dist, f)); r.writeHead(200, { "content-type": T[extname(f)] ?? "application/octet-stream" }); r.end(b); } catch { r.writeHead(404); r.end(); } }); await new Promise((d) => srv.listen(0, d));
const b = await chromium.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await (await b.newContext({ viewport: { width: 1728, height: 934 } })).newPage(); p.on("pageerror", (e) => console.log("ERROR", String(e)));
await p.goto(`http://127.0.0.1:${srv.address().port}/?hooks=1&seed=11`); await p.waitForFunction(() => "__yard" in window); await p.waitForTimeout(1500);
await p.evaluate((v) => { window.__yard.loadSave(v); }, JSON.parse(readFileSync(`${homedir()}/moth-tools/states/${process.argv[3]}.json`, "utf8")));
// shot-cost.mjs DIST STATE: how long a still of a page at rest takes to paint, as its parts are taken away. A page that costs much here costs a weak machine much.
const anims = () => p.evaluate(() => { const m = {}; for (const a of document.getAnimations()) if (a.playState === "running") m[a.animationName ?? "?"] = (m[a.animationName ?? "?"] ?? 0) + 1; return m; });
const cost = async (name) => { const out = []; for (let i = 0; i < 3; i++) { const t = Date.now(); await p.screenshot({ timeout: 20000 }).catch(() => out.push("late")); out.push(Date.now() - t); await p.waitForTimeout(300); } console.log(name.padEnd(12), out.join(" ")); };
await p.waitForTimeout(15000); console.log(JSON.stringify(await anims())); await cost("as is");
for (const [n, css] of [["no blend", "*{mix-blend-mode:normal!important}"], ["no filter", "*{filter:none!important;backdrop-filter:none!important}"], ["no mask", "*{mask:none!important;-webkit-mask:none!important}"], ["no motion", "*,*::before,*::after{animation:none!important}"]]) { await p.addStyleTag({ content: css }); await p.waitForTimeout(500); await cost(n); }
await p.evaluate(() => document.querySelectorAll("canvas").forEach((x) => { x.style.display = "none"; })); await cost("no canvas");
await b.close(); srv.close(); process.exit(0);
