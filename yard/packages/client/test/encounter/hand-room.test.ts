// The hand under the pointer, measured in boxes (asked for by the owner of every game, 2026-12-23): one card stands up
// whole and nobody loses more of itself than it had covered before; and as a card comes in, the one under the pointer
// stays under it.

import { describe, expect, it } from "vitest";
import type { CardUid } from "@yard/core";
import { HandPlaces, controlsBeside } from "../../src/encounter/hand-places.ts";
import type { EncounterModel } from "../../src/encounter/model.ts";
import type { EncounterLayout } from "../../src/shared/layout/encounter.ts";
import { STAGE, encounterLayout } from "../../src/shared/layout/encounter.ts";
import type { Rect } from "../../src/shared/layout/screens.ts";
import { frameAt } from "./helpers.ts";

const uid = (n: number): CardUid => n as unknown as CardUid;
const WINDOWS = [
  [1728, 934],
  [1440, 900],
  [1280, 720],
  [1024, 768],
] as const;

const layoutOf = (w: number, h: number, hand: number): EncounterLayout => encounterLayout(frameAt(w, h), { heights: [1, 1], tallest: 1, hand, spendSlots: 2, augie: STAGE.detectiveX });
/** What the row asks of the fight's model: who is in the hand, and its layout. */
const model = (w: number, h: number, uids: readonly number[], turn = 1): EncounterModel => ({ enc: { turn }, hand: uids.map((n) => ({ uid: uid(n) })), layout: layoutOf(w, h, uids.length) }) as unknown as EncounterModel;
const upTo = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/** Each card's box as it is drawn, in the row's order, and which is up. */
function drawn(p: HandPlaces, m: EncounterModel): { readonly boxes: readonly Rect[]; readonly up: number } {
  const row = [...p.of(m).keys()];
  return { boxes: [...p.drawn(p.pointed()).values()], up: row.indexOf(p.pointed()!) };
}

/** How many pixels of a card's width lie open: the one that is up lies over all, else each over the one before it. */
function open(d: { readonly boxes: readonly Rect[]; readonly up: number }, i: number): number {
  const r = d.boxes[i]!;
  const over = d.boxes.filter((_, j) => j !== i && (j === d.up || (i !== d.up && j > i)));
  const left = Math.max(r.x, ...over.filter((o) => o.x <= r.x).map((o) => o.x + o.w));
  const right = Math.min(r.x + r.w, ...over.filter((o) => o.x > r.x).map((o) => o.x));
  return Math.max(0, right - left);
}

