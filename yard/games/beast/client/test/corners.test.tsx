// The four corners of his camera's picture hold everything a run can hold, clear of the fight, at every size (client/corners.ts, finder.tsx).
import { describe, expect, it } from "vitest";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { DEALS } from "../../deals/index.ts";
import { game } from "../../content/index.ts";
import type { HeadNeeds } from "../corners.ts";
import { ROW, corners, countsEnd, headOf, wordsWide } from "../corners.ts";
import { CHAPTER_NARROW } from "../dress.tsx";

const longest = (xs: readonly string[]): string => [...xs].sort((a, b) => b.length - a.length)[0]!;
const PLACE = longest(game.content.acts.map((a) => a.name));
const SIZES = SIZE_GRID.map(([w, h]) => {
  const box = boxFor({ w, h }, "desk", true);
  if (!box.ok) throw new Error(`no box at ${w} by ${h}`);
  return box.box;
});

/** The most the top left says: the longest place and deal, four digits watching, and that no save is kept. */
const fullest = (w: number, unsaved: boolean): HeadNeeds => ({
  chapter: w > CHAPTER_NARROW ? `Act 2: ${PLACE}` : PLACE,
  items: [{ n: 2214 }, { n: 163 }, { n: 54 }],
  deal: longest(Object.values(DEALS).map((d) => d.name)),
  unsaved,
});
/** The counts of a run at the right of the second row, and the trophies' one chip. */
const COUNTS = ["22", "12", "14", "+10", "+12"].reduce((a, n) => a + ROW.sign + wordsWide(n) + ROW.gap, 0);

describe("the picture's corners on the desk", () => {
  it("keep the words at the left clear of the keys and the counts at the right, with all a run can hold", () => {
    // Four keys in a fight, and UNDO beside them between fights.
    for (const { size } of SIZES)
      for (const [unsaved, n] of [[false, 4], [true, 4], [false, 5], [true, 5]] as const) {
        const head = headOf(size.w, fullest(size.w, unsaved), n);
        const keys = corners(size).battery.x - 10 - n * (ROW.key + ROW.keyGap);
        expect(head.first, `the first row at ${size.w} with ${n} keys`).toBeLessThanOrEqual(keys);
        expect(head.to + ROW.gap + COUNTS, `the second row at ${size.w}, unsaved ${unsaved}`).toBeLessThanOrEqual(size.w - countsEnd(size, head.to));
        // Regression (seen 2026-12-24): what a card held would leave him of his health stood on his trophies. It has a place of its own.
        if (!unsaved) expect(size.w - countsEnd(size, head.to), `the trophies' end at ${size.w}`).toBeLessThan(corners(size).after.x);
      }
  });
});

