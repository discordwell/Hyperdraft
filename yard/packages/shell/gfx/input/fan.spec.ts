// The cover reading on the game served, its cards in reach laid in overlapping wrappers (gfx/plants.ts `layWrapperFan`;
// ask T7-cover-wrapper, what HH-B left): on its fight frames at 1024 by 768 and 1440 by 900, every card in its wrapper
// reads shown, and the wrappers do reach over the card before each, so the plant is what it says. cover.spec.ts holds
// the same fan on a page of its own; this holds it on the game's own cards, sizes and layers.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { FAN_SHOWN, coverReading, fanVerdict, layWrapperFan } from "../plants.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page draws no card in reach");

const SIZES = [
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const;

/** The page opened afresh: the plant rewraps the page's own card elements, and a frame drawn after it may reuse them. */
async function fresh(page: Page): Promise<void> {
  await page.goto("index.html?hooks=1&motion=off&frozen=1");
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
}

test("a game's cards in reach, each in a wrapper reaching over the card before it, read shown", async ({ page }) => {
  test.setTimeout(180_000);
  await fresh(page);
  const frames = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.tags.includes("page:fight") && !f.tags.some((t) => t === "intro" || t === "staging" || t.startsWith("moment:") || t.startsWith("drawer:"))));
  expect(frames.length).toBeGreaterThan(0);
  let fans = 0;
  for (const size of SIZES) {
    await page.setViewportSize(size);
    let tried = 0;
    for (const f of frames) {
      if (tried === 3) break;
      // Regression (HR-B, 2026-12-10): on the bench a hand of fifteen wrapped by the plant left its cards' elements
      // moved, and the next frame, drawing the same cards in the same places, read them where the plant had put them.
      await fresh(page);
      await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), f.save);
      await page.evaluate((t) => (window as unknown as Win).__yard.place(t), f.tags);
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      // A fight under a panel (a scene the run plays as it lands there) has no card in reach until the panel goes.
      if ((await page.evaluate(() => document.body.getAttribute("data-page-over"))) !== null) continue;
      // The card that is up is drawn large over the cards beside it (ui/hand/Hand.tsx): a cover, and not the wrappers'.
      if ((await page.locator("[data-peek]").count()) > 0) continue;
      tried++;
      const laid = await page.evaluate(layWrapperFan);
      if (laid === 0) continue;
      const at = `${f.id} at ${size.width}x${size.height}`;
      expect(laid, `${at}: the wrappers left every card where it was drawn`).toBeGreaterThan(0);
      // Each wrapper reaches over the card before it: the element there is that wrapper or inside it.
      const reaches = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("[data-planted-wrapper]")].map((w) => {
          const r = w.getBoundingClientRect();
          const card = w.querySelector<HTMLElement>("[data-card-uid]")!.getBoundingClientRect();
          return r.left < card.left - 1 && r.width > card.width;
        }),
      );
      expect(reaches.every(Boolean), `${at}: every wrapper reaches past its card's left edge`).toBe(true);
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const read = await coverReading(page);
      const v = fanVerdict(laid, read);
      expect(v.shown, `${at}: ${v.saw.join("; ")}`).toBe(true);
      for (const c of read) expect(c.shown ?? 0, `${at}: card ${c.uid} in its wrapper`).toBeGreaterThanOrEqual(FAN_SHOWN);
      fans++;
    }
  }
  expect(fans, "a fight frame with two cards in reach or more").toBeGreaterThan(0);
});
