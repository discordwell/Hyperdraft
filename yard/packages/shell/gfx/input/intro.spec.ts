// The run's introduction as a player meets it (game.ts `Intro`; asks T2-intro-pictures, 2026-12-10; BRIEF 5.24, the
// owner: "Give me an actual intro... a couple of screens for cutscenes"). On the game served, a new run started from
// the title page as a player starts one, at 1440 by 900 and 1024 by 768, at each motion level: every screen is drawn
// in turn, its picture (the game's own or its stand-in, as the page's facts say) and its lines as the game declares
// them, the go-on control and SKIP inside the window with the go-on focused; Tab never leaves the introduction, and a
// press where the page's own controls stand changes nothing of the run. It goes on by a mouse press, by Enter and
// Space, and by a touch; SKIP and Escape leave it from its middle. A game whose intro is one page of words is drawn as
// before and goes on at one press. The shell's unit tests are test/intro.test.ts and test/keys.test.ts.

import type { Browser, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { IntroFacts, ShellHooks } from "../../src/page.ts";
import { pressable } from "./finger.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");

const SIZES = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
] as const;
const LEVELS = ["off", "light", "lively"] as const;
type By = "mouse" | "keyboard" | "touch";

const intro = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.facts().intro ?? null);
const over = (page: Page) => page.evaluate(() => document.body.getAttribute("data-page-over"));

/** A new run, started from the title page as a player starts one: the introduction drawn over its first page, or none. */
async function newRun(browser: Browser, size: (typeof SIZES)[number], level: string, by: By): Promise<Page> {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, hasTouch: by === "touch" });
  const page = await ctx.newPage();
  // A context made here takes none of the config's `use`: the page's address is the config's.
  await page.goto(`${test.info().project.use.baseURL ?? ""}index.html?hooks=1&motion=${level}`);
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  await page.locator('[data-control="new-run"]').click();
  await page.locator('[data-setting="difficulty-regular"]').click();
  await pressable(page);
  await page.locator('[data-control="start"]').click();
  await page.evaluate(() => (window as unknown as Win).__yard.settle());
  return page;
}

/** The screen drawn, held to what the facts declare of it; returns its number from 1. */
async function screenHeld(page: Page, size: (typeof SIZES)[number], said: string): Promise<number> {
  const f = (await intro(page)) as IntroFacts;
  const at = f.at ?? 0;
  const declared = f.screens![at]!;
  const drawn = await page.evaluate(() => {
    const box = (sel: string) => {
      const b = document.querySelector(sel)?.getBoundingClientRect();
      return b === undefined ? null : { x: b.left, y: b.top, r: b.right, b: b.bottom };
    };
    const art = document.querySelector("[data-region=intro-picture] [data-art]");
    return {
      n: Number(document.querySelector("[data-region=intro]")?.getAttribute("data-intro-screen")),
      art: art?.getAttribute("data-art") ?? null,
      status: art?.getAttribute("data-art-status") ?? null,
      story: [...document.querySelectorAll("[data-region=intro] [data-words=story]")].map((p) => p.textContent),
      by: [...document.querySelectorAll("[data-region=intro] [data-intro-by]")].map((p) => p.textContent),
      boxes: [box("[data-region=intro-picture]"), box('[data-control="intro-skip"]'), box('[data-control="intro-continue"]')],
      focus: document.activeElement?.getAttribute("data-control") ?? null,
    };
  });
  expect(drawn.n, `${said}: the screen drawn`).toBe(at + 1);
  expect(drawn.art, `${said}: its picture`).toBe(declared.picture);
  // The game's own picture is a file, or a drawing on its painting.
  expect(f.standIn === true ? ["drawn"] : ["real", "drawn"], `${said}: its picture is a stand-in only where the facts say so`).toContain(drawn.status);
  expect(drawn.story, `${said}: its lines`).toEqual(declared.lines.map((l) => l.text));
  expect(drawn.by, `${said}: who says them`).toEqual(declared.lines.flatMap((l) => (l.by === null ? [] : [l.by])));
  for (const b of drawn.boxes) expect(b !== null && b.x >= 0 && b.y >= 0 && b.r <= size.width + 0.5 && b.b <= size.height + 0.5, `${said}: picture and controls inside the window (${JSON.stringify(drawn.boxes)})`).toBe(true);
  expect(drawn.focus, `${said}: the go-on control has the focus`).toBe("intro-continue");
  return at + 1;
}

