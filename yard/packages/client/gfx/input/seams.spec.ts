// Where the client's parts meet, on the built page: every way to the wiki opens a page of it, a new session starts the stage
// afresh, the forecast over END TURN closes with the turn, and a browser with no WebGL has a stage all the same.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { CardId } from "@yard/core";
import { noir } from "@yard/content-noir";
import { waitIdle } from "../../e2e/drive.ts";
import { hooks, PAGE, watchErrors } from "../../e2e/helpers.ts";

const S1 = { newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } } as const;
async function open(page: Page, at = PAGE): Promise<string[]> {
  const errors = watchErrors(page);
  await page.goto(at);
  await hooks(page, (y) => y.ready());
  return errors;
}
const load = (page: Page, s: unknown): Promise<void> => page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), s);

// Regression (2026-12-03): the build left the wiki out, so the title's WIKI button and every inspect panel's wiki link opened a 404.
// Those open the wiki over the page he is on (shared/wiki/Frame.tsx), and so does its address beside the site.
test("every way to the wiki opens a page of it over the game", async ({ page }) => {
  const errors = await open(page);
  const wiki = page.locator("[data-region=wiki]");
  const opened = async (head: string) => {
    await expect(wiki.locator(".wk-leaf")).toContainText(head);
    await page.keyboard.press("Escape");
    await expect(wiki).toHaveCount(0);
  };
  await page.locator("[data-control=wiki]").click();
  await opened("How to play");
  await page.locator("[data-control=settings]").click();
  await page.locator("[data-region=drawer-settings] [data-control=wiki]").click();
  await opened("How to play");
  await page.keyboard.press("Escape");
  await load(page, S1);
  // The Ragpicker's panel, then a card's held explanation, a click inside it.
  await page.locator("[data-enemy-uid]").first().click();
  await page.locator("[data-region=inspect] [data-inspect-wiki]").click();
  await opened("Ragpicker");
  await page.keyboard.press("Escape");
  await page.locator("[data-hand-uid] [data-select]").first().click({ button: "right" });
  const held = page.locator("[data-explain='1'][data-pinned]");
  const card = (await held.locator("[data-explain-card]").getAttribute("data-explain-card"))!;
  await held.locator("[data-tip-wiki]").click();
  await opened(noir.content.cards[card as CardId]!.name);
  expect(errors).toEqual([]);
});

// Regression (2026-12-03): after `__yard.load` swapped the cellar for S1, the Ragpicker kept a Sewer Rat's sprite, because enemy uids start at 1 in every encounter and the stage outlived the session.
test("a new session starts the stage afresh", async ({ page }) => {
  const errors = await open(page, "index.html?hooks=1");
  // The stage starts its Pixi app after the screen mounts, so the probe may not be there yet.
  const figures = () => page.evaluate(() => (window as unknown as { __yardStage?: { probe(): { figures: { id: string }[] } } }).__yardStage?.probe().figures.map((f) => f.id).sort() ?? []);
  await hooks(page, (y) => y.load({ cellar: { shuffles: 1, emptyTurns: 2 } }));
  await expect.poll(figures).toContain("sewer_rat");
  await load(page, S1);
  // The first case as B1 staged it: the landlady in the doorway (her mid-word figure, painted for this case: W13), the
  // picker on the board and the one waiting at the window.
  await expect.poll(figures).toEqual(["augie", "landlady_word", "ragpicker", "ragpicker"]);
  expect(errors).toEqual([]);
});

// Regression (2026-12-03): the forecast opened by pointing at END TURN stayed open through the enemy turn and over the next
// turn's enemy plates, because the pointer still rested on the button.
test("the END TURN forecast closes when the turn ends", async ({ page }) => {
  const errors = await open(page);
  await hooks(page, (y) => y.setSpeed("fast"));
  await load(page, S1);
  const endTurn = page.locator("[data-region=end-turn] [data-action-key]");
  await endTurn.hover();
  await expect(page.locator("[data-region=end-turn-forecast]")).toBeVisible();
  await endTurn.click();
  await waitIdle(page);
  await expect(page.locator("[data-region=end-turn-forecast]")).toHaveCount(0);
  // Pointing at it again opens the new turn's forecast.
  await page.mouse.move(10, 10);
  await endTurn.hover();
  await expect(page.locator("[data-region=end-turn-forecast]")).toBeVisible();
  expect(errors).toEqual([]);
});

test("without WebGL there is a stage all the same", async ({ page }) => {
  const errors = await open(page, "index.html?hooks=1&nowebgl=1");
  await load(page, S1);
  await expect(page.locator("[data-stage=fallback]")).toBeVisible();
  expect(errors).toEqual([]);
});
