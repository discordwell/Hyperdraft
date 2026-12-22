// The calms (2026-12-21; LN722, LN743): Duck leaves each thing in the cage half its panic, rounded down, and every calm
// he finds takes it all and pays by what it takes. One rule with a share (rules.ts `calm`), and one pay for it, as the
// card is done (`payCalm`), so it is held here over the six cards at once and not card by card in each part's file.

import { describe, expect, it } from "vitest";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { cageSay } from "../../mechanics/cage/words.ts";
import { cageIn, edit, fightOf, putIn, read, thingAt } from "../helpers/cage-fixture.ts";
import type { Room, ThingSpec } from "../helpers/fake-room.ts";
import { fakeRoom, playKind } from "../helpers/fake-room.ts";

const TIERS = ["base", "upgraded"] as const;
type Tier = (typeof TIERS)[number];

/** Every calm he finds. */
const FOUND: readonly KindKey[] = ["hold_still", "quiet_set", "bump", "mosh_pit", "mic_drop", "reaction_shot"];

/** A thing in the cage at its nerve of 8, with `panic` past it. */
const caged = (panic: number): ThingSpec => ({ nerve: 8, push: 4, fright: 8 + panic });

/** A room with one thing in the cage for each panic given, and the loose things after them. */
const cageOf = (panics: readonly number[], loose: readonly ThingSpec[] = []): Room => fakeRoom([...panics.map(caged), ...loose], { inside: panics.map((_, i) => i + 1) });

/** What a card did with the cage at `panic`: the panic it took off, its bars and its cards drawn. */
function calmAt(k: KindKey, tier: Tier, panic: number): { readonly taken: number; readonly bars: number; readonly cards: number } {
  const r = cageOf([panic]);
  playKind(r, k, null, undefined, tier);
  return { taken: r.said("calmed").reduce((sum, e) => sum + e.n, 0), bars: r.s.bars, cards: r.hero.hand };
}

describe("Duck calms the cage halfway (LN743)", () => {
  for (const tier of TIERS) {
    it(`leaves a thing half its panic, rounded down (${tier})`, () => {
      for (const [had, left] of [[0, 0], [1, 0], [2, 1], [3, 1], [5, 2], [8, 4], [13, 6]] as const) {
        const r = cageOf([had]);
        playKind(r, "duck", null, undefined, tier);
        expect([had, r.fright(1) - 8, r.s.inCage]).toEqual([had, left, [1]]);
      }
    });
  }

  it("halves each thing's own panic, never the cage's sum", () => {
    const r = cageOf([3, 3, 1]);
    playKind(r, "duck");
    expect([1, 2, 3].map((u) => r.fright(u) - 8)).toEqual([1, 1, 0]);
  });

  it("a second Duck halves what the first left", () => {
    const r = cageOf([13]);
    playKind(r, "duck");
    playKind(r, "duck");
    expect(r.fright(1) - 8).toBe(3);
  });
});

describe("a calm he finds takes it all", () => {
  for (const k of FOUND)
    for (const tier of TIERS)
      it(`${k} (${tier})`, () => {
        for (const panic of [1, 2, 7, 40]) {
          const r = cageOf([panic, panic]);
          playKind(r, k, null, undefined, tier);
          expect([panic, r.s.panic, r.s.inCage]).toEqual([panic, {}, [1, 2]]);
        }
      });
});

// Regression (the balance paper, 2026-12-21): its calm landed before the things its own Fright broke ran in, so they stood
// terrified in the cage the card had just calmed.
describe("Bump in the Night calms what its own Fright runs in", () => {
  for (const tier of TIERS)
    it(`leaves no panic in the cage, on what was there or on what it brought (${tier})`, () => {
      const r = cageOf([3], [{ nerve: 8, push: 4, fright: 7 }]);
      playKind(r, "bump", null, undefined, tier);
      expect(r.s.inCage).toEqual([1, 2]);
      expect([r.fright(1), r.fright(2)]).toEqual([8, 8]);
      // The pay is for all of it: the 3 that stood there, and what its own Fright put past the other's nerve.
      const brought = r.said("panicked").reduce((sum, e) => sum + e.n, 0);
      expect(brought).toBeGreaterThan(0);
      expect(r.said("calmed").map((e) => e.n)).toEqual([3 + brought]);
    });
});

