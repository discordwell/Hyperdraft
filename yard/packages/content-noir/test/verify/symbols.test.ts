// Rules 1, 3 and 4, which VERIFY.md section 7 found protected by no runtime
// test: swapping lens and lips in the symbol order passed every test, and
// only the TypeScript types held cards to 0-3 symbols and the four types.

import { describe, expect, it } from "vitest";
import type { CardType } from "@yard/core";
import { SYMBOLS, caseId, hintSymbol, observe } from "@yard/core";
import { caseOf, end, gameWith, noir, start, symbolsGoal } from "./helpers.ts";

const cards = Object.values(noir.content.cards);

describe("rule 1: boot, lens, lips, key and book, always listed in that order", () => {
  it("the order itself", () => {
    expect([...SYMBOLS]).toEqual(["boot", "lens", "lips", "key", "book"]);
  });

  // Steps authored out of order, so the listing is the rule's and not the data's.
  const listed = caseOf("v_listed", {
    steps: [
      { key: "a", goals: [symbolsGoal(2, "lips", "lens")] as never },
      { key: "b", goals: [symbolsGoal(2, "book", "key", "boot")] as never },
    ],
  });
  const g = gameWith({ cases: [listed] });
  const deck = ["case_file", "every_angle", "cross_reference", "double_cross", "inside_man", "duck", "duck", "duck", "duck", "duck"];

  it("a step lists the symbols it accepts in rule order: '2 of lens or lips', '2 of boot, key or book'", () => {
    const o = observe(g, start(g, { case: "v_listed", deck }));
    if (o.screen.view !== "encounter") throw new Error("no encounter");
    expect(o.screen.steps.map((s) => s.text)).toEqual(["2 of lens or lips", "2 of boot, key or book"]);
  });

  it("a card lists its symbols in rule order, though section 6 prints some out of it (Case File [book, lens])", () => {
    const o = observe(g, start(g, { case: "v_listed", deck }));
    if (o.screen.view !== "encounter") throw new Error("no encounter");
    expect(o.screen.hand.map((c) => [c.name, c.symbols])).toEqual([
      ["Case File", ["lens", "book"]],
      ["Every Angle", ["lens", "lips"]],
      ["Cross-Reference", ["lens", "key", "book"]],
      ["Double Cross", ["boot", "key"]],
      ["Inside Man", ["lens", "key"]],
    ]);
    // The run's deck list outside an encounter too.
    const won = end(g, start(g, { case: "v_listed", deck }), []);
    const deckView = observe(g, won).run.deck.find((c) => c.name === "Case File");
    expect(deckView?.symbols).toEqual(["lens", "book"]);
  });

  it("rule 113's last tie-break is the first in symbol order: a step of 'lips or lens' hints lens", () => {
    expect(hintSymbol(listed)).toBe("lens");
    expect(hintSymbol(noir.content.cases[caseId("smoke_over_tar_street")]!)).toBe("boot");
  });
});

describe("rule 3: every card shows 0 to 3 symbols, and most show 1 or 2", () => {
  it("every card in the game", () => {
    const counts = cards.map((c) => (c.type === "junk" ? 0 : c.symbols.length));
    expect(counts.every((n) => n >= 0 && n <= 3)).toBe(true);
    expect(counts.filter((n) => n === 1 || n === 2).length * 2).toBeGreaterThan(cards.length);
  });

  it("every card the player sees, in hand and in the deck list", () => {
    const deck = cards.filter((c) => c.type !== "junk").slice(0, 30).map((c) => c.id as string);
    const s = start(noir, { case: "wine_cellar", deck });
    const o = observe(noir, s);
    if (o.screen.view !== "encounter") throw new Error("no encounter");
    const shown = [...o.run.deck, ...o.screen.hand, ...o.screen.window];
    expect(shown.length).toBeGreaterThan(30);
    for (const c of shown) expect(c.symbols.length).toBeLessThanOrEqual(3);
  });
});

describe("rule 4: every card is an Attack, a Skill, a Habit or Junk", () => {
  const FOUR = ["attack", "skill", "habit", "junk"] as const satisfies readonly CardType[];
  // The type has no fifth member either: this line stops compiling if one is added.
  const exact: Exclude<CardType, (typeof FOUR)[number]> extends never ? true : false = true;

  it("every card in the game is one of the four, and each of the four is used", () => {
    expect(exact).toBe(true);
    for (const c of cards) expect(FOUR).toContain(c.type);
    expect(new Set(cards.map((c) => c.type))).toEqual(new Set(FOUR));
  });
});
