// A card held mid-drag while the window is resized (ui/drag.ts `refit`; ask T7-drag-resize, the second game's slice,
// 2026-12-09: at 1024 the ghost kept its 1440 size, 120 px over 96 px cards; at 1920 it stood about 220 px from the
// pointer until the mouse moved; BRIEF 5.13). On the game served, a card a legal action drags is picked up and held
// still while the window goes to 1024 by 768, 1920 by 1080 and back to 1440 by 900: after each, the ghost is the size
// of the card in its place, and the pointer holds it where it was grabbed. The drop still lays the card.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { holding } from "../holding.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page drags nothing");

/** Where the pointer holds the ghost, as shares of it, and the ghost's size against the card in its place, in design px. */
function held(page: Page, from: string, pointer: { readonly x: number; readonly y: number }) {
  return page.evaluate(
    ({ from, pointer }) => {
      const app = document.querySelector<HTMLElement>("[data-region=app]")!;
      const a = app.getBoundingClientRect();
      const k = a.width / app.offsetWidth;
      const ghost = document.querySelector<HTMLElement>("[data-drag-ghost]");
      const card = ghost?.querySelector<HTMLElement>("[data-card-uid]");
      const placed = document.querySelector<HTMLElement>(from);
      if (ghost == null || card == null || placed === null) return null;
      const px = (pointer.x - a.left) / k;
      const py = (pointer.y - a.top) / k;
      return { at: { x: (px - parseFloat(ghost.style.left)) / card.offsetWidth, y: (py - parseFloat(ghost.style.top)) / card.offsetHeight }, ghost: { w: card.offsetWidth, h: card.offsetHeight }, placed: { w: placed.offsetWidth, h: placed.offsetHeight } };
    },
    { from, pointer },
  );
}

test("a card held through a resize keeps to the pointer, at the size of the card in its place", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1&motion=off");
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const frames = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.tags.includes("page:fight") && !f.tags.some((t) => t === "intro" || t === "staging" || t.startsWith("drawer:") || t.startsWith("moment:"))));
  let drag: { readonly key: string; readonly from: string; readonly to: string } | null = null;
  for (const f of frames) {
    await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), f.save);
    await page.evaluate((t) => (window as unknown as Win).__yard.place(t), f.tags);
    await page.evaluate(() => (window as unknown as Win).__yard.settled());
    drag = await page.evaluate(() => {
      const y = (window as unknown as Win).__yard;
      for (const l of y.legal()) {
        const g = y.gesture(l.key);
        if (g?.kind === "drag") return { key: l.key, from: g.from, to: g.to };
      }
      return null;
    });
    if (drag !== null) break;
  }
  expect(drag, "a fight with a card a legal action drags").not.toBeNull();
  const box = (await page.locator(drag!.from).first().boundingBox())!;
  const pointer = { x: box.x + box.width * 0.3, y: box.y + box.height * 0.4 };
  const before = await page.evaluate(() => (window as unknown as Win).__yard.revision());
  await page.mouse.dblclick(pointer.x, pointer.y);
  expect(await page.evaluate(() => (window as unknown as Win).__yard.revision())).toBe(before);
  const target = (await page.locator(drag!.to).first().boundingBox())!;
  await page.locator(drag!.from).first().dispatchEvent("pointerdown", { pointerId: 42, isPrimary: true, clientX: pointer.x, clientY: pointer.y });
  await page.evaluate(({ pointer, target }) => {
    window.dispatchEvent(new PointerEvent("pointermove", { pointerId: 42, clientX: target.x + target.width / 2, clientY: target.y + target.height / 2 }));
    window.dispatchEvent(new PointerEvent("pointerup", { pointerId: 42, clientX: pointer.x, clientY: pointer.y }));
  }, { pointer, target });
  expect(await page.evaluate(() => (window as unknown as Win).__yard.revision()), "release back in hand cancels the last valid hover").toBe(before);
  await expect(page.locator("[data-drag-back]")).toHaveCount(0);
  await page.mouse.move(pointer.x, pointer.y);
  await page.mouse.down();
  pointer.y -= 40;
  await page.mouse.move(pointer.x, pointer.y, { steps: 5 });
  const first = await held(page, drag!.from, pointer);
  expect(first, "the ghost under the pointer").not.toBeNull();
  for (const [w, h] of [[1024, 768], [1920, 1080], [1440, 900]] as const) {
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const now = await held(page, drag!.from, pointer);
    expect(now, `the ghost at ${w}x${h}`).not.toBeNull();
    expect(now!.ghost, `the ghost's size at ${w}x${h}`).toEqual(now!.placed);
    expect(Math.abs(now!.at.x - first!.at.x), `where the pointer holds it at ${w}x${h}`).toBeLessThan(0.02);
    expect(Math.abs(now!.at.y - first!.at.y), `where the pointer holds it at ${w}x${h}`).toBeLessThan(0.02);
  }
  const was = await page.evaluate(() => (window as unknown as Win).__yard.revision());
  const to = (await page.locator(drag!.to).first().boundingBox())!;
  const over = await holding(page, { x: to.x + to.width / 2, y: to.y + to.height / 2 });
  await page.mouse.move(over.x, over.y, { steps: 8 });
  await page.mouse.up();
  await page.evaluate(() => (window as unknown as Win).__yard.settle());
  expect(await page.evaluate(() => (window as unknown as Win).__yard.revision()), "the drop lays the card").toBe(was + 1);
});
