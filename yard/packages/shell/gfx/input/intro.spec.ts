// The run's introduction as a player meets it (game.ts `Intro`; BRIEF 5.24, the owner: "Give me an actual intro... a couple of
// screens for cutscenes"), on the game served, at 1024 by 768. What stands on its screens is test/intro.test.ts's.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { begin } from "../drive.ts";

type Win = { __yard: ShellHooks };

test.skip(!process.env["YARD_GAME"], "no game is served: the contract page has no run");
test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true });

const revision = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.revision());
/** The screen that is drawn, from 1; null once the introduction has gone. */
const screen = (page: Page) => page.evaluate(() => Number(document.querySelector("[data-region=intro]")?.getAttribute("data-intro-screen")) || null);
const GO_ON = '[data-control="intro-continue"]', SKIP = '[data-control="intro-skip"]', PICTURE = "[data-region=intro-picture]";

/** A new run, started from the title page as a player starts one; how many screens its introduction has. */
async function newRun(page: Page): Promise<number> {
  await page.goto("index.html?hooks=1&motion=light");
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  await begin(page);
  await page.evaluate(() => (window as unknown as Win).__yard.settle());
  const screens = await page.evaluate(() => (window as unknown as Win).__yard.facts().intro?.screens?.length ?? 0);
  test.skip(screens < 2, "the game's introduction has no screens to turn");
  return screens;
}

for (const [by, next, leave] of [
  ["a mouse", (page: Page) => page.locator(GO_ON).click(), null],
  ["the keys", (page: Page) => page.keyboard.press("Enter"), (page: Page) => page.keyboard.press("Escape")],
  ["a finger", (page: Page) => page.touchscreen.tap(512, 300), (page: Page) => page.tap(SKIP)],
] as const)
  test(`by ${by} each screen comes in turn, with its ways on in sight and in reach of the keys, and it is left`, async ({ page }) => {
    const screens = await newRun(page), before = await revision(page);
    for (let i = 1; i <= screens; i++) {
      await expect.poll(() => screen(page)).toBe(i);
      // A game that draws the screen itself may leave its picture without that name, and have a control hang out over the page's edge.
      for (const part of [SKIP, GO_ON, ...((await page.locator(PICTURE).count()) === 0 ? [] : [PICTURE])]) await expect(page.locator(part), `${part} on screen ${i}`).toBeInViewport({ ratio: 0.75 });
      await expect(page.locator(GO_ON)).toBeFocused();
      if (i === 2 && leave !== null) {
        await leave(page);
        break;
      }
      await next(page);
    }
    await expect.poll(() => screen(page)).toBeNull();
    // Nothing is over the page then, or a scene the run plays on its first row.
    expect((await page.evaluate(() => document.body.getAttribute("data-page-over"))) ?? "scene:").toMatch(/^scene:/);
    expect(await revision(page)).toBe(before);
  });

// 2026-12-10: the bar's Settings, pressed on the first screen, turned to the second.
test("a press where a control of the page under it stands does nothing to the run, and off its window turns no page", async ({ page }) => {
  await newRun(page);
  const before = await revision(page);
  const under = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[inert] button")].map((b) => b.getBoundingClientRect()).filter((r) => r.width > 0).map((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 })));
  expect(under.length).toBeGreaterThan(0);
  for (const p of under.slice(0, 6)) {
    await page.evaluate(() => (window as unknown as Win).__yard.place(["intro"]));
    const outside = await page.evaluate(({ x, y }) => {
      // The window holds the picture. On a screen a game draws all over the page a press goes on anywhere.
      const w = document.querySelector("[data-region=intro] [data-region=scene]:has([data-region=intro-picture])")?.getBoundingClientRect();
      return w !== undefined && (x < w.left || x > w.right || y < w.top || y > w.bottom);
    }, p);
    const was = await screen(page);
    await page.mouse.click(p.x, p.y);
    await page.evaluate(() => (window as unknown as Win).__yard.settle());
    expect(await revision(page)).toBe(before);
    if (outside) expect(await screen(page)).toBe(was);
  }
});