describe("the hand's room", () => {
  it("goes card by card under the pointer, there and back, with one whole and up, and nobody covered more than before", () => {
    const problems: string[] = [];
    for (const [w, h] of WINDOWS)
      for (const n of [1, 5, 6, 8, 10, 12]) {
        const m = model(w, h, upTo(n));
        const { hand, handCards } = m.layout;
        const p = new HandPlaces();
        const rest = drawn(p, m);
        const at = `${w}x${h}, ${n} cards`;
        const xs: number[] = [];
        for (let x = handCards[0]!.x + 1; x < handCards.at(-1)!.x + handCards.at(-1)!.w; x += 4) xs.push(x);
        for (const y of [handCards[0]!.y - 8, handCards[0]!.y + 60, handCards[0]!.y + handCards[0]!.h + 6]) {
          const walk = (way: readonly number[]): readonly number[] =>
            way.map((x) => {
              p.move(true, { x, y });
              const d = drawn(p, m);
              const big = d.boxes[d.up];
              if (big === undefined) problems.push(`${at}: none is up at ${x}, ${y}`);
              else if (x < big.x || x > big.x + big.w) problems.push(`${at}: at ${x} the card that is up is not under the pointer`);
              d.boxes.forEach((r, i) => {
                if (r.x < hand.x - 0.5 || r.x + r.w > hand.x + hand.w + 0.5) problems.push(`${at}: card ${i + 1} leaves the row with ${d.up + 1} up`);
                if (open(d, i) < open(rest, i) - 0.5) problems.push(`${at}: card ${i + 1} shows ${open(d, i)} of ${open(rest, i)} px with ${d.up + 1} up`);
              });
              return d.up;
            });
          const there = walk(xs);
          expect([...new Set(there)], at).toEqual(upTo(n));
          expect(there, at).toEqual([...there].sort((a, b) => a - b));
          expect([...walk([...xs].reverse())].reverse(), at).toEqual(there);
        }
      }
    expect([...new Set(problems)]).toEqual([]);
  });

  // Regression (measured, 2026-12-24): why a card cannot be played lay over its picture and its rules, and SPEND over its
  // last lines, on the card one had just chosen.
  it("has what a chosen card can do beside it: on no card and nobody's plate, and the pointer comes there with the card still up", () => {
    const problems: string[] = [];
    const meet = (a: Rect, b: Rect) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
    for (const [w, h] of WINDOWS)
      for (const n of [1, 3, 5, 8, 10])
        for (let i = 0; i < n; i++) {
          const m = model(w, h, upTo(n));
          const l = m.layout;
          const p = new HandPlaces();
          const own = p.of(m).get(uid(i))!;
          const at = `${w}x${h}, card ${i + 1} of ${n}`;
          const step = (x: number, y: number) => {
            p.move(true, { x, y });
            const d = drawn(p, m);
            const up = p.pointed();
            const c = up === uid(i) ? controlsBeside(l, d.boxes[i]!) : null;
            p.holds(up, d.boxes[i]!, c);
            return { up, d, c };
          };
          for (const [dx, dy] of [
            [0.5, 0.96],
            [0.5, 0.4],
            [0.1, 0.7],
            [0.9, 0.7],
          ] as const) {
            const from = { x: own.x + dx * own.w, y: own.y + dy * own.h };
            const { d, c } = step(from.x, from.y);
            if (c === null) {
              problems.push(`${at}: not up`);
              continue;
            }
            if (w >= 1440) {
              if (c.w < 300 && n > 1) problems.push(`${at}: ${c.w} px for the controls`);
              d.boxes.forEach((r, j) => meet(c, r) && problems.push(`${at}: the controls lie on card ${j + 1}`));
              for (const r of [...l.enemyPlates, l.playerPlate, l.clip]) if (meet(c, r)) problems.push(`${at}: the controls lie on a plate or the clip`);
            }
            // Straight to the nearer half of them, a hand's steps apart.
            const to = { x: c.by === "right" ? c.x + 60 : c.x + c.w - 60, y: c.y + c.h / 2 };
            const far = Math.hypot(to.x - from.x, to.y - from.y);
            for (let s = 7; s < far; s += 7) {
              const q = { x: from.x + ((to.x - from.x) * s) / far, y: from.y + ((to.y - from.y) * s) / far };
              if (q.x > c.x && q.x < c.x + c.w && q.y > c.y && q.y < c.y + c.h) break;
              if (step(q.x, q.y).up !== uid(i)) {
                problems.push(`${at}: another card came up on the way, ${Math.round(q.x - from.x)}, ${Math.round(q.y - from.y)}`);
                break;
              }
            }
          }
          // Along the row the next card still comes up, once the pointer has left the chosen one.
          step(own.x + own.w / 2, own.y + own.h / 2);
          const next = i + 1 < n ? i + 1 : i - 1;
          for (let s = 0; s < 40 && next >= 0; s++) {
            const { up } = step(own.x + own.w / 2 + Math.sign(next - i) * s * 9, own.y + own.h / 2);
            if (up === uid(next)) break;
            if (up !== uid(i) || s === 39) problems.push(`${at}: along the row came ${up}`);
          }
        }
    expect([...new Set(problems)].slice(0, 20)).toEqual([]);
  });

  // Regression (the owner, 2026-12-23): a card that came in laid the whole row anew under a pointer at rest, so another
  // card stood up than the one being read.
  it("keeps the card under the pointer there as cards come in, wherever it rests, with the new ones at the row's end", () => {
    const problems: string[] = [];
    for (const [w, h] of WINDOWS)
      for (const [had, has] of [
        [4, 5],
        [5, 6],
        [5, 8],
        [7, 8],
        [9, 10],
      ] as const)
        for (let i = 0; i < had; i++)
          for (const share of [0.05, 0.5, 0.95]) {
            const [before, after] = [model(w, h, upTo(had)), model(w, h, upTo(has))];
            const p = new HandPlaces();
            const r = p.of(before).get(uid(i))!;
            const x = r.x + share * r.w;
            const y = r.y + 100;
            p.move(true, { x, y });
            const at = `${w}x${h}, ${had} to ${has} cards, on card ${i + 1} at ${share}`;
            if (p.pointed() !== uid(i)) problems.push(`${at}: the pointer was not on it`);
            const d = drawn(p, after);
            const big = d.boxes[i]!;
            // At the end of a small window's row the new ones have no room beside it at all: they are seen, and it gives way.
            if (w < 1280 && i === had - 1 && share === 0.95 && p.pointed() !== uid(i)) continue;
            if (p.pointed() !== uid(i)) problems.push(`${at}: card ${d.up + 1} is up`);
            if (x < big.x || x > big.x + big.w) problems.push(`${at}: it stands beside the pointer`);
            if ([...p.of(after).keys()].some((id, j) => id !== uid(j))) problems.push(`${at}: the row's order changed`);
            // It is there to be seen, whatever the pointer rests on, in a window with room for a hand.
            if (w >= 1280) for (let j = had; j < has; j++) if (open(d, j) < 20) problems.push(`${at}: new card ${j + 1} shows ${open(d, j)} px`);
            for (const b of d.boxes) if (b.x < after.layout.hand.x - 0.5 || b.x + b.w > after.layout.clip.x - 5) problems.push(`${at}: a card leaves the row`);
            // A hand's tremor leaves it up; let go, the row is the layout's.
            p.move(true, { x: x + 4, y });
            p.move(true, { x: x - 4, y });
            if (p.pointed() !== uid(i)) problems.push(`${at}: 4 px on, another is up`);
            p.move(false, null);
            expect([...p.of(after).values()], at).toEqual(after.layout.handCards);
          }
    expect(problems.slice(0, 20)).toEqual([]);
  });

  // Regression (measured, 2026-12-24): cards drawn while the pointer rested on the last one lay as strips beside it. The
  // one under the pointer cannot leave it, so what lies right of the pointer is all there is.
  it("gives what comes in beside the last card all the room there is right of the pointer, alike, and the cards before it no less", () => {
    const problems: string[] = [];
    for (const [w, h] of WINDOWS)
      for (const [had, has] of [
        [3, 6],
        [4, 7],
        [5, 8],
        [7, 9],
        [9, 10],
      ] as const)
        for (const share of [0.1, 0.5, 0.8]) {
          const [before, after] = [model(w, h, upTo(had)), model(w, h, upTo(has))];
          const p = new HandPlaces();
          const r = p.of(before).get(uid(had - 1))!;
          const x = r.x + share * r.w;
          p.move(true, { x, y: r.y + 100 });
          const d = drawn(p, after);
          const at = `${w}x${h}, ${had} to ${has} cards, at ${share}`;
          // In a window of 1024 there may be none, and the row gives way.
          if (w < 1280 && p.pointed() !== uid(had - 1)) continue;
          const wide = (from: number, to: number) => d.boxes.slice(from, to).map((b) => b.w);
          const [old, come] = [wide(0, had - 1), wide(had, has)];
          for (const [name, all] of [["before it", old], ["that came in", come]] as const) if (Math.max(...all) - Math.min(...all) > 1) problems.push(`${at}: the cards ${name} are not alike: ${all}`);
          const even = after.layout.handCards[0]!.w;
          const room = (after.layout.clip.x - 6 - x - 8) / (has - had);
          if (come[0]! < Math.min(room - 7, even - 1)) problems.push(`${at}: ${Math.round(come[0]!)} px each, with room for ${Math.round(room)}`);
          if (old[0]! < even - 1) problems.push(`${at}: ${Math.round(old[0]!)} px for the cards before it, ${Math.round(even)} in an even row`);
        }
    expect(problems).toEqual([]);
  });

  // Regression (filmed, 2026-12-23): three cards drawn with the pointer on the last one lay as slivers beside it until the
  // pointer left the hand, and going left it met the first cards twice.
  it("lets the row home as the pointer goes on after cards came in, and meets each card once", () => {
    for (const [w, h] of WINDOWS)
      for (const [had, has] of [
        [4, 5],
        [5, 8],
        [6, 9],
        [9, 10],
      ] as const)
        for (const i of [0, had >> 1, had - 1])
          for (const way of [-4, 4]) {
            const [before, after] = [model(w, h, upTo(had)), model(w, h, upTo(has))];
            const p = new HandPlaces();
            const r = p.of(before).get(uid(i))!;
            const y = r.y + 100;
            let x = r.x + r.w / 2;
            p.move(true, { x, y });
            p.of(after);
            const met: (CardUid | null)[] = [p.pointed()];
            for (; met.at(-1) !== null; x += way) {
              p.move(true, { x, y });
              if (p.pointed() !== met.at(-1)) met.push(p.pointed());
              // By the time the pointer is on the next card to the left, every card has its whole place.
              if (way < 0 && met.length === 2 && met[1] !== null) expect([...p.of(after).values()].map((b) => Math.round(b.w))).toEqual(after.layout.handCards.map((b) => Math.round(b.w)));
              else p.of(after);
            }
            expect(met.slice(0, -1), `${w}x${h}, ${had} to ${has} cards, on card ${i + 1}`).toEqual(way < 0 ? upTo(i + 1).reverse() : upTo(has).slice(i));
          }
  });

  // Regression (played, 2026-12-24): a card kept over the turn lay under a pointer nobody had moved; nine new ones came in
  // as slivers beside it, their names broken, with half the row empty.
  it("lays a new turn's hand evenly under a pointer left lying there, until it moves", () => {
    for (const [w, h] of WINDOWS) {
      const p = new HandPlaces();
      const r = p.of(model(w, h, upTo(8))).get(uid(5))!;
      const at = { x: r.x + r.w / 2, y: r.y + 100 };
      p.move(true, at);
      expect(p.pointed()).toBe(uid(5));
      p.of(model(w, h, [5], 2));
      const next = model(w, h, [5, ...upTo(9).map((n) => n + 20)], 2);
      expect([...p.of(next).values()], `${w}x${h}`).toEqual(next.layout.handCards);
      // The page's own move to the same spot is not the player's.
      p.move(true, at);
      expect(p.pointed()).toBe(null);
      p.move(true, { ...at, x: at.x + 2 });
      expect(p.pointed()).not.toBe(null);
    }
  });

  // Regression (played, 2026-12-24): a hand that got smaller and drew again left the pointer past its row's end, and a card
  // beside the one held under it was laid out less than nothing wide: it was gone from the page.
  it("gives every card a place it can be seen in, however far past the row's end the pointer rests", () => {
    for (const [w, h] of WINDOWS)
      for (const [had, kept, has] of [
        [10, 1, 2],
        [8, 3, 5],
        [5, 1, 3],
        [10, 2, 6],
      ] as const)
        for (let i = 0; i < had; i++) {
          const p = new HandPlaces();
          const r = p.of(model(w, h, upTo(had))).get(uid(i))!;
          p.move(true, { x: r.x + r.w / 2, y: r.y + 100 });
          const now = [i, ...upTo(has - 1).map((n) => n + 20)];
          p.of(model(w, h, now.slice(0, kept)));
          p.of(model(w, h, now));
          const least = Math.min(...[...p.drawn(p.pointed()).values()].map((b) => b.w));
          expect(least, `${w}x${h}, ${had} to ${kept} to ${has} cards, on card ${i + 1}`).toBeGreaterThanOrEqual(8);
        }
  });
});
