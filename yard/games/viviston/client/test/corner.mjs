// The corner of every page (`corner.tsx`), by hand, on the game as it is built: with a hand picked in a fight each of the four opens over it, and goes away by the same press, by Escape and by a press beside it; the
// hand is still picked. (The owner, 2026-12-24.) From yard/, after `node harness/bin/yard.ts shelf-build --game viviston --out DIR`: node games/viviston/client/test/corner.mjs DIR [folder for pictures]
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join } from "node:path";

const [SITE, PICTURES] = process.argv.slice(2), here = (p) => new URL(p, import.meta.url);
const { chromium } = createRequire(here("../../../../packages/shell/package.json"))("@playwright/test");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png", ".json": "application/json", ".svg": "image/svg+xml" };
const old = JSON.parse(readFileSync(here("../../test/fixtures/saves-59d0d7c13.json"), "utf8"));
const srv = createServer((q, r) => {
  let f = join(SITE, decodeURIComponent(new URL(q.url, "http://x").pathname));
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
  if (!existsSync(f)) return void r.writeHead(404).end();
  r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f));
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const b = await chromium.launch({ ...(existsSync(chromium.executablePath()) ? {} : { channel: "chrome" }), args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
let wrong = 0;
try {
  for (const [form, viewport, more] of [["desk", { width: 1440, height: 900 }, {}], ["phone", { width: 844, height: 390 }, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
    const p = await (await b.newContext({ viewport, ...more })).newPage(), { width: W, height: H } = viewport;
    p.on("pageerror", (e) => { wrong++; console.log(form, String(e)); });
    await p.goto(`http://127.0.0.1:${srv.address().port}/?hooks=1&start=title`);
    await p.waitForFunction(() => globalThis.__yard?.loadSave !== undefined); await p.evaluate(() => __yard.ready());
    await p.evaluate((state) => __yard.loadSave(state), old.saves["2 fight"]);
    await p.waitForSelector(".hff-touch"); await p.waitForTimeout(6000);
    const held = async () => { await p.mouse.move(W / 2 + Math.random() * 9, H * 0.45); await p.waitForTimeout(150); return p.evaluate(() => document.querySelector(".hff-touch")?.dataset.hand === "shut"); };
    const opened = () => p.evaluate(() => document.querySelector("[role=dialog]")?.dataset.region ?? null);
    const picture = (name) => (PICTURES === undefined ? null : p.screenshot({ path: join(PICTURES, `corner-${form}-${name}.jpg`), type: "jpeg", quality: 88 }));
    await p.keyboard.press("1");
    if (!(await held())) { wrong++; console.log(form, "no hand can be picked"); }
    await picture("picked");
    const sign = async (name) => { const r = await p.locator(`[data-region="corner"] [data-control="${name}"]`).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
    for (const name of ["deck", "map", "rules", "settings"]) {
      const at = await sign(name), press = () => p.mouse.click(...at), key = { deck: "d", map: "m" }[name];
      const ways = { "the same press": press, Escape: () => p.keyboard.press("Escape"), "a press beside it": () => p.mouse.click(name === "settings" ? W * 0.3 : W * 0.012, H * 0.5), ...(key === undefined ? {} : { "its key": () => p.keyboard.press(key) }) };
      for (const [way, shut] of Object.entries(ways)) {
        await p.waitForTimeout(700); // no second press of the last one
        await (way === "its key" ? p.keyboard.press(key) : press()); await p.waitForTimeout(700);
        const is = await opened(); if (way === "the same press") { await p.waitForTimeout(1500); await picture(name); }
        await shut(); await p.waitForTimeout(500);
        const left = await opened(), still = await held(), ok = is !== null && left === null && still; if (!ok) wrong++;
        console.log(form, name, way, ok ? "ok" : `WRONG: opened ${is}, left ${left}, the hand ${still ? "is" : "is not"} picked`);
      }
    }
    await p.context().close();
  }
} finally { await b.close(); srv.close(); }
console.log(wrong === 0 ? "all well" : `${wrong} wrong`);
process.exitCode = wrong === 0 ? 0 : 1;
