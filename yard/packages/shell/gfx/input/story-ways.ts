// The opening story before the script (src/app/early-story.ts), in a built game: by a mouse at a desk (story.spec.ts) and
// by a finger on a phone (story.touch.spec.ts). With every script of the game held on its way somebody new presses Regular,
// reads as far as he likes, and as the scripts come they take the story over on the page he is on: no pixel of it moves. What a
// press does there: story-planted.touch.spec.ts. Why this is kept: test/KEEP.md.

import { writeFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

// WebKit does not say that a page's letters are there while its script is held, and a picture of it would wait for that.
process.env["PW_TEST_SCREENSHOT_NO_FONTS_READY"] = "1";

export type Press = (page: Page, at: { readonly x: number; readonly y: number }) => Promise<void>;

const REGULAR = ':is([data-control="new-regular"], [data-control="start"])';
const CONTINUE = '[data-control="intro-continue"]';
/** The page before the script on the glass: not one that fades over it, nor one made ready out of sight. */
const EARLY = "[data-early]:not([inert] *)";

/**
 * Somebody new on the title, every script of the game but the story's own held back, and what lets them come: then the
 * script's page is on the glass or, where a game's own does something as it stands there (its figures act), whole under the
 * one that stood before it. Skips a game whose story waits for the script.
 */
async function held(page: Page): Promise<() => Promise<void>> {
  let come = (): void => {};
  const gate = new Promise<void>((on) => (come = on));
  await page.route(/\.js(\?|$)/, async (r) => {
    if (!/\/story-[^/]*\.js/.test(r.request().url())) await gate;
    await r.continue();
  });
  await page.goto("index.html", { waitUntil: "commit" });
  await page.waitForFunction(() => document.querySelector("#root > *, [data-early]") !== null);
  test.skip(await page.evaluate(() => (globalThis as { yardEarly?: { story?: unknown } }).yardEarly?.story === undefined), "the game has no story before its script");
  if ((await page.locator(REGULAR).count()) === 0) await page.locator('[data-control="new-run"]').click();
  return async () => {
    come();
    await page.waitForFunction(() => document.querySelector('[data-region="app"]') !== null, null, { timeout: 40_000 });
    await page.waitForFunction(() => document.querySelector("[data-early]") === null, null, { timeout: 8000 }).catch(() => {});
  };
}

/** The story's screen on the glass, from 1, or null, and whether the page before the script still stands. */
const screen = (page: Page) => page.evaluate((early) => ((el) => (el === null ? null : Number(el.dataset["introScreen"])))(document.querySelector<HTMLElement>(`${document.querySelector("[data-early]") === null ? "" : `${early} `}[data-intro-screen]`)), EARLY);

/**
 * The page with every move that ends at its end, and each that goes on for good at its beginning: two pages alike are then
 * alike to the pixel. One that is over is left alone, for a browser draws the letters of a thing it holds in a move a little
 * softer. Gives the names of those that go on for good. `had`: those of the page before, and one the script alone begins
 * (somebody chews from then on) is taken away.
 */
const holdMoves = (page: Page, had: readonly string[] | null = null): Promise<readonly string[]> =>
  page.evaluate(async (before) => {
    const names: string[] = [];
    for (const a of document.getAnimations()) {
      if (a.playState !== "running") continue;
      const name = (a as CSSAnimation).animationName ?? "";
      if (a.effect!.getComputedTiming().endTime !== Infinity) a.finish();
      else if (before !== null && !before.includes(name)) a.cancel();
      else {
        names.push(name);
        a.pause();
        a.currentTime = 0;
      }
    }
    await new Promise((on) => requestAnimationFrame(() => requestAnimationFrame(on)));
    return names;
  }, had);

/** Once the turn that brought the page is over, its moves that end too: a machine that draws slowly takes far longer over them than they are meant to. */
const settled = (page: Page) =>
  page
    .waitForFunction(() => document.documentElement.dataset["turnTo"] === undefined && document.querySelector("[data-early-goes]") === null && document.getAnimations().every((a) => a.playState !== "running" || a.effect!.getComputedTiming().endTime === Infinity), null, { timeout: 15_000 })
    .catch(() => {});

/** The page as it is painted: a painting may live from the script on (smoke, wheels), which is drawn over it on a canvas. */
const picture = (page: Page) => page.screenshot({ timeout: 30_000, style: "canvas { visibility: hidden !important }" });

/** So few pixels along the edges of what lies askew are rounded another way from one drawing of a page to the next, and by so little is one seen, of 255; a line that moves by one px has hundreds that are. */
const ROUNDED = 200, SEEN = 24;
/** How many pixels of two pictures of the page one sees differ, and where. */
const differs = (page: Page, a: Buffer, b: Buffer) =>
  page.evaluate(
    async ([rounded, seen, ...two]) => {
      const [x, y] = await Promise.all(
        two.map(async (png) => {
          const img = new Image();
          img.src = `data:image/png;base64,${png}`;
          await img.decode();
          const c = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height }).getContext("2d")!;
          c.drawImage(img, 0, 0);
          return c.getImageData(0, 0, img.width, img.height);
        }),
      );
      let n = 0;
      const box = [Infinity, Infinity, -1, -1] as [number, number, number, number];
      for (let i = 0; i < x!.data.length; i += 4) {
        if (Math.max(...[0, 1, 2].map((k) => Math.abs(x!.data[i + k]! - y!.data[i + k]!))) <= Number(seen)) continue;
        const [px, py] = [(i / 4) % x!.width, Math.floor(i / 4 / x!.width)];
        n++;
        [box[0], box[1], box[2], box[3]] = [Math.min(box[0], px), Math.min(box[1], py), Math.max(box[2], px), Math.max(box[3], py)];
      }
      return n <= Number(rounded) ? "nothing" : `${n} pixels in ${box.join()}`;
    },
    [String(ROUNDED), String(SEEN), a.toString("base64"), b.toString("base64")],
  );

