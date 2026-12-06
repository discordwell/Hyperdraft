// A pending choice played through the page (notes/choice-trays.notes.md). The owner's first game, 2026-12-06: "when I
// play two cards why does my turn end? ... One energy cost and then my turn is over." Snoop's scry tray covered the
// hand, its slots had no words, and END TURN drew its off cloth. Each choice the rules have is opened here and answered
// by pressing its labelled controls, while the hand stays drawn and cannot be played.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { waitIdle } from "../../e2e/drive.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";

type Pending = { choice: string; remaining: number } | null;
type Obs = { screen: { view: string; pending: Pending; window: { name: string }[]; hand: { uid: number; name: string }[] } };

const observation = (page: Page): Promise<Obs> => hooks(page, (y) => y.observation() as unknown as Obs);

async function open(page: Page, spec: unknown): Promise<string[]> {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await page.evaluate((s) => (window as unknown as { __yard: { load(s: unknown): Promise<void> } }).__yard.load(s), spec);
  await waitIdle(page);
  await page.waitForTimeout(350);
  return errors;
}

/** END TURN's tooltip, opened by pointing at it. */
async function endTurnTip(page: Page): Promise<string> {
  await page.locator("[data-region=end-turn]").hover();
  const tip = page.locator("[role=tooltip]");
  await expect(tip).toBeVisible();
  return (await tip.textContent()) ?? "";
}

test("a scry keeps the hand drawn and unplayable, says what it is, and is answered by DISCARD and DRAW 1ST", async ({ page }) => {
  const errors = await open(page, { example: "scry-and-the-window", at: 1 });
  const before = await observation(page);
  expect(before.screen.pending).toEqual(expect.objectContaining({ choice: "scryPlace", remaining: 2 }));

  // The hand is drawn, card by card, and a press or a drag on a card does nothing while the choice is open.
  const cards = page.locator("[data-hand-uid]");
  await expect(cards).toHaveCount(before.screen.hand.length);
  for (const c of await cards.all()) await expect(c).toBeVisible();
  const first = (await cards.first().boundingBox())!;
  await page.mouse.click(first.x + first.width / 2, first.y + first.height / 2);
  await page.mouse.move(first.x + first.width / 2, first.y + first.height / 2);
  await page.mouse.down();
  await page.mouse.move(first.x + first.width / 2, first.y - 250, { steps: 8 });
  await page.mouse.up();
  await waitIdle(page);
  await expect(page.locator("[data-selected=true]")).toHaveCount(0);
  expect((await observation(page)).screen.hand).toEqual(before.screen.hand);

  // It says what it is, and END TURN says why it waits.
  await expect(page.locator("[data-choice-prompt=scryPlace]")).toContainText("SCRY");
  await expect(page.locator("[data-choice-prompt=scryPlace]")).toContainText("Keep it on top of your draw pile, or discard it.");
  expect(await endTurnTip(page)).toContain("Finish the choice first.");

  // DISCARD discards the first card; DRAW 1ST keeps the second on top of the draw pile.
  await page.getByRole("button", { name: /discard/i }).filter({ hasText: "DISCARD" }).click();
  await waitIdle(page);
  let o = await observation(page);
  expect(o.screen.pending).toEqual(expect.objectContaining({ choice: "scryPlace", remaining: 1 }));
  expect(o.screen.window).toEqual([]);
  await page.locator("[data-scry-at='0'] button").filter({ hasText: "1ST" }).click();
  await waitIdle(page);
  o = await observation(page);
  expect(o.screen.window).toHaveLength(1);
  // With a card on top, the line says the place is picked, and the places read 1ST and 2ND round it.
  await expect(page.locator("[data-choice-prompt=scryPlace]")).toContainText("in the place you pick");
  await expect(page.locator("[data-scry-at] button")).toHaveText([/DRAW\s*1ST/, /DRAW\s*2ND/, /DISCARD/]);
  expect(errors).toEqual([]);
});

test("a card put on top is chosen by its ON TOP button, and Exhausting ends at DONE", async ({ page }) => {
  let errors = await open(page, { example: "client-topdeck", at: "end" });
  let o = await observation(page);
  expect(o.screen.pending).toEqual(expect.objectContaining({ choice: "topdeck", remaining: 2 }));
  await expect(page.locator("[data-choice-prompt=topdeck]")).toContainText("You draw them next, the last one first.");
  expect(await endTurnTip(page)).toContain("Finish the choice first.");
  await page.locator("[data-hand-uid] button").filter({ hasText: "ON TOP" }).first().click();
  await waitIdle(page);
  o = await observation(page);
  expect(o.screen.pending).toEqual(expect.objectContaining({ choice: "topdeck", remaining: 1 }));
  await expect(page.locator("[data-choice-prompt=topdeck]")).toContainText("You draw it next.");
  expect(errors).toEqual([]);

  errors = await open(page, { example: "client-exhaust", at: "end" });
  o = await observation(page);
  expect(o.screen.pending).toEqual(expect.objectContaining({ choice: "exhaustFromHand" }));
  await expect(page.locator("[data-choice-prompt=exhaustFromHand]")).toContainText("gone until the case ends");
  await page.locator("[data-hand-uid] button").filter({ hasText: "EXHAUST" }).first().click();
  await waitIdle(page);
  await page.locator("[data-region=choice-banner] button").filter({ hasText: "DONE" }).click();
  await waitIdle(page);
  expect((await observation(page)).screen.pending).toBeNull();
  // The turn goes on: END TURN is pressable again.
  await expect(page.locator("[data-region=end-turn] button").first()).toBeEnabled();
  expect(errors).toEqual([]);
});
