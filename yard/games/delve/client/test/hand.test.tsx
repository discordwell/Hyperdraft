// The hand on a desk (hand.tsx), as asked for every game on 2026-12-23: a raised card comes up whole and larger and lies over
// no word of another; the place in the row answers to the pointer; and the card under the pointer stays there while others
// are laid. By its rectangles, in this game's own rows of cards one to three blocks wide. From yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/hand.test.tsx

import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { placeAt } from "../../../../packages/shell/src/ui/hand/row.ts";
import type { Stand } from "../hand.tsx";
import { drawnAt, handCardBox, handStands, isCovered, rowDrawn } from "../hand.tsx";
import client from "../index.tsx";
import { HAND_NAMED, HAND_RAISES, cellAt, fightLayout, handFull, handSlots } from "../table.tsx";

const layoutAt = (w: number, h: number) => {
  const b = boxFor({ w, h }, "desk", client.fillsWindow);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return fightLayout(b.box, [1, 2, 3], 2, 8, 8);
};
const PAGES = ([[1728, 934], [1440, 900], [1024, 768]] as const).map(([w, h]) => ({ name: `${w} by ${h}`, l: layoutAt(w, h) }));
/** Hands of 5, 8, 10, 12 and 16 cards, all of one block and of one, two and three. */
const HANDS = [5, 8, 10, 12, 16].flatMap((n) => [Array<number>(n).fill(1), Array.from({ length: n }, (_, i) => [1, 2, 1, 1, 3][i % 5]!)]);
/** From where to where a card is drawn. */
const drawn = (s: Stand) => ({ from: s.place.x + s.by.x, to: s.place.x + s.by.x + s.place.w * s.k });

for (const { name, l } of PAGES)
  describe(`the hand at ${name}`, () => {
    it("lays every card inside its row, and covers each by the same width where they do not stand side by side, down to its name", () => {
      for (const takes of HANDS) {
        const stands = handStands(handSlots(l, takes), null, l.hand.w), before = stands.slice(0, -1);
        // A narrow card keeps as much of itself as holds its name, while there is room for that.
        const under = before.filter((s) => s.seen > HAND_NAMED + 1).map((s) => s.place.w - s.seen), named = Math.min(HAND_NAMED, (l.hand.w - stands.at(-1)!.place.w) / before.length) - 1;
        if (under.length > 0) expect(Math.max(...under) - Math.min(...under), `${takes}`).toBeLessThanOrEqual(2);
        for (const s of before) expect(s.seen, `${takes}`).toBeGreaterThanOrEqual(named);
        expect(isCovered(stands.at(-1)!), "the last").toBe(false);
        for (const s of stands) expect(s.place.x >= 0 && s.place.x + drawnAt(s) * (s.place.w / handFull(s.place).w) <= l.hand.w + 1, `${takes}`).toBe(true);
      }
    });

    it("raises a card whole over all of its place, larger, and over no word of another", () => {
      for (const takes of HANDS) {
        const slots = handSlots(l, takes);
        for (const up of takes.keys()) {
          const stands = handStands(slots, up, l.hand.w), own = stands[up]!, { from, to } = drawn(own), on = `${up} of ${takes}`;
          expect(own.k, on).toBeCloseTo(HAND_RAISES, 5);
          // Over the others and over the ground at their feet (`HandFeet`), and the others under both.
          expect(stands.map((s, i) => handCardBox(s, { z: i + 1, raised: i === up, rise: 0, order: null }).zIndex), on).toEqual(takes.map((_, i) => (i === up ? "calc(var(--z-live) + 1)" : i + 1)));
          expect(from <= own.place.x && to >= own.place.x + own.seen, `${on} is under the pointer that raised it`).toBe(true);
          expect(from >= -1 && to <= l.hand.w + 1, `${on} in the row`).toBe(true);
          stands.forEach((s, i) => {
            if (i === up) return;
            const left = s.place.x + s.by.x, next = i + 1 === up ? from : i + 1 < stands.length ? stands[i + 1]!.place.x + stands[i + 1]!.by.x : Infinity;
            if (i > up) expect(left, `${i} clear of ${on}`).toBeGreaterThanOrEqual(to - 1);
            // A row down to its cards' names has no room of its own left, and they give a little.
            const crowded = Math.min(...stands.map((t) => t.seen)) <= HAND_NAMED + 1;
            expect(Math.min(s.place.w, next - left), `${i} beside ${on}`).toBeGreaterThanOrEqual(crowded ? s.seen * 0.7 : s.seen - 2);
          });
        }
      }
    });

    it("stands a raised card inside the page, and over no word of a card laid on the course", () => {
      const [s] = [handStands(handSlots(l, [1]), 0, l.hand.w)[0]!], foot = l.hand.y + s.place.y + s.place.h + s.by.y, cell = cellAt(l.course, 0);
      expect(foot).toBeLessThanOrEqual(l.size.h);
      expect(foot - s.place.h * s.k).toBeGreaterThanOrEqual(cell.y + cell.h - 10);
    });

    it("answers each card once, in its order, to a pointer that goes along the hand and back", () => {
      for (const takes of HANDS) {
        const slots = handSlots(l, takes), first = slots[0]!.x, end = slots.at(-1)!.x + slots.at(-1)!.w;
        const met = Array.from({ length: Math.floor(end - first) }, (_, i) => placeAt(slots, first + i)).filter((p, i, all) => p !== all[i - 1]);
        expect(met).toEqual([...takes.keys()]);
      }
    });
  });

