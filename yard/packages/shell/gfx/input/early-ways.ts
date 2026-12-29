// What a player does on the title that stands before the script (src/app/early.ts), in a built game, by a mouse
// (early.spec.ts) and by a finger (early.touch.spec.ts): with every script of the game held on its way he presses Regular or
// Hard, and as the scripts come his run has begun. Why each of these is kept: test/KEEP.md.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { begin } from "../drive.ts";

/** A press on what this names, by hand, once or twice in the time of a double click. */
export type Press = (page: Page, at: { readonly x: number; readonly y: number }, times: 1 | 2) => Promise<void>;

const REGULAR = '[data-control="new-regular"]', HARD = '[data-control="new-hard"]', PLACE = '[data-control="continue"] [data-region="goes-on"]';

/** The title while no script has come, and what lets them come. Skips a game whose title waits for its script. */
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
    // A page of the story may stand on over the script's own until he goes on (early.ts `offUnseen`).
    await page.waitForFunction(() => document.querySelector('[data-region="app"]:not([data-early] *)') !== null && document.querySelector('[data-early]:not(:has([data-region="intro"]))') === null, null, { timeout: 40_000 });
  };
}

/** The difficulty of the run the page has saved, or null. */
const begun = (page: Page): Promise<string | null> =>
  page.evaluate(() => {
    const save = Object.keys(localStorage).find((k) => k.startsWith("yard.") && k.endsWith(".save"));
    return save === undefined ? null : ((JSON.parse(localStorage.getItem(save)!) as { run?: { difficulty?: string } }).run?.difficulty ?? "none said");
  });

/** What the title says and lights, where he sees it. */
const says = (page: Page) =>
  page.evaluate((place) => {
    const notice = document.querySelector('[data-region="record-notice"]');
    return { lit: [...document.querySelectorAll("[data-lit]")].map((el) => el.getAttribute("data-control")), notice: notice === null ? null : getComputedStyle(notice).visibility, goesOn: document.querySelector(place)?.textContent ?? null };
  }, PLACE);

export function answers(press: Press): void {
  test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no title");

  const by = async (page: Page, what: string, times: 1 | 2 = 1): Promise<void> => {
    await page.locator(what).waitFor();
    const box = (await page.locator(what).boundingBox())!;
    await press(page, { x: box.x + box.width / 2, y: box.y + box.height / 2 }, times);
    // Longer than two presses that are one double click.
    await page.waitForTimeout(400);
  };

  test("Regular and then Hard before the script: the last press is the one that is kept, and the run has begun on Hard as it comes", async ({ page }) => {
    const come = await held(page);
    await by(page, REGULAR);
    // It stays down, as every button does until what it began is seen. Regression (one game's lead, 2026-12-25): it came up between his finger's release and the filling.
    await expect(page.locator("[data-down]")).toHaveAttribute("data-control", "new-regular");
    await by(page, HARD);
    await expect(page.locator("[data-kept-press]")).toHaveCount(1);
    await expect(page.locator(HARD)).toHaveAttribute("data-kept-press", "");
    expect(await begun(page)).toBeNull();
    await come();
    await expect.poll(() => begun(page), { timeout: 30_000 }).toBe("hard");
  });

  // Regression (2026-12-29): on a line on which one file failed twice the page loaded itself anew, and he stood on the title again.
  for (const [what, by_] of [["regular", REGULAR], ["hard", HARD]] as const)
    test(`${what} before the script, and the script is lost: the page loads itself anew, and the run he pressed for begins`, async ({ page }) => {
      let loads = 0, lose = (): void => {};
      const pressed = new Promise<void>((on) => (lose = on));
      page.on("request", (r) => void (r.isNavigationRequest() && loads++));
      await page.route(/\.js(\?|$)/, async (r) => {
        if (loads > 1) return r.continue();
        await pressed;
        await r.abort("connectionrefused");
      });
      await page.goto("index.html", { waitUntil: "commit" });
      await page.waitForFunction(() => document.querySelector("#root > *, [data-early]") !== null);
      test.skip((await page.locator("[data-early]").count()) === 0, "the game's title is drawn by its script alone");
      await by(page, by_);
      lose();
      // Asked just as the page goes, there is none.
      await expect.poll(() => begun(page).catch(() => null), { timeout: 20_000 }).toBe(what);
      expect(loads).toBe(2);
    });

  // Regression (2026-12-23): a game found the page's copy of its sheet in the place of its own, never put that in, and was
  // without the pictures the copy had no address for.
  test("the title lights and says the same before the script as after it, in the game's own sheets by then", async ({ page }) => {
    const come = await held(page), early = await says(page), names = await page.evaluate(() => [...document.querySelectorAll("style[data-early-sheet]")].map((s) => s.getAttribute("data-early-sheet")!));
    expect(early.lit).toHaveLength(1);
    await come();
    expect(await says(page)).toEqual(early);
    await expect(page.locator("style[data-early-sheet]")).toHaveCount(0);
    for (const name of names.filter((n) => n !== "")) await expect(page.locator(`style[id="${name}"]`), name).toHaveCount(1);
  });

  test("over a saved run the title says where it stands, and two quick presses on Hard ask before they give it up", async ({ page }) => {
    await page.goto("index.html");
    await begin(page, { press: (at) => by(page, at) });
    await expect.poll(() => begun(page), { timeout: 30_000 }).toBe("regular");
    const come = await held(page), early = await says(page);
    expect(early.lit).toEqual(["continue"]);
    // Regression (2026-12-26): a game that wrote this line itself, without its name, said "Act 1, day 1, 80 health" of every run until the script stood.
    expect(early.goesOn).not.toBeNull();
    await by(page, HARD, 2);
    await come();
    await expect(page.locator(HARD)).toHaveAttribute("data-asking", "");
    expect([await begun(page), (await says(page)).goesOn]).toEqual(["regular", early.goesOn]);
  });
}
