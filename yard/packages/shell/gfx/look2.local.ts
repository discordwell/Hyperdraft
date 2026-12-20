// scratch look (not committed): phone + finger
import { chromium } from "@playwright/test";
import { serve } from "./serve.ts";
import { openInSlot } from "../../lock/src/index.ts";
const out = process.env["LOOK_OUT"]!;
const dir = process.argv[2]!;
const W = Number(process.argv[3] ?? 800), H = Number(process.argv[4] ?? 360);
const s = await serve(4918, dir);
const b = await openInSlot("look2", () => chromium.launch({ channel: "chromium" }));
try {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("pageerror", e.message));
  const cdp = await ctx.newCDPSession(page);
  const tap = async (x: number, y: number) => {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(250);
  };
  const hold = async (x: number, y: number) => {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
    await page.waitForTimeout(650);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(250);
  };
  const chain = () => page.evaluate(() => [...document.querySelectorAll("[data-explain]")].map((e) => { const r = e.getBoundingClientRect(); return [e.getAttribute("data-explain"), e.getAttribute("data-tip-open"), Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom), [...e.querySelectorAll("button, [data-in-word]")].map((c) => { const q = c.getBoundingClientRect(); return `${c.getAttribute("data-tip-wiki") !== null ? "wiki" : c.hasAttribute("data-tip-close") ? "close" : c.hasAttribute("data-tip-back") ? "back" : (c.textContent ?? "").slice(0, 8)}:${Math.round(q.width)}x${Math.round(q.height)}`; }).join(" ")]; }));
  await page.goto(`${s.url}index.html?hooks=1&motion=off`);
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as any).__yard.ready());
  const saves = await page.evaluate(() => (window as any).__yard.frames().filter((f: any) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t: string) => /^(moment|drawer|intro|names|rest|scene|staging)/.test(t))).map((f: any) => f.save));
  await page.evaluate((sv) => (window as any).__yard.loadSave(sv), saves[0]);
  await page.evaluate(() => (window as any).__yard.settled());
  console.log("form", await page.evaluate(() => document.querySelector("[data-form]")?.getAttribute("data-form")));
  const bell = await page.locator('[data-held="relic/bench_bell"]').boundingBox();
  await tap(bell!.x + bell!.width / 2, bell!.y + bell!.height / 2);
  console.log("1", JSON.stringify(await chain()));
  await page.screenshot({ path: `${out}/p1-${W}.png` });
  let w = await page.locator('[data-explain] [data-in-word][data-term="steady"]').first().boundingBox();
  await tap(w!.x + w!.width / 2, w!.y + w!.height / 2);
  console.log("2", JSON.stringify(await chain()));
  await page.screenshot({ path: `${out}/p2-${W}.png` });
  w = await page.locator('[data-explain] [data-in-word][data-term="block"]').first().boundingBox();
  await tap(w!.x + w!.width / 2, w!.y + w!.height / 2);
  console.log("3", JSON.stringify(await chain()));
  await page.screenshot({ path: `${out}/p3-${W}.png` });
  const back = await page.locator("[data-tip-back]").boundingBox();
  if (back) { await tap(back.x + back.width / 2, back.y + back.height / 2); console.log("back", JSON.stringify(await chain())); }
  // close by tapping outside
  await tap(W - 30, H / 2);
  console.log("closed", JSON.stringify(await chain()));
  // hand card hold
  const hc = await page.locator('[data-card-zone="hand"]').first().boundingBox();
  await hold(hc!.x + hc!.width / 2, hc!.y + hc!.height / 2);
  console.log("hand", JSON.stringify(await chain()));
  await page.screenshot({ path: `${out}/p4-${W}.png` });
} finally {
  await b.close();
  s.close();
}
