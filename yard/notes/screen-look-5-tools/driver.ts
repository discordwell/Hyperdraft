// Screen look 5's driver: one held page on the built site (port 4831), driven over HTTP (port 4839) so a look can act
// between moves. Opens only loaded states (a frame's save from a frame file, or a client fixture), never a whole game.
// POST JSON {op, ...}. Run from yard/packages/client: node ../../notes/screen-look-5-tools/driver.ts
// Ops: open {w,h,touch,frozen}, load {id, file}, shot {name, full}, palette {name}, words, check, eval {js}, click,
// move, hover {sel}, key, tap, longpress, drag, errors, close.

import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import type { BrowserContext, CDPSession, Page } from "@playwright/test";
import { launch } from "../../packages/client/gfx/browser.ts";
import { serve } from "../../packages/client/gfx/serve.ts";
import { GREY_PICTURES, measure } from "../../packages/client/e2e/palette.ts";

const SHOTS = new URL("../../packages/client/shots/v2/look5/", import.meta.url).pathname;
const FRAMES = new URL("../../loops/frames.jsonl", import.meta.url).pathname;
const server = await serve(4831);
const browser = await launch();
let context: BrowserContext | null = null;
let page: Page = null as unknown as Page;
let cdp: CDPSession = null as unknown as CDPSession;
const errors: string[] = [];
const cache = new Map<string, Map<string, unknown>>();

function framesOf(file: string): Map<string, unknown> {
  let m = cache.get(file);
  if (m === undefined) {
    m = new Map();
    for (const l of readFileSync(file, "utf8").split("\n")) if (l.trim() !== "") {
      const f = JSON.parse(l) as { id: string; save: unknown };
      m.set(f.id, f.save);
    }
    cache.set(file, m);
  }
  return m;
}

const Y = (js: string) => page.evaluate(js);
const touch = (type: string, pts: [number, number][]) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y]) => ({ x, y })) } as never);

const ops: Record<string, (c: Record<string, any>) => Promise<unknown>> = {
  async open({ w = 1440, h = 900, touch: t = false, frozen = false }) {
    if (context) await context.close();
    context = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: t });
    page = await context.newPage();
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(`page: ${e.message}`));
    cdp = await context.newCDPSession(page);
    await page.goto(`${server.url}index.html?hooks=1${frozen ? "&frozen=1" : ""}`);
    await page.waitForFunction(() => (window as any).__yard !== undefined, undefined, { timeout: 30000 });
    await Y("window.__yard.ready()");
    return { ok: true };
  },
  async viewport({ w, h }) { await page.setViewportSize({ width: w, height: h }); return { ok: true }; },
  async load({ id, file = FRAMES, save = false }) {
    const s = framesOf(file).get(id);
    if (s === undefined) throw new Error(`no frame ${id}`);
    await page.evaluate(([x, o]) => (window as any).__yard.loadSave(x, o), [s, { save }] as const);
    await Y("window.__yard.settled()");
    return { ok: true, screen: await page.locator("body").getAttribute("data-screen") };
  },
  async settle() { await Y("window.__yard.settle()"); return { ok: true }; },
  async shot({ name, full = false }) {
    await Y("document.fonts.ready");
    const path = `${SHOTS}${name}.png`;
    await page.screenshot({ path, fullPage: full });
    return { path };
  },
  async shotTo({ path }) {
    await Y("document.fonts.ready");
    await page.screenshot({ path });
    return { path };
  },
  async palette({ name }) {
    const tag = await page.addStyleTag({ content: GREY_PICTURES });
    if (name) await page.screenshot({ path: `${SHOTS}${name}-palette.png` });
    const m = await measure(page, null);
    await tag.evaluate((el) => (el as Element).remove());
    return m;
  },
  async words() {
    return page.evaluate(() => { const w = (window as any).__yard.words(); return { screen: w.words.screen.length, cards: w.words.cards.length, rules: w.words.rules.length, line: w.words.line.length, list: w.words.screen.join(" "), long: w.long, clock: w.clock }; });
  },
  async check({ opts = {} }) { return page.evaluate((o) => (window as any).__yard.check(o), opts); },
  async eval({ js }) { return { value: await page.evaluate(js) }; },
  async click({ x, y, sel }) { if (sel) await page.locator(sel).first().click(); else await page.mouse.click(x, y); return { ok: true }; },
  async move({ x, y }) { await page.mouse.move(x, y, { steps: 4 }); return { ok: true }; },
  async hover({ sel }) { await page.locator(sel).first().hover(); return { ok: true }; },
  async focus({ sel }) { await page.locator(sel).first().focus(); return { ok: true }; },
  async key({ key, times = 1 }) { for (let i = 0; i < times; i++) await page.keyboard.press(key); return { ok: true }; },
  async tap({ x, y }) { await touch("touchStart", [[x, y]]); await page.waitForTimeout(40); await touch("touchEnd", []); return { ok: true }; },
  async longpress({ x, y, ms = 650 }) { await touch("touchStart", [[x, y]]); await page.waitForTimeout(ms); await touch("touchEnd", []); return { ok: true }; },
  async drag({ from, to, steps = 12 }) {
    await page.mouse.move(from[0], from[1]); await page.mouse.down(); await page.waitForTimeout(80);
    await page.mouse.move(to[0], to[1], { steps }); await page.waitForTimeout(80); await page.mouse.up();
    return { ok: true };
  },
  async wait({ ms }) { await page.waitForTimeout(ms); return { ok: true }; },
  async box({ sel }) { return page.locator(sel).evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), t: (e.textContent ?? "").trim().slice(0, 60), aria: e.getAttribute("aria-label") }; })); },
  async errors({ clear = false }) { const e = [...errors]; if (clear) errors.length = 0; return { errors: e }; },
  async close() { setTimeout(() => process.exit(0), 50); await browser.close(); server.close(); return { ok: true }; },
};

createServer(async (req, res) => {
  let body = "";
  for await (const c of req) body += c;
  try {
    const cmd = JSON.parse(body || "{}") as Record<string, any>;
    const f = ops[cmd["op"]];
    if (!f) throw new Error(`no op ${cmd["op"]}`);
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(await f(cmd)));
  } catch (e) {
    res.writeHead(500, { "content-type": "application/json" }).end(JSON.stringify({ error: String((e as Error)?.stack ?? e) }));
  }
}).listen(4839, "127.0.0.1", () => console.log("driver on 4839"));
