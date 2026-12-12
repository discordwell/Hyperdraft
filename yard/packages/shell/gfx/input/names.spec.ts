// With Names on, every name a page writes under or after a symbol is at least the screen checks' text floor, at each size
// of the grid (ui/card/Card.tsx `NAME_PX`; ask T7-names-card-size, the second game's slice, 2026-12-10: a glyph's name on
// a card face was 0.62 em of the fitted text, 6.82 px on an 11 px face at 1024 by 768 and 1440 by 900, under the floor
// of 8 px; the gate's frames draw Names off, so it read 9.97 px as the smallest text). On the game served, Names on in
// the player's stored settings, on the fight and reward frames at every size of the grid: each name drawn
// (`[data-label-of]`), in window px as drawn, is at least `screen.text-floor` at that size, and every card face's words
// fit their box, its names among them, read as drawn: none stands past the box's edge, sideways or below.

import { expect, test } from "@playwright/test";
import { LIMITS, SIZE_GRID } from "../../../../harness/targets.ts";
import type { ShellHooks } from "../../src/page.ts";
import { KEY, namespaceOf, storageKey } from "../../src/game.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no names");

const FLOOR = LIMITS["screen.text-floor"].value;

for (const [i, [width, height]] of SIZE_GRID.entries())
  test(`with Names on at ${width} by ${height}, every name is at least the text floor and every card's words fit`, async ({ page }) => {
    test.setTimeout(180_000);
    const floor = FLOOR[i]!;
    const key = storageKey(namespaceOf(process.env["YARD_GAME"]!), KEY.settings);
    await page.addInitScript((k) => localStorage.setItem(k, JSON.stringify({ labels: true })), key);
    await page.setViewportSize({ width, height });
    await page.goto("index.html?hooks=1&motion=off&frozen=1");
    await page.waitForFunction(() => "__yard" in window);
    await page.evaluate(() => (window as unknown as Win).__yard.ready());
    const frames = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && (f.tags.includes("page:fight") || f.tags.includes("page:reward")) && !f.tags.some((t) => t === "intro" || t.startsWith("moment:") || t.startsWith("drawer:"))));
    expect(frames.length, "fight and reward frames").toBeGreaterThan(0);
    let names = 0;
    for (const f of frames) {
      await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), f.save);
      await page.evaluate((t) => (window as unknown as Win).__yard.place(t), f.tags);
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      const read = await page.evaluate(() => ({
        names: [...document.querySelectorAll<HTMLElement>("[data-label-of]")]
          .filter((l) => l.getClientRects().length > 0 && getComputedStyle(l).visibility !== "hidden")
          .map((l) => ({ of: l.getAttribute("data-label-of")!, card: l.closest("[data-card]")?.getAttribute("data-card") ?? null, px: Number.parseFloat(getComputedStyle(l).fontSize) * (l.getBoundingClientRect().height / Math.max(1, l.offsetHeight)) })),
        // Fits by its drawn words, sideways too (ask T7-names-width: a run no line breaks inside ran past the face's edge
        // and a reading by height passed it).
        faces: [...document.querySelectorAll<HTMLElement>("[data-card-uid] .card-text")]
          .filter((t) => t.getClientRects().length > 0)
          .map((t) => {
            const b = t.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(t);
            const past = Math.max(0, ...[...range.getClientRects()].filter((x) => x.width > 0.5).map((x) => Math.max(x.right - b.right, b.left - x.left, x.bottom - b.bottom, b.top - x.top)));
            return { card: t.closest("[data-card]")!.getAttribute("data-card")!, fits: past <= 0.5, named: t.querySelector("[data-label-of]") !== null };
          }),
      }));
      for (const n of read.names) {
        expect(n.px, `${n.of}'s name${n.card === null ? "" : ` on ${n.card}`} on ${f.id}`).toBeGreaterThanOrEqual(floor - 0.01);
        names++;
      }
      for (const c of read.faces) if (c.named) expect(c.fits, `${c.card}'s words and names fit its face on ${f.id}`).toBe(true);
    }
    expect(names, "names drawn with Names on").toBeGreaterThan(0);
  });
