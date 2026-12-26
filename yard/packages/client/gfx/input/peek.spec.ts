// The owner, 2026-12-06 (BRIEF 5.9): "when I right-click on a card, I should be able to see the upgraded version or
// what it would look like upgraded. I should be able to back out if I want to check the study to see what I can upgrade
// before forcing a spend." In a browser: the right button's own menu stays shut and the card's explanation comes in its place,
// wherever a card lies; and a list one has scrolled stays where it was as the first thing done there takes the day.

import type { Locator, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { CardFaceView, Observation } from "@yard/core";
import { frameObs, loadFrame } from "./frames.ts";
import { openDayOff, waitIdle } from "../../e2e/drive.ts";
import { hooks, PAGE, watchErrors } from "../../e2e/helpers.ts";

/** A face whose upgrade changes its words or its cost. */
const changes = (f: CardFaceView): boolean => f.upgrade !== null && (f.upgrade.from.text !== f.upgrade.to.text || f.upgrade.from.cost !== f.upgrade.to.cost);

/** Whether the page kept the browser's own menu shut on a right-click there. */
const menuKept = (el: Locator): Promise<boolean> =>
  el.evaluate((x) => {
    const e = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2 });
    x.dispatchEvent(e);
    return e.defaultPrevented;
  });

/** A card's held explanation (shared/ui/TipLayer.tsx). */
const HELD = "[data-explain='1'][data-pinned]";
/** The held explanation of the card `id`. */
const heldCard = (page: Page, id: string): Locator => page.locator(`${HELD} [data-explain-card="${id}"]`);

/** The held explanation shows `card` upgraded, what changes marked on its face. */
async function seesUpgrade(page: Page, card: string): Promise<void> {
  await expect(heldCard(page, card)).toBeVisible();
  await expect(heldCard(page, card).locator("[data-upgrade]").locator("[data-up=new], [data-cost-changed=true]").first()).toBeVisible();
}

const hasHandUpgrade = (o: Observation): boolean => o.screen.view === "encounter" && o.screen.pending === null && o.screen.hand.some(changes);
const rewardWithUpgrade = (o: Observation): boolean => o.screen.view === "reward" && o.screen.choice.choice === "card" && o.screen.choice.options.some(changes);

test("right-click shows the upgraded face in the hand, the deck, a reward, the Fence and Study", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));

  // The hand.
  await loadFrame(page, [frameObs(["case:"], hasHandUpgrade).id]);
  await waitIdle(page);
  let obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "encounter") throw new Error("not in a fight");
  const card = obs.screen.hand.find(changes)!;
  const inHand = page.locator(`[data-hand-uid="${card.uid}"] [data-select]`);
  expect(await menuKept(inHand)).toBe(true);
  await page.keyboard.press("Escape");
  await inHand.click({ button: "right", position: { x: 12, y: 60 } });
  await seesUpgrade(page, card.card);
  await page.keyboard.press("Escape");
  await expect(page.locator(HELD)).toHaveCount(0);
  expect(await hooks(page, (y) => y.observation())).toEqual(obs);

  // A card reward: looking takes nothing.
  await loadFrame(page, [frameObs(["screen:reward"], rewardWithUpgrade).id]);
  await waitIdle(page);
  obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "reward" || obs.screen.choice.choice !== "card") throw new Error("no card reward");
  const offer = obs.screen.choice.options.find(changes)!;
  const offered = page.locator(`[data-offer="${offer.card}"] [data-pick]`).first();
  expect(await menuKept(offered)).toBe(true);
  await page.keyboard.press("Escape");
  await offered.click({ button: "right" });
  await seesUpgrade(page, offer.card);
  // A click off it closes it and does nothing else.
  await page.mouse.click(5, page.viewportSize()!.height - 5);
  await expect(page.locator(HELD)).toHaveCount(0);
  expect(await hooks(page, (y) => y.observation())).toEqual(obs);

  // The deck drawer, from the office.
  await loadFrame(page, [frameObs(["screen:office"], (o) => o.run.deck.some(changes)).id]);
  await waitIdle(page);
  obs = await hooks(page, (y) => y.observation());
  await page.keyboard.press("Escape");
  await page.keyboard.press("d");
  const inDeck = obs.run.deck.find(changes)!;
  const deckFace = page.locator(`[data-region=drawer-deck] [data-card-uid="${inDeck.uid}"] [data-thing^="c:"]`);
  await deckFace.click({ button: "right" });
  await seesUpgrade(page, inDeck.card);
  // Esc closes the peek and leaves the drawer open.
  await page.keyboard.press("Escape");
  await expect(page.locator(HELD)).toHaveCount(0);
  await expect(page.locator("[data-region=drawer-deck]")).toBeVisible();

  // The Fence's wares and its removal picker.
  await loadFrame(page, [frameObs(["screen:shop"], (o) => o.screen.view === "fence" && o.screen.cards.some((c) => !c.sold && changes(c.card))).id]);
  await waitIdle(page);
  obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "fence") throw new Error("not at the Fence");
  const ware = obs.screen.cards.find((c) => !c.sold && changes(c.card))!.card;
  await page.locator(`[data-region=fence-cards] [data-offer="${ware.card}"] [data-pick]`).first().click({ button: "right" });
  await seesUpgrade(page, ware.card);
  await page.keyboard.press("Escape");
  expect(await hooks(page, (y) => y.observation())).toEqual(obs);

  // Study: what the card becomes.
  await loadFrame(page, [frameObs(["screen:study"], (o) => o.screen.view === "study" && o.screen.upgrades.length > 0).id]);
  await waitIdle(page);
  obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "study") throw new Error("not in Study");
  const up = obs.screen.upgrades[0]!;
  await page.locator(`.study-slot[data-card-uid="${up.uid}"] [data-pick]`).click({ button: "right" });
  // The slot's face is the card as it is, so its explanation holds only the upgraded one.
  await expect(heldCard(page, up.card).locator("[data-upgrade]")).toBeVisible();
  await expect(heldCard(page, up.card).locator("[data-upgrade-faces] .enc-card")).toHaveCount(1);
  await page.keyboard.press("Escape");
  expect(await hooks(page, (y) => y.observation())).toEqual(obs);
  expect(errors).toEqual([]);
});

