// How the hand lies and what answers to the pointer (hand-row.ts, hand-moves.tsx `stands`), measured in the boxes the cards
// are drawn in. The owner's look, 2026-12-23: a card pointed at grew over half of both its neighbours, the cards beside it
// lay unevenly, and a card drawn meanwhile took the one pointed at from under the pointer.

import { describe, expect, it } from "vitest";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import type { HandRow, HandRules } from "../hand-row.ts";
import { onAt, rowAfter, seenOn } from "../hand-row.ts";
import { phoneCard, phoneLayoutOf, phoneRow } from "../phone/table.ts";
import { HAND_ROW, layoutOf } from "../table.tsx";
import { drawnBox, liesWith, rowOf } from "./hand-boxes.ts";

const boxOf = (w: number, h: number, form?: "phone") => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
const FOES = [{ uid: 1, enemy: "trooper" }];
const ROOMS: readonly (readonly [string, number, HandRules])[] = [
  ...SIZE_GRID.map(([w, h]) => [`${w}x${h}`, layoutOf(boxOf(w, h), FOES).hand.w, HAND_ROW] as const),
  ...PHONE_GRID.map(([w, h]) => [`a phone of ${w}x${h}`, phoneLayoutOf(boxOf(w, h, "phone"), FOES, "holy-ground").hand.w, phoneRow(phoneCard(boxOf(w, h, "phone")), 150)] as const),
];
const MOST = 12;

/** What is in sight of each card, from its left edge: up to what lies over it. */
function sights(boxes: readonly Rect[], over: number): readonly { readonly from: number; readonly px: number }[] {
  return boxes.map((b, i) => {
    if (i === over) return { from: 0, px: b.w };
    let [a, z] = [b.x, b.x + b.w];
    for (const [k, o] of boxes.entries()) {
      if (k === i || !(k === over || k > i) || o.x >= z || o.x + o.w <= a) continue;
      if (o.x <= a) a = o.x + o.w;
      else z = Math.min(z, o.x);
    }
    return { from: a - b.x, px: Math.max(0, z - a) };
  });
}
/** The cards of a row as they are drawn, the one at `at` large. A phone's stand as the desk's do. */
const drawn = (row: HandRow, at: number): readonly Rect[] => row.spots.map((_, i) => drawnBox(liesWith(row, at), i));

/** From where to where a row answers to the pointer. */
const ends = (row: HandRow) => ({ from: row.spots[0]!.x, to: row.spots.at(-1)!.x + row.spots.at(-1)!.w });
const holds = (b: Rect, x: number): boolean => x >= b.x - 0.5 && x <= b.x + b.w + 0.5;
const each = (f: (what: string, row: HandRow, n: number, room: number, rules: HandRules) => void): void => {
  for (const [what, room, rules] of ROOMS) for (let n = 1; n <= MOST; n++) f(`${n} cards, ${what}`, rowOf(n, room, rules), n, room, rules);
};

