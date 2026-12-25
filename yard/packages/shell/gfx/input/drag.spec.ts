// A card held while the window changes size (ui/drag.ts `refit`; ask T7-drag-resize, 2026-12-09): the card in the air kept its
// old size, and stood 220 px from the pointer until the mouse moved.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { holding } from "../holding.ts";
import { centre, fightWhere, opened, revision } from "./finger.ts";

test.skip(!process.env["YARD_GAME"], "no game is served: the contract page drags nothing");

/** Where on the card in the air the pointer is, as shares of it, and its size beside that of the card in its place, in design px. */
const held = (page: Page, from: string, pointer: { readonly x: number; readonly y: number }) =>
  page.evaluate(
    ({ from, pointer }) => {
      const card = document.querySelector<HTMLElement>("[data-drag-ghost] [data-card-uid]")!, placed = document.querySelector<HTMLElement>(from)!, ghost = card.closest<HTMLElement>("[data-drag-ghost]")!;
      const app = document.querySelector<HTMLElement>("[data-region=app]")!, a = app.getBoundingClientRect(), k = a.width / app.offsetWidth;
      return { x: ((pointer.x - a.left) / k - parseFloat(ghost.style.left)) / card.offsetWidth, y: ((pointer.y - a.top) / k - parseFloat(ghost.style.top)) / card.offsetHeight, size: [card.offsetWidth, card.offsetHeight], placed: [placed.offsetWidth, placed.offsetHeight] };
    },
    { from, pointer },
  );

test("a card held through a resize keeps to the pointer, at the size of the card in its place, and is laid where it is let go", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await opened(page);
  const drag = await fightWhere(page, () => {
    const y = (window as unknown as { __yard: ShellHooks }).__yard;
    for (const l of y.legal()) {
      const g = y.gesture(l.key);
      if (g?.kind === "drag") return { from: g.from, to: g.to };
    }
    return null;
  });
  const before = await revision(page), box = (await page.locator(drag.from).first().boundingBox())!, pointer = { x: box.x + box.width * 0.3, y: box.y + box.height * 0.4 - 40 };
  await page.mouse.move(pointer.x, pointer.y + 40);
  await page.mouse.down();
  await page.mouse.move(pointer.x, pointer.y, { steps: 5 });
  test.skip((await page.locator("[data-drag-ghost] [data-card-uid]").count()) === 0, "the game's card stays in the hand while it is held");
  const first = await held(page, drag.from, pointer);
  for (const [width, height] of [[1024, 768], [1920, 1080]] as const) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const now = await held(page, drag.from, pointer);
    expect(now.size, `at ${width} by ${height}`).toEqual(now.placed);
    expect([now.x, now.y], `where the pointer has it at ${width} by ${height}`).toEqual([expect.closeTo(first.x, 1), expect.closeTo(first.y, 1)]);
  }
  const over = await holding(page, await centre(page, drag.to));
  await page.mouse.move(over.x, over.y, { steps: 8 });
  await page.mouse.up();
  await expect.poll(() => revision(page)).toBe(before + 1);
});
