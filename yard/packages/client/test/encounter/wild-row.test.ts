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
  // Regression (played on Hard, 2026-12-25): with the Lamp Pin, by which a Hunch never happens, it counted "5 of 4 for a wild".
  test("it counts to the number in force, and says nothing where no wild comes", () => {
    const two = new Set(["book", "ear"]) as never;
    expect(row({ rule: { ...rule, threshold: 3 }, kinds: two })!.tip.title).toBe("2 of 3 for a wild");
    expect(row({ rule: { ...rule, threshold: 6 }, kinds: two })).toBeNull();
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
