// The doubled pool's engine forms (the plan's section 5, F1 to F6), each played through the real rules on cards and
// relics planted here from the plan's data: no card or relic file holds them yet. Form F0 is reaim-70.test.ts.

import { describe, expect, it } from "vitest";
import type { CardDef, Condition, Effect, GameState, Passives, RelicDef, StaticMod, Trigger } from "@yard/core";
import { cardId, observe, relicId } from "@yard/core";
import { POST, caseOf, edit, end, enc, gameWith, play, setHand, start, sym, symbolsGoal } from "./helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const relic = (id: string, statics: StaticMod[], triggers: Trigger[] = []): RelicDef => ({ id: relicId(id), name: id, rarity: "common", passives: { triggers, statics } });
/** A Habit with these passives and a play text (none by default), costing 1. */
const habit = (id: string, passives: Passives, effect: Effect = []): CardDef => {
  const face = { cost: 1, keywords: [], effect, passives };
  return { id: cardId(id), name: id, rarity: "uncommon", archetype: "neutral", type: "habit", symbols: ["boot"], base: face, upgraded: face };
};
const atLeast = (of: Extract<Condition, { cond: "compare" }>["of"], n: number): Condition => ({ cond: "compare", of, atLeast: n });

/** A case that never ends while a test plays: one enemy that never acts, and a step no turn fills. */
const POST_CASE = caseOf("forms_post", { enemies: [POST], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });

const NONE = Array<string>(10).fill("jab");
const deck = (...first: string[]) => [...first, ...NONE.slice(first.length)];
const revealed = (s: GameState): number => {
  const p = enc(s).pending;
  return p?.choice.choice === "scryPlace" ? p.choice.revealed.length : 0;
};
const handText = (game: ReturnType<typeof gameWith>, s: GameState, uid: number) => {
  const v = observe(game, s).screen;
  return v.view === "encounter" ? v.hand.find((h) => h.uid === uid)?.text : undefined;
};
const drunk = (s: GameState, n: number) => edit(s, (c) => void (enc(c).player.drunk = n));

describe("F1: a scry bonus that holds only while its condition does", () => {
  /** Shot Glass, from the plan: "If your Drunk is 2 or more, whenever you scry, scry 2 more." */
  const SHOT_GLASS = relic("f1_shot_glass", [{ mod: "scryBonus", n: 2, when: atLeast({ count: "drunk" }, 2) }]);
  /** Shiner, from the plan: "If 3 or more cards in your hand are Paired, whenever you scry, scry 2 more." */
  const SHINER = relic("f1_shiner", [{ mod: "scryBonus", n: 2, when: atLeast({ count: "pairedInHand" }, 3) }]);
  const g = gameWith({ cases: [POST_CASE], relics: [SHOT_GLASS, SHINER] });
  const withGlass = () => start(g, { case: "forms_post", deck: deck("snoop", "shot_of_rye"), relics: ["f1_shot_glass"] });

  it("Shot Glass: Snoop scries 3 below Drunk 2 and 5 at Drunk 2, and the hand says so", () => {
    for (const [d, n] of [[0, 3], [1, 3], [2, 5], [6, 5]] as const) {
      const s = drunk(withGlass(), d);
      expect(handText(g, s, 1), `Drunk ${d}`).toBe(`Scry ${n}. Draw 1 card.`);
      expect(revealed(play(g, s, 1)), `Drunk ${d}`).toBe(n);
    }
  });

  it("Shot Glass: the condition is read as the scry begins, so a drink played first counts", () => {
    const s = play(g, drunk(withGlass(), 1), 2);
    expect(enc(s).player.drunk).toBe(2);
    expect(revealed(play(g, s, 1))).toBe(5);
  });

  it("Shiner: Snoop scries 2 more while 3 cards left in the hand are Paired, and only then", () => {
    const base = start(g, { case: "forms_post", deck: deck("snoop"), relics: ["f1_shiner"] });
    expect(revealed(play(g, setHand(base, [1, 2, 3, 4, 5], [2, 3, 4]), 1))).toBe(5);
    expect(revealed(play(g, setHand(base, [1, 2, 3, 4, 5], [2, 3]), 1))).toBe(3);
    // Snoop itself Paired is out of the hand as it scries (rule 16), so it does not count.
    expect(revealed(play(g, setHand(base, [1, 2, 3, 4, 5], [1, 2, 3]), 1))).toBe(3);
  });
});

