// What a player does on the page that stands before the script (src/app/early.ts), by a mouse (early.spec.ts) and by a
// finger (early.touch.spec.ts): with every script of the game held on its way he turns to the new-run page, picks how hard,
// goes back or presses START, and as the scripts come the page is where he left it, or his run has begun. A title that has
// the difficulties itself (src/app/begins.ts) keeps the press on one of them.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { NEW_RUN, isDirect, waysIn } from "./begin.ts";

/** A press on what this names, by hand, once or twice in the time of a double click. */
export type Press = (page: Page, at: { readonly x: number; readonly y: number }, times: 1 | 2) => Promise<void>;

const START = '[data-control="start"]';
const BACK = '[data-control="back"]';
const HARD = '[data-setting="difficulty-hard"]';

/** The page while no script has come, and what lets them come. Skips a game whose title waits for its script, and one whose title is not of the `kind` the test is for. */
async function held(page: Page, kind: "leads" | "direct" | "any" = "leads"): Promise<() => Promise<void>> {
  let come = (): void => {};
  const gate = new Promise<void>((on) => (come = on));
  await page.route(/\.js(\?|$)/, async (r) => {
    await gate;
    await r.continue();
  });
  await page.goto("index.html", { waitUntil: "commit" });
  await page.waitForFunction(() => document.querySelector("#root > *") !== null);
  test.skip((await page.locator("[data-early]").count()) === 0, "the game's title is drawn by its script alone");
  test.skip(kind !== "any" && (await isDirect(page)) !== (kind === "direct"), "the game's title begins a run another way");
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

  test("NEW RUN, HARD and START before the script: the run has begun on Hard as it comes", async ({ page }) => {
    const come = await held(page);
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

  test("HARD on the title before the script is seen to be pressed, a later press takes its place, and the run has begun on it as the script comes", async ({ page }) => {
    const come = await held(page, "direct");
    const [hard, regular] = [(await waysIn(page, "hard"))[0]!, (await waysIn(page))[0]!];
    await by(page, regular);
    await expect(page.locator(regular)).toHaveAttribute("data-kept-press", "");
    await by(page, hard, 2);
    await expect(page.locator("[data-kept-press]")).toHaveCount(1);
    await expect(page.locator(hard)).toHaveAttribute("data-kept-press", "");
    expect(await begun(page)).toBeNull();
    await come();
    await expect.poll(() => begun(page), { timeout: 30_000 }).toBe("hard");
  });

  test("the same way is lit before the script and after it: the tutorial for somebody new, then his run", async ({ page }) => {
    const lit = () => page.locator("[data-lit]").getAttribute("data-way");
    const come = await held(page, "direct");
    expect(await lit()).toBe("tutorial");
    await come();
    expect(await lit()).toBe("tutorial");
    await by(page, (await waysIn(page))[0]!);
    await expect.poll(() => begun(page), { timeout: 30_000 }).not.toBeNull();
    const again = await held(page, "direct");
    expect(await lit()).toBe("continue");
    await again();
    expect(await lit()).toBe("continue");
  });

  test("a difficulty picked after START takes it back, and the page stands on it when the script comes", async ({ page }) => {
    const come = await held(page);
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
    await page.waitForFunction(() => document.querySelector("[data-early]") === null && document.querySelector('[data-region="app"]') !== null, null, { timeout: 40_000 });
    for (const way of await waysIn(page)) await by(page, way);
    await expect.poll(() => begun(page), { timeout: 30_000 }).not.toBeNull();
    const come = await held(page, "any");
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
    const come = await held(page, "any");
    const names = await page.evaluate(() => [...document.querySelectorAll("style[data-early-sheet]")].map((s) => s.getAttribute("data-early-sheet")!));
    await come();
    expect(await page.locator("style[data-early-sheet]").count()).toBe(0);
    for (const name of names.filter((n) => n !== "")) await expect(page.locator(`style[id="${name}"]`), name).toHaveCount(1);
  });

  test("two quick presses on NEW RUN open its page and press nothing on it, and BACK brings the title", async ({ page }) => {
    const come = await held(page);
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
