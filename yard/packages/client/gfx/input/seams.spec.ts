// Where the client's parts meet, checked on the built site: every wiki link a
// player can follow opens a page; a new session starts the stage afresh; the
// END TURN forecast closes when the turn ends under a resting pointer.

import { expect, test } from "@playwright/test";
import { waitIdle } from "../../e2e/drive.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";

const S1 = { newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } } as const;

async function opens(page: import("@playwright/test").Page, href: string): Promise<number> {
  return page.evaluate((h) => fetch(new URL(h, location.href)).then((r) => r.status), href);
}

// Regression (2026-12-03): the build left the wiki out, so the title's WIKI button and every inspect panel's wiki link opened a 404.
// Those open the wiki inside the game now (shared/wiki/Panel.tsx), whose pages are the file beside the site; Settings
// keeps the way to the whole wiki.
test("every way to the wiki opens a page of it inside the game, and the whole wiki stands beside the site", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  const wiki = page.locator("[data-region=wiki]");
  const opened = async (id: string) => {
    await expect(wiki.locator(`[data-wiki-page="${id}"]`)).toBeVisible();
    await expect(wiki).not.toContainText("No page for that here.");
    await page.keyboard.press("Escape");
    await expect(wiki).toHaveCount(0);
  };
  await page.locator("[data-control=wiki]").click();
  await opened("index");
  await page.locator("[data-control=settings]").click();
  const href = await page.locator("[data-region=drawer-settings] a[target=_blank]").first().getAttribute("href");
  expect(await opens(page, href!), href!).toBe(200);
  await page.keyboard.press("Escape");
  await page.locator("[data-control=new-run]").click();
  await page.locator("[data-control=hard-rules]").click();
  await opened("t:hard");
  await page.locator("[data-control=back]").click();
  await hooks(page, (y) => y.load({ newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }));
  // The Ragpicker's panel, then a card's held explanation, a click inside it.
  await page.locator("[data-enemy-uid]").first().click();
  await page.locator("[data-region=inspect] [data-inspect-wiki]").click();
  await opened("e:ragpicker");
  await page.keyboard.press("Escape");
  await page.locator("[data-hand-uid] [data-select]").first().click({ button: "right" });
  const held = page.locator("[data-explain='1'][data-pinned]");
  const card = (await held.locator("[data-explain-card]").getAttribute("data-explain-card"))!;
  await held.locator("[data-tip-wiki]").click();
  await opened(`c:${card}`);
  expect(errors).toEqual([]);
});

// Regression (2026-12-03): after `__yard.load` swapped the cellar for S1, the Ragpicker kept a Sewer Rat's sprite, because enemy uids start at 1 in every encounter and the stage outlived the session.
test("a new session starts the stage afresh", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  // The stage starts its Pixi app after the screen mounts, so the probe may not be there yet.
  const figures = () => page.evaluate(() => (window as unknown as { __yardStage?: { probe(): { figures: { id: string }[] } } }).__yardStage?.probe().figures.map((f) => f.id).sort() ?? []);
  await hooks(page, (y) => y.load({ cellar: { shuffles: 1, emptyTurns: 2 } }));
  await expect.poll(figures).toContain("sewer_rat");
  await hooks(page, (y) => y.load({ newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }));
  // The first case as B1 staged it: the landlady in the doorway (her mid-word figure, painted for this case: W13), the
  // picker on the board and the one waiting at the window.
  await expect.poll(figures).toEqual(["augie", "landlady_word", "ragpicker", "ragpicker"]);
  expect(errors).toEqual([]);
});

// Regression (2026-12-03): the forecast opened by pointing at END TURN stayed open through the enemy turn and over the next
// turn's enemy plates, because the pointer still rested on the button.
test("the END TURN forecast closes when the turn ends", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("fast"));
  await page.evaluate((s) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load(s), S1);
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

