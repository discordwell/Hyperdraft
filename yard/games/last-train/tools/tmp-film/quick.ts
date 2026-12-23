// A player in a hurry: the last blow, a card pressed on the first frame it is there, a stop on the first frame of the chart, in real time. node quick.ts --build <dir> [--phone] [--speed normal|fast|instant] [--motion reduced]
import { parseArgs } from "node:util";
import { openBrowser, serve } from "./camera.ts";
import { MINE } from "./onward.ts";
const { values: o } = parseArgs({ options: { build: { type: "string" }, out: { type: "string", default: "/tmp" }, phone: { type: "boolean", default: false }, speed: { type: "string" }, motion: { type: "string" } } });
const browser = await openBrowser(false);
const served = await serve(o.build!);
const page = await (await browser.newContext(o.phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1728, height: 934 } })).newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(`${served.url}?hooks=1&seed=1`);
await page.waitForFunction(() => (window as unknown as { __yard?: unknown }).__yard !== undefined);
const m = MINE.find((x) => x.id === "o-card-fells")!;
const save = { inner: (m.from as unknown as { state: () => unknown }).state(), seam: [] };
await page.evaluate(async (s) => { const y = (window as unknown as { __yard: { ready(): Promise<void>; loadSave(s: unknown): Promise<void>; settled(): Promise<void> } }).__yard; await y.ready(); await y.loadSave(s); await y.settled(); }, save as never);
if (o.speed !== undefined || o.motion !== undefined) {
  await page.locator('[data-control="settings"]').first().click(); await page.waitForTimeout(500);
  for (const v of [o.speed && `speed-${o.speed}`, o.motion && `motion-${o.motion}`]) if (v) await page.locator(`[data-setting="${v}"]`).click();
  await page.waitForTimeout(200); await page.keyboard.press("Escape"); await page.waitForTimeout(600);
}
await page.waitForTimeout(800);
// Watches every frame, and presses in the page itself on the very frame a thing is there, as a tap at its middle: what a hand would hit there is what takes it.
await page.evaluate(() => {
  const w = window as unknown as { __told: string[] };
  w.__told = [];
  let t0 = 0;
  const now = () => `${Math.round(performance.now() - t0)}`;
  const reach = (e: Element) => { const r = e.getBoundingClientRect(); const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.width > 0 && at !== null && (e.contains(at) || at.contains(e)); };
  let stage = 0, tries = 0, waited = 0;
  /** A press as a hand makes one, at a place of the window. */
  const hit = (e: Element): void => {
    const r = e.getBoundingClientRect(); const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
    const on = document.elementFromPoint(x, y) ?? document.body;
    const how = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerId: 1, pointerType: "mouse", isPrimary: true, view: window, detail: 1 };
    tries++;
    on.dispatchEvent(new PointerEvent("pointerdown", { ...how, buttons: 1 }));
    on.dispatchEvent(new PointerEvent("pointerup", how));
    on.dispatchEvent(new MouseEvent("click", how));
  };
  addEventListener("pointerup", () => { if (t0 === 0) t0 = performance.now(); }, { capture: true });
  const deck = () => document.querySelector('[data-value-of$="deck"]')?.textContent;
  const step = () => {
    const cards = [...document.querySelectorAll('[data-action-key^="takeCard:"]')];
    const stops = [...document.querySelectorAll('[data-stop-been="next"], [data-stop-state="open"]')].filter(reach);
    if (stage === 0 && cards.length > 0) {
      w.__told.push(`${now()}: the offer is there; in reach: ${cards.map(reach).join()}; SKIP ${[...document.querySelectorAll('[data-action-key^="skipCard"]')].map(reach).join()}`);
      stage = 1;
    }
    if (stage === 1 && cards.length > 0) hit(cards[1]!);
    else if (stage === 1) { w.__told.push(`${now()}: the card was taken at press ${tries}; deck says ${deck()}`); stage = 2; tries = 0; }
    if (stage === 2 && stops.length > 0) { w.__told.push(`${now()}: a stop is in reach; deck says ${deck()}`); stage = 3; waited = 0; }
    if (stage === 3) {
      if (document.querySelector('[data-region="chart"]') === null) { w.__told.push(`${now()}: the stop's page is there after press ${tries}; deck says ${deck()}; still going: ${document.querySelectorAll("[data-going]").length}`); stage = 4; }
      else if (stops.length > 0 && ++waited > 3 && waited % 12 === 4) hit(stops[0]!);
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});
const at = async (s: string): Promise<{ x: number; y: number }> => page.evaluate((q) => { const r = document.querySelector(q)!.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height * 0.45 }; }, s);
const [a, b] = [await at('[data-zone="hand"] [data-card-uid]'), await at('[data-drop^="e"]')];
await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 6 }); await page.mouse.up();
await page.waitForTimeout(6000);
console.log(`${o.phone ? "phone" : "desk"} ${o.speed ?? "normal"} ${o.motion ?? ""}`);
for (const l of await page.evaluate(() => (window as unknown as { __told: string[] }).__told)) console.log("  " + l);
console.log(`  after: ${await page.evaluate(() => `${[...document.querySelectorAll("[data-region]")].map((e) => e.getAttribute("data-region")).slice(0, 8).join(" ")}; deck ${document.querySelector('[data-value-of$="deck"]')?.textContent}; going ${document.querySelectorAll("[data-going]").length}`)}`);
for (const e of errors) console.log("  the page said: " + e);
await page.screenshot({ path: `${o.out}/quick-${o.phone ? "phone" : "desk"}-${o.speed ?? "normal"}${o.motion ?? ""}.jpg`, type: "jpeg" }).catch(() => undefined);
await browser.close(); served.stop();
