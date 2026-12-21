// Bible part 4 sections 7 and 9: the neutral reward cards in neutral.ts and the
// three Junk cards, each played through the real noir rules and the real
// `step` in a small hand-built state. Every card's text is checked against the
// bible's table, and every conditional card has a test for each branch.

import { describe, expect, it } from "vitest";
import type { CardDef, Effect, EnemyDef, GameState, Op } from "@yard/core";
import { actionId, cardText, cardUid, enemyId, enemyUid, legalActions, observe, OPS_ALLOWED_IN, parseSpendPayload, spendAction, triggerFeedsItself, upgradeText } from "@yard/core";
import { neutralCards } from "../src/cards/neutral.ts";
import { junkCards } from "../src/cards/junk.ts";
import { accepted, act, ADVANCER, attackCard, BITER, caseOf, caseShape, DUMMY, edit, enc, end, flatEvents, gameWith, play, POST, scryKeep, scryShows, setHand, skill, start, symbolsGoal, type DeckEntry } from "./verify/helpers.ts";

// ---------------------------------------------------------------------------
// Content

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const big = { key: "big", goals: [symbolsGoal(40, ...ALL)] as never };
const oneOf = (key: string, s: (typeof ALL)[number]) => ({ key, goals: [symbolsGoal(1, s)] as never });

function enemy(id: string, hp: number, effect: Op[]): EnemyDef {
  const a = { id: actionId("act"), name: id, effect };
  return { id: enemyId(id), name: id, acts: [1], role: "test", hp, pattern: { actions: [a], opener: [], then: { kind: "cycle", order: [a.id] }, swaps: [] }, triggers: [] };
}
const RAGS = enemyId("n_rags");
const CHALK = enemyId("n_chalk");
/** Hits for 10 each turn, so a spent card's Block reads to the point. */
const HITTER = enemyId("n_hitter");

const testCards: CardDef[] = [
  skill("n_book", ["book"], []),
  skill("n_lips", ["lips"], []),
  skill("n_key", ["key"], []),
  skill("n_one", ["book"], [], 1),
  attackCard("n_jab", ["boot"], [{ op: "damage", amount: 3, times: 1, target: { sel: "chosen" } }]),
];

const game = gameWith({
  cards: [...neutralCards, ...testCards],
  enemies: [
    enemy("n_rags", 50, [{ op: "addJunk", card: "bruise" as never, to: "discard" }]),
    enemy("n_chalk", 50, [{ op: "addJunk", card: "chalked_palm" as never, to: "discard" }]),
    enemy("n_hitter", 50, [{ op: "attack", amount: 10, times: 1 }]),
  ],
  cases: [
    caseOf("n_post", { enemies: [POST], steps: [big] }),
    caseOf("n_three", { enemies: [DUMMY, DUMMY, POST], steps: [big] }),
    caseOf("n_dummy", { enemies: [DUMMY, POST], steps: [big] }),
    caseOf("n_lipskey", { enemies: [POST], steps: [oneOf("a", "lips"), oneOf("b", "key"), big] }),
    caseOf("n_lips2", { enemies: [POST], steps: [oneOf("a", "lips"), oneOf("b", "lips"), big] }),
    caseOf("n_opt", {
      enemies: [POST],
      steps: [big],
      optional: { key: "o" as never, name: "o", goal: symbolsGoal(2, "book") as never, reward: [{ op: "setFlag", flag: "n_flag" as never }] },
    }),
    caseOf("n_rival", { enemies: [ADVANCER], steps: [big], rival: { name: "R", meter: 4, advancedBy: [ADVANCER], result: [] } }),
    caseOf("n_rags", { enemies: [RAGS], steps: [oneOf("a", "lips")] }),
    caseOf("n_chalk", { enemies: [CHALK], steps: [oneOf("a", "lips")] }),
    caseOf("n_posts", { enemies: [POST, POST], steps: [big] }),
    caseOf("n_biter", { enemies: [BITER], steps: [big] }),
    caseOf("n_hitter", { enemies: [HITTER], steps: [big] }),
    // Only books are asked for, so a spent lips card places nothing and the Floor gives its wild (rule 29).
    caseOf("n_books", { enemies: [POST], steps: [{ key: "books", goals: [symbolsGoal(40, "book")] as never }] }),
  ],
});

const pad = Array.from({ length: 6 }, () => "n_book");
/** The first hand is the listed cards (up to 5), then plain book cards; six more book cards below. */
function begin(c: string, first: DeckEntry[], relics: string[] = []): GameState {
  const hand = [...first, ...pad].slice(0, Math.max(first.length, 5));
  return start(game, { case: c, deck: [...hand, ...pad], relics });
}
const up = (card: string): DeckEntry => ({ card, upgraded: true });

const e = enc;
const enemyHp = (s: GameState, uid: number) => e(s).enemies.find((x) => x.uid === uid)?.hp;
const handSize = (s: GameState) => e(s).piles.hand.length;
const spendLimit = (s: GameState) => {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error("not an encounter");
  return v.spendLimit;
};
/** Rule 172: the Drunk the next turn reads if you end your turn now, or null when the screen shows none. */
const next = (s: GameState) => {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error("not an encounter");
  return v.drinking.next;
};
const widestSpend = (s: GameState) => Math.max(...legalActions(game, s).map((l) => (l.action.t === "endTurn" ? parseSpendPayload(l.action.payload)!.spend.length : 0)));
const setDrunk = (s: GameState, n: number) => edit(s, (c) => void (e(c).player.drunk = n));
const setEnergy = (s: GameState, n: number) => edit(s, (c) => void (e(c).player.energy = n));
/** Answers every pending scry by discarding the cards it revealed: how many were revealed, and the state after. */
const scryAll = (s: GameState): { n: number; s: GameState } => {
  let n = 0;
  for (let p = e(s).pending?.choice; p?.choice === "scryPlace"; p = e(s).pending?.choice) {
    n += p.revealed.length;
    s = scryKeep(game, s, e(s).piles.window);
  }
  return { n, s };
};

// ---------------------------------------------------------------------------
// Text

const tc = { game, combat: null } as const;
const byName = (name: string): CardDef => {
  const def = neutralCards.find((c) => c.name === name) ?? junkCards.find((c) => c.name === name);
  if (def === undefined) throw new Error(`no card ${name}`);
  return def;
};

