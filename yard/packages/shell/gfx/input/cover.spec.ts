// The cover reading (gfx/cover.ts, `screen.hand-veiled`) on a fan of cards in overlapping wrappers, drawn by hand on a
// page of its own, as the facts step reads a page: the layers over each card in reach lifted, the page photographed
// again, and each card's picture held to its picture with them lifted. Regression (ask T7-cover-wrapper, the HG check's
// defect 2, 2026-12-09): an element that holds a neighbouring card (a game's wrapper carrying the card's tooltip,
// reaching over the card before it) was lifted as a layer, so the card inside it vanished from the second photograph:
// on the second game's hall at 1024, Pick and Drive Home read 0% shown where about 80% showed. A fan in overlapping
// wrappers must read shown, and a real veil laid over the same fan must still read hidden.

import { expect, test } from "@playwright/test";
import { coverReading } from "../plants.ts";

/** The floor `screen.hand-veiled` holds a card to (harness/targets.ts `screen.cover-floor`). */
const FLOOR = 0.3;
const CARD = { w: 120, h: 170 };
const N = 5;
/** How far each card's wrapper reaches over the card before it, as a share of a card's width. */
const REACH = 0.6;

/** A fan of cards in reach, each in a wrapper that reaches over the card before it, on a ground with a pattern. */
function fanPage(): string {
  const card = (i: number) =>
    `<div data-card-uid="${i + 1}" data-card-zone="hand" style="width:${CARD.w}px;height:${CARD.h}px;box-sizing:border-box;border:3px solid #222;border-radius:8px;background:#f2ecd9;color:#1d2a33;padding:8px;font:13px/1.2 sans-serif">` +
    `<div style="height:50px;background:repeating-linear-gradient(45deg,#334 0 6px,#99a 6px 12px)"></div><p style="margin:8px 0 0">Card ${i + 1}: deal ${i + 4} damage. Draw a card. Gain 3 block.</p></div>`;
  const wraps = Array.from({ length: N }, (_, i) => `<div data-wrapper="${i + 1}" style="position:absolute;left:${40 + i * CARD.w * 1.05 - CARD.w * REACH}px;top:40px;padding-left:${CARD.w * REACH}px;z-index:${10 + i}">${card(i)}</div>`).join("");
  return `<!doctype html><html><body style="margin:0;width:1000px;height:300px;background:repeating-linear-gradient(90deg,#1d2a33 0 9px,#2e4250 9px 18px)"><div data-region="app" style="position:absolute;inset:0">${wraps}</div></body></html>`;
}

/** Each card's `shown`, read as the facts step reads it (loops/facts.ts `coverOf`). */
const cover = coverReading;

test("a fan of cards in overlapping wrappers reads shown, and a veil laid over it reads hidden", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 300 });
  await page.setContent(fanPage());
  await page.evaluate(() => ((window as unknown as { __yard: unknown }).__yard = { version: 2, facts: () => ({ reach: ["hand"] }) }));
  // The wrappers do overlap the card before each: the plant is what it says.
  const over = await page.evaluate(() => {
    const c1 = document.querySelector('[data-card-uid="1"]')!.getBoundingClientRect();
    return document.elementFromPoint(c1.right - 10, c1.top + 20)?.closest("[data-wrapper]")?.getAttribute("data-wrapper") ?? null;
  });
  expect(over).toBe("2");

  const fan = await cover(page);
  expect(fan.map((c) => c.uid)).toEqual([1, 2, 3, 4, 5]);
  for (const c of fan) expect(c.shown, `card ${c.uid} in its wrapper`).toBeGreaterThan(0.9);

  // A real veil over the fan, taking no pointer.
  await page.evaluate(() => {
    const v = document.createElement("div");
    v.setAttribute("data-region", "planted-veil");
    Object.assign(v.style, { position: "fixed", left: "0", top: "30px", width: "1000px", height: "200px", zIndex: "2147483647", background: "rgba(0, 0, 0, 0.9)", pointerEvents: "none" });
    document.body.appendChild(v);
  });
  const veiled = await cover(page);
  for (const c of veiled) {
    expect(c.shown, `card ${c.uid} under the veil`).not.toBeNull();
    expect(c.shown!, `card ${c.uid} under the veil`).toBeLessThan(FLOOR);
    expect(c.layers.map((l) => l.region), `card ${c.uid}'s layers`).toContain("planted-veil");
  }
});
