// The way back by a finger: a tap on UNDO is one step back, a hold opens the list, a tap on a line goes there and the list
// stays, and a tap beside it shuts it.

import { expect, test } from "@playwright/test";
import { finger } from "./finger.ts";
import { LINE, LIST, UNDO, here, list, played } from "./way-back.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no run");
test.slow();

for (const size of [{ width: 1024, height: 768 }, { width: 750, height: 340 }])
  test(`by a finger at ${size.width} by ${size.height}`, async ({ page, browserName }) => {
    await page.setViewportSize(size);
    const stood = await played(page), f = await finger(page, browserName);
    const middle = async (sel: string, last = false) => {
      const all = page.locator(sel), one = last ? all.last() : all.first();
      await one.scrollIntoViewIfNeeded();
      const r = (await one.boundingBox())!;
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    };
    const tap = async (p: { readonly x: number; readonly y: number }) => {
      await f.down(p);
      await f.up();
      // Not within a second press of the last one (ui/click.ts isAgain).
      await page.waitForTimeout(450);
    };
    await tap(await middle(UNDO));
    expect(await here(page)).toBe(stood.at(-2));
    await expect(page.locator(LIST)).toHaveCount(0);
    // Held on after the list has opened: the browser's own long press, half a second in, comes over the list's page.
    // Regression (2026-12-24): its `contextmenu` was taken for a press beside the list, which went as it had come.
    await f.down(await middle(UNDO));
    await expect(page.locator(LIST)).toHaveCount(1);
    await page.waitForTimeout(700);
    await f.up();
    await page.waitForTimeout(450);
    expect(await here(page), "the hold takes nothing back").toBe(stood.at(-2));
    const { lines, whole } = (await list(page))!;
    expect(whole).toBe(true);
    await tap(await middle(LINE, true));
    expect(await here(page)).toBe(stood[lines.at(-1)!]);
    expect((await list(page))?.at).toEqual([lines.at(-1)]);
    await tap(await middle(LINE));
    expect(await here(page)).toBe(stood.at(-1));
    await tap({ x: 4, y: size.height / 2 });
    await expect(page.locator(LIST)).toHaveCount(0);
    expect(await here(page)).toBe(stood.at(-1));
  });
