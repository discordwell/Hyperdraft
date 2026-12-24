// The page's clock while a moment is filmed picture by picture (film/slow.js), in a browser.

import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import { browserBeside } from "../film/needs.ts";

const { chromium } = createRequire(new URL("../../packages/shell/package.json", import.meta.url))("@playwright/test") as typeof import("../../packages/shell/node_modules/@playwright/test/index.js");
type Held = { readonly __filmClock: { state(): { readonly stood: number }; hold(at: number): void; to(at: number): Promise<number>; wake(behind: number): void } };

const filmed = async (page: import("../../packages/shell/node_modules/@playwright/test/index.js").Page, html: string): Promise<void> => {
  await page.addInitScript({ path: fileURLToPath(new URL("../film/slow.js", import.meta.url)) });
  await page.goto(`data:text/html,${html}`);
};

// Regression (Mothlight's films, 2026-12-24): what a hand began ran on by itself while the next picture was taken, and stood at its end in that one.
test("what a press, a pointer or an answer sets moving between two pictures waits for the next", async () => {
  const executablePath = browserBeside(chromium.executablePath());
  const browser = await chromium.launch(executablePath === undefined ? {} : { executablePath });
  try {
    const page = await browser.newPage();
    await filmed(page, "<style>i{display:inline-block;width:50px;height:50px;opacity:0;transition:opacity 100ms linear}i:hover,i.on{opacity:1}</style><i id=a></i><i id=b></i><i id=c></i><i id=d></i>");
    const start = await page.evaluate(() => {
      const clock = (window as unknown as Held).__filmClock, el = (id: string) => document.getElementById(id)!;
      // As React draws after a press, and as an answer from elsewhere comes.
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = () => { el("c").classList.add("on"); void fetch("data:,").then(() => el("d").animate({ opacity: [0, 1] }, { duration: 100, fill: "forwards" })); };
      el("b").addEventListener("pointerdown", () => { el("b").classList.add("on"); port2.postMessage(0); });
      clock.hold(0);
      return clock.state().stood;
    });
    const to = (ms: number) => page.evaluate((at) => (window as unknown as Held).__filmClock.to(at), start + ms);
    const look = () => page.evaluate(() => ["a", "b", "c", "d"].map((id) => Math.round(Number(getComputedStyle(document.getElementById(id)!).opacity) * 100)));
    await to(33);
    const [a, b] = await Promise.all(["#a", "#b"].map(async (id) => (await page.locator(id).boundingBox())!));
    await page.mouse.move(b!.x + 9, b!.y + 9);
    await page.mouse.down();
    await page.mouse.move(a!.x + 9, a!.y + 9);
    await page.waitForTimeout(400);
    expect(await look()).toEqual([0, 0, 0, 0]);
    await to(83);
    expect(await look()).toEqual([50, 50, 50, 50]);
    await to(183);
    expect(await look()).toEqual([100, 100, 100, 100]);
  } finally {
    await browser.close();
  }
}, 60_000);

// Regression (Mothlight's films, 2026-12-24): on a page with slow frames a movement stood at its beginning again for a picture or two, after it had ended.
test("what moves goes on with the pictures and by nothing else, and what has ended stays so", async () => {
  const executablePath = browserBeside(chromium.executablePath());
  const browser = await chromium.launch(executablePath === undefined ? {} : { executablePath });
  try {
    const page = await browser.newPage();
    await filmed(page, "<style>@keyframes in{from{opacity:0}}@keyframes on{to{opacity:.5}}</style><i id=a>a</i><i id=b>b</i>");
    const start = await page.evaluate(() => {
      const clock = (window as unknown as Held).__filmClock;
      clock.hold(0);
      document.getElementById("a")!.style.animation = "in 100ms linear";
      document.getElementById("b")!.style.animation = "on 100ms linear infinite alternate";
      return clock.state().stood;
    });
    const to = (ms: number) => page.evaluate((at) => (window as unknown as Held).__filmClock.to(at), start + ms);
    /** How each looks, and whether the page takes it to be moving. */
    const look = () => page.evaluate(() => ["a", "b"].map((id) => ((e) => `${Math.round(Number(getComputedStyle(e).opacity) * 100)} ${e.getAnimations().map((a) => a.playState).join()}`)(document.getElementById(id)!)));
    await to(0);
    await to(50);
    expect(await look()).toEqual(["50 running", "75 running"]);
    await page.waitForTimeout(150);
    expect(await look()).toEqual(["50 running", "75 running"]);
    await to(150);
    expect(await look()).toEqual(["100 ", "75 running"]);
    await to(250);
    expect(await look()).toEqual(["100 ", "75 running"]);
    await page.evaluate(() => (window as unknown as Held).__filmClock.wake(0));
    await page.waitForFunction(() => Number(getComputedStyle(document.getElementById("b")!).opacity) < 0.6);
    // A frame that waits by the clock makes it run on, and what moves goes with it: it stood at its beginning for good.
    const far = await page.evaluate(async () => {
      const clock = (window as unknown as Held).__filmClock, moves = document.body.animate({ opacity: [1, 0] }, 5000), far: number[] = [];
      const waits = (): void => { for (const from = performance.now(); performance.now() - from < 60; ); requestAnimationFrame(waits); };
      clock.hold(0);
      requestAnimationFrame(waits);
      for (let i = 0, at = clock.state().stood; i < 5; i++) at = await clock.to(at + 33), far.push(Number(moves.currentTime));
      return far.slice(1).map((ms, i) => Math.round(ms - far[i]!));
    });
    expect(far).toEqual([93, 93, 93, 93]);
  } finally {
    await browser.close();
  }
}, 60_000);
