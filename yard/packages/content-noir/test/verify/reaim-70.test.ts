// Rule 70 as Her Mark plays it (Tuning.repeatHitsRetarget, form F0 of the doubled pool's plan). 2026-12-18, the owner
// (LN447): "Things that promise firing twice should, if the first fire would mine the ore out, fire after that as
// well". Once the chosen enemy is down, the rest of the card's damage lands on the leftmost enemy standing, hit by hit;
// a count or condition on the target still reads the enemy first chosen; a status aimed at it does nothing. With the
// re-aim off (the other games, and the anchor) the old reading holds, and each test says so beside the new one.
//
// By the Book and Kidney Punch are the plan's cards, planted here from its data as they will be written: no card file
// holds them yet.

import { describe, expect, it } from "vitest";
import type { CardDef, Game, GameState, Op } from "@yard/core";
import { cardId, cardUid, enemyUid, observe, progressSteps, withTuning } from "@yard/core";
import { act, attackCard, caseOf, DUMMY, edit, enc, flatEvents, gameWith, play, POST, skill, start, symbolsGoal } from "./helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const chosen = { sel: "chosen" } as const;
const damage = (amount: number, times = 1): Op => ({ op: "damage", amount, times, target: chosen });
const gate = (cond: Extract<Op, { op: "if" }>["cond"], then: Op[]): Op => ({ op: "if", cond, then, else: [] });

/** By the Book, from the plan: "Deal 8 damage. If 2 or more steps are filled, deal 8 damage again." */
const BY_THE_BOOK: CardDef = attackCard("r70_by_the_book", ["boot", "lens", "book"], [damage(8), gate({ cond: "compare", of: { count: "filledSteps" }, atLeast: 2 }, [damage(8)])], 1);
/** Kidney Punch, from the plan: "Deal 2 damage 3 times. If the target has 1 or more Exposed, deal 2 damage 3 times." */
const KIDNEY_PUNCH: CardDef = attackCard("r70_kidney_punch", ["boot", "lens"], [damage(2, 3), gate({ cond: "compare", of: { count: "statusStacks", status: "exposed", target: chosen }, atLeast: 1 }, [damage(2, 3)])], 1);
/** "Deal 3 damage 3 times. If this defeats the target, gain 4 Block.": the plan's 'If this defeats the target' on a repeat. */
const FINISHER: CardDef = attackCard("r70_finisher", ["boot"], [damage(3, 3), gate({ cond: "targetDefeated" }, [{ op: "block", amount: 4 }])], 1);
const FILL_TWO: CardDef = skill("r70_fill_two", ["lips"], [{ op: "fill", n: 2 }]);
const drawing = { cost: 1, keywords: [], effect: [], passives: { triggers: [{ on: "enemyDefeated", when: null, effect: [{ op: "draw", n: 1 }] }], statics: [] } } as const;
/** "Whenever an enemy is defeated, draw 1 card." */
const DRAWS_ON_KILL: CardDef = { id: cardId("r70_draws_on_kill"), name: "Draws on a Kill", rarity: "rare", archetype: "neutral", type: "habit", symbols: ["book"], base: drawing, upgraded: drawing };

const cases = [
  caseOf("r70_dummy_post", { enemies: [DUMMY, POST], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] }),
  caseOf("r70_two_dummies", { enemies: [DUMMY, DUMMY], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] }),
  caseOf("r70_steps", {
    enemies: [DUMMY, POST],
    steps: [{ key: "a", goals: [symbolsGoal(1, "lips")] as never }, { key: "b", goals: [symbolsGoal(1, "lips")] as never }, { key: "big", goals: [symbolsGoal(40, ...ALL)] as never }],
  }),
  caseOf("r70_steps_dummies", {
    enemies: [DUMMY, DUMMY],
    steps: [{ key: "a", goals: [symbolsGoal(1, "lips")] as never }, { key: "b", goals: [symbolsGoal(1, "lips")] as never }, { key: "big", goals: [symbolsGoal(40, ...ALL)] as never }],
  }),
  // A Dummy alone, and a Post the cleared room brings in.
  caseOf("r70_dummy_wave", { enemies: [DUMMY], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }], waves: [{ enemies: [{ enemy: POST, cast: null, ownStep: null }], turn: 9 }] as never }),
];
const g = gameWith({ cases, cards: [BY_THE_BOOK, KIDNEY_PUNCH, FINISHER, FILL_TWO, DRAWS_ON_KILL] });
/** The game as the other games play rule 70: the re-aim off. */
const off = withTuning(g, { repeatHitsRetarget: false });

