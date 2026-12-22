// A card's words are sized to its face (ui/card/Card.tsx `fitText`; ask T7-card-text-fill, the second game's slice,
// 2026-12-09: every face started at 13 px, 12 narrow, and only stepped down, so a face of a few glyphs and numbers left
// a quarter to a third of a hand card blank, while those numbers, which decide the turn, were the smallest text on the
// fight screen, 12 px against 14). On the game served, every card drawn on its fight and reward frames, at 1024 by 768,
// 1280 by 800 and 1440 by 900: its words fit their box, and they are at the largest size (16 px) or the next size up
// would not fit.

import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { TEXT_SIZES, WORDS_PAST_FIT } from "../../src/ui/card/Card.tsx";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page draws no card face");

const SIZES = [
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
] as const;

test("each card's words are drawn at the largest size that fits its face", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto("index.html?hooks=1&motion=off&frozen=1");
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const frames = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => (f.tags.includes("page:fight") || f.tags.includes("page:reward")) && !f.tags.some((t) => t === "intro" || t === "staging" || t.startsWith("moment:"))));
  expect(frames.length).toBeGreaterThan(0);
  let faces = 0;
  for (const size of SIZES) {
    await page.setViewportSize(size);
    for (const f of frames.slice(0, 4)) {
      await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), f.save);
      await page.evaluate((t) => (window as unknown as Win).__yard.place(t), f.tags);
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      const read = await page.evaluate(({ sizes, past }) => {
        return [...document.querySelectorAll<HTMLElement>("[data-card-uid] .card-text")]
          .filter((t) => t.getBoundingClientRect().width > 0 && t.closest("[data-drag-ghost], [data-drag-back]") === null)
          .map((t) => {
            const px = Number.parseFloat(getComputedStyle(t).fontSize);
            // The shell's own fit (ui/card/Card.tsx `wordsFit`): no taller, no wider, and its line boxes no more than
            // `past` CSS px beyond the box. Ask G2-fit-input, 2026-12-12: with a pixel's slack here the spec called a
            // size "fitting" that the fit had refused, and failed a face drawn at the largest size the fit allows.
            const fitsNow = (): boolean => {
              if (t.scrollHeight > t.clientHeight || t.scrollWidth > t.clientWidth) return false;
              const b = t.getBoundingClientRect();
              const scale = t.offsetHeight > 0 && b.height > 0 ? b.height / t.offsetHeight : 1;
              const range = document.createRange();
              range.selectNodeContents(t);
              let over = 0;
              for (const x of range.getClientRects()) if (x.width > 0.5 && x.height > 0.5) over = Math.max(over, x.right - b.right, b.left - x.left, x.bottom - b.bottom, b.top - x.top);
              return over / scale <= past;
            };
            const fits = fitsNow();
            const i = sizes.indexOf(px);
            let larger: boolean | null = null;
            if (i > 0 && t.getAttribute("data-fit-art") === "0") {
              const was = t.style.fontSize;
              t.style.fontSize = `${sizes[i - 1]}px`;
              larger = fitsNow();
              t.style.fontSize = was;
            }
            return { card: t.closest("[data-card]")!.getAttribute("data-card"), px, fits, larger };
          });
      }, { sizes: [...TEXT_SIZES] as number[], past: WORDS_PAST_FIT });
      for (const c of read) {
        const at = `${c.card} on ${f.id} at ${size.width}x${size.height}`;
        expect(c.fits, `${at}: its words fit their box`).toBe(true);
        expect(c.larger, `${at}: drawn at ${c.px} px where the next size up fits too`).not.toBe(true);
        faces++;
      }
    }
  }
  expect(faces).toBeGreaterThan(0);
});
