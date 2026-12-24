// The doubled pool's engine forms (the plan's section 5, F1 to F6), each played through the real rules on cards and
// relics planted here from the plan's data: no card or relic file holds them yet. Form F0 is reaim-70.test.ts.

import { describe, expect, it } from "vitest";
import type { CardDef, CardFace, Condition, Effect, GameState, Passives, RelicDef, StaticMod, Trigger } from "@yard/core";
import { cardId, cardUid, observe, relicId, spendAction, unusedParts, withTuning } from "@yard/core";
import { DUMMY, POST, accepted, act, attackCard, caseOf, edit, end, enc, flatEvents, gameWith, play, scryKeep, scryKeepAll, scryShows, setHand, skill, start, sym, symbolsGoal } from "./helpers.ts";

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
  /** A choice, and then a scry. */
  const SIFT = skill("f1_sift", ["lens"], [{ op: "exhaustFromHand", n: 2 }, { op: "scry", n: 5 }], 1);
  const g = gameWith({ cases: [POST_CASE], cards: [SIFT], relics: [SHOT_GLASS, SHINER] });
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

  it("Shiner: a scry after a choice prints as its rule, and the bonus comes as the scry begins (Crime Scene's own Put)", () => {
    // Crime Scene, then 19 Jabs: Crime Scene and 9 Jabs in hand, 3 of them Paired, and 10 unseen to reveal (the Put's
    // cards go to the front of the window, rule 89, which a scry does not reveal).
    const base = setHand(start(g, { case: "forms_post", deck: ["crime_scene", ...Array<string>(19).fill("jab")], relics: ["f1_shiner"] }), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [2, 3, 4]);
    // Its Put may take the Paired cards Shiner reads, or leave them, so the screen cannot know the 2 more.
    expect(handText(g, base, 1)).toBe("Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust.");
    const put = (cards: number[]) => cards.reduce((s, c) => act(g, s, { t: "chooseCard", card: cardUid(c) }).state, play(g, base, 1));
    // The Put leaves the three Paired cards: 2 more. It takes them: none.
    expect(revealed(put([5, 6, 7, 8, 9]))).toBe(7);
    expect(revealed(put([2, 3, 4, 5, 6]))).toBe(5);
    // A scry the play reaches before any choice is known, and shows the bonus: Snoop beside the same three.
    expect(handText(g, setHand(start(g, { case: "forms_post", deck: deck("snoop"), relics: ["f1_shiner"] }), [1, 2, 3, 4, 5], [2, 3, 4]), 1)).toBe("Scry 5. Draw 1 card.");
  });

  // The doubled pool's review (2026-12-20): a scry printed after a choice left out Shot Glass's 2, which the play then
  // revealed: "Scry 4. Scry 2." and 4 and 4.
  it("Shot Glass: a scry after a choice still shows its 2 at Drunk 2, since only a Drink moves the Drunk it reads", () => {
    const s = drunk(start(g, { case: "forms_post", deck: ["second_look", "f1_sift", ...Array<string>(20).fill("jab")], relics: ["f1_shot_glass"] }), 2);
    expect(handText(g, s, 1)).toBe("Scry 4. Scry 4.");
    const first = play(g, s, 1);
    expect(revealed(first)).toBe(4);
    expect(revealed(scryKeep(g, first, scryShows(first)))).toBe(4);
    expect(handText(g, s, 2)).toBe("Exhaust up to 2 cards from your hand. Scry 7.");
    expect(revealed(act(g, play(g, s, 2), { t: "doneChoosing" }).state)).toBe(7);
    // Below Drunk 2 the bonus is not there, and the hand leaves it out.
    expect(handText(g, drunk(s, 1), 1)).toBe("Scry 2. Scry 2.");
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
    expect(handText(g, block(s, 7), 1)).toBe("Deal 7 damage (equal to your Block).");
    expect(hp(play(g, block(s, 7), 1, 1))).toEqual([[1, 193]]);
    expect(handText(g, s, 1)).toBe("Deal damage equal to your Block.");
  });

  // The doubled pool's review (2026-12-20): with 5 Grit and no Block the hand read its words and the play dealt 5.
  it("Stiff-Arm at 0 Block still hits for your Grit, and the hand shows that number", () => {
    const s = edit(start(g, { case: "forms_post", deck: deck("f3_stiff_arm") }), (c) => void (enc(c).player.statuses.grit = 5));
    expect(handText(g, s, 1)).toBe("Deal 5 damage (equal to your Block).");
    expect(hp(play(g, s, 1, 1))).toEqual([[1, 195]]);
  });

  // The doubled pool's review (2026-12-20): Last Man Standing at 0 Block told "takes 0 (not an attack)" of every enemy
  // at every turn's end.
  it("Last Man Standing at 0 Block lands no hit and says nothing; with Block it hits every enemy", () => {
    const s = play(g, start(g, { case: "forms_dummy_post", deck: deck("f3_last_man") }), 1);
    const hits = (b: number) => flatEvents(act(g, block(s, b), spendAction([])).events).filter((e) => e.e === "hit" && (e["target"] as { unit: string }).unit === "enemy").map((e) => e["amount"]);
    expect(hits(0)).toEqual([]);
    expect(hits(3)).toEqual([3, 3]);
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
  /** Range Finder, from the plan: "Each time you gain any Grit, deal 2 damage to all enemies for each card in your window." */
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

describe("F5: a Habit is in play from the moment you play it (rule 5), so its own text can set off its own Whenever", () => {
  const allEnemies = { sel: "allEnemies" } as const;
  const both = (id: string, cost: number, base: { effect: Effect; passives: Passives }, upgraded: { effect: Effect; passives: Passives }): CardDef => ({
    id: cardId(id), name: id, rarity: "uncommon", archetype: "neutral", type: "habit", symbols: ["boot"],
    base: { cost, keywords: [], ...base }, upgraded: { cost, keywords: [], ...upgraded },
  });
  const onGrit: Trigger = { on: "statusApplied", to: "player", status: "grit", when: null, effect: [{ op: "damage", amount: 6, times: 1, target: allEnemies }] };
  const onDefeat = (effect: Effect): Trigger => ({ on: "enemyDefeated", when: null, effect });
  /** Hothead, from the plan: "Gain 2 Grit. Each time you gain any Grit, deal 6 damage to all enemies." Upgraded, and "Whenever an enemy is defeated or flees on your turn, gain 1 Grit." */
  const SHORT_FUSE = both(
    "f5_short_fuse", 2,
    { effect: [{ op: "gainGrit", n: 2 }], passives: { triggers: [onGrit], statics: [] } },
    { effect: [{ op: "gainGrit", n: 2 }], passives: { triggers: [onGrit, onDefeat([{ op: "gainGrit", n: 1 }])], statics: [] } },
  );
  /** Keep an Eye Out upgraded, from the plan: "Scry 2. Whenever you scry, gain 3 Block." */
  const KEEP_AN_EYE_OUT = habit("f5_keep_an_eye_out", { triggers: [{ on: "scried", when: null, effect: [{ op: "block", amount: 3 }] }], statics: [] }, [{ op: "scry", n: 2 }]);
  /** Word Gets Around upgraded, from the plan: "Apply 2 Exposed to all enemies. Each time you apply any Exposed to an enemy, apply 4 Bleeding to it." */
  const WORD_GETS_AROUND = habit(
    "f5_word_gets_around",
    { triggers: [{ on: "statusApplied", to: "enemy", status: "exposed", when: null, effect: [{ op: "applyStatus", status: "bleeding", stacks: 4, target: { sel: "subject" } }] }], statics: [] },
    [{ op: "applyStatus", status: "exposed", stacks: 2, target: allEnemies }],
  );
  /** Closing Argument upgraded, from the plan: "Fill 1. Whenever a step fills, deal 14 damage to all enemies." */
  const CLOSING_ARGUMENT = habit("f5_closing_argument", { triggers: [{ on: "playerStepFilled", optional: false, when: null, effect: [{ op: "damage", amount: 14, times: 1, target: allEnemies }] }], statics: [] }, [{ op: "fill", n: 1 }]);
  /** Master Plan's old upgrade rewritten, from the plan: "Draw 3 cards. Each card you draw is Paired." */
  const MASTER_PLAN = habit("f5_master_plan", { triggers: [{ on: "cardDrawn", when: null, effect: [{ op: "setPaired" }] }], statics: [] }, [{ op: "draw", n: 3 }]);
  /** Back Alley Rules' old upgrade rewritten, from the plan: "Deal 5 damage to all enemies. Whenever an enemy is defeated or flees on your turn, gain 1 energy and draw 1 card." */
  const BACK_ALLEY_RULES = habit("f5_back_alley_rules", { triggers: [onDefeat([{ op: "gainEnergy", n: 1 }, { op: "draw", n: 1 }])], statics: [] }, [{ op: "damage", amount: 5, times: 1, target: allEnemies }]);
  /** Mean Streak upgraded, from the plan: "Gain 2 Grit. Each time you gain any Grit, apply 2 Bleeding to all enemies." */
  const MEAN_STREAK = habit(
    "f5_mean_streak",
    { triggers: [{ on: "statusApplied", to: "player", status: "grit", when: null, effect: [{ op: "applyStatus", status: "bleeding", stacks: 2, target: allEnemies }] }], statics: [] },
    [{ op: "gainGrit", n: 2 }],
  );
  /** Mop the Floor upgraded, from the plan: "Deal 5 damage to all enemies. Whenever an enemy is defeated or flees on your turn, deal 5 damage to all enemies." */
  const MOP_THE_FLOOR = habit("f5_mop_the_floor", { triggers: [onDefeat([{ op: "damage", amount: 5, times: 1, target: allEnemies }])], statics: [] }, [{ op: "damage", amount: 5, times: 1, target: allEnemies }]);
  /** Long Way Round's old upgrade rewritten, from the plan: "Scry 2. Whenever you scry, draw 1 card." */
  const LONG_WAY_ROUND = habit("f5_long_way_round", { triggers: [{ on: "scried", when: null, effect: [{ op: "draw", n: 1 }] }], statics: [] }, [{ op: "scry", n: 2 }]);
  /** Con Artist's old upgrade rewritten, from the plan: "Apply 1 Exposed and 1 Shaken to all enemies. Whenever you apply a status to an enemy, deal 5 damage to it." */
  const CON_ARTIST = habit(
    "f5_con_artist",
    { triggers: [{ on: "statusApplied", to: "enemy", when: null, effect: [{ op: "damage", amount: 5, times: 1, target: { sel: "subject" } }] }], statics: [] },
    [{ op: "applyStatus", status: "exposed", stacks: 1, target: allEnemies }, { op: "applyStatus", status: "shaken", stacks: 1, target: allEnemies }],
  );
  const GRIT = skill("f5_grit", ["lens"], [{ op: "gainGrit", n: 1 }]);
  const STEPS = caseOf("forms_steps", { enemies: [POST], steps: [{ key: "a", goals: [symbolsGoal(1, ...ALL)] as never }, { key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });
  const DUMMY_POST = caseOf("forms_dummy_post", { enemies: [DUMMY, POST], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });
  const TWO_POSTS = caseOf("forms_two_posts", { enemies: [POST, POST], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });
  const filler = [sym("f5_lens", "lens"), sym("f5_lips", "lips"), sym("f5_key", "key"), sym("f5_book", "book"), sym("f5_boot", "boot")];
  const g = gameWith({
    cases: [POST_CASE, STEPS, DUMMY_POST, TWO_POSTS],
    cards: [SHORT_FUSE, KEEP_AN_EYE_OUT, WORD_GETS_AROUND, CLOSING_ARGUMENT, MASTER_PLAN, BACK_ALLEY_RULES, MEAN_STREAK, MOP_THE_FLOOR, LONG_WAY_ROUND, CON_ARTIST, GRIT, ...filler],
  });
  /** The game as the other games play rule 5: a Habit in play only once its text has finished. */
  const off = withTuning(g, { habitInPlayFirst: false });
  const hp = (s: GameState) => enc(s).enemies.map((e) => [e.uid as number, e.hp]);
  const both2 = <T>(f: (game: typeof g) => T): [T, T] => [f(g), f(off)];

  it("Hothead: its own 2 Grit deals its 6 to all enemies, and a later gain of Grit deals 6 once", () => {
    const [on, was] = both2((game) => play(game, start(game, { case: "forms_post", deck: deck("f5_short_fuse", "f5_grit") }), 1));
    expect([hp(on), enc(on).player.statuses.grit]).toEqual([[[1, 194]], 2]);
    expect([hp(was), enc(was).player.statuses.grit]).toEqual([[[1, 200]], 2]);
    expect(enc(on).piles.habits).toEqual([1]);
    expect(hp(play(g, on, 2))).toEqual([[1, 188]]);
  });

  it("Hothead upgraded: its 6 puts the Dummy down, the defeat gives 1 Grit, and that Grit deals 6 again", () => {
    const [on, was] = both2((game) => play(game, start(game, { case: "forms_dummy_post", deck: [{ card: "f5_short_fuse", upgraded: true }, ...NONE] }), 1));
    expect([hp(on), enc(on).player.statuses.grit]).toEqual([[[2, 188]], 3]);
    expect([hp(was), enc(was).player.statuses.grit]).toEqual([[[1, 5], [2, 200]], 2]);
  });

  it("Keep an Eye Out upgraded: it is in play while its own scry waits, so the answer gives its 3 Block", () => {
    const [on, was] = both2((game) => play(game, start(game, { case: "forms_post", deck: deck("f5_keep_an_eye_out") }), 1));
    expect(enc(on).pending?.choice.choice).toBe("scryPlace");
    expect(enc(on).piles.resolving).toBe(1);
    const answered = scryKeepAll(g, on);
    expect([enc(answered).player.block, enc(answered).piles.habits]).toEqual([3, [1]]);
    expect(enc(scryKeepAll(off, was)).player.block).toBe(0);
  });

  it("Word Gets Around upgraded: its own Exposed on each enemy brings 4 Bleeding", () => {
    const [on, was] = both2((game) => play(game, start(game, { case: "forms_dummy_post", deck: deck("f5_word_gets_around") }), 1));
    expect(enc(on).enemies.map((e) => [e.statuses.exposed, e.statuses.bleeding])).toEqual([[2, 4], [2, 4]]);
    expect(enc(was).enemies.map((e) => [e.statuses.exposed, e.statuses.bleeding])).toEqual([[2, 0], [2, 0]]);
  });

  it("Closing Argument upgraded: its own Fill 1 fills a step, and the step deals its 14", () => {
    const [on, was] = both2((game) => play(game, start(game, { case: "forms_steps", deck: deck("f5_closing_argument") }), 1));
    expect(hp(on)).toEqual([[1, 186]]);
    expect(hp(was)).toEqual([[1, 200]]);
  });

  it("Master Plan's rewritten upgrade: the three cards it draws are each Paired", () => {
    const order = ["f5_master_plan", "f5_lens", "f5_lips", "f5_key", "f5_book", "f5_boot", "f5_lens", "f5_boot", ...NONE];
    const [on, was] = both2((game) => play(game, start(game, { case: "forms_post", deck: order }), 1));
    const drawn = (s: GameState) => enc(s).piles.hand.filter((h) => h.uid >= 6).map((h) => [h.uid as number, h.paired]);
    expect(drawn(on)).toEqual([[6, true], [7, true], [8, true]]);
    expect(drawn(was)).toEqual([[6, false], [7, false], [8, false]]);
  });

  it("Back Alley Rules' rewritten upgrade: its own 5 puts the Dummy down, which gives 1 energy and a card", () => {
    const [on, was] = both2((game) => play(game, start(game, { case: "forms_dummy_post", deck: deck("f5_back_alley_rules") }), 1));
    expect([enc(on).player.energy, enc(on).piles.hand.length]).toEqual([3, 5]);
    expect([enc(was).player.energy, enc(was).piles.hand.length]).toEqual([2, 4]);
  });

  it("Mean Streak upgraded: its own 2 Grit puts 2 Bleeding on each enemy", () => {
    const [on, was] = both2((game) => play(game, start(game, { case: "forms_dummy_post", deck: deck("f5_mean_streak") }), 1));
    const seen = (s: GameState) => [enc(s).player.statuses.grit, enc(s).enemies.map((e) => e.statuses.bleeding)];
    expect(seen(on)).toEqual([2, [2, 2]]);
    expect(seen(was)).toEqual([2, [0, 0]]);
  });

  it("Mop the Floor upgraded: its own 5 puts the Dummy down, and the defeat deals 5 more to all enemies", () => {
    const [on, was] = both2((game) => play(game, start(game, { case: "forms_dummy_post", deck: deck("f5_mop_the_floor") }), 1));
    expect(hp(on)).toEqual([[2, 190]]);
    expect(hp(was)).toEqual([[2, 195]]);
  });

  it("Long Way Round's rewritten upgrade: it is in play while its own scry waits, so the answer draws its card", () => {
    const [on, was] = both2((game) => play(game, start(game, { case: "forms_post", deck: deck("f5_long_way_round") }), 1));
    expect([enc(on).pending?.choice.choice, enc(on).piles.resolving, enc(on).piles.hand.length]).toEqual(["scryPlace", 1, 4]);
    const [first] = scryShows(on);
    const answered = scryKeepAll(g, on);
    expect([enc(answered).piles.hand.length, enc(answered).piles.hand.some((h) => h.uid === first), enc(answered).piles.habits]).toEqual([5, true, [1]]);
    expect(enc(scryKeepAll(off, was)).piles.hand.length).toBe(4);
  });

  it("Con Artist's rewritten upgrade: its own Exposed and Shaken on each of two enemies deal its 5 four times", () => {
    const [on, was] = both2((game) => play(game, start(game, { case: "forms_two_posts", deck: deck("f5_con_artist") }), 1));
    const seen = (s: GameState) => enc(s).enemies.map((e) => [e.uid as number, e.hp, e.statuses.exposed, e.statuses.shaken]);
    expect(seen(on)).toEqual([[1, 190, 1, 1], [2, 190, 1, 1]]);
    expect(seen(was)).toEqual([[1, 200, 1, 1], [2, 200, 1, 1]]);
  });
});

describe("F6: a relic makes a Drink card's play end with a scry (the owner's \"every time you drink you scry 2\")", () => {
  /** A relic with the static at 2, planted as Corner Booth is in the plan: "Whenever you play a Drink card, scry 2." */
  const BOOTH = relic("f6_corner_booth", [{ mod: "drinkScries", n: 2 }]);
  /** Shot Glass (F1), for the order of the Drunk and the scry. */
  const SHOT_GLASS = relic("f6_shot_glass", [{ mod: "scryBonus", n: 2, when: atLeast({ count: "drunk" }, 2) }]);
  const g = gameWith({ cases: [POST_CASE], relics: [BOOTH, SHOT_GLASS] });
  const booth = (first: string[], relics: string[] = [], d = 0) => drunk(start(g, { case: "forms_post", deck: deck(...first), relics: ["f6_corner_booth", ...relics] }), d);
  const pending = (s: GameState) => enc(s).pending?.choice.choice ?? null;

  it("Shot of Rye stops with a scry of 2 while it is still being played, its Drunk added, and the answer finishes the play", () => {
    const s = play(g, booth(["shot_of_rye"]), 1);
    expect([pending(s), revealed(s), enc(s).piles.resolving, enc(s).player.drunk, enc(s).player.energy]).toEqual(["scryPlace", 2, 1, 1, 4]);
    const done = scryKeepAll(g, s);
    expect([pending(done), enc(done).piles.resolving, enc(done).piles.discard.includes(1 as never), enc(done).piles.window.length]).toEqual([null, null, true, 2]);
    // Without the relic, no scry.
    expect(pending(play(g, start(g, { case: "forms_post", deck: deck("shot_of_rye") }), 1))).toBe(null);
  });

  it("the scry is a scry: Long Way Round draws for it, it counts as cards scried this case, and Pocket Loupe makes it 3", () => {
    const s = play(g, play(g, booth(["long_way_round", "shot_of_rye"]), 1), 2);
    const hand = enc(s).piles.hand.length;
    const done = scryKeepAll(g, s);
    expect([enc(done).piles.hand.length, enc(done).scried]).toEqual([hand + 1, 2]);
    expect(revealed(play(g, booth(["shot_of_rye"], ["pocket_loupe"]), 1))).toBe(3);
  });

  it("order: the Drunk is added before the scry (Shot Glass at 1 Drunk makes it 4), and Bar Tab draws after the answer, the card the answer put first", () => {
    expect(revealed(play(g, booth(["shot_of_rye"], ["f6_shot_glass"], 1), 1))).toBe(4);
    const s = play(g, booth(["shot_of_rye"], ["bar_tab"]), 1);
    const hand = enc(s).piles.hand.length;
    const [a, b] = scryShows(s);
    const done = scryKeep(g, s, [b!, a!]);
    expect(enc(done).piles.hand.length).toBe(hand + 1);
    expect(enc(done).piles.hand.at(-1)?.uid).toBe(b);
    expect(enc(done).piles.window).toEqual([a]);
  });

  it("Coffee Royale scries twice: its own 3, then the relic's 2", () => {
    const first = play(g, booth(["coffee_royale"]), 1);
    expect(revealed(first)).toBe(3);
    const second = scryKeep(g, first, scryShows(first));
    expect([pending(second), revealed(second)]).toEqual(["scryPlace", 2]);
    expect(pending(scryKeepAll(g, second))).toBe(null);
  });

  it("a Drink card spent does not scry (rule 10); one that misses, and Hip Flask's free one, still do; at 10 Drunk none is played", () => {
    const spent = end(g, booth(["shot_of_rye"]), [1]);
    expect([pending(spent), enc(spent).scried]).toEqual([null, 0]);
    const missing = edit(booth(["needle_beer"]), (c) => void (enc(c).piles.hand[0]!.miss = true));
    const missed = play(g, missing, 1, 1);
    expect([enc(missed).enemies[0]!.hp, revealed(missed)]).toEqual([200, 2]);
    const free = play(g, booth(["shot_of_rye"], ["hip_flask"]), 1);
    expect([enc(free).player.drunk, revealed(free)]).toEqual([0, 2]);
    const playRye = { t: "play", card: 1 as never, target: null } as const;
    expect([accepted(g, booth(["shot_of_rye"], [], 9), playRye), accepted(g, booth(["shot_of_rye"], [], 10), playRye)]).toEqual([true, false]);
  });

  it("with no card left to show and no window, the play does not stop (rule 90) and still counts as a scry (Field Glasses' 3)", () => {
    const s = start(g, { case: "forms_post", deck: ["shot_of_rye", "jab", "jab", "jab", "jab"], relics: ["f6_corner_booth", "field_glasses"] });
    expect(enc(s).piles.unseen).toEqual([]);
    const done = play(g, s, 1);
    expect([pending(done), enc(done).piles.resolving, enc(done).enemies[0]!.hp]).toEqual([null, null, 197]);
  });

  it("a game whose only scry is the relic's still has a window to show (X4c)", () => {
    // Every card scry goes, one inside an `if` too (the doubled pool's Tail Him: "If this defeats the target, scry 4.").
    const unscried = (e: Effect): Effect => e.filter((op) => op.op !== "scry").map((op) => (op.op === "if" ? { ...op, then: unscried(op.then), else: unscried(op.else) } : op));
    const noScry = (f: CardFace): CardFace => ({ ...f, effect: unscried(f.effect) });
    const cards = Object.fromEntries(Object.values(g.content.cards).map((d) => [d.id, d.type === "junk" ? d : ({ ...d, base: noScry(d.base), upgraded: noScry(d.upgraded) } as CardDef)]));
    // The planted relic is the game's one relic with the static, kept or not: the pool's own Corner Booth (U13) is left out.
    const scries = (r: RelicDef) => r.passives.statics.some((m) => m.mod === "drinkScries");
    const relics = (keep: boolean) => Object.fromEntries(Object.values(g.content.relics).filter((r) => !scries(r) || (keep && r.id === BOOTH.id)).map((r) => [r.id, r]));
    expect(unusedParts({ ...g, content: { ...g.content, cards, relics: relics(true) } })).not.toContain("window");
    expect(unusedParts({ ...g, content: { ...g.content, cards, relics: relics(false) } })).toContain("window");
  });

  it("in hand, a Drink card's numbers are the play's (Needle Beer's hits) and its text is its own", () => {
    for (const d of [0, 2]) {
      const without = drunk(start(g, { case: "forms_post", deck: deck("needle_beer") }), d);
      expect(handText(g, booth(["needle_beer"], [], d), 1), `Drunk ${d}`).toBe(handText(g, without, 1));
    }
    expect(handText(g, booth(["needle_beer"], [], 2), 1)).toBe("Deal 4 damage 4 times (twice, and again for each Drunk you have). Drink.");
  });
});
