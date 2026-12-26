// `yard film` (film/), by which the leads see and hear a game as it moves: the bugs that made a film lie.

import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { expect, it, onTestFinished } from "vitest";
import { testDir } from "../../packages/tmp/src/test.ts";
import { type Block, lane } from "../film/lay.ts";
import { browserBeside } from "../film/needs.ts";

const { chromium } = createRequire(new URL("../../packages/shell/package.json", import.meta.url))("@playwright/test") as typeof import("../../packages/shell/node_modules/@playwright/test/index.js");

// 2026-12-23: on a machine that stood still for a third of a second, the blocks of sound made at once after it were laid on top
// of each other, and a film named peaks nobody heard.
it("the sound lies where it was heard: blocks that come late one after the other, and a pause as long as it was", () => {
  const RATE = 48_000, N = 8192, MS = (N / RATE) * 1000;
  /** How far each of these blocks is laid behind the one before, the first a second in, each made `late(i)` ms late; handed out once a second. */
  const steps = (count: number, late: (i: number) => number): readonly number[] => {
    const all: Block[] = Array.from({ length: count }, (_, i) => ((t) => ({ t, at: Math.round((t * RATE) / 1000) - N, frame: i * N, n: N, heard: true }))(1000 + (i + 1) * MS + late(i)));
    const l = lane(RATE), out: number[] = [];
    for (let now = 0, i = 0; now < all.at(-1)!.t + 3000; now += 1000) {
      while (i < all.length && all[i]!.t <= now) l.block(all[i++]!);
      out.push(...l.due(now).map((b) => b.pos));
    }
    expect(out).toHaveLength(count);
    return out.slice(1).map((x, i) => x - out[i]!);
  };
  expect(new Set(steps(60, (i) => Math.max(0, 360 - (i % 15) * MS)))).toEqual(new Set([N]));
  expect(steps(40, (i) => (i < 20 ? 0 : 2000)).filter((x) => x !== N).map((x) => Math.round(((x - N) / RATE) * 1000))).toEqual([2000]);
});

type Clock = { state(): { readonly stood: number }; hold(at: number): void; to(at: number): Promise<number> };
type Held = { readonly __filmClock: Clock };
/** A page with this on it, its clock held by the film; `begin` sets it going. */
async function filmed(html: string, begin: () => void) {
  const executablePath = browserBeside(chromium.executablePath()), browser = await chromium.launch(executablePath === undefined ? {} : { executablePath });
  onTestFinished(() => browser.close());
  const page = await browser.newPage();
  await page.addInitScript({ path: join(import.meta.dirname, "../film/slow.js") });
  await page.goto(`data:text/html,${html}`);
  await page.evaluate(() => (window as unknown as Held).__filmClock.hold(0));
  await page.evaluate(begin);
  const start = await page.evaluate(() => (window as unknown as Held).__filmClock.state().stood);
  return {
    page,
    to: (ms: number) => page.evaluate((at) => (window as unknown as Held).__filmClock.to(at), start + ms),
    look: () => page.evaluate(() => [...document.querySelectorAll("i")].map((e) => Math.round(Number(getComputedStyle(e).opacity) * 100))),
  };
}

// 2026-12-24, one game's films: what a hand began ran on by itself while the next picture was taken, and stood at its end in it.
it("what a press, a pointer or an answer sets moving between two pictures waits for the next one", { timeout: 60_000 }, async () => {
  const { page, to, look } = await filmed("<style>i{display:inline-block;width:50px;height:50px;opacity:0;transition:opacity 100ms linear}i:hover,i.on{opacity:1}</style><i id=a></i><i id=b></i><i id=c></i><i id=d></i>", () => {
    const el = (id: string) => document.getElementById(id)!, { port1, port2 } = new MessageChannel();
    // As React draws after a press, and as an answer from elsewhere comes.
    port1.onmessage = () => { el("c").classList.add("on"); void fetch("data:,").then(() => el("d").animate({ opacity: [0, 1] }, { duration: 100, fill: "forwards" })); };
    el("b").addEventListener("pointerdown", () => { el("b").classList.add("on"); port2.postMessage(0); });
  });
  await to(33);
  const [a, b] = await Promise.all(["#a", "#b"].map(async (id) => (await page.locator(id).boundingBox())!));
  await page.mouse.move(b!.x + 9, b!.y + 9);
  await page.mouse.down();
  await page.mouse.move(a!.x + 9, a!.y + 9);
  await page.waitForTimeout(400);
  expect(await look()).toEqual([0, 0, 0, 0]);
  await to(83);
  expect(await look()).toEqual([50, 50, 50, 50]);
});

// The same day: on a page with slow frames a movement stood at its beginning again for a picture or two after it had ended.
it("what moves goes on with the pictures and by nothing else, and what has ended stays so", { timeout: 60_000 }, async () => {
  const { page, to, look } = await filmed("<style>@keyframes in{from{opacity:0}}@keyframes on{to{opacity:.5}}</style><i id=a>a</i><i id=b>b</i>", () => {
    document.getElementById("a")!.style.animation = "in 100ms linear";
    document.getElementById("b")!.style.animation = "on 100ms linear infinite alternate";
  });
  await to(0);
  await to(50);
  await page.waitForTimeout(150);
  expect(await look()).toEqual([50, 75]);
  for (const ms of [150, 250]) {
    await to(ms);
    expect(await look()).toEqual([100, 75]);
  }
});

// 2026-12-23: a machine with another build than the one Playwright names got no browser.
it("the newest browser that is there films where the one Playwright names is not", () => {
  const store = testDir("yard-browsers-"), named = join(store, "chromium-1254/chrome-linux64/chrome");
  const put = (file: string): string => (mkdirSync(dirname(join(store, file)), { recursive: true }), writeFileSync(join(store, file), ""), join(store, file));
  expect(() => browserBeside(named)).toThrow("playwright install chromium");
  put("chromium-999/chrome-linux64/chrome");
  const newest = put("chromium-1260/chrome-linux64/chrome");
  expect(browserBeside(named)).toBe(newest);
});