describe("what a found calm pays, by the panic it takes off", () => {
  // At no panic, at the least that pays, and at a lot: its bars and its cards drawn, by face. Mic Drop's own Loud, 6 and 8,
  // lands on the cage first and is calmed with the rest.
  const PAYS: readonly (readonly [KindKey, Tier, number, { readonly bars: number; readonly cards: number }])[] = [
    ["hold_still", "base", 0, { bars: 4, cards: 0 }],
    ["hold_still", "base", 2, { bars: 5, cards: 0 }],
    ["hold_still", "base", 41, { bars: 24, cards: 0 }],
    ["hold_still", "upgraded", 0, { bars: 6, cards: 0 }],
    ["hold_still", "upgraded", 2, { bars: 7, cards: 0 }],
    ["hold_still", "upgraded", 41, { bars: 36, cards: 0 }],
    ["quiet_set", "base", 0, { bars: 0, cards: 1 }],
    ["quiet_set", "base", 7, { bars: 0, cards: 1 }],
    ["quiet_set", "base", 8, { bars: 0, cards: 2 }],
    ["quiet_set", "base", 41, { bars: 0, cards: 6 }],
    ["quiet_set", "upgraded", 41, { bars: 0, cards: 6 }],
    ["bump", "base", 0, { bars: 0, cards: 0 }],
    ["bump", "base", 2, { bars: 1, cards: 0 }],
    ["bump", "base", 41, { bars: 20, cards: 0 }],
    ["bump", "upgraded", 2, { bars: 1, cards: 0 }],
    ["bump", "upgraded", 41, { bars: 30, cards: 0 }],
    ["mosh_pit", "base", 0, { bars: 0, cards: 0 }],
    ["mosh_pit", "base", 3, { bars: 1, cards: 0 }],
    ["mosh_pit", "base", 41, { bars: 13, cards: 0 }],
    ["mosh_pit", "upgraded", 41, { bars: 13, cards: 0 }],
    ["mic_drop", "base", 0, { bars: 0, cards: 0 }],
    ["mic_drop", "base", 2, { bars: 0, cards: 1 }],
    ["mic_drop", "base", 41, { bars: 0, cards: 5 }],
    ["mic_drop", "upgraded", 0, { bars: 0, cards: 1 }],
    ["mic_drop", "upgraded", 41, { bars: 0, cards: 8 }],
  ];
  for (const [k, tier, panic, pay] of PAYS)
    it(`${k} (${tier}) at ${panic} panic: ${pay.bars} bars, ${pay.cards} cards`, () => {
      const { bars, cards } = calmAt(k, tier, panic);
      expect({ bars, cards }).toEqual(pay);
    });

  it("on an empty cage pays nothing past its floor", () => {
    for (const k of ["bump", "mosh_pit", "mic_drop"] as const) {
      const r = fakeRoom([{ nerve: 40, push: 4 }]);
      playKind(r, k);
      expect([k, r.s.bars, r.hero.hand]).toEqual([k, 0, 0]);
    }
  });

  // A thing broken with no panic has to cost less than one frightened too far and calmed, so a point of panic pays under
  // the bar it cost. A card is 5 bars to the leaf (value.ts).
  it("is worth under a bar a point of panic, at any size", () => {
    for (const k of ["hold_still", "quiet_set", "bump", "mosh_pit", "mic_drop"] as const)
      for (const tier of TIERS) {
        const none = fakeRoom([]);
        playKind(none, k, null, undefined, tier);
        const floor = none.s.bars + 5 * none.hero.hand;
        for (let panic = 1; panic <= 60; panic++) {
          const { taken, bars, cards } = calmAt(k, tier, panic);
          expect(bars + 5 * cards - floor, `${k} (${tier}) at ${panic}`).toBeLessThan(taken);
        }
      }
  });

  it("is that card's alone: the next card is paid nothing for it", () => {
    const r = cageOf([20]);
    playKind(r, "hold_still");
    const after = r.s.bars;
    playKind(r, "duck");
    playKind(r, "hold_still");
    expect(r.s.bars - after).toBe(4);
  });
});

describe("the line a calm tells", () => {
  it("says what comes off, and what stays where Duck leaves some", () => {
    const s = edit(fightOf("moths"), (es, c) => putIn(es, c, es.enc.enemies[0]!.uid, 3));
    const uid = thingAt(s, 0);
    const line = (left: number, n: number): string | null => {
      const after = edit(s, (es, c) => putIn(es, c, uid, left));
      return cageSay(read(after), cageIn(after), "calmed", n);
    };
    expect(line(1, 2)).toBe("The cage calms: 2 panic comes off, and 1 stays.");
    expect(line(0, 3)).toBe("The cage calms: 3 panic comes off.");
    expect(line(0, 0)).toBe("The cage calms, but nothing in it is past its nerve.");
  });
});
