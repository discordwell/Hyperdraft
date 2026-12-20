// The doubled pool's engine forms (the plan's section 5, F1 to F6), each played through the real rules on cards and
// relics planted here from the plan's data: no card or relic file holds them yet. Form F0 is reaim-70.test.ts.

import { describe, expect, it } from "vitest";
import type { CardDef, CardFace, Condition, Effect, GameState, Passives, RelicDef, StaticMod, Trigger } from "@yard/core";
import { cardId, observe, relicId } from "@yard/core";
import { DUMMY, POST, attackCard, caseOf, edit, end, enc, gameWith, play, setHand, skill, start, sym, symbolsGoal } from "./helpers.ts";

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

describe("F3: your Block as a count", () => {
  const yourBlock = { base: 0, per: 1, of: { count: "block" } } as const;
  const allEnemies = { sel: "allEnemies" } as const;
  /** Stiff-Arm, from the plan: "Deal damage equal to your Block." */
  const STIFF_ARM = attackCard("f3_stiff_arm", ["key"], [{ op: "damage", amount: yourBlock, times: 1, target: { sel: "chosen" } }], 1);
  /** Dig In, from the plan: "Gain Block equal to your Block." */
  const DIG_IN = skill("f3_dig_in", ["key"], [{ op: "block", amount: yourBlock }], 1);
  /** Last Man Standing, from the plan: at the end of your turn, damage equal to your Block to all enemies. */
  const LAST_MAN = habit("f3_last_man", { triggers: [{ on: "turnEnd", when: null, effect: [{ op: "damage", amount: yourBlock, times: 1, target: allEnemies }] }], statics: [] });
  /** Sap Gloves, from the plan: "At the end of your turn, if you have 10 or more Block, deal 5 damage to all enemies." */
  const SAP_GLOVES = relic("f3_sap_gloves", [], [{ on: "turnEnd", when: atLeast({ count: "block" }, 10), effect: [{ op: "damage", amount: 5, times: 1, target: allEnemies }] }]);
  const DUMMY_POST = caseOf("forms_dummy_post", { enemies: [DUMMY, POST], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });
  const g = gameWith({ cases: [POST_CASE, DUMMY_POST], cards: [STIFF_ARM, DIG_IN, LAST_MAN], relics: [SAP_GLOVES] });
  const block = (s: GameState, n: number) => edit(s, (c) => void (enc(c).player.block = n));
  const hp = (s: GameState) => enc(s).enemies.map((e) => [e.uid as number, e.hp]);

  it("Stiff-Arm deals your Block, and the hand shows the number; with none it says what it waits on", () => {
    const s = start(g, { case: "forms_post", deck: deck("f3_stiff_arm") });
    expect(handText(g, block(s, 7), 1)).toBe("Deal 7 damage.");
    expect(hp(play(g, block(s, 7), 1, 1))).toEqual([[1, 193]]);
    expect(handText(g, s, 1)).toBe("Deal damage equal to your Block.");
  });

  it("Dig In doubles your Block", () => {
    expect(enc(play(g, block(start(g, { case: "forms_post", deck: deck("f3_dig_in") }), 6), 1)).player.block).toBe(12);
  });

  it("Sap Gloves: 5 damage to all enemies at the end of a turn with 10 Block or more, none with 9", () => {
    const s = start(g, { case: "forms_post", deck: deck(), relics: ["f3_sap_gloves"] });
    expect(hp(end(g, block(s, 10)))).toEqual([[1, 195]]);
    expect(hp(end(g, block(s, 9)))).toEqual([[1, 200]]);
  });

  it("a kill on the turn-end stack settles: the enemy is defeated, and what watches for a defeat fires (Lead Pipe: 2 Grit)", () => {
    const s = play(g, start(g, { case: "forms_dummy_post", deck: deck("f3_last_man"), relics: ["lead_pipe"] }), 1);
    const after = end(g, block(s, 6));
    expect(hp(after)).toEqual([[2, 194]]);
    expect(enc(after).defeated.length).toBe(1);
    expect(enc(after).player.statuses.grit).toBe(2);
  });
});

describe("F4: a trigger on your Grit reads 'Whenever you gain Grit', and fires however you gain it", () => {
  const allEnemies = { sel: "allEnemies" } as const;
  /** Range Finder, from the plan: "Whenever you gain Grit, deal 2 damage to all enemies for each card in your window." */
  const RANGE_FINDER = relic("f4_range_finder", [], [
    { on: "statusApplied", to: "player", status: "grit", when: null, effect: [{ op: "damage", amount: { base: 0, per: 2, of: { count: "windowSize" } }, times: 1, target: allEnemies }] },
  ]);
  const GRIT = skill("f4_grit", ["boot"], [{ op: "gainGrit", n: 1 }]);
  const spentGrit = { cost: 0, keywords: [], effect: [], spent: [{ op: "gainGrit", n: 1 }] } satisfies CardFace;
  const SPENT_GRIT: CardDef = { id: cardId("f4_spent_grit"), name: "f4_spent_grit", rarity: "common", archetype: "neutral", type: "skill", symbols: ["boot"], base: spentGrit, upgraded: spentGrit };
  const EXPOSE_ME = skill("f4_expose_me", ["lens"], [{ op: "applyStatus", status: "exposed", stacks: 1, target: { sel: "player" } }]);
  const g = gameWith({ cases: [POST_CASE], cards: [GRIT, SPENT_GRIT, EXPOSE_ME], relics: [RANGE_FINDER] });
  const hp = (s: GameState) => enc(s).enemies[0]!.hp;
  /** The case started with Range Finder and three cards in the window. */
  const s0 = () => edit(start(g, { case: "forms_post", deck: deck("f4_grit", "f4_spent_grit", "f4_expose_me"), relics: ["f4_range_finder"] }), (c) => {
    const p = enc(c).piles;
    p.window = p.unseen.splice(0, 3);
  });

  it("a card that gains Grit sets it off: 2 damage for each of the 3 cards in the window", () => {
    expect(hp(play(g, s0(), 1))).toBe(194);
  });

  it("a Spent: text that gains Grit sets it off too", () => {
    expect(hp(end(g, s0(), [2]))).toBe(194);
  });

  it("another status put on you does not", () => {
    expect(hp(play(g, s0(), 3))).toBe(200);
  });
});
