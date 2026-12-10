// Regression (the late notes, 2026-12-07, item 3; screen.words-at-rest-fight): the retune's hands and its Habits'
// longer names took fights past the owner's 30 words at rest (31 to 41: the act, HARD, the step's name, IN PLAY's four
// Habits and MORE, and a hand of seven to ten, each with its type's word). The hand's cards drop the type's word (the
// name bar's colour says it), and the IN PLAY rail names only as many Habits as the budget leaves.

import { describe, expect, it } from "vitest";
import { MAX_AT_REST } from "../../src/shared/hooks/words.ts";
import { railShown } from "../../src/encounter/InPlayRail.tsx";

const words = (xs: readonly string[]): number => xs.reduce((n, x) => n + x.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length, 0);

describe("the IN PLAY rail's names at rest", () => {
  const habits = ["The Long Con", "Airtight Case", "Rainy Day Fund", "Bad Temper+", "Night Shift"];

  it("folds into +N MORE as the hand grows, so the fight stays within its words at rest (expert hard 1056108, action 816)", () => {
    const hand = ["Throw Him Out", "Fire Escape", "Fire Escape", "Jab", "Index Cards", "Brass Tacks", "Throw Him Out"];
    const n = railShown(habits, hand, ["The signature"], true);
    expect(n).toBe(1);
    // ACT HARD, the step's name, IN PLAY, MORE, END TURN; the hand's names; the named Habits.
    expect(1 + 1 + 2 + 2 + 1 + 2 + words(hand) + words(habits.slice(0, n))).toBeLessThanOrEqual(MAX_AT_REST);
  });

  it("names up to four with a short hand, and always one", () => {
    expect(railShown(habits, ["Jab", "Duck"], ["Ask who sent them"], false)).toBe(4);
    expect(railShown(habits.slice(0, 2), ["Jab"], [], false)).toBe(2);
    const long = Array.from({ length: 10 }, () => "Process of Elimination");
    expect(railShown(habits, long, ["The men who won't say his name"], true)).toBe(1);
  });
});
