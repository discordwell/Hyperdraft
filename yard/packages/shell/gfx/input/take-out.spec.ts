// The deck a card is taken out of (ui/TakeOut.tsx) in a real page of the game: Escape shuts it with nothing taken, from
// any state of it. A game whose removal is not the shell's, or that scripts no page with one, skips it.

import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { TAKE_OUT } from "../../src/ui/TakeOut.tsx";
import { pageFrames } from "../frames.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no shop");

test("Escape shuts the deck a card is taken out of, before a card is picked and after, with nothing taken", async ({ page }) => {
  await page.goto("index.html?hooks=1&frozen=1&motion=off");
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const opener = page.locator(`[data-control="${TAKE_OUT.open}"]`);
  let found = false;
  for (const f of (await pageFrames(page)).filter((x) => x.save !== null)) {
    await page.evaluate((save) => (window as unknown as Win).__yard.loadSave(save), f.save);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    if ((found = (await opener.count()) > 0 && (await opener.first().isEnabled()))) break;
  }
  test.skip(!found, "the game scripts no page that opens the shell's deck");
  const revision = () => page.evaluate(() => (window as unknown as Win).__yard.revision());
  const at = await revision();
  const deck = page.locator('[data-region="take-out"]');
  for (const picks of [0, 1]) {
    // Each time at a place of its own: a press soon after another at the same place is its second, and opens nothing
    // (ui/click.ts isAgain).
    const box = (await opener.first().boundingBox())!;
    await opener.first().click({ position: { x: box.width * (picks === 0 ? 0.15 : 0.85), y: box.height / 2 } });
    await expect(deck).toHaveCount(1);
    // The mouse off the opener, whose own words an Escape would close first.
    await page.mouse.move(2, 2);
    if (picks > 0) await deck.locator(`[data-control^="${TAKE_OUT.pick(0).slice(0, -1)}"]`).last().click();
    await expect(page.locator(`[data-control="${TAKE_OUT.take}"]`)).toBeEnabled({ enabled: picks > 0 });
    await page.keyboard.press("Escape");
    await expect(deck, `with ${picks} picked`).toHaveCount(0);
    expect(await revision()).toBe(at);
  }
});