describe("neutral cards: text as part 4 section 7 prints it", () => {
  it.each<[string, string, string]>([
    ["Needle Beer", "Deal 4 damage twice, plus once for each Drunk you have. Drink.", "Deal 5 damage twice, plus once for each Drunk you have. Drink."],
    ["Coffee Royale", "Gain 1 energy. Scry 3. Draw 1 card. Drink.", "Gain 1 energy. Scry 5. Draw 1 card. Drink."],
    ["Applejack", "Gain 7 Block. Drink.", "Gain 10 Block. Drink."],
    ["Rotgut", "Gain 2 energy. If your Drunk is 3 or more, gain 2 energy. Drink 2.", "Gain 3 energy. If your Drunk is 3 or more, gain 2 energy. Drink 2."],
    ["Black Coffee", "Draw 1 card, plus 1 for each Drunk you have. Your Drunk becomes 0. Exhaust.", "Costs 0. Draw 1 card, plus 1 for each Drunk you have. Your Drunk becomes 0. Exhaust."],
    ["Walk It Off", "Gain 8 Block.", "Gain 11 Block."],
    ["Brass Tacks", "Deal 10 damage. If this defeats the target, draw 1 card.", "Deal 13 damage. If this defeats the target, draw 1 card."],
    ["Off the Books", "Fill 1 on the optional step. Exhaust.", "Fill 1 on the optional step."],
    ["Fire Escape", "Gain 5 Block. Next turn, gain 5 Block.", "Gain 7 Block. Next turn, gain 7 Block."],
    ["Sacramental Wine", "Gain 1 energy. Fill 2. Drink. Exhaust.", "Gain 2 energy. Fill 2. Drink. Exhaust."],
    ["Absinthe", "Draw 3 cards. Drink 2.", "Draw 4 cards. Drink 2."],
    ["Burned Bridges", "Deal 4 damage, plus 4 for each card Exhausted this encounter.", "Deal 5 damage, plus 5 for each card Exhausted this encounter."],
    [
      "Clear Your Head",
      "Exhaust up to 2 cards from your hand. Gain energy equal to the number of cards Exhausted this encounter. Exhaust.",
      "Costs 0. Exhaust up to 2 cards from your hand. Gain energy equal to the number of cards Exhausted this encounter. Exhaust.",
    ],
    ["Lucky Break", "Draw 1 card.", "Draw 2 cards."],
    ["Beat Him to It", "Take 2 boxes off the rival's meter. Draw 2 cards.", "Take 3 boxes off the rival's meter. Draw 2 cards."],
    ["Closing In", "Deal 5 damage, plus 5 for each filled step.", "Deal 6 damage, plus 6 for each filled step."],
    ["Night Owl", "Draw 1 card. Spent: next turn, gain 1 energy.", "Draw 1 card. Spent: next turn, gain 1 energy and draw 1 card."],
    ["Crowd Control", "Gain 3 Block for each enemy on the board.", "Gain 4 Block for each enemy on the board."],
    ["Double Shift", "Your spend limit is 2 higher this turn. Exhaust.", "Costs 0. Your spend limit is 2 higher this turn. Exhaust."],
    ["Snap Judgment", "Gain energy equal to the number of cards you played this turn. Exhaust.", "Costs 0. Gain energy equal to the number of cards you played this turn. Exhaust."],
    ["Old Partner", "At the end of your turn, if you have 1 or more energy, Fill 1.", "Costs 1. At the end of your turn, if you have 1 or more energy, Fill 1."],
    ["Night Shift", "Draw 1 more card each turn. Your spend limit is 1 lower.", "Costs 0. Draw 1 more card each turn. Your spend limit is 1 lower."],
    // The doubled pool's (2026-12-19), written from cardText and upgradeText as they print (T4).
    ["Red Eye", "Scry 2, plus 1 for each Drunk you have. Drink.", "Scry 2, plus 1 for each Drunk you have. If your window holds 4 or more cards, gain 1 energy. Drink."],
    ["Gin Rickey", "Apply 3 Bleeding. Drink.", "Apply 3 Bleeding to all enemies. Drink."],
    ["Hot Toddy", "Gain 1 energy. Next turn, gain 8 Block. Drink.", "Gain 1 energy. Next turn, gain 8 Block, plus 4 for each Drunk you have. Drink."],
    ["Chaser", "Your spend limit is 1 higher this turn. Drink.", "Your spend limit is 1 higher this turn. If your Drunk is 3 or more, Fill 1. Drink."],
    ["Bender", "Deal 4 damage once, plus once for each Drink card you played this turn. Drink.", "Deal 6 damage once, plus once for each Drink card you played this turn. Drink."],
    ["Firewater", "Exhaust up to 2 cards from your hand. Gain 2 energy. Drink 2.", "Exhaust up to 2 cards from your hand. Gain 3 energy. Drink 2."],
    ["Last Call", "Gain 1 energy, plus 1 for each Drink card you played this turn. Drink. Exhaust.", "Gain 1 energy, plus 1 for each Drink card you played this turn. Drink."],
    ["Moonshine", "Gain energy equal to your Drunk. Draw 2 cards. Drink 2. Exhaust.", "Gain energy equal to your Drunk. Draw 3 cards. Drink 2. Exhaust."],
    ["Roundhouse", "Deal 6 damage to all enemies. Spent: gain 4 Block.", "Deal 6 damage to all enemies. Apply 1 Exposed to all enemies. Spent: gain 4 Block."],
    ["Burn the Letter", "Draw 3 cards. Exhaust.", "Draw 3 cards. Exhaust up to 1 card from your hand. Exhaust."],
    ["Clipping", "Put a card from your hand on top of your draw pile. Gain 5 Block.", "Put a card from your hand on top of your draw pile. Gain 5 Block. Spent: gain 8 Block."],
    ["Run For It", "Gain 12 Block. Exhaust.", "Gain 12 Block. Next turn, gain 6 Block. Exhaust."],
    ["Dig In", "Gain Block equal to your Block.", "Gain 5 Block. Gain Block equal to your Block."],
    ["The Hard Way", "Deal 8 damage. If this defeats the target, Exhaust up to 2 cards from your hand.", "Exhaust up to 2 cards from your hand. Deal 9 damage, plus 3 for each card Exhausted this encounter."],
    [
      "Settle the Score",
      "Exhaust up to 2 cards from your hand. Apply Bleeding equal to the number of cards Exhausted this encounter.",
      "Exhaust up to 2 cards from your hand. Apply Bleeding equal to the number of cards Exhausted this encounter to all enemies.",
    ],
    ["Clean Slate", "Exhaust up to 2 cards from your hand. Your spend limit is 1 higher this turn.", "Exhaust up to 2 cards from your hand. Draw 1 card. Your spend limit is 1 higher this turn."],
    ["Morning Edition", "Draw 1 card. Spent: Fill 1.", "Draw 1 card. Spent: Fill 1 and next turn, draw 1 card."],
    ["Forty Winks", "Gain 6 Block. Spent: your Drunk drops by 2.", "Gain 6 Block. Spent: your Drunk drops by 2 and you gain 6 Block."],
    ["Knock Down, Drag Out", "Deal 4 damage twice, plus once for each filled step.", "Deal 4 damage twice, plus once for each filled step. If this defeats the target, Fill 1."],
    ["On a Roll", "If you played 3 or more cards this turn, gain 1 energy and draw 2 cards.", "Draw 1 card. If you played 3 or more cards this turn, gain 1 energy and draw 2 cards."],
    [
      "Ricochet",
      "Gain 6 Block. Whenever an Attack card misses, apply 3 Bleeding to all enemies.",
      "Gain 6 Block. Apply 1 Shaken to all enemies. Whenever an Attack card misses, apply 3 Bleeding and 1 Shaken to all enemies.",
    ],
    ["Wade In", "Deal 4 damage to all enemies once, plus once for each enemy on the board.", "Deal 4 damage to all enemies twice, plus once for each enemy on the board."],
    [
      "Up in Smoke",
      "At the start of your turn, deal 2 damage to all enemies for each card Exhausted this encounter.",
      "Exhaust up to 3 cards from your hand. At the start of your turn, deal 2 damage to all enemies for each card Exhausted this encounter.",
    ],
    ["Big Score", "Your spend limit is 1 higher this encounter. Exhaust.", "Your spend limit is 1 higher this encounter. Draw 2 cards. Exhaust."],
    [
      "Desk Job",
      "Your spend limit is 1 lower. Whenever the Floor gives you a wild, next turn, draw 3 cards.",
      "Draw 1 card. Your spend limit is 1 lower. Whenever the Floor gives you a wild, next turn, draw 3 cards and gain 1 energy.",
    ],
  ])("%s", (name, text, upgraded) => {
    const def = byName(name);
    expect(cardText(tc, def, false)).toBe(text);
    expect(upgradeText(tc, def)).toBe(upgraded);
  });

  it("the section's 50 with its three samples: 18 common, 23 uncommon, 9 rare, 16 drinks, 59 symbols, 16 wild", () => {
    const all = neutralCards;
    expect(neutralCards).toHaveLength(50);
    const rarity = (r: string) => all.filter((c) => c.rarity === r).length;
    expect([rarity("common"), rarity("uncommon"), rarity("rare")]).toEqual([18, 23, 9]);
    expect(all.filter((c) => c.type !== "junk" && c.base.effect.some((op) => op.op === "drink")).map((c) => c.name).sort()).toEqual([
      "Absinthe", "Applejack", "Bathtub Gin", "Bender", "Bourbon", "Chaser", "Coffee Royale", "Firewater",
      "Gin Rickey", "Hot Toddy", "Last Call", "Moonshine", "Needle Beer", "Red Eye", "Rotgut", "Sacramental Wine",
    ]);
    const symbols = all.flatMap((c) => (c.type === "junk" ? [] : c.symbols));
    expect([symbols.length, symbols.filter((s) => s === "wild").length]).toEqual([59, 16]);
  });

  it("lint 3 over each of the doubled pool's drinks: one Drink on every face, of 1 or 2, and each is a drink card", () => {
    const drinks = ["red_eye", "gin_rickey", "hot_toddy", "chaser", "bender", "firewater", "last_call", "moonshine"];
    for (const id of drinks) {
      const c = neutralCards.find((x) => x.id === id)!;
      if (c.type === "junk") throw new Error(`${id} is Junk`);
      expect(c.archetype, id).toBe("drink");
      for (const f of [c.base, c.upgraded]) expect(f.effect.filter((op) => op.op === "drink").map((op) => (op.op === "drink" ? op.n : 0)), id).toSatisfy((ns: number[]) => ns.length === 1 && ns[0]! >= 1 && ns[0]! <= 2);
    }
  });
});