// ---------------------------------------------------------------------------------------------------------------------
// Regressions from the peek look (yard/notes/peek-look.md, 2026-12-06), each by the input the owner would use.

async function open(page: Page, size?: { width: number; height: number }): Promise<string[]> {
  const errors = watchErrors(page);
  if (size !== undefined) await page.setViewportSize(size);
  await page.goto(PAGE);
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  return errors;
}

test("Study keeps every card where it was and its scroll when the first upgrade takes the day (defect 5)", async ({ page }) => {
  const errors = await open(page, { width: 1440, height: 900 });
  await loadFrame(page, [frameObs(["screen:office"], (o) => o.legal.some((l) => l.action.t === "offDuty" && l.action.what === "study")).id]);
  await waitIdle(page);
  await page.keyboard.press("Escape");
  await openDayOff(page, "study");
  const order = () => page.locator(".study-grid .study-slot").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-card-uid")));
  const before = await order();
  const scrolled = await page.locator("[data-region=dayoff-look] .study-grid").evaluate((g) => ((g.scrollTop = g.scrollHeight), g.scrollTop));
  // The last card there, pressed from the bottom of the grid.
  await page.locator("[data-region=dayoff-look] .study-grid [data-pick-up]").last().click();
  await waitIdle(page);
  await page.locator("[data-region=dayoff-look] [data-look-key^=\"upgrade:\"]").click();
  await waitIdle(page);
  await expect(page.locator("[data-region=study] .study-slot[data-done=true]")).toHaveCount(1);
  expect(await order()).toEqual(before);
  expect(Math.abs((await page.locator("[data-region=study] .study-grid").evaluate((g) => g.scrollTop)) - scrolled)).toBeLessThanOrEqual(2);
  expect(errors).toEqual([]);
});

// Regression (a stranger on a phone, 2026-12-24): the shop's list jumped back to its top as BUY was pressed.
test("the shop's list stays where it was when the first thing bought takes the day", async ({ page }) => {
  const errors = await open(page, { width: 1024, height: 768 });
  const morning = frameObs(["screen:office"], (o) => o.legal.some((l) => l.action.t === "offDuty" && l.action.what === "fence"));
  await page.evaluate(`window.__yard.loadSave(${JSON.stringify({ ...morning.save, run: { ...morning.save.run, gold: 500 } })})`);
  await waitIdle(page);
  await page.keyboard.press("Escape");
  await openDayOff(page, "fence");
  // The last of its goods is below the edge: the list is scrolled to reach it.
  await page.locator("[data-region=dayoff-look] .fence-list [data-pick-up]").last().click();
  // What has just come up takes no press yet (shared/ui/aim.ts).
  await waitIdle(page);
  const scrolled = await page.locator("[data-region=dayoff-look] .fence-list").evaluate((l) => l.scrollTop);
  expect(scrolled).toBeGreaterThan(40);
  await page.locator("[data-region=picked-up] .btn-big").click();
  await waitIdle(page);
  expect((await hooks(page, (y) => y.observation())).screen.view).toBe("fence");
  // Or at its end, where what was sold has left it shorter than that.
  const now = await page.locator("[data-region=fence] .fence-list").evaluate((l) => ({ top: l.scrollTop, end: l.scrollHeight - l.clientHeight }));
  expect(now.end).toBeGreaterThan(40);
  expect(now.top).toBe(Math.min(scrolled, now.end));
  expect(errors).toEqual([]);
});
