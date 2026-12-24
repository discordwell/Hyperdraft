// What the clip says of the wild that four different symbols in one turn give (rule 26): the row stands from the turn's
// first moment, empty, and says the rule in the numbers of the game itself.
import { describe, expect, test } from "vitest";
import { wildRow } from "../../src/encounter/SpendClip.tsx";

const rule = { threshold: 4, wilds: 1, allFive: 2 };
const floorRule = { minSpent: 2, wilds: 1 };
const row = (o: Partial<Parameters<typeof wildRow>[0]> = {}) => wildRow({ comes: 0, near: null, kinds: new Set(), wild: false, floor: false, rule, floorRule, phone: false, ...o });

describe("the wild's row under the slots", () => {
  test("it stands empty as a turn begins, and says that the four come in one turn", () => {
    const r = row()!;
    expect(r.is).toBe("rest");
    expect(r.attrs).toEqual({ "data-hunch-has": 0 });
    expect(r.tip.title).toBe("0 of 4 for a wild");
    expect(r.tip.line).toBe("4 different symbols spent in one turn give you 1 wild, all five give 2. Two cards that fit nothing give you 1 too.");
  });
  test("it counts what this turn has, and gives way to the wild itself and to the card that would bring it", () => {
    expect(row({ kinds: new Set(["book", "ear"]) as never })!.tip.title).toBe("2 of 4 for a wild");
    expect(row({ near: { card: 3, wilds: 1, name: "Jab" } })!.is).toBe("near");
    expect(row({ comes: 1, kinds: new Set(["book", "ear", "fist", "eye"]) as never })!.is).toBe("comes");
  });
  test("a wild he spends is none of the different ones, and the count's words say so where one lies there", () => {
    const three = new Set(["book", "ear", "fist"]) as never;
    expect(row({ kinds: three, wild: true })!.tip).toMatchObject({ title: "3 of 4 for a wild", line: expect.stringContaining("The wild you spend is none of them.") as string });
    expect(row({ kinds: three })!.tip.line).not.toContain("none of them");
  });
  test("a bad hand's wild says itself, and a fight without one does not name it", () => {
    expect(row({ floor: true })).toBeNull();
    expect(row({ floorRule: null })!.tip.line).not.toContain("fit nothing");
  });
  test("on a phone it comes with the first card", () => {
    expect(row({ phone: true })).toBeNull();
    expect(row({ phone: true, kinds: new Set(["book"]) as never })!.is).toBe("rest");
  });
});
