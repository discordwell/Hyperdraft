// A finger reads the page's words (ui/Tip.tsx; the kit's touch rules, DESIGN 1.1), on a fight of the game served at a tablet's
// size, in both browsers. The rules one by one are test/tip-touch.test.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Finger, Point } from "./finger.ts";
import { ACT_MS, busy, fightWhere, finger, hold, nowhere, opened, openTip, revision, tap } from "./finger.ts";

test.skip(!process.env["YARD_GAME"], "no game is served: the contract page has no fight");

type At = Point & { readonly title: string };
/** A fight at rest with a thing that only explains itself and the control that moves on, and a finger on it. */
async function fight(page: Page, browserName: string, query?: string): Promise<{ readonly f: Finger; readonly thing: At; readonly end: At }> {
  await opened(page, query);
  const at = await fightWhere(page, () => {
    const seen = [...document.querySelectorAll<HTMLElement>("[data-tip]")].flatMap((el) => {
      const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      return r.width > 0 && document.elementFromPoint(x, y)?.closest("[data-tip]") === el ? [{ el, at: { x, y, title: el.dataset["tip"]! } }] : [];
    });
    const thing = seen.find(({ el }) => el.closest("button, a[href], [data-control], [role=button], [data-action-key], input") === null && el.parentElement?.closest("[data-tip]") == null);
    const end = seen.find(({ el }) => el.matches("button[data-move-on][data-action-key]:not(:disabled)"));
    return thing === undefined || end === undefined ? null : { thing: thing.at, end: end.at };
  });
  return { f: await finger(page, browserName), ...at };
}
const opens = (page: Page, title: string | null) => expect.poll(() => openTip(page)).toBe(title);
/** Lets a click the page might take land before it is read. */
const settle = (page: Page) => page.waitForTimeout(400);

test("a tap opens a thing's words, to stay, whole on the screen, with a mark a finger wide that closes them", async ({ page, browserName }) => {
  const { f, thing } = await fight(page, browserName), before = await revision(page);
  await tap(f, thing);
  await opens(page, thing.title);
  await page.waitForTimeout(1200);
  await opens(page, thing.title);
  const [words, mark] = [(await page.locator("#yard-tip").boundingBox())!, (await page.locator("#yard-tip [data-tip-close]").boundingBox())!], view = page.viewportSize()!;
  expect(Math.min(mark.width, mark.height)).toBeGreaterThanOrEqual(44);
  expect([words.x >= 0, words.y >= 0, words.x + words.width <= view.width, words.y + words.height <= view.height]).toEqual([true, true, true, true]);
  await tap(f, { x: mark.x + mark.width / 2, y: mark.y + mark.height / 2 });
  await opens(page, null);
  await settle(page);
  expect(await revision(page)).toBe(before);
});

// 2026-12-19: the tap that closed the words over END TURN ended the turn.
test("a hold reads a control and presses nothing, the tap that closes the words presses nothing under it, and the next one does", async ({ page, browserName }) => {
  const { f, thing, end } = await fight(page, browserName), before = await revision(page);
  for (const at of [end, thing]) {
    await hold(page, f, at);
    await opens(page, at.title);
  }
  await tap(f, end);
  await opens(page, null);
  await settle(page);
  expect(await revision(page)).toBe(before);
  await tap(f, end);
  await expect.poll(() => revision(page), { timeout: ACT_MS }).toBeGreaterThan(before);
  expect(await openTip(page)).toBeNull();
});

test("during the foe's turn a hold reads a thing and skips nothing, and a tap skips", async ({ page, browserName }) => {
  // Time held: the foe's turn plays until the page skips it.
  const { f, thing, end } = await fight(page, browserName, "hooks=1&motion=light&frozen=1");
  await page.evaluate(() => (window as unknown as { __yard: { setSpeed(s: string): void } }).__yard.setSpeed("normal"));
  await tap(f, end);
  await expect.poll(() => busy(page)).toBe("true");
  await hold(page, f, thing);
  await opens(page, thing.title);
  const away = (await nowhere(page))!;
  // The first tap closes the words. Of the next two one plays the rest quicker, which a held clock does not move, and one ends it.
  for (let i = 0; i < 2; i++) {
    await tap(f, away);
    await settle(page);
    expect(await busy(page)).toBe("true");
  }
  await tap(f, away);
  await expect.poll(() => busy(page)).not.toBe("true");
});
