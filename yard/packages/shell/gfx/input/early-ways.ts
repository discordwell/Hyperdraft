// What a player does on the page that stands before the script (src/app/early.ts), by a mouse (early.spec.ts) and by a
// finger (early.touch.spec.ts): with every script of the game held on its way he presses Regular or Hard, and as the scripts
// come his run has begun. On a title with a new-run page of the game's behind it he turns to that page, picks how hard, goes
// back or presses START.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { begin } from "../drive.ts";

/** A press on what this names, by hand, once or twice in the time of a double click. */
export type Press = (page: Page, at: { readonly x: number; readonly y: number }, times: 1 | 2) => Promise<void>;

const NEW_RUN = '[data-control="new-run"]';
const START = '[data-control="start"]';
const BACK = '[data-control="back"]';
const HARD = '[data-setting="difficulty-hard"]';
const ON_REGULAR = '[data-control="new-regular"]';
const ON_HARD = '[data-control="new-hard"]';

/** The page while no script has come, and what lets them come. Skips a game whose title waits for its script. */
async function held(page: Page): Promise<() => Promise<void>> {
  let come = (): void => {};
  const gate = new Promise<void>((on) => (come = on));
  await page.route(/\.js(\?|$)/, async (r) => {
    await gate;
    await r.continue();
  });
  await page.goto("index.html", { waitUntil: "commit" });
  await page.waitForFunction(() => document.querySelector("#root > *, [data-early]") !== null);
  test.skip((await page.locator("[data-early]").count()) === 0, "the game's title is drawn by its script alone");
  return async () => {
    come();
    await page.waitForFunction(() => document.querySelector("[data-early]") === null && document.querySelector('[data-region="app"]') !== null, null, { timeout: 40_000 });
  };
}

/** The difficulty of the run the page has saved, or null. */
const begun = (page: Page): Promise<string | null> =>
  page.evaluate(() => {
    const save = Object.keys(localStorage).find((k) => k.startsWith("yard.") && k.endsWith(".save"));
    return save === undefined ? null : ((JSON.parse(localStorage.getItem(save)!) as { run?: { difficulty?: string } }).run?.difficulty ?? "none said");
  });