describe("neutral cards: content lints until the integrator registers them", () => {
  /** Every operation in an effect, `if` branches included; a delay's body is checked against the Spent: slot. */
  const opsIn = (effect: Effect, slot: keyof typeof OPS_ALLOWED_IN): string[] =>
    effect.flatMap((op): string[] => {
      const allowed: readonly string[] = OPS_ALLOWED_IN[slot];
      const own = allowed.includes(op.op) ? [] : [`${slot}: ${op.op}`];
      if (op.op === "if") return [...own, ...opsIn(op.then, slot), ...opsIn(op.else, slot)];
      if (op.op === "delay") return [...own, ...opsIn(op.effect, "spent")];
      return own;
    });

  it("every face uses only its slot's operations, has Drink at most once, and no Habit trigger feeds itself", () => {
    const bad: string[] = [];
    for (const c of neutralCards) {
      if (c.type === "junk") continue;
      for (const f of [c.base, c.upgraded]) {
        bad.push(...opsIn(f.effect, "card").map((b) => `${c.id} ${b}`));
        bad.push(...opsIn(f.spent ?? [], "spent").map((b) => `${c.id} ${b}`));
        if (f.effect.filter((op) => op.op === "drink").length > 1) bad.push(`${c.id} two Drinks`);
        if (c.type === "habit") {
          for (const tr of c.base.passives.triggers) {
            bad.push(...opsIn(tr.effect, "passive").map((b) => `${c.id} ${b}`));
            if (triggerFeedsItself(tr)) bad.push(`${c.id} feeds itself`);
          }
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("no id clashes with a card already in the content", () => {
    const existing = Object.keys(game.content.cards).filter((id) => !neutralCards.some((c) => c.id === id));
    expect(neutralCards.filter((c) => existing.includes(c.id)).map((c) => c.id)).toEqual([]);
    expect(Object.keys(game.content.cards).length).toBe(existing.length + neutralCards.length);
  });
});

describe("Junk: text as part 4 section 9 prints it", () => {
  it.each<[string, string]>([
    ["Bruise", "Leaves your deck when the encounter ends."],
    ["Hangover", "Can never be removed."],
    ["Chalked Palm", "Leaves your deck when the act's boss case closes."],
  ])("%s", (name, text) => {
    expect(cardText(tc, byName(name), false)).toBe(text);
  });
});

// ---------------------------------------------------------------------------
// Commons

describe("commons", () => {
  // 2026-12-06, BRIEF 5.10: the drunker, the more swings; the Drunk is read as the hits start, before its own Drink.
  it("Needle Beer sober hits 4 twice (5 upgraded), gains no energy and adds 1 Drunk; at Drunk 3 it hits 5 times", () => {
    const s = play(game, begin("n_post", ["needle_beer"]), 1, 1);
    expect([enemyHp(s, 1), e(s).player.energy, e(s).player.drunk]).toEqual([200 - 8, 3, 1]);
    expect(enemyHp(play(game, begin("n_post", [up("needle_beer")]), 1, 1), 1)).toBe(200 - 10);
    const drunk = play(game, setDrunk(begin("n_post", ["needle_beer"]), 3), 1, 1);
    expect([enemyHp(drunk, 1), e(drunk).player.drunk]).toEqual([200 - 20, 4]);
  });

  it("Needle Beer is an Attack, so Grit adds to every hit", () => {
    const s = play(game, edit(begin("n_post", ["needle_beer"]), (c) => void (e(c).player.statuses.grit = 2)), 1, 1);
    expect(enemyHp(s, 1)).toBe(200 - 12);
  });

  it("Coffee Royale gains 1 energy, scries 3 (5 upgraded), draws 1 card, then adds 1 Drunk once the scry is placed", () => {
    const s = play(game, begin("n_post", ["coffee_royale"]), 1);
    expect([e(s).player.energy, e(s).player.drunk]).toEqual([4, 0]);
    const after = scryAll(s);
    expect([after.n, e(after.s).player.drunk, e(after.s).piles.discard.length, handSize(after.s)]).toEqual([3, 1, 1 + 3, 4 + 1]);
    expect(scryAll(play(game, begin("n_post", [up("coffee_royale")]), 1)).n).toBe(5);
  });

  it("Applejack gains 7 Block (10 upgraded), gains no energy and adds 1 Drunk", () => {
    const s = play(game, begin("n_post", ["applejack"]), 1);
    expect([e(s).player.energy, e(s).player.block, e(s).player.drunk]).toEqual([3, 7, 1]);
    expect(e(play(game, begin("n_post", [up("applejack")]), 1)).player.block).toBe(10);
  });

  it("Rotgut gains 2 energy (3 upgraded), 2 more from Drunk 3, read before its own Drink 2; it cannot be played at Drunk 10 (rule 81)", () => {
    const fresh = play(game, begin("n_post", ["rotgut"]), 1);
    expect([e(fresh).player.energy, e(fresh).player.drunk]).toEqual([3 + 2, 2]);
    expect(e(play(game, setDrunk(begin("n_post", ["rotgut"]), 2), 1)).player.energy).toBe(3 + 2);
    expect(e(play(game, setDrunk(begin("n_post", ["rotgut"]), 3), 1)).player.energy).toBe(3 + 4);
    expect(e(play(game, setDrunk(begin("n_post", [up("rotgut")]), 6), 1)).player.energy).toBe(3 + 5);
    expect(accepted(game, setDrunk(begin("n_post", ["rotgut"]), 9), { t: "play", card: cardUid(1), target: null })).toBe(true);
    expect(accepted(game, setDrunk(begin("n_post", ["rotgut"]), 10), { t: "play", card: cardUid(1), target: null })).toBe(false);
  });

  // 2026-12-06, its new job (ruling 21): a card for each Drunk, read before it resets, and no bill next turn.
  it("Black Coffee draws 1 plus 1 a Drunk, then sets Drunk to 0, so the next turn reads nothing, and Exhausts; upgraded it costs 0", () => {
    const drunk = setDrunk(begin("n_post", ["black_coffee"]), 4);
    expect(next(drunk)?.drunk).toBe(4);
    const s = play(game, drunk, 1);
    expect([e(s).player.drunk, next(s), handSize(s), e(s).player.energy, e(s).piles.exhausted]).toEqual([0, null, 4 + 5, 2, [1]]);
    expect(e(s).piles.hand.some((h) => h.miss === true || h.dead === true)).toBe(false);
    const up1 = play(game, setDrunk(begin("n_post", [up("black_coffee")]), 4), 1);
    expect([e(up1).player.drunk, e(up1).player.energy, handSize(up1)]).toEqual([0, 3, 4 + 5]);
    expect(handSize(play(game, begin("n_post", ["black_coffee"]), 1))).toBe(4 + 1);
  });

  it("Walk It Off gains 8 Block (11 upgraded)", () => {
    expect(e(play(game, begin("n_post", ["walk_it_off"]), 1)).player.block).toBe(8);
    expect(e(play(game, begin("n_post", [up("walk_it_off")]), 1)).player.block).toBe(11);
  });

  it("Brass Tacks draws 1 card when its 8 damage defeats the target", () => {
    const s = play(game, begin("n_dummy", ["brass_tacks"]), 1, 1);
    expect([e(s).enemies.map((x) => x.uid), handSize(s)]).toEqual([[2], 4 + 1]);
  });

  it("Brass Tacks draws nothing when the target lives", () => {
    const s = play(game, begin("n_dummy", ["brass_tacks"]), 1, 2);
    expect([enemyHp(s, 2), handSize(s)]).toEqual([200 - 10, 4]);
  });

  it("Brass Tacks upgraded deals 13", () => {
    expect(enemyHp(play(game, begin("n_dummy", [up("brass_tacks")]), 1, 2), 2)).toBe(200 - 13);
  });

  it("Off the Books puts 1 wild on the optional step and Exhausts; upgraded, it puts 1 and goes to the discard pile, a wild to spend later", () => {
    const s = play(game, begin("n_opt", ["off_the_books"]), 1);
    expect(e(s).progress.optional).toMatchObject({ placed: 1, filled: false });
    expect(e(s).piles.exhausted).toEqual([1]);
    const u = play(game, begin("n_opt", [up("off_the_books")]), 1);
    expect(e(u).progress.optional).toMatchObject({ placed: 1, filled: false });
    expect([e(u).piles.exhausted, e(u).piles.discard]).toEqual([[], [1]]);
    expect(caseShape(u)).toEqual(["0/40"]);
  });

  it("Off the Books with no optional step puts nothing anywhere", () => {
    const s = play(game, begin("n_post", ["off_the_books"]), 1);
    expect([caseShape(s), e(s).piles.exhausted]).toEqual([["0/40"], [1]]);
  });

  it("Fire Escape gains 5 Block now and 5 more at the start of next turn, after the old Block is removed", () => {
    let s = play(game, begin("n_post", ["fire_escape"]), 1);
    expect(e(s).player.block).toBe(5);
    s = end(game, s);
    expect([e(s).turn, e(s).player.block, e(s).delayed]).toEqual([2, 5, []]);
    const u = end(game, play(game, begin("n_post", [up("fire_escape")]), 1));
    expect(e(u).player.block).toBe(7);
  });
});

// ---------------------------------------------------------------------------
// Uncommons

describe("uncommons", () => {
  // The maintainer's ruling 21 (2026-12-04): Drink 1, not 2 (its bill at the boss outweighed it).
  it("Sacramental Wine gains 1 energy (2 upgraded), Fills 2, adds 1 Drunk and Exhausts", () => {
    const s = play(game, begin("n_post", ["sacramental_wine"]), 1);
    expect([e(s).player.energy, caseShape(s), e(s).player.drunk, e(s).piles.exhausted]).toEqual([4, ["2/40"], 1, [1]]);
    expect(e(play(game, begin("n_post", [up("sacramental_wine")]), 1)).player.energy).toBe(5);
  });

  // 2026-12-04: a drink costs no spend; the next turn reads the Drunk it adds (rules 165-172).
  it("Sacramental Wine costs no spend at any Drunk, and the next turn reads its Drunk from 2 or 3 (rules 165-172)", () => {
    const from = (d: number) => play(game, setDrunk(begin("n_post", ["sacramental_wine"]), d), 1);
    expect([0, 1, 2, 3].map((d) => spendLimit(from(d)))).toEqual([2, 2, 2, 2]);
    expect([0, 1, 2, 3].map((d) => next(from(d))?.drunk ?? null)).toEqual([null, null, 3, 4]);
  });

  it("Absinthe draws 3 (4 upgraded) and adds 2 Drunk; it can be played until Drunk 10", () => {
    const s = play(game, begin("n_post", ["absinthe"]), 1);
    expect([handSize(s), e(s).player.drunk]).toEqual([4 + 3, 2]);
    expect(handSize(play(game, begin("n_post", [up("absinthe")]), 1))).toBe(4 + 4);
    expect(accepted(game, setDrunk(begin("n_post", ["absinthe"]), 9), { t: "play", card: cardUid(1), target: null })).toBe(true);
    expect(accepted(game, setDrunk(begin("n_post", ["absinthe"]), 10), { t: "play", card: cardUid(1), target: null })).toBe(false);
  });

  it("Burned Bridges deals 4 with nothing Exhausted, 4 + 4 each after Exhaust cards (5 + 5 upgraded)", () => {
    expect(enemyHp(play(game, begin("n_post", ["burned_bridges"]), 1, 1), 1)).toBe(200 - 4);
    const after = play(game, play(game, begin("n_post", ["off_the_books", "burned_bridges"]), 1), 2, 1);
    expect(enemyHp(after, 1)).toBe(200 - 8);
    const u = play(game, play(game, begin("n_post", ["off_the_books", up("burned_bridges")]), 1), 2, 1);
    expect(enemyHp(u, 1)).toBe(200 - 10);
  });

  it("Clear Your Head Exhausts up to 2 chosen cards, Junk included, then gains energy for every card Exhausted this encounter, the two just chosen counted", () => {
    let s = play(game, begin("n_post", ["off_the_books", "clear_your_head", "bruise", "n_lips"]), 1);
    s = play(game, s, 2);
    expect(e(s).pending?.choice).toEqual({ choice: "exhaustFromHand", remaining: 2 });
    s = act(game, s, { t: "chooseCard", card: cardUid(3) }).state;
    s = act(game, s, { t: "chooseCard", card: cardUid(4) }).state;
    expect(e(s).pending).toBeNull();
    // 3 energy - 1 cost + 3 Exhausted (Off the Books, Bruise, the lips card); then the card Exhausts itself.
    expect([e(s).player.energy, e(s).piles.exhausted]).toEqual([2 + 3, [1, 3, 4, 2]]);
  });

  it("Clear Your Head ended early with nothing chosen gains only for earlier Exhausts; upgraded it costs 0", () => {
    let s = play(game, begin("n_post", ["clear_your_head"]), 1);
    s = act(game, s, { t: "doneChoosing" }).state;
    expect([e(s).player.energy, e(s).piles.exhausted]).toEqual([2, [1]]);
    let u = play(game, begin("n_post", [up("clear_your_head"), "n_lips"]), 1);
    u = act(game, u, { t: "chooseCard", card: cardUid(2) }).state;
    u = act(game, u, { t: "doneChoosing" }).state;
    expect(e(u).player.energy).toBe(3 + 1);
  });

  it("Lucky Break draws 1 (2 upgraded)", () => {
    expect(handSize(play(game, begin("n_post", ["lucky_break"]), 1))).toBe(4 + 1);
    expect(handSize(play(game, begin("n_post", [up("lucky_break")]), 1))).toBe(4 + 2);
  });

  it("Lucky Break spent is two wilds: one spend fills a lips step and a key step", () => {
    const s = end(game, setHand(begin("n_lipskey", ["lucky_break"]), [1]), [1]);
    expect(caseShape(s)).toEqual(["done", "done", "0/40"]);
  });

  it("Beat Him to It takes 2 boxes off the rival's meter (3 upgraded), never below 0, and draws 2", () => {
    const meter3 = (s: GameState) => edit(s, (c) => Object.assign(e(c).progress.meter!, { filled: 3 }));
    const s = play(game, meter3(begin("n_rival", ["beat_him_to_it"])), 1);
    expect([e(s).progress.meter?.filled, handSize(s)]).toEqual([1, 4 + 2]);
    expect(e(play(game, meter3(begin("n_rival", [up("beat_him_to_it")])), 1)).progress.meter?.filled).toBe(0);
    expect(e(play(game, begin("n_rival", ["beat_him_to_it"]), 1)).progress.meter?.filled).toBe(0);
  });

  it("Beat Him to It with no rival still draws 2", () => {
    expect(handSize(play(game, begin("n_post", ["beat_him_to_it"]), 1))).toBe(4 + 2);
  });

  it("Closing In deals 5 plus 5 for each filled step (6 plus 6 upgraded)", () => {
    expect(enemyHp(play(game, begin("n_lips2", ["closing_in"]), 1, 1), 1)).toBe(200 - 5);
    // Turn 1 spends two lips cards onto the two lips steps; turn 2 draws Closing In.
    const twoFilled = (card: DeckEntry) => {
      const s = start(game, { case: "n_lips2", deck: ["n_lips", "n_lips", "n_book", "n_book", "n_book", card, ...pad] });
      return end(game, s, [1, 2]);
    };
    const s = twoFilled("closing_in");
    expect(caseShape(s)).toEqual(["done", "done", "0/40"]);
    expect(enemyHp(play(game, s, 6, 1), 1)).toBe(200 - 15);
    expect(enemyHp(play(game, twoFilled(up("closing_in")), 6, 1), 1)).toBe(200 - 18);
  });

  it("Night Owl played draws 1 and stores nothing", () => {
    const s = play(game, begin("n_post", ["night_owl"]), 1);
    expect([handSize(s), e(s).delayed]).toEqual([4 + 1, []]);
    expect(e(end(game, s)).player.energy).toBe(3);
  });

  it("Night Owl spent gives 1 energy at the start of next turn; upgraded, 1 energy and 1 card", () => {
    const s = end(game, begin("n_post", ["night_owl"]), [1]);
    expect([e(s).player.energy, handSize(s)]).toEqual([3 + 1, 5]);
    const u = end(game, begin("n_post", [up("night_owl")]), [1]);
    expect([e(u).player.energy, handSize(u)]).toEqual([3 + 1, 5 + 1]);
  });

  it("Crowd Control gains 3 Block for each enemy on the board (4 upgraded)", () => {
    expect(e(play(game, begin("n_three", ["crowd_control"]), 1)).player.block).toBe(9);
    expect(e(play(game, begin("n_post", ["crowd_control"]), 1)).player.block).toBe(3);
    expect(e(play(game, begin("n_three", [up("crowd_control")]), 1)).player.block).toBe(12);
  });
});

// ---------------------------------------------------------------------------
// Rares

describe("rares", () => {
  it("Double Shift raises this turn's spend limit by 2 and Exhausts; next turn it is back to 2", () => {
    let s = play(game, begin("n_post", ["double_shift", "n_lips", "n_key", "n_book", "n_book"]), 1);
    expect([spendLimit(s), widestSpend(s), e(s).piles.exhausted, e(s).player.energy]).toEqual([4, 4, [1], 2]);
    s = end(game, s);
    expect(spendLimit(s)).toBe(2);
    expect(e(play(game, begin("n_post", [up("double_shift")]), 1)).player.energy).toBe(3);
  });

  it("Snap Judgment gains energy equal to the cards played before it this turn, never itself", () => {
    expect(e(play(game, begin("n_post", ["snap_judgment"]), 1)).player.energy).toBe(3 - 1);
    const s = play(game, play(game, play(game, begin("n_post", ["n_book", "n_book", "snap_judgment"]), 1), 2), 3);
    expect([e(s).player.energy, e(s).piles.exhausted]).toEqual([3 - 1 + 2, [3]]);
    const u = play(game, play(game, play(game, begin("n_post", ["n_book", "n_book", up("snap_judgment")]), 1), 2), 3);
    expect(e(u).player.energy).toBe(3 + 2);
  });

  it("Old Partner Fills 1 at the end of each turn you end with energy, and stays in play", () => {
    let s = play(game, begin("n_post", ["old_partner"]), 1);
    expect(e(s).player.energy).toBe(1);
    s = end(game, s);
    expect(caseShape(s)).toEqual(["1/40"]);
    s = end(game, s);
    expect(caseShape(s)).toEqual(["2/40"]);
  });

  it("Old Partner Fills nothing at the end of a turn with 0 energy", () => {
    const s = end(game, play(game, play(game, begin("n_post", ["old_partner", "n_one"]), 1), 2));
    expect(caseShape(s)).toEqual(["0/40"]);
  });

  it("Old Partner's wild is placed with the turn's spends, so a spent lips card still takes its lips step", () => {
    const s = end(game, play(game, setHand(begin("n_lipskey", ["old_partner", "n_lips"]), [1, 2]), 1), [2]);
    expect(caseShape(s)).toEqual(["done", "done", "0/40"]);
  });

  it("Old Partner upgraded costs 1", () => {
    expect(e(play(game, begin("n_post", [up("old_partner")]), 1)).player.energy).toBe(2);
  });

  it("Night Shift draws 1 more card each turn and lowers the spend limit by 1 while in play", () => {
    let s = play(game, begin("n_post", ["night_shift", "n_lips", "n_key", "n_book", "n_book"]), 1);
    expect([spendLimit(s), widestSpend(s), e(s).player.energy]).toEqual([1, 1, 2]);
    s = end(game, s);
    expect([handSize(s), spendLimit(s)]).toEqual([6, 1]);
    expect(e(play(game, begin("n_post", [up("night_shift")]), 1)).player.energy).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// Junk

describe("Junk", () => {
  const junkUids = (s: GameState, card: string) => Object.values(s.run.deck).filter((c) => c!.card === card).map((c) => c!.uid);

  it("Junk cannot be played or spent (rule 9)", () => {
    for (const card of ["bruise", "hangover", "chalked_palm"]) {
      const s = setEnergy(begin("n_post", [card]), 3);
      expect(accepted(game, s, { t: "play", card: cardUid(1), target: null })).toBe(false);
      expect(accepted(game, s, spendAction([cardUid(1)]))).toBe(false);
    }
  });

  it("Bruise leaves the deck when the encounter ends", () => {
    let s = end(game, begin("n_rags", ["n_lips"]));
    const bruise = junkUids(s, "bruise");
    expect(bruise).toHaveLength(1);
    expect(e(s).piles.discard).toContain(bruise[0]);
    s = end(game, setHand(s, [1]), [1]);
    expect(s.screen.screen).not.toBe("encounter");
    expect(junkUids(s, "bruise")).toEqual([]);
  });

  it("Chalked Palm stays in the deck past the encounter, kept until the act's boss case closes", () => {
    let s = end(game, begin("n_chalk", ["n_lips"]));
    s = end(game, setHand(s, [1]), [1]);
    expect(s.screen.screen).not.toBe("encounter");
    const palm = junkUids(s, "chalked_palm");
    expect(palm.map((uid) => s.run.deck[uid]!.lifetime)).toEqual(["act"]);
  });

  it("Hangover in the starting deck is kept for the whole run", () => {
    const s = begin("n_post", ["hangover"]);
    expect(s.run.deck[cardUid(1)]!.lifetime).toBe("run");
  });
});

// ---------------------------------------------------------------------------
// The doubled pool's (2026-12-19): each card's effect, and what its upgrade changes.

const me = (s: GameState) => e(s).player;
const status = (s: GameState, uid: number, st: "exposed" | "shaken" | "bleeding") => e(s).enemies.find((x) => x.uid === uid)?.statuses[st] ?? 0;
const withBlock = (s: GameState, n: number) => edit(s, (c) => void (e(c).player.block = n));
const choose = (s: GameState, ...uids: number[]) => uids.reduce((x, u) => act(game, x, { t: "chooseCard", card: cardUid(u) }).state, s);
const done = (s: GameState) => act(game, s, { t: "doneChoosing" }).state;
/** Every hit the play deals, in order, as the events show them. */
const hitsOf = (s: GameState, card: number, target: number | null) =>
  flatEvents(act(game, s, { t: "play", card: cardUid(card), target: target === null ? null : enemyUid(target) }).events)
    .filter((x) => x.e === "hit")
    .map((x) => [(x["target"] as { uid: number }).uid, x["amount"] as number]);

describe("the doubled pool's drinks", () => {
  it("Red Eye scries 2, plus 1 for each Drunk you have, read before its own Drink", () => {
    for (const [d, n] of [[0, 2], [2, 4], [4, 6]] as const) {
      const s = play(game, setDrunk(begin("n_post", ["red_eye"]), d), 1);
      const after = scryAll(s);
      expect([after.n, me(after.s).drunk, me(after.s).energy], `Drunk ${d}`).toEqual([n, d + 1, 3]);
    }
  });

  it("Red Eye upgraded gains 1 energy once the scry leaves 4 or more cards in your window", () => {
    const keepAll = (d: number, u: boolean) => {
      const s = play(game, setDrunk(begin("n_post", [u ? up("red_eye") : "red_eye"]), d), 1);
      return scryKeep(game, s, scryShows(s));
    };
    expect([e(keepAll(2, true)).piles.window.length, me(keepAll(2, true)).energy]).toEqual([4, 4]);
    expect([e(keepAll(1, true)).piles.window.length, me(keepAll(1, true)).energy]).toEqual([3, 3]);
    expect([e(keepAll(0, true)).piles.window.length, me(keepAll(0, true)).energy]).toEqual([2, 3]);
    expect(me(keepAll(2, false)).energy).toBe(3);
  });

  it("Gin Rickey applies 3 Bleeding to the target and adds 1 Drunk; upgraded, to every enemy", () => {
    const s = play(game, begin("n_posts", ["gin_rickey"]), 1, 2);
    expect([status(s, 1, "bleeding"), status(s, 2, "bleeding"), me(s).drunk, me(s).energy]).toEqual([0, 3, 1, 3]);
    const u = play(game, begin("n_posts", [up("gin_rickey")]), 1);
    expect([status(u, 1, "bleeding"), status(u, 2, "bleeding")]).toEqual([3, 3]);
  });

  it("Hot Toddy gains 1 energy now and 8 Block as the next turn starts; upgraded, 4 more for each Drunk read then", () => {
    let s = play(game, begin("n_post", ["hot_toddy"]), 1);
    expect([me(s).energy, me(s).block, me(s).drunk]).toEqual([4, 0, 1]);
    s = end(game, s);
    expect([e(s).turn, me(s).block]).toEqual([2, 8]);
    // From Drunk 3 its Drink makes 4, which drops to 3 as the next turn starts, before the stored Block is read (rule 13).
    const u = end(game, play(game, setDrunk(begin("n_post", [up("hot_toddy")]), 3), 1));
    expect([me(u).drunk, me(u).block]).toEqual([3, 8 + 4 * 3]);
    expect(me(end(game, play(game, begin("n_post", [up("hot_toddy")]), 1))).block).toBe(8);
  });

  it("Chaser raises this turn's spend limit by 1 and adds 1 Drunk; next turn the limit is back", () => {
    let s = play(game, begin("n_post", ["chaser", "n_lips", "n_key", "n_book", "n_book"]), 1);
    expect([spendLimit(s), widestSpend(s), me(s).drunk, me(s).energy]).toEqual([3, 3, 1, 3]);
    s = end(game, s);
    expect(spendLimit(s)).toBe(2);
  });

  it("Chaser upgraded Fills 1 when your Drunk is 3 or more before its own Drink", () => {
    expect(caseShape(play(game, setDrunk(begin("n_post", [up("chaser")]), 3), 1))).toEqual(["1/40"]);
    expect(caseShape(play(game, setDrunk(begin("n_post", [up("chaser")]), 2), 1))).toEqual(["0/40"]);
    expect(caseShape(play(game, setDrunk(begin("n_post", ["chaser"]), 3), 1))).toEqual(["0/40"]);
  });

  // The doubled pool's review (2026-12-20): upgraded it was 4 twice plus once a Drink card, Needle Beer from sober.
  it("Bender hits 4 once, plus once for each Drink card played before it this turn, never itself; upgraded, 6 a hit", () => {
    expect(hitsOf(begin("n_post", ["bender"]), 1, 1)).toEqual([[1, 4]]);
    // A card played before it that is not a Drink card adds no hit.
    expect(hitsOf(play(game, begin("n_post", ["n_book", "bender"]), 1), 2, 1)).toEqual([[1, 4]]);
    const afterTwo = play(game, play(game, begin("n_post", ["bourbon", "applejack", "bender"]), 1), 2);
    expect(hitsOf(afterTwo, 3, 1)).toEqual([[1, 4], [1, 4], [1, 4]]);
    expect(hitsOf(begin("n_post", [up("bender")]), 1, 1)).toEqual([[1, 6]]);
    const upAfterOne = play(game, begin("n_post", ["bourbon", up("bender")]), 1);
    expect(hitsOf(upAfterOne, 2, 1)).toEqual([[1, 6], [1, 6]]);
  });

  it("Bender's later hits land on the next enemy once its target is down (F0), each with Grit", () => {
    const s = edit(play(game, play(game, begin("n_dummy", ["bourbon", "applejack", "bender"]), 1), 2), (c) => void (e(c).player.statuses.grit = 1));
    expect(hitsOf(s, 3, 1)).toEqual([[1, 5], [2, 5], [2, 5]]);
  });

  // The doubled pool's review (2026-12-20): upgraded it was Drink 1, a Drunk fewer for the payoffs this pool added.
  it("Firewater Exhausts up to 2 chosen cards, gains 2 energy and adds 2 Drunk; upgraded, 3 energy and still 2 Drunk", () => {
    let s = play(game, begin("n_post", ["firewater", "n_lips", "n_key"]), 1);
    expect(e(s).pending?.choice).toEqual({ choice: "exhaustFromHand", remaining: 2 });
    s = choose(s, 2, 3);
    expect([e(s).pending, e(s).piles.exhausted, me(s).energy, me(s).drunk]).toEqual([null, [2, 3], 5, 2]);
    const u = choose(play(game, begin("n_post", [up("firewater"), "n_lips", "n_key"]), 1), 2, 3);
    expect([e(u).pending, e(u).piles.exhausted, me(u).energy, me(u).drunk]).toEqual([null, [2, 3], 6, 2]);
    const none = done(play(game, begin("n_post", [up("firewater")]), 1));
    expect([e(none).piles.exhausted, me(none).energy, me(none).drunk]).toEqual([[], 6, 2]);
  });

  it("Last Call gains 1 energy, plus 1 for each Drink card played before it this turn, and Exhausts; upgraded, it stays", () => {
    const alone = play(game, begin("n_post", ["last_call"]), 1);
    expect([me(alone).energy, me(alone).drunk, e(alone).piles.exhausted]).toEqual([4, 1, [1]]);
    // A card played before it that is not a Drink card adds nothing.
    expect(me(play(game, play(game, begin("n_post", ["n_book", "last_call"]), 1), 2)).energy).toBe(4);
    const third = play(game, play(game, play(game, begin("n_post", ["bourbon", "applejack", "last_call"]), 1), 2), 3);
    expect([me(third).energy, me(third).drunk]).toEqual([3 + 2 + 3, 3]);
    const u = play(game, begin("n_post", [up("last_call")]), 1);
    expect([e(u).piles.exhausted, e(u).piles.discard, me(u).energy]).toEqual([[], [1], 4]);
    // Upgraded, still 1 more for each Drink card played before it: Bourbon's 2, then 1 plus 1.
    const second = play(game, play(game, begin("n_post", ["bourbon", up("last_call")]), 1), 2);
    expect([me(second).energy, me(second).drunk, e(second).piles.exhausted]).toEqual([3 + 2 + 2, 2, []]);
  });

  // The doubled pool's review (2026-12-20): upgraded it was Drink 1, a Drunk fewer for its own energy and the payoffs.
  it("Moonshine gains energy equal to your Drunk before its own Drink 2, draws 2 and Exhausts; upgraded, draws 3", () => {
    const s = play(game, setDrunk(begin("n_post", ["moonshine"]), 4), 1);
    expect([me(s).energy, handSize(s), me(s).drunk, e(s).piles.exhausted]).toEqual([3 + 4, 4 + 2, 6, [1]]);
    expect(me(play(game, begin("n_post", ["moonshine"]), 1)).energy).toBe(3);
    const u = play(game, setDrunk(begin("n_post", [up("moonshine")]), 4), 1);
    expect([me(u).energy, handSize(u), me(u).drunk, e(u).piles.exhausted]).toEqual([7, 4 + 3, 6, [1]]);
  });
});

describe("the doubled pool's other neutral cards", () => {
  it("Roundhouse deals 6 to every enemy; upgraded, then 1 Exposed on every enemy left", () => {
    const s = play(game, begin("n_three", ["roundhouse"]), 1);
    expect([e(s).enemies.map((x) => x.uid as number), enemyHp(s, 3), status(s, 3, "exposed"), me(s).energy]).toEqual([[3], 194, 0, 2]);
    const u = play(game, begin("n_three", [up("roundhouse")]), 1);
    expect([e(u).enemies.map((x) => x.uid as number), enemyHp(u, 3), status(u, 3, "exposed")]).toEqual([[3], 194, 1]);
  });

  it.each([false, true])("Roundhouse (upgraded %s) spent gains 4 Block, which takes 4 of the Hitter's 10", (u) => {
    const spent = end(game, begin("n_hitter", [u ? up("roundhouse") : "roundhouse"]), [1]);
    const other = end(game, begin("n_hitter", [u ? up("roundhouse") : "roundhouse"]), [2]);
    expect([spent.run.hp, other.run.hp]).toEqual([70 - 10 + 4, 70 - 10]);
  });

  it("Burn the Letter draws 3 and Exhausts itself, one more for the count of cards Exhausted", () => {
    const s = play(game, begin("n_post", ["burn_the_letter"]), 1);
    expect([handSize(s), me(s).energy, e(s).piles.exhausted, e(s).pending]).toEqual([4 + 3, 2, [1], null]);
  });

  it("Burn the Letter upgraded Exhausts up to 1 card from your hand after its draw, then itself", () => {
    let u = play(game, begin("n_post", [up("burn_the_letter"), "bruise"]), 1);
    expect([handSize(u), e(u).pending?.choice]).toEqual([4 + 3, { choice: "exhaustFromHand", remaining: 1 }]);
    u = choose(u, 2);
    expect([handSize(u), e(u).piles.exhausted, e(u).pending]).toEqual([4 + 2, [2, 1], null]);
  });

  it("Clipping puts a chosen card on top of your draw pile, which the next turn draws, and gains 5 Block for no energy", () => {
    let s = play(game, begin("n_post", ["clipping", "n_lips"]), 1);
    expect(e(s).pending?.choice).toEqual({ choice: "topdeck", remaining: 1 });
    s = choose(s, 2);
    expect([e(s).piles.window[0], me(s).block, me(s).energy, e(s).piles.hand.some((h) => h.uid === 2)]).toEqual([2, 5, 3, false]);
    s = end(game, s);
    expect(e(s).piles.hand.some((h) => h.uid === 2)).toBe(true);
  });

  it("Clipping upgraded spent gains 8 Block, which takes 8 of the Hitter's 10; the base spent gains none", () => {
    expect(end(game, begin("n_hitter", [up("clipping")]), [1]).run.hp).toBe(70 - 10 + 8);
    expect(end(game, begin("n_hitter", ["clipping"]), [1]).run.hp).toBe(70 - 10);
  });

  it("Run For It gains 12 Block and Exhausts itself; upgraded, 6 Block more as the next turn starts", () => {
    const s = play(game, begin("n_post", ["run_for_it"]), 1);
    expect([me(s).block, me(s).energy, e(s).piles.exhausted]).toEqual([12, 2, [1]]);
    expect(me(end(game, s)).block).toBe(0);
    const u = end(game, play(game, begin("n_post", [up("run_for_it")]), 1));
    expect([e(u).turn, me(u).block, e(u).piles.exhausted]).toEqual([2, 6, [1]]);
  });

  it("Dig In doubles your Block; upgraded, it gains 5 first and then doubles", () => {
    expect([0, 7].map((b) => me(play(game, withBlock(begin("n_post", ["dig_in"]), b), 1)).block)).toEqual([0, 14]);
    expect([0, 7].map((b) => me(play(game, withBlock(begin("n_post", [up("dig_in")]), b), 1)).block)).toEqual([10, 24]);
  });

  it("The Hard Way: a kill pauses for up to 2 cards to Exhaust, and the play finishes once they are chosen (a pause inside 'If this defeats the target')", () => {
    let s = play(game, begin("n_dummy", ["the_hard_way", "n_lips", "n_key", "snap_judgment"]), 1, 1);
    expect([e(s).enemies.map((x) => x.uid as number), e(s).pending?.choice]).toEqual([[2], { choice: "exhaustFromHand", remaining: 2 }]);
    s = choose(s, 2, 3);
    expect([e(s).pending, e(s).piles.resolving, e(s).piles.exhausted, e(s).piles.discard, me(s).energy]).toEqual([null, null, [2, 3], [1], 2]);
    // The play has finished (V2): Snap Judgment counts it.
    expect(me(play(game, s, 4)).energy).toBe(2 - 1 + 1);
  });

  it("The Hard Way: ended early with nothing chosen, the play still finishes; a target that lives asks for nothing", () => {
    const early = done(play(game, begin("n_dummy", ["the_hard_way", "n_lips"]), 1, 1));
    expect([e(early).pending, e(early).piles.resolving, e(early).piles.exhausted, e(early).piles.discard]).toEqual([null, null, [], [1]]);
    const lives = play(game, begin("n_dummy", ["the_hard_way", "n_lips"]), 1, 2);
    expect([enemyHp(lives, 2), e(lives).pending, e(lives).piles.discard]).toEqual([192, null, [1]]);
  });

  it("The Hard Way upgraded Exhausts up to 2 first, then deals 9 plus 3 for each card Exhausted this encounter, earlier ones counted", () => {
    const u = choose(play(game, begin("n_post", [up("the_hard_way"), "n_lips", "n_key"]), 1, 1), 2, 3);
    expect([enemyHp(u, 1), e(u).piles.exhausted]).toEqual([200 - 15, [2, 3]]);
    const earlier = play(game, begin("n_post", ["run_for_it", up("the_hard_way"), "n_lips"]), 1);
    expect(enemyHp(done(play(game, earlier, 2, 1)), 1)).toBe(200 - 12);
  });

  it("Settle the Score Exhausts up to 2, then applies Bleeding equal to the cards Exhausted this encounter to the target; upgraded, to every enemy", () => {
    const s = choose(play(game, begin("n_posts", ["settle_the_score", "n_lips", "bruise"]), 1, 2), 2, 3);
    expect([status(s, 1, "bleeding"), status(s, 2, "bleeding"), e(s).piles.exhausted]).toEqual([0, 2, [2, 3]]);
    const earlier = done(play(game, play(game, begin("n_posts", ["run_for_it", "settle_the_score"]), 1), 2, 1));
    expect(status(earlier, 1, "bleeding")).toBe(1);
    const u = done(choose(play(game, begin("n_posts", [up("settle_the_score"), "n_lips"]), 1), 2));
    expect([status(u, 1, "bleeding"), status(u, 2, "bleeding")]).toEqual([1, 1]);
  });

  it("Clean Slate Exhausts up to 2 and raises this turn's spend limit by 1, for no energy; upgraded, it draws 1 between", () => {
    const s = choose(play(game, begin("n_post", ["clean_slate", "bruise", "n_lips", "n_key", "n_book"]), 1), 2);
    const afterOne = done(s);
    expect([spendLimit(afterOne), widestSpend(afterOne), e(afterOne).piles.exhausted, me(afterOne).energy, handSize(afterOne)]).toEqual([3, 3, [2], 3, 3]);
    const u = done(choose(play(game, begin("n_post", [up("clean_slate"), "bruise"]), 1), 2));
    expect([spendLimit(u), handSize(u)]).toEqual([3, 3 + 1]);
  });

  it("Morning Edition played draws 1; spent it Fills 1 beside its own symbol", () => {
    const s = play(game, begin("n_post", ["morning_edition"]), 1);
    expect([handSize(s), me(s).energy, caseShape(s)]).toEqual([4 + 1, 2, ["0/40"]]);
    const spent = end(game, begin("n_post", ["morning_edition"]), [1]);
    const plain = end(game, begin("n_post", ["morning_edition"]), [2]);
    expect([caseShape(spent), caseShape(plain), handSize(spent)]).toEqual([["2/40"], ["1/40"], 5]);
  });

  it("Morning Edition upgraded spent Fills 1 and draws 1 more card as the next turn starts", () => {
    const u = end(game, begin("n_post", [up("morning_edition")]), [1]);
    expect([caseShape(u), handSize(u)]).toEqual([["2/40"], 5 + 1]);
  });

  it("Forty Winks played gains 6 Block; spent, the Drunk the next turn reads is 2 lower", () => {
    expect(me(play(game, begin("n_post", ["forty_winks"]), 1)).block).toBe(6);
    const drunk = (spend: number) => end(game, setDrunk(begin("n_post", ["forty_winks"]), 5), [spend]);
    // Read as the turn starts, then down 1 (rule 13): 5 reads 5 and drops to 4; spent, 3 reads 3 and drops to 2.
    expect([me(drunk(2)).drunk, me(drunk(1)).drunk]).toEqual([4, 2]);
    expect(me(end(game, setDrunk(begin("n_post", ["forty_winks"]), 1), [1])).drunk).toBe(0);
  });

  it("Forty Winks upgraded spent gains 6 Block as well, which takes the Biter's 3", () => {
    expect(end(game, begin("n_biter", [up("forty_winks")]), [1]).run.hp).toBe(70);
    expect(end(game, begin("n_biter", ["forty_winks"]), [1]).run.hp).toBe(67);
  });

  it("Knock Down, Drag Out hits 4 twice, plus once for each filled step", () => {
    expect(hitsOf(begin("n_post", ["knock_down_drag_out"]), 1, 1)).toEqual([[1, 4], [1, 4]]);
    const twoFilled = start(game, { case: "n_lips2", deck: ["n_lips", "n_lips", "n_book", "n_book", "n_book", "knock_down_drag_out", ...pad] });
    const s = end(game, twoFilled, [1, 2]);
    expect(caseShape(s)).toEqual(["done", "done", "0/40"]);
    expect(hitsOf(s, 6, 1)).toEqual([[1, 4], [1, 4], [1, 4], [1, 4]]);
  });

  it("Knock Down, Drag Out upgraded Fills 1 when it defeats the target, its later hits landing on the next enemy (F0)", () => {
    const u = play(game, begin("n_dummy", [up("knock_down_drag_out")]), 1, 1);
    expect([e(u).enemies.map((x) => x.uid as number), caseShape(u)]).toEqual([[2], ["1/40"]]);
    const base = play(game, begin("n_dummy", ["knock_down_drag_out"]), 1, 1);
    expect([e(base).enemies.map((x) => x.uid as number), caseShape(base)]).toEqual([[2], ["0/40"]]);
    expect(caseShape(play(game, begin("n_dummy", [up("knock_down_drag_out")]), 1, 2))).toEqual(["0/40"]);
  });

  it("On a Roll gains 1 energy and draws 2 once you played 3 or more cards this turn, and nothing before", () => {
    const alone = play(game, begin("n_post", ["on_a_roll"]), 1);
    expect([me(alone).energy, handSize(alone)]).toEqual([2, 4]);
    // Two cards played before it are not 3.
    const afterTwo = play(game, play(game, play(game, begin("n_post", ["n_book", "n_book", "on_a_roll"]), 1), 2), 3);
    expect([me(afterTwo).energy, handSize(afterTwo)]).toEqual([3 - 1, 5 - 3]);
    const third = play(game, play(game, play(game, begin("n_post", ["n_book", "n_book", "n_book", "on_a_roll"]), 1), 2), 3);
    const fourth = play(game, third, 4);
    expect([me(fourth).energy, handSize(fourth)]).toEqual([3 - 1 + 1, 1 + 2]);
  });

  it("On a Roll upgraded draws 1 first, whatever was played", () => {
    const u = play(game, begin("n_post", [up("on_a_roll")]), 1);
    expect([me(u).energy, handSize(u)]).toEqual([2, 4 + 1]);
  });

  it("Ricochet gains 6 Block as it lands, and an Attack card that misses then applies 3 Bleeding to every enemy", () => {
    let s = play(game, begin("n_posts", ["ricochet", "n_jab", "n_jab"]), 1);
    expect([e(s).piles.habits, me(s).block, status(s, 1, "shaken")]).toEqual([[1], 6, 0]);
    s = edit(s, (c) => void (e(c).piles.hand.find((h) => h.uid === 2)!.miss = true));
    s = play(game, s, 2, 1);
    expect([enemyHp(s, 1), status(s, 1, "bleeding"), status(s, 2, "bleeding")]).toEqual([200, 3, 3]);
    // A hit is no miss.
    s = play(game, s, 3, 1);
    expect([enemyHp(s, 1), status(s, 1, "bleeding"), status(s, 2, "bleeding")]).toEqual([197, 3, 3]);
  });

  it("Ricochet upgraded applies 1 Shaken to every enemy as it lands, and a miss applies 1 Shaken with the 3 Bleeding", () => {
    let u = play(game, begin("n_posts", [up("ricochet"), "n_jab"]), 1);
    expect([me(u).block, status(u, 1, "shaken"), status(u, 2, "shaken")]).toEqual([6, 1, 1]);
    u = play(game, edit(u, (c) => void (e(c).piles.hand.find((h) => h.uid === 2)!.miss = true)), 2, 1);
    expect([status(u, 1, "bleeding"), status(u, 2, "bleeding"), status(u, 1, "shaken"), status(u, 2, "shaken")]).toEqual([3, 3, 2, 2]);
  });

  it("Wade In hits every enemy 4, once plus once for each enemy on the board as it starts; upgraded, twice plus", () => {
    expect(enemyHp(play(game, begin("n_post", ["wade_in"]), 1), 1)).toBe(200 - 8);
    const s = play(game, begin("n_three", ["wade_in"]), 1);
    expect([e(s).enemies.map((x) => x.uid as number), enemyHp(s, 3)]).toEqual([[3], 200 - 16]);
    expect(enemyHp(play(game, begin("n_post", [up("wade_in")]), 1), 1)).toBe(200 - 12);
    expect(enemyHp(play(game, begin("n_three", [up("wade_in")]), 1), 3)).toBe(200 - 20);
  });

  it("Up in Smoke deals 2 to every enemy at the start of each turn for each card Exhausted this encounter", () => {
    let s = play(game, play(game, begin("n_posts", ["up_in_smoke", "run_for_it"]), 1), 2);
    expect([e(s).piles.habits, e(s).piles.exhausted, enemyHp(s, 1)]).toEqual([[1], [2], 200]);
    s = end(game, s);
    expect([enemyHp(s, 1), enemyHp(s, 2)]).toEqual([198, 198]);
    s = end(game, edit(s, (c) => void e(c).piles.exhausted.push(...([3, 4] as never[]))));
    expect([enemyHp(s, 1), enemyHp(s, 2)]).toEqual([198 - 6, 198 - 6]);
  });

  it("Up in Smoke upgraded Exhausts up to 3 cards as it lands, and those count from the next turn", () => {
    let u = play(game, begin("n_posts", [up("up_in_smoke"), "n_lips", "n_key", "bruise"]), 1);
    expect(e(u).pending?.choice).toEqual({ choice: "exhaustFromHand", remaining: 3 });
    u = choose(u, 2, 3, 4);
    expect([e(u).piles.habits, e(u).piles.exhausted, enemyHp(u, 1)]).toEqual([[1], [2, 3, 4], 200]);
    u = end(game, u);
    expect([enemyHp(u, 1), enemyHp(u, 2)]).toEqual([194, 194]);
  });

  it("Big Score raises your spend limit by 1 for the encounter and Exhausts; upgraded, it draws 2 as well", () => {
    let s = play(game, begin("n_post", ["big_score", "n_lips", "n_key", "n_book", "n_book"]), 1);
    expect([spendLimit(s), widestSpend(s), e(s).piles.exhausted, me(s).energy, handSize(s)]).toEqual([3, 3, [1], 1, 4]);
    s = end(game, s);
    expect(spendLimit(s)).toBe(3);
    const u = play(game, begin("n_post", [up("big_score")]), 1);
    expect([spendLimit(u), handSize(u), e(u).piles.exhausted]).toEqual([3, 4 + 2, [1]]);
  });

  it("Desk Job lowers your spend limit to 1, so one spent card that places nothing brings the Floor's wild, and 3 more cards next turn", () => {
    let s = play(game, begin("n_books", ["desk_job", "n_lips"]), 1);
    expect([e(s).piles.habits, spendLimit(s), widestSpend(s), handSize(s)]).toEqual([[1], 1, 1, 4]);
    s = end(game, s, [2]);
    expect([caseShape(s), handSize(s), me(s).energy]).toEqual([["1/40"], 5 + 3, 3]);
    // Without it one spent card is no Floor (rule 29).
    expect(caseShape(end(game, begin("n_books", ["n_lips"]), [1]))).toEqual(["0/40"]);
  });

  it("Desk Job upgraded draws 1 as it lands, and the Floor's next turn gains 1 energy with the 3 cards", () => {
    let u = play(game, begin("n_books", [up("desk_job"), "n_lips"]), 1);
    expect([spendLimit(u), handSize(u), me(u).energy]).toEqual([1, 4 + 1, 2]);
    u = end(game, u, [2]);
    expect([caseShape(u), handSize(u), me(u).energy]).toEqual([["1/40"], 5 + 3, 3 + 1]);
  });
});
