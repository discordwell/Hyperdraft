// The settings on the sea floor (client/bed.tsx) by a real mouse at 1728 by 934, by a finger at 844 by 390 and by the keys:
// every choice is taken where its word stands, a clam by itself, the crab and the star drawn along their grooves, and a snail
// drawn along sets how loud it is and is heard once as it is let go. Everything stands in the window, nothing of it on
// another, no word too small. On a page served by `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/bed.browser.ts [--url http://127.0.0.1:5301/] [--shots DIR] [--small]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { STOP } from "../../content/keys.ts";
import type { Shape } from "../shape.tsx";
import { stood } from "./stood.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, shots: { type: "string" }, small: { type: "boolean", default: false } } });
const { engine } = (await loadClientWith<typeof import("../play.ts")>(readManifest("pelagic"), join(import.meta.dirname, "../play.ts"))).client as unknown as GameClient<Shape>;
type Win = { __yard: ShellHooks };
const SIZES = o.small ? ([["desk", 1024, 768], ["phone", 667, 375]] as const) : ([["desk", 1728, 934], ["phone", 844, 390]] as const);
const LEAST = { desk: { word: 16, tap: 24 }, phone: { word: 13, tap: 44 } } as const;
let faults = 0;
const browser = await launch();
for (const [form, width, height] of SIZES) {
  const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", form, ...a));
  const page = await (await browser.newContext({ viewport: { width, height }, ...(form === "phone" ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : {}) })).newPage();
  page.on("pageerror", (e) => fault("page error", e.message));
  const cdp = await page.context().newCDPSession(page);
  type At = { readonly x: number; readonly y: number };
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", at?: At) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: at === undefined ? [] : [{ x: at.x, y: at.y }] });
  const press = (at: At) => (form === "phone" ? page.touchscreen.tap(at.x, at.y) : page.mouse.click(at.x, at.y));
  const drag = async (from: At, to: At): Promise<void> => {
    const on = (i: number): At => ({ x: from.x + ((to.x - from.x) * i) / 12, y: from.y + ((to.y - from.y) * i) / 12 });
    // A finger rests on it a while first, as one does.
    if (form === "phone") await touch("touchStart", from).then(() => page.waitForTimeout(600));
    else await page.mouse.move(from.x, from.y).then(() => page.mouse.down());
    for (let i = 1; i <= 12; i++) {
      await (form === "phone" ? touch("touchMove", on(i)) : page.mouse.move(on(i).x, on(i).y));
      await page.waitForTimeout(16);
    }
    await (form === "phone" ? touch("touchEnd") : page.mouse.up());
    await page.waitForTimeout(120);
  };
  const box = async (sel: string) => (await page.locator(sel).first().boundingBox())!;
  /** `at`: how far along it, from 0 to 1. */
  const on = async (sel: string, at = 0.5, down = 0.5): Promise<At> => box(sel).then((b) => ({ x: b.x + b.width * at, y: b.y + b.height * down }));
  const taken = (id: string) => page.evaluate((x) => document.querySelector(`[data-bed] [data-setting^="${x}-"][aria-checked="true"]`)?.getAttribute("data-setting"), id);
  const loud = (id: string) => page.evaluate((x) => Number(document.querySelector<HTMLInputElement>(`[data-bed] input[data-setting="${x}"]`)?.value), id);
  const blows = () => page.evaluate(() => (window as unknown as Win).__yard.audio()?.log.filter((s) => s.sound === "strike.mid").map((s) => `${s.seq}:${s.outcome}`) ?? []);
  const see = async (name: string): Promise<void> => {
    if (o.shots === undefined) return;
    mkdirSync(o.shots, { recursive: true });
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(o.shots, `bed-${width}-${name}.jpg`), type: "jpeg", quality: 88 });
  };

  await page.goto(`${o.url}?hooks=1`);
  await page.waitForFunction(() => "__yard" in window, null, { timeout: 120_000 });
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  await page.evaluate((x: unknown) => (window as unknown as Win).__yard.loadSave(x as never), engine.pack!.enter!(stood(1, STOP.fight)) as unknown);
  await still(page);
  await press(await on('[data-control="settings"]'));
  await page.locator("[data-bed]").waitFor();
  await page.waitForTimeout(500);
  await see("open");

  // Where everything stands, and how large its words are.
  const bad = await page.evaluate(({ word, tap }) => {
    const out: string[] = [];
    const bed = document.querySelector("[data-bed]")!;
    const all = [...bed.querySelectorAll<HTMLElement>("[data-setting],[data-control]")].map((e) => ({ name: e.dataset["setting"] ?? e.dataset["control"]!, r: e.getBoundingClientRect() }));
    for (const { name, r } of all) {
      if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push(`${name} stands out of the window (${Math.round(r.left)} ${Math.round(r.top)} ${Math.round(r.right)} ${Math.round(r.bottom)})`);
      if (r.width < tap || r.height < tap) out.push(`${name} is ${Math.round(r.width)} by ${Math.round(r.height)}`);
    }
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => {
      const [w, h] = [Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top)];
      if (w > 1 && h > 1) out.push(`${a.name} lies on ${b.name} by ${Math.round(w)} by ${Math.round(h)}`);
    }));
    const texts = document.createTreeWalker(bed, NodeFilter.SHOW_TEXT, (n) => (n.parentElement!.closest("style") === null && n.textContent!.trim() !== "" ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP));
    while (texts.nextNode()) {
      const e = texts.currentNode.parentElement!;
      const px = Number.parseFloat(getComputedStyle(e).fontSize);
      if (px < word) out.push(`"${texts.currentNode.textContent}" is written at ${px}`);
      if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline") out.push(`"${texts.currentNode.textContent}" is wider than its place`);
    }
    return out;
  }, LEAST[form]);
  bad.forEach((b) => fault(b));

  // Every choice where its word stands; motion as it was at the end.
  const choices = await page.evaluate(() => [...document.querySelectorAll('[data-bed] [role="radio"]')].map((e) => e.getAttribute("data-setting")!));
  if (choices.length < 13) fault("only", choices.length, "choices");
  for (const c of [...choices, "speed-normal", "motion-full", "labels-off", "record-on", "sound-on"]) {
    await press(await on(`[data-setting="${c}"]`, 0.5, 0.8));
    await page.waitForTimeout(40);
    const now = await taken(c.split("-")[0]!);
    if (now !== c) fault(c, "was pressed and", now, "is taken");
  }
  // A clam by itself.
  for (const id of ["sound", "labels", "record"]) {
    const was = await taken(id);
    for (const want of [false, true]) {
      const b = await box(`[data-lies="${id}"] [role="radiogroup"]`);
      await press(form === "phone" ? { x: b.x + 30, y: b.y + 22 } : { x: b.x + b.width / 2, y: b.y + 50 });
      await page.waitForTimeout(40);
      if (((await taken(id)) === was) !== want) fault("the clam of", id, "did not turn");
    }
  }
  // The crab and the star drawn along, past the end too, and let go between two places.
  for (const [id, places] of [["speed", ["normal", "fast", "instant"]], ["motion", ["system", "reduced", "full", "lively"]]] as const) {
    const groove = `[data-lies="${id}"] [role="radiogroup"]`;
    const n = places.length;
    for (const [from, to, at] of [[0, n - 1, 1.02], [n - 1, 1, (1 + 0.8) / n], [1, 0, -0.1]] as const) {
      await press(await on(`[data-setting="${id}-${places[from]}"]`, 0.5, 0.8));
      await drag(await on(groove, (from + 0.5) / n, 0.35), await on(groove, at, 0.35));
      if ((await taken(id)) !== `${id}-${places[to]}`) fault(id, "drawn from", places[from], "to", places[to], "stands at", await taken(id));
    }
  }
  await press(await on('[data-setting="motion-full"]', 0.5, 0.8));
  // A snail drawn along: as loud as it stands, and one blow as it is let go.
  for (const id of ["music", "effects"]) {
    for (const to of [0.3, 0.72]) {
      const now = (await loud(id)) / 100;
      const slider = `[data-setting="${id}"]`;
      const b = await box(slider);
      const who = form === "phone" ? 48 : 62;
      const along = (v: number): At => ({ x: b.x + who / 2 + v * (b.width - who), y: b.y + b.height / 2 });
      const was = await blows();
      await drag(along(now), along(to));
      await page.waitForTimeout(250);
      if (Math.abs((await loud(id)) - 100 * to) > 5) fault(id, "drawn to", to, "is at", await loud(id));
      const heard = (await blows()).filter((x) => !was.includes(x));
      if (heard.length !== 1) fault(id, "let go is heard", heard.length, "times", heard);
      const snail = await page.evaluate((x) => { const r = document.querySelector(`[data-lies="${x}"] .bed-snail`)!.getBoundingClientRect(); return r.x + r.width / 2; }, id);
      if (Math.abs(snail - along((await loud(id)) / 100).x) > 3) fault("the snail of", id, "stands", Math.round(snail - along((await loud(id)) / 100).x), "px off");
    }
  }
  await see("set");
  if (form === "desk") {
    // The keys alone.
    await page.locator('[data-setting="music"]').focus();
    const was = await loud("music");
    await page.keyboard.press("ArrowRight");
    if ((await loud("music")) !== was + 5) fault("the right arrow takes music from", was, "to", await loud("music"));
    await page.locator('[data-setting="speed-normal"]').focus();
    await page.keyboard.press("ArrowRight");
    if ((await taken("speed")) !== "speed-fast") fault("the right arrow takes speed to", await taken("speed"));
    await page.keyboard.press("ArrowLeft");
    await page.locator('[data-setting="labels-on"]').focus();
    await page.keyboard.press("Enter");
    if ((await taken("labels")) !== "labels-on") fault("Enter does not open a clam");
    await see("keys");
    await press(await on('[data-setting="labels-off"]', 0.5, 0.8));
    // What is said of the thing under the pointer goes first. While the browser takes its picture of the page that goes,
    // that page still stands and nothing is pressed (packages/shell/src/app/turn.ts).
    const shut = () => page.locator("[data-bed]").waitFor({ state: "detached", timeout: 1500 }).then(() => true, () => false);
    await page.keyboard.press("Escape");
    if (!(await shut())) await page.keyboard.press("Escape");
    if (!(await shut())) fault("Escape does not shut it");
    await page.waitForFunction(() => document.documentElement.dataset["turnFrom"] === undefined);
    await press(await on('[data-control="settings"]'));
    await page.locator("[data-bed]").waitFor();
    await page.waitForTimeout(400);
  }
  await press(await on('[data-bed] [data-control="drawer-close"]'));
  await page.waitForTimeout(200);
  if ((await page.locator("[data-bed]").count()) !== 0) fault("the cross does not shut it");
  console.log(form, width, "by", height, "done");
}
await browser.close();
console.log("faults", faults);
process.exit(faults === 0 ? 0 : 1);
