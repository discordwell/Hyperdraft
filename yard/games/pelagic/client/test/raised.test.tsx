// The hand under the pointer (raised.tsx; asked for by the owner, 2026-12-23): at every size of a desk and with up to
// twelve cards, one card comes up whole and larger and lies over nothing the others show; whose place the pointer is on is
// the same whichever is up; and with the pointer at rest no card goes from under it as others are drawn and played. How it
// answers a real pointer on the page is raised.browser.ts. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/raised.test.tsx

import { describe, expect, it } from "vitest";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { answering } from "../../../../packages/shell/src/ui/hand/raise.ts";
import { KeptRow } from "../../../../packages/shell/src/ui/hand/use-row.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { Water } from "../../test/helpers/water.ts";
import { raisedIn } from "../raised.tsx";
import { layoutFor, raisedSize, slotsOf } from "../table.tsx";
import { modelOf } from "./told.ts";

void game;
const m = modelOf({ inner: new Water({ hunt: "a1-shark", hand: ["nip"] }).state, draft: null, spending: false });
const MOST = 12;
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
        const spots = slotsOf(d.box, d.laid, n), size = raisedSize(d.laid.hand, spots);
        for (let i = 0; i < n; i++) {
          const at = `${n} cards at ${d.at}, card ${i + 1} up`;
          const { rect, by } = raisedIn(spots, i, size, d.room, { top: -d.laid.hand.y });
          expect(rect.w, at).toBeGreaterThanOrEqual(spots[i]!.w * 1.2);
          // Its words at 16 px need this much of it.
          expect(rect.w, at).toBeGreaterThanOrEqual(size.least - 0.5);
          expect([rect.x >= -0.5, rect.x + rect.w <= d.laid.hand.w + 0.5], at).toEqual([true, true]);
          const row = spots.map((s, k) => (k === i ? rect : { x: s.x + by[k]!, w: s.w }));
          // In the narrowest window eleven cards a finger wide leave it no such room: there each shows less, by one share.
          const lies = d.laid.hand.w - rect.w >= (n - 1) * (spots[0]!.w + 4) - 1 ? 0.5 : spots[0]!.w * 0.4;
          for (let k = 1; k < n; k++) expect(row[k]!.x, `${at}: ${k + 1} over ${k}`).toBeGreaterThanOrEqual(row[k - 1]!.x + row[k - 1]!.w - lies);
        }
      }
  });

  it("stays under what is asked of the hand", () => {
    for (const d of desks) {
      const spots = slotsOf(d.box, d.laid, 9);
      for (let i = 0; i < 9; i++) expect(raisedIn(spots, i, raisedSize(d.laid.hand, spots), d.room, { top: -38 }).rect.y, `${d.at}, card ${i + 1}`).toBeGreaterThanOrEqual(-38.5);
    }
  });
});

describe("what answers the pointer", () => {
  it("is every card's own place, with no gap and none twice, from one end of the row to the other", () => {
    for (const d of desks)
      for (let n = 1; n <= MOST; n++) {
        const spots = slotsOf(d.box, d.laid, n), hits = answering(spots, { y: 0, by: 0 }, null);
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
        return row.lay(uids, slots, { room: d.room, wide: raisedSize(d.laid.hand, slots).least });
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
