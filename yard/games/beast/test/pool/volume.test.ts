// P-volume's tests (A3 r1, 2026-12-17; the run's results/A3/r1/p1/author-5-p-volume.md): the contract's checks of the
// part (its cards at the skeleton's shape, each word played and said, the route's spike), then a played example of each
// new word on a fake room at both faces, each card's words as the cage renders them, Echo kept in
// hand by the engine, and what each word and Speaker Stack down are worth.

import { describe, expect, it } from "vitest";
import { KINDS } from "../../mechanics/cage/cards.ts";
import { applyCardEv } from "../../mechanics/cage/rules.ts";
import { fakeRoom, playKind } from "../helpers/fake-room.ts";

// Regression (2026-12-24, a first-time player on Hard): a run was played with a card that counted Loud for its bare floor, since its words
// counted only a Loud of 3 or more. Three cards of Loud 1 count as one of Loud 3 does, for every card that counts them.
describe("this turn's Loud, for every card that counts it", () => {
  for (const [k, target] of [["air_horn", null], ["wall_of_sound", null], ["going_live", null], ["ringing_ears", null]] as const)
    it(`${KINDS[k].name} gives as much after three cards of Loud 1 as after one of Loud 3`, () => {
      const gave = (louds: readonly number[]): readonly unknown[] => {
        const r = fakeRoom([{ nerve: 90, push: 3 }]);
        for (const n of louds) applyCardEv(r.s, r.port, "loud", n, null, r.ctx);
        playKind(r, k, target);
        return [r.fright(1), r.s.bars, r.s.hype, r.s.noise, r.s.fam?.dread];
      };
      expect(gave([1, 1, 1])).toEqual(gave([3]));
      expect(gave([1, 1, 1])).not.toEqual(gave([]));
    });
});

// 2026-12-24: one thing alone hears it. Copies of Louder! and Make Some Noise! add and never multiply (the cards round,
// 2026-12-22, whose critic found two better ones, multiplied, landing 63 with a Scream in the Dark+ on the whole room).

describe("Louder!: this turn one thing alone hears his noise, three times over, four on its better face", () => {
  const BIG = { nerve: 900, push: 3 };

  // A fight saved on 2026-12-24 or before: his Louder! was played for the whole room.
  it("a fight saved with the old one played goes on by it: every thing hears each Loud once more", () => {
    const r = fakeRoom([BIG, BIG], { s: { louder: 1 } });
    playKind(r, "encore");
    expect([r.fright(1), r.fright(2)]).toEqual([6, 6]);
  });
});

