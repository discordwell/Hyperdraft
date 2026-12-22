// How a card or a fitting says what it hears (family/base.ts, say.ts `opening`): which times of a thing it answers, a turn's
// or a fight's, what must be true, and until when. Every thing heard is said the same way; a row gives only the thing
// itself, "a Cinder burns", and its own opening where it has one.

import { describe, expect, it } from "vitest";
import type { Act, Listen } from "../../mechanics/types.ts";
import { faceWords } from "../../mechanics/train/face.ts";
import { fittingWords } from "../../mechanics/train/words.ts";

const says = (which: Omit<Listen, "do" | "then">, then: readonly Act[] = [{ do: "block", n: 4 }]): string => faceWords([{ do: "on", ...which, then } as Act], "coupled");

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
    expect(fittingWords([{ do: "on", hears: "pass", when: { count: "heat", least: 10 }, then: [{ do: "energy", n: 1 }] }])).toBe("As each pass starts, if you have 10 Heat or more, gain 1 energy.");
    expect(says({ hears: "stopped", till: "nextTurn" })).toBe("Until your next turn, whenever your Block stops a hit completely, gain 4 Block.");
  });
});