export function tells(press: Press): void {
  test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no title");

  const by = async (page: Page, what: string): Promise<void> => {
    const at = page.locator(`${EARLY} ${what}`).last();
    let box: Awaited<ReturnType<typeof at.boundingBox>> = null;
    // The page it is on may just be giving way to the next.
    await expect.poll(async () => (box = await at.boundingBox())).not.toBeNull();
    const { x, y, width, height } = box!;
    await press(page, { x: x + width / 2, y: y + height / 2 });
  };

  for (const which of ["first", "last"] as const)
    test(`the script takes the story over on its ${which} page, no pixel of it moves, and his next press leads on`, async ({ page }, info) => {
      const come = await held(page);
      await by(page, REGULAR);
      await expect.poll(() => screen(page), { timeout: 20_000 }).toBe(1);
      const of = await page.evaluate(() => Number(document.querySelector<HTMLElement>("[data-intro-screens]")!.dataset["introScreens"])), on = which === "first" ? 1 : of;
      for (let n = 2; n <= on; n++) {
        await page.waitForTimeout(500);
        await by(page, CONTINUE);
        await expect.poll(() => screen(page)).toBe(n);
      }
      // No pointer lies on a button: the light that gives goes by the browser, not by the page.
      await page.mouse.move(3, 3);
      await page.waitForTimeout(700);
      await settled(page);
      const was = await page.evaluate(() => document.activeElement?.getAttribute("data-control"));
      const moves = await holdMoves(page);
      const before = await picture(page);
      await come();
      await page.waitForTimeout(300);
      expect([await screen(page), await page.evaluate(() => document.activeElement?.getAttribute("data-control"))]).toEqual([on, was]);
      await holdMoves(page, moves);
      const after = await picture(page);
      const said = await differs(page, before, after);
      if (said !== "nothing") for (const [name, png] of [["before", before], ["after", after]] as const) await writeFile(info.outputPath(`${name}.png`), png);
      expect(said).toBe("nothing");
      // His next press goes on from there, on the script's page.
      const go = page.locator(CONTINUE).last(), box = (await go.boundingBox())!;
      await press(page, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
      const stands = () => page.evaluate((intro) => [document.querySelector("[data-early]") === null, Number(document.querySelector<HTMLElement>(intro)?.dataset["introScreen"] ?? 0)], "[data-intro-screen]");
      // After the last comes the run, whose stage a machine without a graphics card takes its time over.
      await expect.poll(stands, { timeout: 30_000 }).toEqual([true, on === of ? 0 : on + 1]);
    });

  // Regression (filmed on a phone, 2026-12-25): the button went down, and a game that has each picture seen before a press goes
  // on from it took the one he had read for one that had only just come.
  test("a press made just as the script takes the story over leads on", async ({ page }) => {
    const come = await held(page);
    await by(page, REGULAR);
    await expect.poll(() => screen(page), { timeout: 20_000 }).toBe(1);
    await page.waitForTimeout(1500);
    const { x, y, width, height } = (await page.locator(`${EARLY} ${CONTINUE}`).last().boundingBox())!;
    const stands = page.waitForFunction(() => document.querySelector('[data-region="app"] [data-intro-screen]') !== null, null, { timeout: 40_000, polling: 5 });
    const over = come();
    await stands;
    await press(page, { x: x + width / 2, y: y + height / 2 });
    await over;
    await expect.poll(() => screen(page), { timeout: 15_000 }).toBe(2);
  });
}
