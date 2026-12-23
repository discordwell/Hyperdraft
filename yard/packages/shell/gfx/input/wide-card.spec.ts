// A card laid over two or three blocks draws its words at least as large as a one-block card's (ui/card/Card.tsx
// `windowHeight`; ask T7-wide-card-words, the second game's slice, 2026-12-10: the picture window was half the face's
// width, so on a two-block face it was twice as tall and the words got a thin strip; the laid Mattock's numbers were
// 10.84 px beside 13.9 to 15.9 px on the one-block cards of its course, and on the bench a laid Heavy's words were 11 px
// beside a laid Guard's 16). On the game served, every frame that draws a face wider than 3 by 4 beside a one-block face
// with as many words or more, at 1024 by 768 and 1440 by 900: the wide face's words are no smaller than the one-block
// face's, scaled down by their heights where the one-block face is the taller. A game that lays no wide card has nothing
// to read here (the bench's fight-bench frame lays one: `YARD_GAME=bench`).
// The HL check (2026-12-10): compared with one-block faces of its own height alone, the spec read nothing on the second
// game, whose laid Mattock (121 px tall at 1024 by 768) stands beside one-block faces 134 px tall: with the fix taken
// out the Mattock drew 11 px beside their 14 to 16, and the spec passed.

import { expect, test } from "@playwright/test";
import type { ShellHooks } from "../../src/page.ts";
import { FACE_ASPECT } from "../../src/ui/card/Card.tsx";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page draws no card face");

const SIZES = [
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const;

test("a wide card's words are no smaller than a one-block card's beside it", async ({ page }) => {
  // A game with some hundred frames takes ten minutes on a busy machine.
  test.setTimeout(900_000);
  await page.goto("index.html?hooks=1&motion=off&frozen=1");
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const frames = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && !f.tags.some((t) => t === "intro" || t.startsWith("moment:") || t.startsWith("drawer:"))));
  let pairs = 0;
  for (const size of SIZES) {
    await page.setViewportSize(size);
    for (const f of frames) {
      await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), f.save);
      await page.evaluate((t) => (window as unknown as Win).__yard.place(t), f.tags);
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      const faces = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("[data-card-uid]")]
          // A card drawn small (a chip, a name tab) says no words of its text.
          .filter((c) => c.offsetWidth > 0 && c.closest("[data-drag-ghost], [data-drag-back]") === null && c.querySelector(".card-text") !== null)
          .map((c) => {
            const t = c.querySelector<HTMLElement>(".card-text")!;
            const r = t.getBoundingClientRect();
            const px = Number.parseFloat(getComputedStyle(t).fontSize) * (r.width / Math.max(1, t.offsetWidth));
            return { card: c.getAttribute("data-card")!, w: c.offsetWidth, h: c.offsetHeight, drawn: c.getBoundingClientRect().height, px, words: (t.textContent ?? "").trim().split(/\s+/).length };
          }),
      );
      const wide = faces.filter((x) => x.w / x.h > FACE_ASPECT + 0.1);
      const one = faces.filter((x) => x.w / x.h <= FACE_ASPECT);
      for (const a of wide)
        for (const b of one) {
          if (b.words < a.words) continue;
          // A one-block face drawn taller than the wide one has more room for the same words: its size is scaled to the
          // wide face's height. A shorter one is held as it is.
          const least = b.px * Math.min(1, a.drawn / b.drawn);
          expect(a.px, `${a.card} (${a.w} by ${a.h}, ${a.words} words) beside ${b.card} (${b.w} by ${b.h}, ${b.words} words, ${b.px.toFixed(2)} px) on ${f.id} at ${size.width}x${size.height}`).toBeGreaterThanOrEqual(least - 0.01);
          pairs++;
        }
    }
  }
  test.info().annotations.push({ type: "pairs", description: String(pairs) });
});
