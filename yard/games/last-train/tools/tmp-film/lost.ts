// Whether a stop pressed so many ms after the card was taken is taken. node lost.ts --build <dir> [--view phone] [--speed fast] delays...
import { parseArgs } from "node:util";
import { Camera, FRAME, openBrowser, serve } from "./camera.ts";
import { LOOK } from "./look.ts";
import { reach } from "./take.ts";
const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { build: { type: "string" }, view: { type: "string", default: "desk" }, speed: { type: "string", default: "normal" }, from: { type: "string", default: "reward" } } });
const browser = await openBrowser(false), served = await serve(o.build!);
const whole = LOOK.find((x) => x.id === "s-whole")!;
const mid = (cam: Camera, sel: string) => cam.ask((s) => { const e = document.querySelector(s as string); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sel);
for (const d of positionals.map(Number)) {
  const cam = await Camera.open(browser, served.url, o.view as any, { seed: 1 });
  await reach(cam, whole, o.speed as any);
  const go = async (ms: number) => { let n: any; for (let t = 0; t < ms - 1; t += FRAME) n = await cam.tick(FRAME, "page"); return n; };
  const press = async (p: any) => { await cam.moveTo(p); await go(66); if (o.view !== "desk") Object.assign(cam.hand, p); await cam.down(); if (o.view === "desk") await go(66); await cam.up(); };
  const a = (await mid(cam, '[data-zone="hand"] [data-card-uid]'))!, b = (await mid(cam, '[data-drop^="e"]'))!;
  if (o.view !== "desk") Object.assign(cam.hand, a);
  await cam.moveTo(a); await cam.down(); for (let i = 1; i <= 6; i++) { await cam.moveTo({ x: a.x + (b.x - a.x) * i / 6, y: a.y + (b.y - a.y) * i / 6 }); await go(33); } await cam.up();
  await go(2500);
  await press(await cam.ask(() => { const r = [...document.querySelectorAll('[data-action-key^="takeCard:"]')][1]!.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, null));
  const n0 = await go(Math.max(33, d - 66));
  await cam.ask(() => { const w = window as any; w.__ev = []; for (const t of ["pointerdown", "pointerup", "click"]) { addEventListener(t, (e) => w.__ev.push(`${t}:${(e.target as Element)?.closest?.("[data-stop],[data-action-key]")?.getAttribute("data-stop") ?? "-"}`), { capture: true }); document.addEventListener(t, (e) => w.__ev.push(`${t} let through${e.defaultPrevented ? " (prevented)" : ""}`)); } }, null);
  const stop = await mid(cam, '[data-stop-been="next"], [data-stop-state="open"]');
  if (!stop) { console.log(`${d}: no stop there`); await cam.close(); continue; }
  await press(stop);
  let heard = false, busy: any = n0; for (let i = 0; i < 12; i++) { busy = await cam.tick(FRAME, "page"); }
  await go(1500);
  const gone = await cam.ask(() => `${document.querySelector('[data-region="chart"]') === null ? "TAKEN" : "LOST"} ${[...document.querySelectorAll("[data-region]")].map((e) => e.getAttribute("data-region")).slice(0, 6).join(" ")} | ${(window as any).__ev.join(", ")}`, null);
  console.log(`${o.view} ${o.speed} stop pressed ${d} ms after the card (page busy ${n0?.busy} moving ${n0?.moving}): ${gone}`);
  await cam.close();
}
await browser.close(); served.stop();
