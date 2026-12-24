// On a phone a status chip, an intent chip and each thing in the run bar is a finger's to its box's edges: a point a
// pixel inside each edge, at its middle, is its own, with nothing drawn over it. On every fight the scripted frames
// draw, at two phone sizes, in both browsers.
// Regression (shell-mend, 2026-12-20; the bench's `screen.phone-press-size`): a plate's second row of statuses had its
// top 2 px under the health bar (Bleeding and Shaken 44x42 to a finger; ui/plate/PlateParts.tsx `chipRoom`), and the
// first foe's intent chips' press areas lay over the run bar's foot (the Discard pile 44x40, the deck 58x41; the bench's
// phone table).

import { expect, test } from "@playwright/test";
import type { Win } from "./finger.ts";
import { opened } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

for (const size of [
  { width: 844, height: 390 },
  { width: 750, height: 340 },
]) {
  test.describe(`at ${size.width}x${size.height}`, () => {
    test.use({ viewport: size });
    test("each chip and each thing in the run bar is its own to its edges", async ({ page }) => {
      await opened(page);
      const phone = await page.evaluate(() => document.querySelector('[data-region="app"][data-form="phone"]') !== null);
      test.skip(!phone, "the game draws no phone form: a desk-only game asks for a bigger window here");
      const ids = await page.evaluate(() =>
        (window as unknown as Win).__yard
          .frames()
          .filter((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(moment|drawer|intro|names|rest|scene|staging)/.test(t)))
          .map((f) => f.id),
      );
      test.skip(ids.length === 0, "the game draws no fight");
      // Some games script a hundred fights, each half a second and more to stand.
      test.setTimeout(60_000 + ids.length * 2_000);
      const faults: string[] = [];
      let read = 0;
      for (const id of ids) {
        await page.evaluate((i) => {
          const w = window as unknown as Win;
          const fr = w.__yard.frames().find((x) => x.id === i)!;
          return w.__yard.loadSave(fr.save).then(() => w.__yard.place(fr.tags));
        }, id);
        await page.evaluate(() => (window as unknown as Win).__yard.settled());
        if ((await page.evaluate(() => document.body.getAttribute("data-page-over"))) !== null) continue;
        const got = await page.evaluate(() => {
          const out: string[] = [];
          let n = 0;
          const things = document.querySelectorAll<HTMLElement>('[data-status], [data-intent-of] [role="img"], [data-region="run-bar"] [data-tip], [data-region="run-bar"] button, [data-region="corner"] button');
          const name = (e: Element | null) => (e === null ? "nothing" : `${e.tagName.toLowerCase()}${e.getAttribute("data-tip") === null ? "" : `[${e.getAttribute("data-tip")}]`}`);
          for (const el of things) {
            if (el.closest("[inert]") !== null) continue;
            const r = el.getBoundingClientRect();
            if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.top >= innerHeight) continue;
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            // Covered at its middle, it takes no press of its own here: a figure whose one press says its intent and its
            // marks too, a card read over the bar. (The facts walker names a control something covers: `coveredBy`.)
            if (!el.contains(document.elementFromPoint(cx, cy))) continue;
            n++;
            for (const [edge, x, y] of [
              ["top", cx, r.top + 1],
              ["bottom", cx, r.bottom - 1],
              ["left", r.left + 1, cy],
              ["right", r.right - 1, cy],
            ] as const) {
              const at = document.elementFromPoint(x, y);
              if (at === null || !(at === el || el.contains(at))) out.push(`${el.getAttribute("data-tip") ?? el.getAttribute("data-status") ?? el.tagName} ${Math.round(r.width)}x${Math.round(r.height)}: its ${edge} edge under ${name(at)}`);
            }
          }
          return { out, n };
        });
        read += got.n;
        faults.push(...got.out.map((f) => `${id}: ${f}`));
      }
      expect(read, "chips and bar items read").toBeGreaterThan(0);
      expect(faults).toEqual([]);
    });
  });
}
