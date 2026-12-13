// The facts walker's reading of a cut label (gfx/facts.ts `labelCutOf`), on hand-made pages in a browser, as the frames
// pass reads a page: words that overrun the box that clips them read cut at either side (ask beast T7-narrow-fit: "I BET
// I CAN+" drawn as "| BET I CAN+" on a narrow face, a centred line past both edges); the same words in a box wide enough
// do not; and words kept for a screen reader in a box a pixel square, clipped to nothing (ui/Offer.tsx `UNSEEN`), are no
// words cut (ask beast T7-unseen-spec: the rule that mended every trophy offer reading cut was held by no test). The HV
// check wrote this, 2026-12-12.

import { expect, test } from "@playwright/test";
import { collectFacts } from "../facts.ts";

const BOX = "position:absolute;left:100px;height:30px;overflow:hidden;white-space:nowrap;display:flex;justify-content:center;align-items:center;padding:0;font:16px sans-serif";

test("a label reads cut where its words overrun the box that clips them, and not where they are kept unseen", async ({ page }) => {
  await page.setContent(`<!doctype html><body style="margin:0">
    <button data-control="narrow" style="${BOX};top:100px;width:70px">I BET I CAN+</button>
    <button data-control="spanned" style="${BOX};top:150px;width:70px"><span>I BET</span> <span class="display">I CAN+</span></button>
    <button data-control="wide" style="${BOX};top:200px;width:200px">I BET I CAN+</button>
    <button data-control="unseen" style="${BOX};top:300px;width:200px">Take it<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">: the words a screen reader says</span></button>
  </body>`);
  const read = await page.evaluate(collectFacts, { png: null });
  const cut = Object.fromEntries(read.controls.map((c) => [c.attrs["control"], c.labelCut]));
  expect(cut).toEqual({ narrow: true, spanned: true, wide: false, unseen: false });
});
