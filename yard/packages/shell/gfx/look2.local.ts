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
  const t = await page.evaluate(() => { for (const el of document.querySelectorAll<HTMLElement>('[data-card-zone="hand"] [data-term]')) { const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; if (r.width === 0 || document.elementFromPoint(x, y)?.closest("[data-term]") !== el) continue; return { x, y }; } return null; });
  console.log("term", t);
  await page.evaluate(() => { (window as any).__log = []; for (const ty of ["pointerdown","pointerup","pointercancel","contextmenu","click"]) window.addEventListener(ty, (e) => (window as any).__log.push(ty + ":" + (e as PointerEvent).pointerType + ":" + e.defaultPrevented), true); });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: t!.x, y: t!.y, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  for (const ms of [200, 450, 600]) { await page.waitForTimeout(ms === 200 ? 200 : ms === 450 ? 250 : 150); console.log(ms, JSON.stringify(await chain())); }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(300);
  console.log("after", JSON.stringify(await chain()), await page.evaluate(() => (window as any).__log));
} finally {
  await b.close();
  s.close();
}
