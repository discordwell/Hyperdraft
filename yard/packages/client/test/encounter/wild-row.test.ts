// What the clip says of the wild that four different symbols in one turn give (rule 26): the row stands from the turn's
// first moment, empty, and says the rule in the numbers of the game itself.
import { describe, expect, test } from "vitest";
import type { CardSymbol, CardUid } from "@yard/core";
import { wildRow } from "../../src/encounter/SpendClip.tsx";
import { besides, earnsOn, struckOn } from "../../src/encounter/waste.ts";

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
    expect(row({ kinds: three, wild: true })!.tip).toMatchObject({ title: "3 of 4 for a wild", line: expect.stringContaining("Wilds don't count.") as string });
    expect(row({ kinds: three })!.tip.line).not.toContain("none of them");
  });
  test("a bad hand's wild says itself, and a fight without one does not name it", () => {
    expect(row({ floor: true })).toBeNull();
    expect(row({ floorRule: null })!.tip.line).not.toContain("fit nothing");
  });
  // Regression (played on Hard, 2026-12-25): with the Lamp Pin, by which a Hunch never happens, it counted "5 of 4 for a wild".
  test("it counts to the number in force, and says nothing where no wild comes", () => {
    const two = new Set(["book", "ear"]) as never;
    expect(row({ rule: { ...rule, threshold: 3 }, kinds: two })!.tip.title).toBe("2 of 3 for a wild");
    expect(row({ rule: { ...rule, threshold: 6 }, kinds: two })).toBeNull();
  });
  test("on a phone it comes with the first card", () => {
    expect(row({ phone: true })).toBeNull();
    expect(row({ phone: true, kinds: new Set(["book"]) as never })!.is).toBe("rest");
  });
});

// Regression (a stranger with a phone, 2026-12-24): under Dot four symbols no step took made the wild that filled the step,
// and all four were struck out in red on the slips, as lost.
describe("the symbols that earn a wild", () => {
  const cards = (...of: readonly CardSymbol[][]) => of.map((symbols, i) => ({ uid: (i + 1) as CardUid, symbols }));
  const told = (spent: ReturnType<typeof cards>, lost: readonly CardSymbol[], early: readonly CardSymbol[] = []) => {
    const { on } = struckOn({ symbols: lost.filter((s) => s !== "wild"), wilds: 0 } as Parameters<typeof struckOn>[0], spent, []);
    const earns = earnsOn(on, spent, early), only = besides(on, earns);
    const at = (which: typeof on) => spent.map((c) => c.symbols.filter((_, i) => which.get(c.uid)?.has(i)).join(" "));
    return { earns: at(earns), lost: at(only) };
  };
  test("are the first of each kind that no step takes, and none of a kind that lies on a step or was on the case before", () => {
    expect(told(cards(["boot"], ["lens", "boot"], ["lips"], ["key"]), ["boot", "boot", "lens", "lips", "key"])).toEqual({ earns: ["boot", "lens", "lips", "key"], lost: ["", "boot", "", ""] });
    expect(told(cards(["boot"], ["boot", "lens"], ["key"]), ["boot", "lens", "key"], ["key"])).toEqual({ earns: ["", "lens", ""], lost: ["", "boot", "key"] });
  });
});
