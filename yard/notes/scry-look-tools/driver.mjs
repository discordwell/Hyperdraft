// The scry look's held browser page, driven over HTTP so an agent can look between moves (screen-look-4's driver,
// trimmed). POST JSON {op, ...} to 127.0.0.1:$DRIVER_PORT. Shots land in packages/client/shots/scry-look/.
// Zoom is browser zoom: a window W by H at Z% is a CSS viewport W/Z by H/Z drawn at device scale Z.
import { createServer } from "node:http";
import { mkdirSync } from "node:fs";
const ROOT = new URL("../../", import.meta.url).pathname; // yard/
const { chromium } = await import(`${ROOT}packages/client/node_modules/@playwright/test/index.mjs`);
const SHOTS = `${ROOT}packages/client/shots/scry-look/`;
mkdirSync(SHOTS, { recursive: true });
const BASE = process.env.YARD_BASE ?? "http://127.0.0.1:4877/";

const browser = await chromium.launch();
let context = null;
let page = null;
let cdp = null;
const errors = [];

async function open({ w = 1440, h = 900, zoom = 1, touch = false, url = "index.html?hooks=1", keepStorage = null }) {
  if (context) await context.close();
  const vw = Math.round(w / zoom), vh = Math.round(h / zoom);
  context = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: zoom, hasTouch: touch, isMobile: false, ...(keepStorage ? { storageState: keepStorage } : {}) });
  page = await context.newPage();
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`page: ${e.message}`));
  cdp = await context.newCDPSession(page);
  await page.goto(BASE + url);
  await page.waitForFunction(() => window.__yard !== undefined, undefined, { timeout: 30000 });
  await page.evaluate(() => window.__yard.ready());
  return { ok: true, viewport: { w: vw, h: vh } };
}

async function touch(type, points) {
  await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points.map(([x, y]) => ({ x, y })) });
}

const ops = {
  open,
  async viewport({ w, h }) { await page.setViewportSize({ width: w, height: h }); return { ok: true }; },
  async shot({ name, clip }) {
    await page.evaluate(() => document.fonts.ready);
    const path = `${SHOTS}${name}.png`;
    await page.screenshot({ path, clip });
    return { path };
  },
  async click({ x, y, sel, button = "left" }) {
    if (sel) await page.locator(sel).first().click({ button }); else await page.mouse.click(x, y, { button });
    return { ok: true };
  },
  async move({ x, y }) { await page.mouse.move(x, y, { steps: 4 }); return { ok: true }; },
  async drag({ from, to, steps = 14, hold = 60 }) {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.waitForTimeout(hold);
    await page.mouse.move(to[0], to[1], { steps });
    await page.waitForTimeout(hold);
    await page.mouse.up();
    return { ok: true };
  },
  async key({ key, times = 1 }) { for (let i = 0; i < times; i++) await page.keyboard.press(key); return { ok: true }; },
  async tap({ x, y }) { await touch("touchStart", [[x, y]]); await page.waitForTimeout(50); await touch("touchEnd", []); return { ok: true }; },
  async longpress({ x, y, ms = 650 }) { await touch("touchStart", [[x, y]]); await page.waitForTimeout(ms); await touch("touchEnd", []); return { ok: true }; },
  async tdrag({ from, to, steps = 14 }) {
    await touch("touchStart", [from]);
    await page.waitForTimeout(60);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      await touch("touchMove", [[from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]]);
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(60);
    await touch("touchEnd", []);
    return { ok: true };
  },
  async wait({ ms }) { await page.waitForTimeout(ms); return { ok: true }; },
  async idle({ timeout = 30000 } = {}) {
    await page.waitForFunction(() => window.__yard.idle(), undefined, { timeout, polling: 30 });
    return { ok: true };
  },
  async eval({ js }) { return { value: await page.evaluate(js) }; },
  async errors({ clear = false } = {}) { const e = [...errors]; if (clear) errors.length = 0; return { errors: e }; },
  async storage() { return { value: await context.storageState() }; },
  async close() { setTimeout(() => process.exit(0), 50); await browser.close(); return { ok: true }; },
};

createServer(async (req, res) => {
  let body = "";
  for await (const c of req) body += c;
  try {
    const cmd = JSON.parse(body || "{}");
    const f = ops[cmd.op];
    if (!f) throw new Error(`no op ${cmd.op}`);
    const out = await f(cmd);
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(out));
  } catch (e) {
    res.writeHead(500, { "content-type": "application/json" }).end(JSON.stringify({ error: String((e && e.stack) || e) }));
  }
}).listen(Number(process.env.DRIVER_PORT ?? 4878), "127.0.0.1", () => console.log(`driver on ${process.env.DRIVER_PORT ?? 4878}`));