describe("a hand the pointer rests in", () => {
  const { l } = PAGES[0]!;
  const cards = [[11, 1], [12, 2], [13, 1], [14, 1], [15, 3], [16, 1]] as const;
  const was = rowDrawn(l, cards, null, null), over = (i: number) => was.row.spots[i]!.x + 20;
  const at = (d: typeof was, uid: number) => d.row.spots[d.row.uids.indexOf(uid)]!.x;

  it("puts the next card under the pointer when the one there is laid from the middle, and moves none before it", () => {
    const then = rowDrawn(l, cards.filter(([uid]) => uid !== 13), was, over(2));
    expect(then.row.uids[placeAt(then.row.spots, over(2) + (then.row.off ?? 0))!]).toBe(14);
    expect(at(then, 14)).toBe(at(was, 13));
    for (const uid of [11, 12]) expect(at(then, uid)).toBe(at(was, uid));
  });

  it("keeps the card under the pointer where it is when another is laid or comes back", () => {
    const less = rowDrawn(l, cards.filter(([uid]) => uid !== 11), was, over(3)), more = rowDrawn(l, cards, less, over(3));
    for (const d of [less, more]) expect(at(d, 14)).toBe(at(was, 14));
  });

  it("changes no card's size and leaves no gap between two while the pointer rests in it", () => {
    for (const gone of [12, 15]) {
      const then = rowDrawn(l, cards.filter(([uid]) => uid !== gone), was, over(3)), { uids, spots } = then.row;
      for (const [i, uid] of uids.entries()) {
        expect(Math.abs(spots[i]!.w - was.row.spots[was.row.uids.indexOf(uid)]!.w), `${uid}`).toBeLessThanOrEqual(1);
        if (i > 0) expect(spots[i]!.x - spots[i - 1]!.x - spots[i - 1]!.w, `before ${uid}`).toBeLessThanOrEqual(8);
      }
    }
  });

  it("does not move while nothing changes, and is laid anew in the middle once the pointer has gone or the window changes", () => {
    const left = cards.filter(([uid]) => uid !== 13), then = rowDrawn(l, left, was, over(2));
    expect(rowDrawn(l, left, then, over(2) + 5).row).toBe(then.row);
    const anew = handSlots(l, left.map(([, takes]) => takes));
    expect(rowDrawn(l, left, then, null).row.spots).toEqual(anew);
    const other = PAGES[1]!.l;
    expect(rowDrawn(other, left, then, over(2)).row.spots).toEqual(handSlots(other, left.map(([, takes]) => takes)));
  });
});
