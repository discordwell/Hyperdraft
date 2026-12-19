// A legal action whose control stands behind a click, made by the mouse (page.ts `Gesture.behind`; gfx/drive.ts
// `perform`, `backOut`; the frames pass's `controlsMissing`). The owner, 2026-12-19 (LN539), on a shop's card removal:
// "should only show your deck when you click and should allow you to back out". Before, every legal action's control
// had to be on the page drawn now, so a game that obeyed failed its frames and its runs (delve's phone run, at its shop:
// "removeCard:4 is legal and its control [data-action-key="removeCard:4"] is not on the service page"). On a hand-made
// shop (input/behind-page.ts): the opener pressed, then the removal; the way back holds nothing changed; and each way a
// game can break it fails, named, never by a hang. The same by a finger: input/phone-behind.touch.spec.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { backOut, behindNow, perform } from "../drive.ts";
import { controlsMissing, controlsRead } from "../run.ts";
import type { Breaks } from "./behind-page.ts";
import { OPENER, behindPage, removal } from "./behind-page.ts";

type Win = { __yard: ShellHooks };

const shop = async (page: Page, breaks: Breaks = {}) => page.setContent(behindPage(breaks));
const revision = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.revision());

test("a removal behind its opener is made by pressing the opener, then the card", async ({ page }) => {
  await shop(page);
  await expect(page.locator(removal(2))).toHaveCount(0);
  expect(await perform(page, "removeCard:2")).toBe("click");
  expect(await revision(page)).toBe(1);
  expect(await page.evaluate(() => (window as unknown as Win).__yard.here())).toBe(JSON.stringify({ deck: [1, 3], gold: 50 }));
});

test("the way back closes what the opener opened and changes nothing; opened again, the card is removed", async ({ page }) => {
  await shop(page);
  expect(await behindNow(page)).toEqual([1, 2, 3].map((u) => ({ key: `removeCard:${u}`, at: removal(u), behind: OPENER })));
  expect(await backOut(page, "removeCard:3")).toBe(`removeCard:3: ${OPENER} opened ${removal(3)}, and [data-control="back"] closed it with nothing changed`);
  await expect(page.locator(OPENER)).toHaveCount(1);
  expect(await revision(page)).toBe(0);
  await perform(page, "removeCard:3");
  expect(await revision(page)).toBe(1);
});

test("an opener that turns into the way back is one", async ({ page }) => {
  await shop(page, { toggle: true });
  expect(await backOut(page, "removeCard:2")).toBe(`removeCard:2: ${OPENER} opened ${removal(2)}, and [data-control="back"] closed it with nothing changed`);
  await perform(page, "removeCard:2");
  expect(await revision(page)).toBe(1);
});

test("the frames pass counts a control behind its opener as on the page, and names one with neither", async ({ page }) => {
  await shop(page);
  expect(controlsMissing(await page.evaluate(controlsRead))).toEqual([]);
  await shop(page, { noOpener: true });
  expect(controlsMissing(await page.evaluate(controlsRead))).toEqual([1, 2, 3].map((u) => `removeCard:${u} is legal and neither its control ${removal(u)} nor ${OPENER}, which opens it, is on the service page`));
});

test.describe("each way a game breaks it fails, named", () => {
  test("an opener that names nothing on the page", async ({ page }) => {
    await shop(page, { noOpener: true });
    await expect(perform(page, "removeCard:1")).rejects.toThrow(`removeCard:1 is legal and neither its control ${removal(1)} nor ${OPENER}, which opens it, is on the service page`);
    await expect(backOut(page, "removeCard:1")).rejects.toThrow(/neither its control/);
  });

  test("an opener whose control never comes", async ({ page }) => {
    test.setTimeout(60_000);
    await shop(page, { bringsNothing: true });
    await expect(perform(page, "removeCard:1")).rejects.toThrow(`removeCard:1: pressing ${OPENER} did not bring its control ${removal(1)} in 20 s`);
  });

  test("an opener that takes an action", async ({ page }) => {
    await shop(page, { openerActs: true });
    await expect(perform(page, "removeCard:1")).rejects.toThrow(`removeCard:1: pressing ${OPENER} took an action (the game moved from revision 0 to 1)`);
  });

  test("what opens with no way back, and a way back that was on the page before it opened", async ({ page }) => {
    for (const breaks of [{ noBack: true }, { oldBack: true }]) {
      await shop(page, breaks);
      await expect(backOut(page, "removeCard:1"), JSON.stringify(breaks)).rejects.toThrow(`removeCard:1: what pressing ${OPENER} opened has no way back: mark the control that closes it [data-control="back"]`);
    }
  });

  test("a way back that takes an action", async ({ page }) => {
    await shop(page, { backActs: true });
    await expect(backOut(page, "removeCard:1")).rejects.toThrow('removeCard:1: its way back [data-control="back"] took an action (the game moved from revision 0 to 1)');
  });

  test("a way back that closes nothing", async ({ page }) => {
    test.setTimeout(60_000);
    await shop(page, { backStays: true });
    await expect(backOut(page, "removeCard:1")).rejects.toThrow(`removeCard:1: pressing its way back [data-control="back"] did not close what ${OPENER} opened: its control ${removal(1)} is still on the page after 20 s`);
  });

  test("a way back asked of an action that stands behind no click, or whose control is open already", async ({ page }) => {
    await shop(page);
    await expect(backOut(page, "leave")).rejects.toThrow("leave: its gesture names no control that opens it");
    await page.locator(OPENER).click();
    await expect(backOut(page, "removeCard:1")).rejects.toThrow(`removeCard:1: its control ${removal(1)} is on the page already`);
  });
});
