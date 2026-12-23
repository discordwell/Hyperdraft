// The hand under the pointer (table.tsx `slotsOf`, `raisedSize`, in the yard's hand; asked for by the owner, 2026-12-23): at
// every size of a desk and with up to twelve cards, one card comes up whole and larger and lies over nothing the others show; whose place the pointer is on is
// the same whichever is up; and with the pointer at rest no card goes from under it as others are drawn and played. How it
// answers a real pointer on the page is raised.browser.ts. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/raised.test.tsx

import { describe, expect, it } from "vitest";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { answering, raise } from "../../../../packages/shell/src/ui/hand/raise.ts";
import { KeptRow } from "../../../../packages/shell/src/ui/hand/use-row.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { Water } from "../../test/helpers/water.ts";
import { skins } from "../skin.tsx";
import { layoutFor, raisedSize, slotsOf } from "../table.tsx";
import { modelOf } from "./told.ts";

void game;
const m = modelOf({ inner: new Water({ hunt: "a1-shark", hand: ["nip"] }).state, draft: null, spending: false });
const MOST = 12;
/** The narrowest a card comes up. */
const LEAST = 188;
const desks = SIZE_GRID.map(([w, h]) => {
  const b = boxFor({ w, h }, "desk");
  if (!b.ok) throw new Error(`no desk box at ${w} by ${h}`);
  const laid = layoutFor(m, b.box);
  if (laid === null) throw new Error("no layout");
  return { at: `${w}x${h}`, box: b.box as DesignBox, laid, room: { left: 0, right: laid.hand.w } };
});

describe("a card of the hand raised", () => {
  it("comes up whole and larger, inside the row, and lies over none of the others, nor one of them over another", () => {
    for (const d of desks)
      for (let n = 1; n <= MOST; n++) {
        const spots = slotsOf(d.box, d.laid, n), size = raisedSize(d.laid.hand);
        for (let i = 0; i < n; i++) {
          const at = `${n} cards at ${d.at}, card ${i + 1} up`;
          const { rect, by } = raise(spots, i, size, d.room, { top: -d.laid.hand.y });
          expect(rect.w, at).toBeGreaterThanOrEqual(spots[i]!.w * 1.2);
          // Its words at 16 px need this much of it. In the narrowest window eleven cards a finger wide leave less.
          expect(rect.w, at).toBeGreaterThanOrEqual(Math.min(LEAST, d.laid.hand.w - (n - 1) * (spots[0]!.w + 4)) - 0.5);
          expect([rect.x >= -0.5, rect.x + rect.w <= d.laid.hand.w + 0.5], at).toEqual([true, true]);
          const row = spots.map((s, k) => (k === i ? rect : { x: s.x + by[k]!, w: s.w }));
          for (let k = 1; k < n; k++) expect(row[k]!.x, `${at}: ${k + 1} over ${k}`).toBeGreaterThanOrEqual(row[k - 1]!.x + row[k - 1]!.w - 0.5);
        }
      }
  });

  // Regression (2026-12-23): RULES' part of the sheet asked for `[data-wiki-link]:has([data-card])`, and so each card that
  // came up had every div and svg of the page styled anew: 160 to 230 parts a picture as the pointer ran along ten cards, 40 without.
  it("does not have the page styled anew: no rule that stands on every page asks what has a card in it", () => {
    for (const { sheet } of skins.skins) expect(sheet).not.toMatch(/:has\([^)]*\[data-card\b/);
  });

  it("stays under what is asked of the hand", () => {
    for (const d of desks) {
      const spots = slotsOf(d.box, d.laid, 9);
      for (let i = 0; i < 9; i++) expect(raise(spots, i, raisedSize(d.laid.hand, 38), d.room).rect.y, `${d.at}, card ${i + 1}`).toBeGreaterThanOrEqual(-38.5);
    }
  });
});

describe("what answers the pointer", () => {
  it("is every card's own place, with no gap and none twice, from one end of the row to the other", () => {
    for (const d of desks)
      for (let n = 1; n <= MOST; n++) {
        const spots = slotsOf(d.box, d.laid, n), hits = answering(spots, { line: null, by: 0 }, null);
        hits.forEach((h, i) => {
          expect([h.x <= spots[i]!.x, h.x + h.w >= spots[i]!.x + spots[i]!.w], `${n} cards at ${d.at}, place ${i + 1}`).toEqual([true, true]);
          if (i > 0) expect(h.x, `${n} cards at ${d.at}, before ${i + 1}`).toBeCloseTo(hits[i - 1]!.x + hits[i - 1]!.w, 3);
        });
      }
  });
});

describe("the row under a pointer at rest", () => {
  it("keeps the card that is up under it while the others are drawn and played, one at a time", () => {
    for (const d of desks) {
      const row = new KeptRow<ReturnType<typeof slotsOf>[number]>(() => undefined);
      const lay = (uids: readonly number[]) => {
        const slots = slotsOf(d.box, d.laid, uids.length);
        return row.lay(uids, slots, { room: d.room, wide: raisedSize(d.laid.hand).w });
      };
      let hand = [1, 2, 3, 4, 5, 6];
      const s = lay(hand).spots[2]!, x = s.x + s.w / 2;
      row.reads(3, x);
      for (const next of [[1, 2, 3, 4, 5, 6, 7], [1, 2, 3, 4, 5, 6, 7, 8], [2, 3, 4, 5, 6, 7, 8], [2, 3, 5, 6, 7, 8], [3, 5, 6, 7, 8], [3, 5, 6, 7, 8, 9]]) {
        lay((hand = next));
        expect([row.on, row.under(x)], `${hand.join(" ")} at ${d.at}`).toEqual([3, 3]);
        row.reads(3, x);
      }
      row.stop();
    }
  });
});