describe("the hand in its row", () => {
  it("lies evenly inside its room, each card in sight as much as the next, side by side while its words are whole", () => {
    each((what, row, _, room, rules) => {
      const boxes = drawn(row, -1), seen = sights(boxes, -1);
      expect(boxes[0]!.x, what).toBeGreaterThanOrEqual(0);
      expect(boxes.at(-1)!.x + boxes.at(-1)!.w, what).toBeLessThanOrEqual(room);
      expect(new Set(boxes.map((b) => b.w)).size, what).toBe(1);
      expect(new Set(boxes.slice(1).map((b, i) => b.x - boxes[i]!.x)).size, what).toBeLessThanOrEqual(1);
      expect(new Set(seen.slice(0, -1).map((s) => s.px)).size, what).toBeLessThanOrEqual(1);
      if (!row.spots[0]!.narrow) {
        expect(boxes[0]!.w, what).toBeGreaterThanOrEqual(rules.whole);
        for (const s of seen) expect(s.px, what).toBe(boxes[0]!.w);
      }
    });
  });

  it("brings the card looked at up whole and larger, and covers no more of any other than was covered, a phone's hand no more than a fifth of what each shows", () => {
    each((what, row, n, room, rules) => {
      const rest = sights(drawn(row, -1), -1);
      for (let at = 0; at < n; at++) {
        const boxes = drawn(row, at), seen = sights(boxes, at), own = boxes[at]!;
        expect(own.w, what).toBeGreaterThan(row.spots[at]!.w);
        expect(own.x, what).toBeGreaterThanOrEqual(-0.5);
        expect(own.x + own.w, what).toBeLessThanOrEqual(room + 0.5);
        for (let i = 0; i < n; i++) {
          if (i === at) continue;
          expect(seen[i]!.from, `card ${i + 1} beside ${at + 1} of ${what}`).toBeLessThanOrEqual(0.5);
          expect(seen[i]!.px, `card ${i + 1} beside ${at + 1} of ${what}`).toBeGreaterThanOrEqual((rules.gives ?? 1) * rest[i]!.px - 0.5);
        }
      }
    });
  });

  // The owner's sheet of 2026-12-24: five on a phone of 844 by 390, 106 wide, from one to the next 93; they had stood 87 wide.
  it("gives a phone's five cards the width they are drawn at", () => {
    const box = boxOf(844, 390, "phone"), row = rowOf(5, phoneLayoutOf(box, FOES, "holy-ground").hand.w, phoneRow(phoneCard(box), 150));
    expect(row.spots[0]!.w).toBeGreaterThanOrEqual(100);
    expect(row.spots[1]!.x - row.spots[0]!.x).toBeGreaterThanOrEqual(90);
  });

  it("answers to the pointer card by card with no gap, and each stands under the pointer that brought it up", () => {
    each((what, row, n) => {
      const seen: number[] = [], { from, to } = ends(row);
      for (let x = from; x < to; x += 4) {
        const at = onAt(row, x);
        expect(at, `${x} of ${what}`).toBeGreaterThanOrEqual(0);
        if (seen.at(-1) !== at) seen.push(at);
        expect(holds(drawn(row, at)[at]!, x), `${x} on card ${at + 1} of ${what}`).toBe(true);
      }
      expect(seen, what).toEqual(Array.from({ length: n }, (_, i) => i));
    });
  });

  it("keeps the card under a resting pointer there while others come and go, and every other in sight", () => {
    for (const [what, room, rules] of ROOMS)
      for (let n = 2; n <= 10; n++) {
        const row = rowOf(n, room, rules);
        for (let at = 0; at < n; at++) {
          const uid = row.uids[at]!, x = row.spots[at]!.x + row.spots[at]!.inSight / 2;
          const does = { "one comes": [...row.uids, 99], "three come": [...row.uids, 97, 98, 99], "one before it goes": row.uids.filter((_, i) => i !== at - 1), "one after it goes": row.uids.filter((_, i) => i !== at + 1) };
          for (const [did, uids] of Object.entries(does)) {
            const next = rowAfter(row, uids, x), i = uids.indexOf(uid), name = `${did}, the pointer on ${at + 1} of ${n}, ${what}`;
            const boxes = drawn(next, i);
            expect(onAt(next, x), name).toBe(i);
            // It stands still but for the last two of a row, which slide a little under the pointer; past that, several at once in a narrow window, the row gives way.
            // The pointer keeps its place in the card (the shell's `stays`): at most a few px from where it is, in one that shows less.
            if (room > 1000 && uids.length <= n + 1) {
              expect(Math.abs(next.off ?? 0), name).toBeLessThanOrEqual(3);
              expect(Math.abs(boxes[i]!.x - drawn(row, at)[at]!.x), name).toBeLessThanOrEqual(at < n - 2 ? 12 : 48);
            }
            if ((next.off ?? 0) === 0) expect(holds(boxes[i]!, x), name).toBe(true);
            if (uids.length > 12) continue;
            for (const s of sights(boxes, i)) expect(s.px, name).toBeGreaterThanOrEqual(20);
            // The shell lays a row round a card in whole px, each rounded by itself.
            for (const b of boxes) expect(b.x >= -0.5 && b.x + b.w <= room + 1, name).toBe(true);
          }
        }
      }
  });

  it("is on the card the pointer came onto, where that one had gone aside for another", () => {
    each((what, row, n) => {
      for (let up = 0; up < n; up++) {
        const boxes = drawn(row, up);
        for (let i = 0; i < n; i++) {
          if (i === up) continue;
          const s = sights(boxes, up)[i]!, x = boxes[i]!.x + s.from + s.px / 2, now = seenOn(row, i, x);
          expect(onAt(now, x), what).toBe(i);
          expect(holds(drawn(now, i)[i]!, x), `card ${i + 1} seen beside ${up + 1} of ${what}`).toBe(true);
        }
      }
    });
  });
});