export function answers(press: Press): void {
  test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no title");

  const by = async (page: Page, what: string, times: 1 | 2 = 1): Promise<void> => {
    await page.locator(what).waitFor();
    const box = (await page.locator(what).boundingBox())!;
    await press(page, { x: box.x + box.width / 2, y: box.y + box.height / 2 }, times);
    // Longer than two presses that are one double click.
    await page.waitForTimeout(400);
  };
  const picked = (page: Page) => page.locator('[data-setting^="difficulty-"][aria-checked="true"]').getAttribute("data-setting");

  /** Skips a game whose title starts its runs another way than the test is about. */
  const only = async (page: Page, way: string): Promise<void> => test.skip((await page.locator(way).count()) === 0, "the game's title starts its runs the other way");

  test("Regular and then Hard before the script: the last press is the one that is kept, and the run has begun on Hard as it comes", async ({ page }) => {
    const come = await held(page);
    await only(page, ON_HARD);
    await by(page, ON_REGULAR);
    await expect(page.locator(ON_REGULAR)).toHaveAttribute("data-kept-press", "");
    // It stays down, as every button does until what it began is seen. Regression (one game's lead, 2026-12-25): it came up between his finger's release and the filling.
    await expect(page.locator("[data-down]")).toHaveAttribute("data-control", /regular/);
    await by(page, ON_HARD);
    await expect(page.locator("[data-kept-press]")).toHaveCount(1);
    await expect(page.locator(ON_HARD)).toHaveAttribute("data-kept-press", "");
    expect(await begun(page)).toBeNull();
    await come();
    await expect.poll(() => begun(page), { timeout: 30_000 }).toBe("hard");
  });

  test("two quick presses on Hard before the script, over a saved run: the page asks, and the saved run is there", async ({ page }) => {
    await page.goto("index.html");
    await begin(page, { press: (at) => by(page, at) });
    await expect.poll(() => begun(page), { timeout: 30_000 }).toBe("regular");
    const come = await held(page);
    await only(page, ON_HARD);
    await expect(page.locator('[data-early] [data-control="continue"]')).toHaveAttribute("data-lit", "");
    await by(page, ON_HARD, 2);
    await come();
    await expect(page.locator(ON_HARD)).toHaveAttribute("data-asking", "");
    expect(await begun(page)).toBe("regular");
  });

  test("the title lights the same way before the script as after it, and has the line about recording alike", async ({ page }) => {
    const come = await held(page);
    await only(page, ON_HARD);
    const said = () => page.evaluate(() => ({ lit: [...document.querySelectorAll("[data-lit]")].map((el) => el.getAttribute("data-control")), notice: ((el) => el === null ? null : getComputedStyle(el).visibility)(document.querySelector('[data-region="record-notice"]')) }));
    const early = await said();
    expect(early.lit).toHaveLength(1);
    await come();
    expect(await said()).toEqual(early);
  });

  test("NEW RUN, HARD and START before the script: the run has begun on Hard as it comes", async ({ page }) => {
    const come = await held(page);
    await only(page, NEW_RUN);
    await by(page, NEW_RUN);
    await by(page, HARD);
    expect(await picked(page)).toBe("difficulty-hard");
    await by(page, START);
    await expect(page.locator(START)).toHaveAttribute("data-kept-press", "");
    expect(await begun(page)).toBeNull();
    await come();
    await expect(page.locator(START)).toHaveCount(0);
    await expect.poll(() => begun(page), { timeout: 30_000 }).toBe("hard");
  });

  test("a difficulty picked after START takes it back, and the page stands on it when the script comes", async ({ page }) => {
    const come = await held(page);
    await only(page, NEW_RUN);
    await by(page, NEW_RUN);
    await by(page, START);
    await by(page, HARD);
    await expect(page.locator("[data-kept-press]")).toHaveCount(0);
    await come();
    await expect(page.locator(START)).toBeVisible();
    expect(await picked(page)).toBe("difficulty-hard");
    expect(await begun(page)).toBeNull();
  });

  test("a run to go on with says where it stands before the script, and the same after it", async ({ page }) => {
    await page.goto("index.html");
    await begin(page, { press: (at) => by(page, at) });
    await expect.poll(() => begun(page), { timeout: 30_000 }).not.toBeNull();
    const says = await page.evaluate(() => Object.keys(localStorage).some((k) => /^yard\..+\.save$/.test(k) && "at" in (JSON.parse(localStorage.getItem(k)!) as object)));
    test.skip(!says, "the game has no words for where a run stands");
    const come = await held(page);
    const place = page.locator('[data-control="continue"] [data-region="goes-on"]');
    await expect(place).toBeVisible();
    const said = await place.textContent();
    expect(said).toMatch(/\w/);
    await come();
    await expect(place).toHaveText(said!);
  });

  // Regression (2026-12-23): a game found the page's copy of its sheet in the place of its own, never put that in, and was
  // without the pictures the copy had no address for.
  test("the game's own sheets are in the page once the script is, and no copy of one", async ({ page }) => {
    const come = await held(page);
    const names = await page.evaluate(() => [...document.querySelectorAll("style[data-early-sheet]")].map((s) => s.getAttribute("data-early-sheet")!));
    await come();
    expect(await page.locator("style[data-early-sheet]").count()).toBe(0);
    for (const name of names.filter((n) => n !== "")) await expect(page.locator(`style[id="${name}"]`), name).toHaveCount(1);
  });

  test("two quick presses on NEW RUN open its page and press nothing on it, and BACK brings the title", async ({ page }) => {
    const come = await held(page);
    await only(page, NEW_RUN);
    await by(page, NEW_RUN, 2);
    await expect(page.locator(START)).toBeVisible();
    expect(await picked(page)).toBe("difficulty-regular");
    await expect(page.locator("[data-kept-press]")).toHaveCount(0);
    await by(page, BACK);
    await expect(page.locator(NEW_RUN)).toBeVisible();
    await come();
    await expect(page.locator(NEW_RUN)).toBeVisible();
    await expect(page.locator(START)).toHaveCount(0);
  });
}
