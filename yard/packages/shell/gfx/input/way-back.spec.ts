// The way back by mouse and by keys (the owner, 2026-12-24: UNDO held, right-clicked or pressed on its small arrow opens a
// list; pointing at a line shows the page as it stood, a press goes there, and the same list goes forward again).

import { expect, test } from "@playwright/test";
import { LINE, LIST, UNDO, here, list, played, revision } from "./way-back.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");
test.use({ viewport: { width: 1728, height: 934 } });
test.slow();

test("a press is one step back; a hold, a right click and the small arrow open the list, whole on the page", async ({ page }) => {
  const stood = await played(page), undo = page.locator(UNDO);
  await undo.click();
  expect(await here(page)).toBe(stood.at(-2));
  const r = (await undo.boundingBox())!, middle = { x: r.x + r.width / 2, y: r.y + r.height / 3 };
  const opens: Readonly<Record<string, () => Promise<void>>> = {
    "a hold": async () => {
      await page.mouse.move(middle.x, middle.y);
      await page.mouse.down();
      await expect(page.locator(LIST)).toHaveCount(1);
      await page.mouse.up();
    },
    "a right click": () => page.mouse.click(middle.x, middle.y, { button: "right" }),
    "the small arrow": () => page.mouse.click(r.x + r.width - 5, r.y + r.height - 5),
  };
  for (const [how, does] of Object.entries(opens)) {
    // Not within a second press of the last one (ui/click.ts isAgain).
    await page.waitForTimeout(450);
    await does();
    await expect(page.locator(LIST), how).toHaveCount(1);
    expect((await list(page))!.whole, how).toBe(true);
    expect(await here(page), `${how} takes nothing back`).toBe(stood.at(-2));
    await page.waitForTimeout(450);
    await page.mouse.click(3, 460);
    await expect(page.locator(LIST), `${how}: a press beside it`).toHaveCount(0);
  }
});

test("pointing at a line shows the page as it stood and moves nothing; a press goes there, and the list leads forward again", async ({ page }) => {
  const stood = await played(page), at = await revision(page), undo = page.locator(UNDO);
  const kept = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  await undo.click({ button: "right" });
  const lines = page.locator(LINE), oldest = (await list(page))!.lines.at(-1)!;
  await lines.last().hover();
  await expect.poll(() => here(page)).toBe(stood[oldest]);
  await page.mouse.move(3, 460);
  await expect.poll(() => here(page)).toBe(stood.at(-1));
  expect([await revision(page), await page.evaluate(() => JSON.stringify({ ...localStorage }))]).toEqual([at, kept]);
  // Regression (2026-12-24): the lines are others once one has gone, and the one that came under the pointer was shown.
  await lines.last().click();
  await expect.poll(async () => (await list(page))?.at).toEqual([oldest]);
  await page.waitForTimeout(300);
  expect(await here(page), "it stays there").toBe(stood[oldest]);
  await lines.first().click();
  await expect.poll(async () => (await list(page))?.at).toEqual([stood.length - 1]);
  await page.waitForTimeout(300);
  expect(await here(page)).toBe(stood.at(-1));
});

test("the arrows, Enter and Escape do the same, and the focus goes back to UNDO", async ({ page }) => {
  const stood = await played(page), undo = page.locator(UNDO);
  await undo.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator(LIST)).toHaveCount(1);
  const { lines } = (await list(page))!;
  test.skip(lines.length < 2, "one line has no other");
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => here(page)).toBe(stood[lines[1]!]);
  await page.keyboard.press("Escape");
  await expect(page.locator(LIST)).toHaveCount(0);
  expect(await here(page), "only shown").toBe(stood.at(-1));
  expect(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset["control"])).toBe("undo");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect.poll(async () => (await list(page))?.at).toEqual([lines[1]]);
  await page.keyboard.press("Escape");
  expect(await here(page)).toBe(stood[lines[1]!]);
  // Forward again a step at a time, and back.
  await page.keyboard.press("Control+Shift+Z");
  await expect.poll(() => here(page)).toBe(stood[lines[1]! + 1]);
  await page.keyboard.press("Control+z");
  await expect.poll(() => here(page)).toBe(stood[lines[1]!]);
});
