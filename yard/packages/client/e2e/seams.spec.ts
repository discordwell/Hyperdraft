// Where the client's parts meet, checked on the built site: every wiki link a
// player can follow opens a page; a new session starts the stage afresh; the
// END TURN forecast closes when the turn ends under a resting pointer.

import { expect, test } from "@playwright/test";
import { waitIdle } from "./drive.ts";
import { hooks, watchErrors } from "./helpers.ts";

const S1 = { newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } } as const;

async function opens(page: import("@playwright/test").Page, href: string): Promise<number> {
  return page.evaluate((h) => fetch(new URL(h, location.href)).then((r) => r.status), href);
}

// Regression (2026-12-03): the build left the wiki out, so the title's WIKI button and every inspect panel's wiki link opened a 404.
test("every wiki link opens a page of the wiki beside the site", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  const hrefs = [await page.locator("[data-control=wiki]").getAttribute("href")];
  await page.locator("[data-control=new-run]").click();
  hrefs.push(await page.locator("a", { hasText: "THE DIFFICULTY PAGE" }).getAttribute("href"));
  await page.locator("[data-control=back]").click();
  await hooks(page, (y) => y.load({ newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }));
  // S22: the Ragpicker's panel, then a card's.
  await page.locator("[data-enemy-uid]").first().click({ button: "right" });
  hrefs.push(await page.locator("[data-region=inspect] a").first().getAttribute("href"));
  await page.keyboard.press("Escape");
  await page.locator("[data-hand-uid]").first().click({ button: "right" });
  hrefs.push(...(await page.locator("[data-region=inspect] a").evaluateAll((as) => as.map((a) => a.getAttribute("href")))));
  for (const h of hrefs) {
    expect(h, "a link").not.toBeNull();
    expect(await opens(page, h!), h!).toBe(200);
  }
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
  // The first case as B1 staged it: the landlady in the doorway, the picker on the board and the one waiting at the window.
  await expect.poll(figures).toEqual(["augie", "landlady", "ragpicker", "ragpicker"]);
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

// Regression (2026-12-03): "Process of Elimination" ran past its card at 13 px and was cut mid-glyph, on the Fence and in a
// hand at either size. Every card name now fits its card.
for (const size of [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
]) {
  test(`every card name on the Fence fits its card at ${size.width}`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.load({ example: "the-fence", at: 1 }));
    await expect(page.locator("body")).toHaveAttribute("data-screen", "fence");
    const cut = await page.locator("[data-card-name]").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map((e) => e.textContent));
    expect(await page.locator("[data-card-name]").count()).toBeGreaterThan(0);
    expect(cut).toEqual([]);
    expect(errors).toEqual([]);
  });
}

