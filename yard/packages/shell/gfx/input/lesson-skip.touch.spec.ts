// The way out of a Tutorial that speaks over the fight page itself (wiki/Coached.tsx; game.ts `Coached`), by a finger on a phone,
// on the game served, for a game that teaches so (skipped for one that teaches another way).

import { expect, test } from "@playwright/test";
import { wayTo } from "../drive.ts";
import { centre, finger, opened, tap } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");
test.use({ viewport: { width: 844, height: 390 } });

const STEP = '[data-region="guide"][data-lesson-step]';
const SKIP = `${STEP} [data-control="lesson-skip"]`;
const LONG = "A sentence longer than any a lesson has, so that it goes on in a second line beside the signs of the corner.";

// Regression (a newcomer in Make Them Work!, 2026-12-27): with more than some thirty letters SKIP lay under the deck's sign in
// the corner. A finger there opened the deck, and nobody could leave.
test("however long the lesson's sentence is, a finger on SKIP leaves it", async ({ page, browserName }) => {
  await opened(page);
  await page.locator(wayTo("regular")).or(page.locator('[data-control="new-run"]')).first().waitFor();
  test.skip((await page.locator(wayTo("tutorial")).count()) === 0, "the game has no Tutorial");
  const f = await finger(page, browserName);
  await tap(f, await centre(page, wayTo("tutorial")));
  await page.locator('[data-region="lesson"], [data-lesson-step]').first().waitFor({ timeout: 10_000 }).catch(() => undefined);
  test.skip((await page.locator(SKIP).count()) === 0, "the game's Tutorial does not speak over its fight page");
  await page.evaluate(([at, words]) => { document.querySelector(`${at} [data-words]`)!.lastChild!.nodeValue = words!; }, [STEP, LONG]);
  // The page lays it anew for the smaller phone, as it does for a new sentence.
  await page.setViewportSize({ width: 667, height: 375 });
  await expect(page.locator(STEP)).toContainText(LONG);
  await tap(f, await centre(page, SKIP));
  await expect(page.locator(STEP)).toHaveCount(0);
  expect(await page.evaluate(() => document.body.getAttribute("data-page-kind"))).toBe("title");
});