for (const size of SIZES)
  for (const level of LEVELS)
    test(`the introduction at ${size.width} by ${size.height}, motion ${level}: each screen in turn, by mouse, keyboard and touch`, async ({ browser }) => {
      test.setTimeout(180_000);
      for (const by of ["mouse", "keyboard", "touch"] as const) {
        const page = await newRun(browser, size, level, by);
        try {
          const f = await intro(page);
          test.skip(f === null, "the game declares no introduction");
          if (f!.screens === undefined) {
            // One page of words, drawn as before: its lines, one control, gone at one press.
            await expect(page.locator("[data-region=intro] [data-words=story]").first()).toBeVisible();
            await expect(page.locator('[data-region=intro] [data-control="intro-skip"]')).toHaveCount(0);
            await page.locator('[data-control="intro-continue"]').click();
            expect(await over(page)).toBeNull();
            continue;
          }
          const n = f!.screens.length;
          const revision = await page.evaluate(() => (window as unknown as Win).__yard.revision());
          for (let i = 1; i <= n; i++) {
            await page.waitForSelector(`[data-region=intro][data-intro-screen="${i}"]`);
            expect(await screenHeld(page, size, `${by}, screen ${i} of ${n}`)).toBe(i);
            if (i === 1) {
              // Tab stays in the introduction; nothing of the page under it takes the focus.
              for (let k = 0; k < 4; k++) {
                await page.keyboard.press("Tab");
                expect(await page.evaluate(() => document.activeElement === document.body || document.activeElement?.closest("[data-region=intro]") !== null), `${by}: Tab ${k + 1} stays in the introduction`).toBe(true);
              }
              await page.locator('[data-control="intro-continue"]').focus();
            }
            // Leaving from the middle: SKIP by touch, Escape by keyboard; the mouse goes on to the end.
            if (i === 2 && by === "touch") await page.tap('[data-control="intro-skip"]');
            else if (i === 2 && by === "keyboard") await page.keyboard.press("Escape");
            else if (by === "mouse") await page.locator('[data-control="intro-continue"]').click();
            else if (by === "keyboard") await page.keyboard.press(i === 1 ? "Enter" : "Space");
            else await page.tap("[data-region=intro-picture]");
            if (i === 2 && by !== "mouse") break;
          }
          await page.waitForFunction(() => document.querySelector("[data-region=intro]") === null);
          // Gone: nothing over the page, or a scene the run plays on its first row, which follows the introduction.
          expect(await over(page), `${by}: the introduction is gone`).not.toBe("intro");
          expect((await over(page)) ?? "scene:", `${by}: nothing but a scene of the first row follows it`).toMatch(/^scene:/);
          expect(await page.evaluate(() => (window as unknown as Win).__yard.revision()), `${by}: nothing of the run moved under the introduction`).toBe(revision);
        } finally {
          await page.context().close();
        }
      }
    });

test("a press where the page's own controls stand, under the introduction, changes nothing of the run", async ({ browser }) => {
  const page = await newRun(browser, SIZES[0], "off", "mouse");
  try {
    const f = await intro(page);
    test.skip(f === null, "the game declares no introduction");
    const revision = await page.evaluate(() => (window as unknown as Win).__yard.revision());
    const under = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[inert] button")].map((b) => b.getBoundingClientRect()).filter((r) => r.width > 0).map((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 })));
    expect(under.length, "controls of the page under the introduction").toBeGreaterThan(0);
    // Each press lands on the introduction: inside its window it goes on (open it again before the next); outside it, on
    // a game with a frame, where the page's bar stands faded round the window, it turns no page (ask T7-scene-click: the
    // bar's Settings pressed on the first screen went to the second).
    for (const p of under.slice(0, 6)) {
      await page.evaluate(() => (window as unknown as Win).__yard.place(["intro"]));
      const outside = await page.evaluate(({ x, y }) => {
        const w = document.querySelector("[data-region=intro] [data-region=scene]")?.getBoundingClientRect();
        return w !== undefined && (x < w.left || x > w.right || y < w.top || y > w.bottom);
      }, p);
      const before = await page.evaluate(() => document.querySelector("[data-region=intro]")?.getAttribute("data-intro-screen") ?? null);
      await page.mouse.click(p.x, p.y);
      await page.evaluate(() => (window as unknown as Win).__yard.settle());
      expect(await page.evaluate(() => (window as unknown as Win).__yard.revision())).toBe(revision);
      if (outside) {
        expect(await page.evaluate(() => document.querySelector("[data-region=intro]")?.getAttribute("data-intro-screen") ?? null), "a press outside the window turns no page").toBe(before);
        const look = await page.evaluate(({ x, y }) => {
          const b = [...document.querySelectorAll<HTMLElement>("[inert] button")].find((e) => {
            const r = e.getBoundingClientRect();
            return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
          });
          return b === undefined ? null : Number(getComputedStyle(b).opacity);
        }, p);
        if (look !== null) expect(look, "a control under the introduction is drawn as not live").toBeLessThan(0.6);
      }
    }
  } finally {
    await page.context().close();
  }
});
