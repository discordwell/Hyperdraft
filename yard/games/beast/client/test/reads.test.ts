// What a card is read at (reads.ts), as asked, 2026-12-24: all names of a row at one size, every one on one line; all words
// of a hand at one size, picked by the number of its places alone, and every card of the game fits at it.

import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { DRESS } from "../dress.tsx";
import client from "../index.tsx";
import { leastPicture, nameIn, nameSize, nameW, setW, wordsSize } from "../reads.ts";
import { framedOf, layoutFrom, upIn } from "../table.tsx";

const NAMES = Object.values(game.content.cards).flatMap((c) => [c.name, `${c.name}+`]);
const layoutAt = (w: number, h: number) => {
  const b = boxFor({ w, h }, "desk", client.fillsWindow);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return layoutFrom({ box: b.box, framed: framedOf(DRESS, b.box), roster: [1, 2, 3], sizes: new Map(), stands: new Map(), fallen: [] });
};

describe("the names of a row", () => {
  it("stand on one line in their room, and at most one in ten of the game's smaller than the rest", () => {
    for (let room = 60; room <= 200; room += 4) {
      const size = nameSize(room, 24), set = NAMES.map((x) => nameIn(x, room, size));
      expect(set.filter((s) => setW(s) > room), `${room}`).toEqual([]);
      expect(set.filter((s) => s.px < size).length, `${room}`).toBeLessThanOrEqual(NAMES.length / 10);
      // The + of a card made better is as large as the row, whatever its name is.
      expect(set.filter((s, i) => `${s.name}${s.plus}` !== NAMES[i] || s.size !== size || (s.plus === "+") !== NAMES[i]!.endsWith("+"))).toEqual([]);
      // And no larger size is as good to them.
      if (size < 24) expect(NAMES.filter((x) => nameW(x, size + 0.5) > room).length, `${room}`).toBeGreaterThan(NAMES.length / 10 - 1);
    }
  });
});

describe("the words of a hand", () => {
  it("have one size for a number of places, and the wordiest card of the game a picture over them", () => {
    for (const [w, h] of [...SIZE_GRID, [1728, 934]] as const) {
      const l = layoutAt(w, h);
      for (const n of [1, 3, 5, 6, 7, 8]) {
        const slots = l.slots(n), card = slots[0]!;
        // Narrower, a card is its name, its picture and its signs (skin.tsx `readsAt`).
        if (slots.some((s) => s.inSight < s.w) || card.w < 112) continue;
        const px = wordsSize(card.w, card.h, n);
        expect(px, `${n} cards at ${w}x${h}`).toBeGreaterThanOrEqual(card.w < 140 ? 13 : 15.5);
        expect(leastPicture(card.w, card.h, px), `${n} cards at ${w}x${h}`).toBeGreaterThanOrEqual(12);
        const up = upIn(l).by;
        expect(wordsSize(Math.round(card.w * up), Math.round(card.h * up)), `the card that is up, ${w}x${h}`).toBeGreaterThanOrEqual(px);
      }
    }
  });
});