const NONE = Array<string>(10).fill("jab");
const deck = (...first: string[]) => [...first, ...NONE.slice(first.length)];
const hpOf = (s: GameState) => enc(s).enemies.map((e) => [e.uid as number, e.hp]);
const hitsOf = (game: Game, s: GameState, card: number, target: number) =>
  flatEvents(act(game, s, { t: "play", card: cardUid(card), target: enemyUid(target) }).events).flatMap((e) => (e.e === "hit" && (e["target"] as { unit: string }).unit === "enemy" ? [[(e["target"] as { uid: number }).uid, e["amount"] as number]] : []));
const handText = (game: Game, s: GameState, uid: number) => {
  const v = observe(game, s).screen;
  return v.view === "encounter" ? v.hand.find((h) => h.uid === uid)?.text : undefined;
};
const withStatus = (s: GameState, enemy: number, status: "exposed" | "bleeding", n: number) => edit(s, (c) => void (enc(c).enemies.find((e) => e.uid === enemy)!.statuses[status] = n));

describe("rule 70: a repeat's later hits land on the next enemy (LN447)", () => {
  it("Flurry into two enemies: all four hits land, the last two on the enemy left standing", () => {
    const s = start(g, { case: "r70_dummy_post", deck: deck("flurry") });
    expect(hitsOf(g, s, 1, 1)).toEqual([[1, 3], [1, 3], [2, 3], [2, 3]]);
    expect(hpOf(play(g, s, 1, 1))).toEqual([[2, 194]]);
    // With the re-aim off, the later hits do nothing (rule 70 as the other games play it).
    expect(hpOf(play(off, start(off, { case: "r70_dummy_post", deck: deck("flurry") }), 1, 1))).toEqual([[2, 200]]);
  });

  it("By the Book: once the first 8 puts the target down, the second 8 lands on the next enemy", () => {
    const filled = play(g, start(g, { case: "r70_steps", deck: deck("r70_fill_two", "r70_by_the_book") }), 1);
    expect(progressSteps(enc(filled).progress).filter((x) => x.filled).length).toBe(2);
    expect(hitsOf(g, filled, 2, 1)).toEqual([[1, 8], [2, 8]]);
    expect(hpOf(play(g, filled, 2, 1))).toEqual([[2, 192]]);
    const filledOff = play(off, start(off, { case: "r70_steps", deck: deck("r70_fill_two", "r70_by_the_book") }), 1);
    expect(hpOf(play(off, filledOff, 2, 1))).toEqual([[2, 200]]);
  });

  it("Blackjack: its later Paired hits land on the next enemy once the first puts the target down", () => {
    const paired = (game: Game) => {
      const s = start(game, { case: "r70_dummy_post", deck: deck("blackjack") });
      return edit(s, (c) => void (enc(c).piles.hand[0]!.paired = true));
    };
    expect(hpOf(play(g, paired(g), 1, 1))).toEqual([[2, 190]]);
    expect(hpOf(play(off, paired(off), 1, 1))).toEqual([[2, 200]]);
  });
});

describe("rule 70: 'the target' still means the enemy first chosen", () => {
  it("Kidney Punch's gate is closed once the Exposed target fell to the first three hits, even with the next enemy Exposed", () => {
    // The Dummy (5 HP, Exposed) takes 3 and 3 and is down; the third hit lands on the Post (Exposed too) for 3. The gate
    // reads the Dummy, which is gone, so the next three hits never come.
    const s = withStatus(withStatus(start(g, { case: "r70_dummy_post", deck: deck("r70_kidney_punch") }), 1, "exposed", 1), 2, "exposed", 1);
    expect(hitsOf(g, s, 1, 1)).toEqual([[1, 3], [1, 3], [2, 3]]);
  });

  it("Kidney Punch's gate is open on an Exposed target that stands, and all six hits land on it", () => {
    const s = withStatus(start(g, { case: "r70_dummy_post", deck: deck("r70_kidney_punch") }), 2, "exposed", 1);
    expect(hitsOf(g, s, 1, 2)).toEqual(Array.from({ length: 6 }, () => [2, 3]));
  });

  it("'If this defeats the target' holds once the enemy first chosen is down, though a later hit landed elsewhere", () => {
    const s = start(g, { case: "r70_dummy_post", deck: deck("r70_finisher") });
    expect(hitsOf(g, s, 1, 1)).toEqual([[1, 3], [1, 3], [2, 3]]);
    expect(enc(play(g, s, 1, 1)).player.block).toBe(4);
    // On the Post, which stands, it is not defeated: no Block.
    expect(enc(play(g, s, 1, 2)).player.block).toBe(0);
  });
});

