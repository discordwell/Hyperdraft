// SCP-9404, the Hider (mechanics/cage/foes/hider.ts): while it is loose he loses sight of it, and no two aimed cards go in a row.

import { describe, expect, it } from "vitest";
import { act, cageIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { foeFight, playIn, press } from "../helpers/foe-fight.ts";
import { legalActions } from "../../../../packages/core/src/index.ts";

/** The cards of the hand he may play now, by their place in it as it was given. */
const free = (f: FoeFight): readonly number[] => f.hand.flatMap((uid, i) => (legalActions(f.game, f.s).some((l) => l.key === `play:${uid}` || l.key.startsWith(`play:${uid}:`)) ? [i] : []));

describe("SCP-9404, the Hider", () => {
  const HAND = ["surprise", "duck", "surprise", "duck", "surprise"] as const;

  it("after a card he aims, no aimed card goes until one he doesn't aim has", () => {
    const f = foeFight(["hider", "grub"], HAND);
    expect(free(f)).toEqual([0, 1, 2, 3, 4]);
    const aimed = playIn(f, 0, 1);
    expect(free(aimed)).toEqual([1, 3]);
    const other = playIn(aimed, 1);
    expect(free(other)).toEqual([2, 3, 4]);
    expect(free(playIn(other, 3))).toEqual([2, 4]);
    expect(() => act(aimed.s, `play:${f.hand[2]}:e${f.things[1]}`, f.game)).toThrow();
  });

  it("the card that runs it in frees the rest of the hand, and one that gets out asks again", () => {
    const f = playIn(foeFight([{ key: "hider", fright: 20 }, "grub"], HAND), 0, 0);
    expect(cageIn(f.s, f.game).inCage).toEqual([f.things[0]]);
    expect(free(f)).toEqual([1, 2, 3, 4]);
    const { after, does } = press(f);
    expect([does, cageIn(after.s, after.game).inCage]).toEqual(["burst", []]);
    const dealt = { ...after, hand: read(after.s, after.game).enc.piles.hand.map((c) => c.uid) };
    expect(free(dealt)).toHaveLength(dealt.hand.length);
  });

  it("the next turn starts with any card, whatever the last turn ended on", () => {
    const f = playIn(foeFight(["hider"], ["duck", "surprise"], { pile: Array.from({ length: 10 }, () => "surprise" as const) }), 1, 0);
    expect(free(f)).toEqual([0]);
    const { after } = press(f);
    const dealt = { ...after, hand: read(after.s, after.game).enc.piles.hand.map((c) => c.uid) };
    expect(free(dealt)).toHaveLength(5);
  });
});
