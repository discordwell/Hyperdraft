// What every card is made of (family/base.ts): how a number that counts is rounded, and how a card or a fitting says what it
// hears (say.ts `opening`): which times of a thing it answers, a turn's or a fight's, what must be true, and until when.
// Every thing heard is said the same way; a row gives only the thing itself, "a Cinder burns", and its own opening where it
// has one.

import { describe, expect, it } from "vitest";
import type { Act, Count, Listen } from "../../mechanics/types.ts";
import { faceWords } from "../../mechanics/train/face.ts";
import { fittingWords } from "../../mechanics/train/words.ts";
import { fightWith, gameWith } from "../helpers/own-cards.ts";
import { play, read } from "../helpers/train-fixture.ts";

const says = (which: Omit<Listen, "do" | "then">, then: readonly Act[] = [{ do: "block", n: 4 }]): string => faceWords([{ do: "on", ...which, then } as Act], "coupled");

describe("a number that counts", () => {
  /** The Block a card gives with so many Cinders in the hand. */
  const gives = (count: Omit<Count, "per">, cinders: number): number => {
    const game = gameWith({ brace: { cost: 0, played: [{ do: "block", per: "cinders", ...count }] } });
    const f = fightWith(game, { hand: ["brace", ...Array.from({ length: cinders }, () => "cinder" as const)] });
    return read(play(f.s, f.hand[0]!, null, game).state, game).enc.player.block;
  };

  it("for every three of a thing gives nothing for the ones left over, and a share of it is rounded up as a whole", () => {
    expect([2, 3, 5, 6].map((n) => gives({ n: 2, every: 3 }, n))).toEqual([0, 2, 2, 4]);
    // Two thirds of 1 is 1, never 2: a Condenser gave back more Heat than was spent.
    expect([0, 1, 2, 3, 4, 6].map((n) => gives({ n: 2, every: 3, up: true }, n))).toEqual([0, 1, 2, 2, 3, 4]);
  });
});

describe("which times of a thing are answered", () => {
  it("every one, the first so many, one by its number, or every so many-th, by the turn or by the fight", () => {
    expect(says({ hears: "burned" })).toBe("Whenever a Cinder burns, gain 4 Block.");
    expect(says({ hears: "burned", first: 1 })).toBe("The first time each turn a Cinder burns, gain 4 Block.");
    expect(says({ hears: "burned", first: 2 })).toBe("The first two times each turn a Cinder burns, gain 4 Block.");
    expect(says({ hears: "stopped", nth: [4] })).toBe("The fourth time each turn your Block stops a hit completely, gain 4 Block.");
    expect(says({ hears: "stopped", every: 3 })).toBe("Every third time each turn your Block stops a hit completely, gain 4 Block.");
    expect(says({ hears: "lost", first: 1, inFight: true })).toBe("The first time each fight a carriage is destroyed, gain 4 Block.");
  });

  it("whose it is, and two things heard as one", () => {
    expect(says({ hears: "lost", who: "others" })).toBe("Whenever another carriage is destroyed, gain 4 Block.");
    expect(says({ hears: "lost", who: "self" })).toBe("When this carriage is destroyed, gain 4 Block.");
    expect(says({ hears: ["burned", "lost"] })).toBe("Whenever a Cinder burns or a carriage is destroyed, gain 4 Block.");
    expect(says({ hears: ["burned", "lost"], first: 1 })).toBe("The first time each turn a Cinder burns or a carriage is destroyed, gain 4 Block.");
  });

  it("what must be true for it, and until when an answer left by a played card stands", () => {
    expect(fittingWords([{ do: "on", hears: "pass", when: { count: "heat", least: 10 }, then: [{ do: "energy", n: 1 }] }])).toBe("Each time your train activates, if you have 10 Heat or more, gain 1 energy.");
    expect(says({ hears: "stopped", till: "nextTurn" })).toBe("Until your next turn, whenever your Block stops a hit completely, gain 4 Block.");
  });
});
