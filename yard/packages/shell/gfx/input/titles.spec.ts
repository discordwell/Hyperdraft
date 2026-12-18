// A card's title steps down while the facts walker would call it cut (ui/card/Card.tsx `nameFits`; ask beast
// T7-name-slack, its T7 round 10: the fit read the whole numbers `scrollWidth` and `clientWidth` alone, so the shop's
// upgraded Surprise! stopped at 15 px on a 96 px face with its words 1.44 window px past its box, and `screen.clipping`
// called the name cut at 1440, 1920 and 2560 wide). On the game served, every frame at rest the facts step walks, at
// each size of the grid: each card's title in sight that has a smaller step left fits by the fit's own rule (its whole
// numbers within a pixel, its words' line boxes no more than `WORDS_PAST_FIT` CSS px past its left or right), and the
// walker does not call it cut. Only a title at its last step, which no step can make fit, is left to `screen.clipping`.

import { expect, test } from "@playwright/test";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import type { ShellHooks } from "../../src/page.ts";
import { WORDS_PAST_FIT } from "../../src/ui/card/Card.tsx";
import { nameSteps } from "../../src/ui/card/name.ts";
import { FROZEN_PAGE } from "../browser.ts";
import { collectFacts } from "../facts.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page draws no card face");

/** Card.tsx `Card`: a face narrower than this steps its title from 16 px, a wider one from 18. */
const NARROW_UNDER = 136;

for (const [width, height] of SIZE_GRID)
  test(`at ${width} by ${height}, no card's title with a step left is cut`, async ({ page }) => {
    // Every frame at rest is loaded, as the facts step loads it: 127 on the third game, about 2 minutes a size alone and 3
    // beside another worker. The timeout is long so that a loaded machine slows the spec and never fails it.
    test.setTimeout(600_000);
    await page.setViewportSize({ width, height });
    await page.goto(FROZEN_PAGE);
    await page.waitForFunction(() => "__yard" in window);
    await page.evaluate(() => (window as unknown as Win).__yard.ready());
    // The frames the facts step reads at rest: a frame held at a step's moment draws a card in flight.
    const frames = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && !f.tags.some((t) => t === "intro" || t === "staging" || t.startsWith("moment:"))));
    expect(frames.length, "frames with a run").toBeGreaterThan(0);
    let titles = 0;
    const faults: string[] = [];
    for (const f of frames) {
      await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), f.save);
      await page.evaluate((t) => (window as unknown as Win).__yard.place(t), f.tags);
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      const drawn = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("[data-card-uid]")]
          .flatMap((c, i) => {
            if (c.closest("[data-drag-ghost], [data-drag-back]") !== null) return [];
            const name = c.querySelector<HTMLElement>("[data-card-name]");
            if (name === null || !name.checkVisibility({ visibilityProperty: true }) || name.getClientRects().length === 0) return [];
            // The fit's own rule (Card.tsx `nameFits`): its whole numbers within a pixel, and how far its words' line
            // boxes stand past its left or right, in CSS px.
            const b = name.getBoundingClientRect();
            const scale = name.offsetHeight > 0 && b.height > 0 ? b.height / name.offsetHeight : 1;
            const range = document.createRange();
            range.selectNodeContents(name);
            let past = 0;
            for (const x of range.getClientRects()) if (x.width > 0.5 && x.height > 0.5) past = Math.max(past, x.right - b.right, b.left - x.left);
            return [
              {
                i,
                uid: Number(c.getAttribute("data-card-uid")),
                title: c.getAttribute("data-card") ?? "",
                w: Number.parseFloat(c.style.width),
                step: Number(name.getAttribute("data-fit-name")),
                px: Number.parseFloat(getComputedStyle(name).fontSize),
                whole: name.scrollWidth <= name.clientWidth + 1 && name.scrollHeight <= name.clientHeight + 1,
                past: past / scale,
              },
            ];
          }),
      );
      // The walker's own reading, as the facts step makes it: a title cut by its box (gfx/facts.ts, a card's `title.cut`),
      // its cards in the page's order, one for each `[data-card-uid]`.
      const read = await page.evaluate(collectFacts, { png: null });
      for (const d of drawn) {
        const walked = read.cards[d.i];
        expect(walked?.uid, `card ${d.uid} on ${f.id}: the walker reads the same card`).toBe(d.uid);
        const last = nameSteps(d.w < NARROW_UNDER, d.title.trim().includes(" ")).length - 1;
        titles++;
        if (d.step >= last) continue;
        const at = `${d.title} (card ${d.uid}) on ${f.id}, its title at step ${d.step} of ${last} (${d.px} px)`;
        if (!d.whole) faults.push(`${at}: its whole numbers stand more than a pixel apart`);
        if (d.past > WORDS_PAST_FIT) faults.push(`${at}: its words stand ${d.past.toFixed(2)} CSS px past its sides, over ${WORDS_PAST_FIT}`);
        if (walked?.title?.cut !== false) faults.push(`${at}: the walker calls it cut`);
      }
    }
    expect(titles, "card titles in sight").toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });
