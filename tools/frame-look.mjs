// frame-look.mjs DIST OUTPREFIX STATE[:hover=SEL|:press=SEL|...]...: one browser, a still of each state (SIZE 1728x934 or 844x390x2), with the measured sizes of the words of the hand. JPG=1 also writes OUT.jpg at 1200 wide.
import { createServer } from "node:http"; import { readFile } from "node:fs/promises"; import { readFileSync } from "node:fs"; import { join, extname } from "node:path"; import { createRequire } from "node:module"; import { homedir } from "node:os"; import { execFileSync } from "node:child_process";
const YARD = process.env.YARD; const req = createRequire(YARD + "/packages/shell/package.json"); const { chromium } = req("@playwright/test");
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };
const [dist, out, ...items] = process.argv.slice(2), [W, H, dpr = 1] = (process.env.SIZE ?? "1728x934").split("x").map(Number);
const srv = createServer(async (q, r) => { let f = new URL(q.url, "http://x").pathname; if (f.endsWith("/")) f += "index.html"; try { const b = await readFile(join(dist, f)); r.writeHead(200, { "content-type": T[extname(f)] ?? "application/octet-stream" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0, "127.0.0.1"); await new Promise((ok) => srv.once("listening", ok));
const b = await chromium.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dpr, hasTouch: W < 1000, isMobile: W < 1000, ...(process.env.STILL ? { reducedMotion: "reduce" } : {}) })).newPage(); p.on("pageerror", (e) => console.log("ERROR", String(e.stack).slice(0, 600)));
await p.goto(`http://127.0.0.1:${srv.address().port}/?hooks=1&seed=11`); await p.waitForFunction(() => "__yard" in window); await p.waitForTimeout(1500);
for (const item of items) {
  const [state, ...acts] = item.split(":"); const name = `${out}-${item.replace(/[^\w+]+/g, "_").slice(0, 60)}`;
  await p.evaluate((v) => { window.__yard.loadSave(v); }, JSON.parse(readFileSync(`${homedir()}/moth-tools/states/${state}.json`, "utf8"))); await p.waitForTimeout(3500);
  for (const a of acts) { const i = a.indexOf("="), how = a.slice(0, i), what = a.slice(i + 1);
    if (how === "hover") await p.locator(what).first().hover({ force: true }); else if (how === "press") await p.locator(what).first().click({ force: true }); else if (how === "wait") await p.waitForTimeout(Number(what)); else if (how === "key") await p.keyboard.press(what);
    else if (how === "card") { const box = await p.locator("[data-hand-card], .ph-slot").nth(Number(what)).boundingBox(); await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 }); }
    else if (how === "tap") { const box = await p.locator("[data-hand-card], .ph-slot").nth(Number(what)).boundingBox(); await p.mouse.click(box.x + Math.min(20, box.width / 2), box.y + box.height / 2); }
    await p.waitForTimeout(700); }
  await p.screenshot({ path: `${name}.png` });
  if (process.env.JPG) execFileSync("convert", [`${name}.png`, "-resize", "1200x1200>", "-quality", "84", `${name}.jpg`]);
  const small = await p.evaluate(() => { const out = {}; const w = document.createTreeWalker(document.querySelector('[data-region="fight"]') ?? document.body, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement, s = n.data.trim(); if (!s || !e) continue; const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(), cs = getComputedStyle(e); if (b.width === 0 || cs.visibility === "hidden" || Number(cs.opacity) === 0) continue; let k = 1; for (let x = e; x; x = x.parentElement) { const q = x.getBoundingClientRect(); if (x.offsetWidth > 0) { k = q.width / x.offsetWidth; break; } } const px = Math.round(parseFloat(cs.fontSize) * k * 10) / 10; if (px < 15.95) (out[px] ??= []).push(s.slice(0, 40)); } return out; });
  console.log(name, "under 16:", JSON.stringify(small));
}
await b.close(); srv.close(); process.exit(0);