describe("rule 70: a status aimed at an enemy that is gone does nothing", () => {
  it("Cheap Shot's 6 puts the Dummy down, and its Bleeding does not move to the Post", () => {
    const s = play(g, start(g, { case: "r70_dummy_post", deck: deck("cheap_shot") }), 1, 1);
    expect(hpOf(s)).toEqual([[2, 200]]);
    expect(enc(s).enemies[0]!.statuses.bleeding).toBe(0);
  });
});

describe("the hand shows the numbers the play deals (LN446)", () => {
  it("Flurry between two Dummies reads 'Deal 3 damage 4 times', and all four hits land", () => {
    const s = start(g, { case: "r70_two_dummies", deck: deck("flurry") });
    expect(handText(g, s, 1)).toBe("Deal 3 damage 4 times.");
    expect(hitsOf(g, s, 1, 1)).toEqual([[1, 3], [1, 3], [2, 3], [2, 3]]);
  });

  it("Sucker Punch between two Dummies: the Exposed is the target's, so the hit that moves on lands at 3, and the hand says so", () => {
    const s = start(g, { case: "r70_two_dummies", deck: deck("sucker_punch") });
    expect(handText(g, s, 1)).toBe("Apply 1 Exposed. Deal 4 damage, then 4, then 3.");
    expect(hitsOf(g, s, 1, 1)).toEqual([[1, 4], [1, 4], [2, 3]]);
    expect(hitsOf(g, s, 1, 2)).toEqual([[2, 4], [2, 4], [1, 3]]);
  });

  // The doubled pool's review (2026-12-20): beside a Habit whose draw on the Dummy's fall meets cards nobody has seen,
  // the part printed the target's own 4 for every hit, and the hit that moved on to the Post landed 3.
  it("Sucker Punch beside a Habit that draws on a kill: a hit that moves on after an unseen draw is not promised the target's Exposed", () => {
    const s = edit(play(g, start(g, { case: "r70_dummy_post", deck: ["r70_draws_on_kill", "sucker_punch", ...Array<string>(12).fill("duck")] }), 1), (c) => void (enc(c).player.energy = 9));
    expect(hitsOf(g, s, 2, 1)).toEqual([[1, 4], [1, 4], [2, 3]]);
    expect(handText(g, s, 2)).toBe("Apply 1 Exposed. Deal 3 damage 3 times.");
  });

  // The doubled pool's review (2026-12-20): a damage part inside "If" or "Paired:" printed the plain number however its
  // hits landed: 7 three times where 7, 5 and 5 landed, 8 where 12 landed.
  it("Blackjack Paired into the wave the cleared room brings: the hand lists its hits as they land", () => {
    const s = withStatus(edit(start(g, { case: "r70_dummy_wave", deck: deck("blackjack") }), (c) => void (enc(c).piles.hand[0]!.paired = true)), 1, "exposed", 2);
    expect(hitsOf(g, s, 1, 1)).toEqual([[1, 7], [2, 5], [2, 5]]);
    expect(handText(g, s, 1)).toBe("Pocket. Deal 7 damage. Paired: deal 7 damage, then 5, then 5 instead.");
  });

  it("By the Book between two Exposed Dummies: the second part's hit moves on at 12, and the hand says 12", () => {
    const exposed = (s: GameState) => withStatus(withStatus(s, 1, "exposed", 2), 2, "exposed", 2);
    const filled = exposed(play(g, start(g, { case: "r70_steps_dummies", deck: deck("r70_fill_two", "r70_by_the_book") }), 1));
    expect(hitsOf(g, filled, 2, 1)).toEqual([[1, 12], [2, 12]]);
    expect(handText(g, filled, 2)).toBe("Deal 12 damage. If 2 or more steps are filled, deal 8 damage again.");
  });
});