describe("F2: a trigger on a spent card that shows a symbol, or is a Drink card", () => {
  const spends = (has: Extract<Condition, { cond: "subjectHas" }>["has"], effect: Effect): Trigger => ({ on: "cardSpent", when: { cond: "subjectHas", has }, effect });
  /** Working Stiff, from the plan: "Whenever you spend a boot card, gain 2 Grit." */
  const WORKING_STIFF = habit("f2_working_stiff", { triggers: [spends("boot", [{ op: "gainGrit", n: 2 }])], statics: [] });
  /** Corkscrew, from the plan: "Whenever you spend a Drink card, next turn, gain 2 energy." */
  const CORKSCREW = relic("f2_corkscrew", [], [spends("drink", [{ op: "delay", effect: [{ op: "gainEnergy", n: 2 }] }])]);
  const cards = [WORKING_STIFF, sym("f2_boot", "boot"), sym("f2_lens", "lens"), sym("f2_wild", "wild"), sym("f2_book", "book"), sym("f2_boot_key", "boot", "key")];
  const g = gameWith({ cases: [POST_CASE], cards, relics: [CORKSCREW] });
  const grit = (s: GameState) => enc(s).player.statuses.grit;
  /** Working Stiff played first (card 1), then the turn ends spending the cards named (by deck place, 1-based). */
  const stiff = (hand: string[], spend: number[], relics: string[] = []) => {
    const s = play(g, start(g, { case: "forms_post", deck: deck("f2_working_stiff", ...hand), relics }), 1);
    return grit(end(g, s, spend));
  };

  it("Working Stiff pays 2 Grit for each boot card spent, and nothing for a card that shows none", () => {
    expect(stiff(["f2_boot", "f2_lens"], [2])).toBe(2);
    expect(stiff(["f2_boot", "f2_lens"], [3])).toBe(0);
    expect(stiff(["f2_boot", "f2_boot_key"], [2, 3])).toBe(4);
  });

  it("rule 2: a wild card is a boot card, so it pays", () => {
    expect(stiff(["f2_wild", "f2_lens"], [2])).toBe(2);
  });

  it("rule 151: a symbol an effect made wild is a wild everywhere, so a book under Address Book pays it", () => {
    expect(stiff(["f2_book", "f2_lens"], [2])).toBe(0);
    expect(stiff(["f2_book", "f2_lens"], [2], ["little_black_book"])).toBe(2);
  });

  it("a card with dead symbols spent under Open Tab shows 1 wild, so it pays (V34c)", () => {
    const s = play(g, start(g, { case: "forms_post", deck: deck("f2_working_stiff", "f2_lens", "f2_lens"), relics: ["rosas_tab"] }), 1);
    const dead = edit(s, (c) => void (enc(c).piles.hand.find((h) => h.uid === 2)!.dead = true));
    expect(grit(end(g, dead, [2]))).toBe(2);
    expect(grit(end(g, s, [2]))).toBe(0);
  });

  it("Corkscrew: a Drink card spent gives 2 energy next turn; a card with no Drink gives none", () => {
    const next = (spend: number) => enc(end(g, start(g, { case: "forms_post", deck: deck("shot_of_rye", "sweet_talk"), relics: ["f2_corkscrew"] }), [spend])).player.energy;
    expect(next(1)).toBe(5);
    expect(next(2)).toBe(3);
  });
});
