// Bible part 4 sections 2 and 4: every Legwork and Fixer reward card not
// already among part 1's samples. Each card's text is rendered from its data
// and compared with the bible's, and each is played through the real `step`
// with exact amounts, targets and timing, base and upgraded, every branch.

import { describe, expect, it } from "vitest";
import type { CardDef, CardFace, Content, Effect, GameState } from "@yard/core";
import { cardDef, cardId, cardText, cardUid, legalActions, loopOf, OPS_ALLOWED_IN, parseSpendPayload, spendAction, triggerFeedsItself, upgradeText } from "@yard/core";
import { fixerCards } from "../src/cards/fixer.ts";
import { legworkCards } from "../src/cards/legwork.ts";
import { act, caseOf, notSample, caseShape, DUMMY, edit, enc, end, flatEvents, gameWith, play, POST, scryKeep, scryKeepAll, scryShows, setHand, start, symbolsGoal } from "./verify/helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const arena = caseOf("lf_arena", { enemies: [POST, POST], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });
/** The doubled pool's kill tests: enemy 1 has 5 HP, enemy 2 200; neither acts. */
const dummyFirst = caseOf("lf_dummy", { enemies: [DUMMY, POST], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });
const g = gameWith({ cards: [...legworkCards, ...fixerCards], cases: [arena, dummyFirst] });
const tc = { game: g, combat: null } as const;

/** Plain cards: no card of these shares a symbol with the next, so nothing is Paired unless a test says so. */
const FILLER = ["jab", "snoop", "jab", "sweet_talk", "duck", "jab", "snoop", "jab", "sweet_talk", "duck", "jab", "snoop", "jab", "duck", "jab"];

/** The card under test is uid 1, with the fillers behind it; enemies 1 and 2 have 200 HP and never act. */
const withCard = (card: string, upgraded = false, deck: string[] = FILLER): GameState =>
  start(g, { case: "lf_arena", deck: [{ card, upgraded }, ...deck] });

const p = (s: GameState) => enc(s).player;
const hp = (s: GameState, uid: number) => enc(s).enemies.find((e) => e.uid === uid)!.hp;
const hand = (s: GameState) => enc(s).piles.hand.map((h) => h.uid as number);
const windowOf = (s: GameState) => enc(s).piles.window.map((u) => u as number);
const where = (s: GameState, uid: number) => {
  const piles = enc(s).piles;
  if (piles.discard.includes(uid as never)) return "discard";
  if (piles.exhausted.includes(uid as never)) return "exhausted";
  if (piles.habits.includes(uid as never)) return "habits";
  if (piles.hand.some((h) => h.uid === uid)) return "hand";
  return "other";
};
/** Moves the next `k` unseen cards into the window, in draw order, as earlier scries would have. */
const withWindow = (s: GameState, k: number) =>
  edit(s, (c) => {
    const piles = enc(c).piles;
    piles.window = [...piles.window, ...piles.unseen.slice(0, k)];
    piles.unseen = piles.unseen.slice(k);
  });
/** Answers every pending scry keeping each card where it lies. */
const scryAllBack = (s: GameState) => scryKeepAll(g, s);
const widestSpend = (s: GameState) => Math.max(...legalActions(g, s).map((l) => (l.action.t === "endTurn" ? parseSpendPayload(l.action.payload)!.spend.length : 0)));
const blockGained = (events: ReturnType<typeof act>["events"]) =>
  flatEvents(events).filter((e) => e.e === "block" && (e["unit"] as { unit: string }).unit === "player" && (e["delta"] as number) > 0).map((e) => e["delta"]);
const choose = (s: GameState, uid: number) => act(g, s, { t: "chooseCard", card: cardUid(uid) }).state;
const endSpend = (s: GameState, spend: number[]) => act(g, s, spendAction(spend.map(cardUid)));
const cost = (id: string, upgraded: boolean) => {
  const d = cardDef(g.content, cardId(id));
  if (d.type === "junk") throw new Error("junk");
  return (upgraded ? d.upgraded : d.base).cost;
};

// ---------------------------------------------------------------------------
// Text

const designed: Record<string, readonly [string, string]> = {
  shoe_leather: ["Deal 7 damage. Scry 2.", "Deal 9 damage. Scry 3."],
  peephole: ["Scry 2.", "Scry 3."],
  stakeout: ["Gain 4 Block, plus 2 for each card in your window.", "Gain 5 Block, plus 3 for each card in your window."],
  follow_the_trail: ["Draw cards equal to the number of cards in your window.", "Costs 1. Draw cards equal to the number of cards in your window."],
  tip_off: ["Draw 2 cards. Put 2 cards from your hand on top of your draw pile.", "Draw 3 cards. Put 2 cards from your hand on top of your draw pile."],
  dragnet: ["Deal 5 damage to all enemies. Scry 3.", "Deal 7 damage to all enemies. Scry 4."],
  long_way_round: ["Whenever you scry, draw 1 card.", "Costs 0. Whenever you scry, draw 1 card."],
  eyes_open: ["Scry 3. If your window holds 2 or more cards, gain 1 energy.", "Scry 4. If your window holds 2 or more cards, gain 1 energy."],
  dead_to_rights: ["Whenever you scry, gain 2 Grit.", "Costs 0. Whenever you scry, gain 2 Grit."],
  crime_scene: ["Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust.", "Costs 0. Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust."],
  case_board: ["If your window holds 2 or more cards, your spend limit is 1 higher.", "Costs 1. If your window holds 2 or more cards, your spend limit is 1 higher."],
  sleeve_card: ["Pocket. Gain 5 Block. Paired: gain 8 Block instead.", "Pocket. Gain 7 Block. Paired: gain 11 Block instead."],
  jimmy: ["Deal 3 damage twice, plus once for each Paired card in your hand.", "Deal 4 damage twice, plus once for each Paired card in your hand."],
  inside_job: ["The next card you play this turn has Both. Draw 1 card.", "The next card you play this turn has Both. Draw 2 cards."],
  under_the_table: ["Your spend limit is 1 lower this turn. Gain 2 energy. Draw 2 cards. Exhaust.", "Your spend limit is 1 lower this turn. Gain 2 energy. Draw 3 cards. Exhaust."],
  rainy_day_fund: ["At the end of your turn, gain 3 Block for each energy you have.", "Costs 0. At the end of your turn, gain 3 Block for each energy you have."],
  marked_bill: ["Pocket. Paired: gain 1 energy. Spent: next turn, draw 1 card. Exhaust.", "Pocket. Paired: gain 2 energy. Spent: next turn, draw 1 card. Exhaust."],
  on_the_payroll: ["At the start of your turn, draw cards equal to the number of Paired cards in your hand.", "Costs 0. At the start of your turn, draw cards equal to the number of Paired cards in your hand."],
  the_fix_is_in: ["At the end of your turn, Paired cards left in your hand stay in your hand.", "Costs 1. At the end of your turn, Paired cards left in your hand stay in your hand."],
  // The doubled pool (plan 2026-12-19, section 4): the renderer's print (T4).
  keep_an_eye_out: ["Whenever you scry, gain 3 Block.", "Scry 2. Whenever you scry, gain 3 Block."],
  police_whistle: ["Scry 2. If your window holds 2 or more cards, apply 2 Exposed to all enemies.", "Scry 2. Apply 2 Exposed to all enemies. If your window holds 2 or more cards, apply 2 Shaken to all enemies."],
  plant_a_tail: ["Scry 2. Next turn, draw 2 cards.", "Scry 2. Next turn, draw 2 cards. Spent: next turn, draw 1 card."],
  tail_him: ["Deal 9 damage. If this defeats the target, scry 4.", "Deal 12 damage. If this defeats the target, gain 1 energy. Scry 4."],
  casing_the_joint: ["At the end of your turn, deal 3 damage to all enemies for each card in your window.", "Scry 3. At the end of your turn, deal 3 damage to all enemies for each card in your window."],
  every_move_he_makes: ["Whenever you scry, apply 1 Exposed to all enemies.", "Apply 2 Exposed to all enemies. Whenever you scry, apply 1 Exposed to all enemies."],
  legman: ["The front card of your window may be one of the cards you spend.", "Scry 1. The front card of your window may be one of the cards you spend. Whenever you scry, scry 1 more."],
  sweat_him: ["Apply 1 Shaken. Scry 2, plus 1 for each Shaken on the target.", "Apply 2 Shaken to all enemies. Scry 2, plus 1 for each Shaken on the target."],
  second_look: ["Scry 2. Scry 2.", "Scry 2. Scry 2. Scry 2."],
  throw_out_the_duds: ["Exhaust up to 2 cards from your hand. Scry 5.", "Exhaust up to 2 cards from your hand. Scry 5, plus 1 for each card Exhausted this encounter."],
  read_his_moves: ["Scry 3. If your window holds 3 or more cards, change an enemy's intent to Hesitate. Exhaust.", "Scry 3. If your window holds 3 or more cards, change an enemy's intent to Hesitate and apply 3 Shaken. Exhaust."],
  caught_red_handed: ["Deal 3 damage once for each card you have scried this encounter. Exhaust.", "Deal 3 damage once for each card you have scried this encounter."],
  same_time_tomorrow: ["At the end of your turn, the cards left in your hand go on top of your draw pile instead of to your discard pile.", "At the end of your turn, the cards left in your hand go on top of your draw pile instead of to your discard pile. Draw 1 more card each turn."],
  palm_a_card: ["Put 2 cards from your hand on top of your draw pile. Draw 3 cards.", "Put 2 cards from your hand on top of your draw pile. Draw 3 cards. Paired: gain 1 energy."],
  pass_the_hat: ["Gain 6 Block. Paired: your spend limit is 1 higher this turn.", "Gain 6 Block. Your spend limit is 1 higher this turn. Paired: gain 1 energy."],
  two_fingers: ["Gain 1 energy. Paired: gain 2 energy and draw 1 card instead. Drink.", "Gain 1 energy. Paired: gain 2 energy and draw 1 card instead. Drink. Spent: next turn, gain 1 energy."],
  blackjack: ["Pocket. Deal 5 damage. Paired: deal 5 damage 3 times instead.", "Pocket. Deal 5 damage. Paired: deal 5 damage 4 times instead."],
  connections: ["Whenever a card you draw becomes Paired, deal 3 damage to all enemies.", "Draw 1 more card each turn. Whenever a card you draw becomes Paired, deal 3 damage to all enemies."],
  kickback: ["At the start of your turn, if 2 or more cards in your hand are Paired, gain 1 energy and draw 1 card.", "At the start of your turn, if 2 or more cards in your hand are Paired, gain 2 energy and draw 1 card."],
  cut_me_in: ["Whenever you spend a Paired card, deal 6 damage to all enemies.", "Deal 6 damage to all enemies. Whenever you spend a Paired card, deal 6 damage to all enemies."],
  hush_money: ["Gain 9 Block. Paired: change an enemy's intent to Hesitate. Exhaust.", "Gain 9 Block. Paired: change an enemy's intent to Hesitate and apply 2 Exposed. Exhaust."],
  spare_no_expense: ["Deal 3 damage once for each energy you have.", "Deal 3 damage once, plus once for each energy you have."],
  dot_the_is: ["Draw 1 card. Paired: Fill 1. Exhaust.", "Draw 1 card. Paired: Fill 1."],
  payday: ["Gain energy equal to the number of Paired cards in your hand. Exhaust.", "Draw 2 cards. Gain energy equal to the number of Paired cards in your hand. Exhaust."],
  friends_in_low_places: ["Whenever you spend a Paired card, apply 2 Exposed and 2 Shaken to all enemies.", "Apply 2 Exposed and 2 Shaken to all enemies. Whenever you spend a Paired card, apply 2 Exposed and 2 Shaken to all enemies."],
  two_timer: ["At the start of your turn, the next card you play this turn has Both.", "The next card you play this turn has Both. At the start of your turn, the next card you play this turn has Both."],
};

describe("bible part 4 sections 2 and 4: text", () => {
  const mine: CardDef[] = [...legworkCards, ...fixerCards].filter(notSample);
  it("covers every card written, and no sample twice", () => {
    expect(mine.map((c) => c.id).sort()).toEqual(Object.keys(designed).sort());
    const samples = ["canvass", "paper_trail", "pick_the_lock", "inside_man", "grease_palm", "ace_in_the_hole", "master_plan"];
    for (const c of mine) expect(samples).not.toContain(c.id);
  });
  it.each(mine.map((c) => [c.name, c] as const))("%s prints the bible's text, base and upgraded", (_name, def) => {
    expect([cardText(tc, def, false), upgradeText(tc, def)]).toEqual(designed[def.id]);
  });
});

const opsIn = (effect: Effect): string[] => effect.flatMap((o) => (o.op === "if" ? [o.op, ...opsIn(o.then), ...opsIn(o.else)] : o.op === "delay" ? [o.op, ...opsIn(o.effect)] : [o.op]));

describe("bible part 4 sections 2 and 4: slots (these cards are not yet in the content the main lints read)", () => {
  it.each([...legworkCards, ...fixerCards].map((c) => [c.name, c] as const))("%s uses only its slots' operations, and no trigger feeds itself", (_n, def) => {
    if (def.type === "junk") throw new Error("junk");
    for (const f of [def.base, def.upgraded]) {
      for (const op of opsIn(f.effect)) expect(OPS_ALLOWED_IN.card as readonly string[]).toContain(op);
      for (const op of opsIn(f.spent ?? [])) expect(OPS_ALLOWED_IN.spent as readonly string[]).toContain(op);
    }
    const triggers = def.type === "habit" ? [...def.base.passives.triggers, ...def.upgraded.passives.triggers] : [];
    for (const t of triggers) {
      for (const op of opsIn(t.effect)) expect(OPS_ALLOWED_IN.passive as readonly string[]).toContain(op);
      expect(triggerFeedsItself(t)).toBe(false);
    }
  });
});

// ---------------------------------------------------------------------------
// Legwork

describe("Legwork", () => {
  it.each([[false, 7, 2], [true, 9, 3]])("Shoe Leather (upgraded %s) deals %i to the chosen enemy only, then scries %i", (up, n, k) => {
    let s = play(g, withCard("shoe_leather", up), 1, 2);
    expect([hp(s, 1), hp(s, 2), p(s).energy]).toEqual([200, 200 - n, 2]);
    s = scryAllBack(s);
    expect(windowOf(s).length).toBe(k);
    expect(where(s, 1)).toBe("discard");
  });

  it.each([[false, 2], [true, 3]])("Peephole (upgraded %s) costs 0 and scries %i", (up, k) => {
    let s = play(g, withCard("peephole", up), 1);
    expect(p(s).energy).toBe(3);
    s = scryAllBack(s);
    expect(windowOf(s)).toEqual([6, 7, 8].slice(0, k));
  });

  it.each([[false, 0, 4], [false, 4, 12], [true, 0, 5], [true, 4, 17]])("Stakeout (upgraded %s) with a window of %i gains %i Block", (up, w, b) => {
    const s = play(g, withWindow(withCard("stakeout", up), w), 1);
    expect([p(s).block, p(s).energy]).toEqual([b, 2]);
  });

  it.each([[false, 2], [true, 1]])("Follow the Trail (upgraded %s, costs %i) draws the whole window, front first", (up, c) => {
    const s = play(g, withWindow(withCard("follow_the_trail", up), 4), 1);
    expect(hand(s)).toEqual([2, 3, 4, 5, 6, 7, 8, 9]);
    expect(windowOf(s)).toEqual([]);
    expect(p(s).energy).toBe(3 - c);
  });

  it("Follow the Trail with an empty window draws nothing", () => {
    const s = play(g, withCard("follow_the_trail"), 1);
    expect(hand(s)).toEqual([2, 3, 4, 5]);
  });

  it.each([[false, 2], [true, 3]])("Tip-Off (upgraded %s) draws %i, then puts 2 chosen cards back on top, the last chosen in front", (up, d) => {
    let s = play(g, withCard("tip_off", up), 1);
    const drawn = [6, 7, 8].slice(0, d);
    expect(hand(s)).toEqual([2, 3, 4, 5, ...drawn]);
    expect(p(s).energy).toBe(3);
    expect(enc(s).pending?.choice.choice).toBe("topdeck");
    s = choose(s, 3);
    s = choose(s, drawn[0]!);
    expect(enc(s).pending).toBeNull();
    expect(windowOf(s)).toEqual([drawn[0], 3]);
    expect(hand(s)).toEqual([2, 4, 5, ...drawn.slice(1)]);
    // Next turn draws them first: on the left of the hand, in that order.
    s = end(g, s);
    expect(hand(s).slice(0, 2)).toEqual([drawn[0], 3]);
  });

  it.each([[false, 5, 3], [true, 7, 4]])("Dragnet (upgraded %s) deals %i to every enemy, then scries %i", (up, n, k) => {
    let s = play(g, withCard("dragnet", up), 1);
    expect([hp(s, 1), hp(s, 2), p(s).energy]).toEqual([200 - n, 200 - n, 1]);
    s = scryAllBack(s);
    expect(windowOf(s).length).toBe(k);
  });

  it.each([[false, 1], [true, 0]])("Long Way Round (upgraded %s, costs %i): each scry, once it is placed, draws 1 card, the one placed in front", (up, c) => {
    let s = setHand(withCard("long_way_round", up, ["peephole", ...FILLER]), [1, 2, 3, 4, 5]);
    s = play(g, s, 1);
    expect([where(s, 1), p(s).energy]).toEqual(["habits", 3 - c]);
    s = play(g, s, 2);
    // Nothing is drawn until the scry is answered.
    expect([hand(s), scryShows(s)]).toEqual([[3, 4, 5], [6, 7]]);
    s = scryKeep(g, s, [7, 6]);
    // The second card revealed (uid 7) was put in front, so it is the card drawn.
    expect(hand(s)).toEqual([3, 4, 5, 7]);
    expect(windowOf(s)).toEqual([6]);
  });

  it("Long Way Round draws nothing for a play with no scry", () => {
    let s = play(g, withCard("long_way_round"), 1);
    s = play(g, s, 2, 1);
    expect(hand(s)).toEqual([3, 4, 5]);
  });

  // 2026-12-06: both faces ask the same window (the upgrade asked 5 and was worse than the base in a window of 4); 2 on
  // extra loose, the one tuning.
  it.each([
    [false, 0, 3],
    [false, 1, 3],
    [true, 0, 3],
    [true, 1, 3],
  ])("Eyes Open (upgraded %s) with %i already in the window ends with %i energy: its own scry meets the bar", (up, w, energy) => {
    let s = play(g, withWindow(withCard("eyes_open", up), w), 1);
    s = scryAllBack(s);
    expect(windowOf(s).length).toBe(w + (up ? 4 : 3));
    expect(p(s).energy).toBe(energy);
  });

  it("Eyes Open reads the window after its scry: a card scried to the discard pile can miss the bar", () => {
    let s = play(g, withCard("eyes_open"), 1);
    const [a] = scryShows(s);
    s = scryKeep(g, s, [a!]);
    expect([windowOf(s).length, p(s).energy]).toEqual([1, 2]);
  });

  it("Eyes Open (rule 87, 2026-12-06): discarding the card an earlier scry kept also counts against the bar", () => {
    const s = play(g, withWindow(withCard("eyes_open"), 1), 1);
    const [w, x] = scryShows(s);
    expect([scryKeep(g, s, [x!]), scryKeep(g, s, [x!, w!])].map((t) => [windowOf(t).length, p(t).energy])).toEqual([[1, 2], [2, 3]]);
  });

  // 2026-12-06, BRIEF 5.10: Legwork's Demon Form, a Grit for each scry that revealed a card (V24).
  it.each([[false, 1], [true, 0]])("Dead to Rights (upgraded %s, costs %i): each scry gains 2 Grit, every later scry too", (up, c) => {
    let s = play(g, withCard("dead_to_rights", up, ["snoop", "snoop", ...FILLER.slice(2)]), 1);
    expect([where(s, 1), p(s).energy, p(s).statuses.grit]).toEqual(["habits", 3 - c, 0]);
    s = scryAllBack(play(g, s, 2)); // Snoop: Scry 3, then draw 1
    expect(p(s).statuses.grit).toBe(2);
    s = scryAllBack(play(g, s, 3)); // the second Snoop
    expect(p(s).statuses.grit).toBe(4);
  });

  it.each([[false, 1], [true, 0]])("Crime Scene (upgraded %s, costs %i) puts 5 back, scries 5 and draws the 5 it chose, then Exhausts", (up, c) => {
    let s = setHand(withCard("crime_scene", up), [1, 2, 3, 4, 5, 6, 7]);
    s = play(g, s, 1);
    expect(p(s).energy).toBe(3 - c);
    expect(enc(s).pending?.choice.choice).toBe("topdeck");
    for (const uid of [2, 3, 4, 5, 6]) s = choose(s, uid);
    expect(hand(s)).toEqual([7]);
    expect(windowOf(s)).toEqual([6, 5, 4, 3, 2]);
    expect(enc(s).pending?.choice.choice).toBe("scryPlace");
    s = scryAllBack(s);
    expect(hand(s)).toEqual([7, 6, 5, 4, 3, 2]);
    expect(windowOf(s)).toEqual([8, 9, 10, 11, 12]);
    expect(where(s, 1)).toBe("exhausted");
  });

  it("Crime Scene with fewer than 5 other cards in hand puts back all of them", () => {
    let s = play(g, setHand(withCard("crime_scene"), [1, 2, 3]), 1);
    s = choose(s, 2);
    s = choose(s, 3);
    expect(hand(s)).toEqual([]);
    expect(enc(s).pending?.choice.choice).toBe("scryPlace");
    s = scryAllBack(s);
    // The draw takes the two put back, then the first three of the five scried.
    expect(hand(s)).toEqual([3, 2, 6, 7, 8]);
  });

  it.each([[false, 2], [true, 1]])("Case Board (upgraded %s, costs %i): a window of 2 or more gives a third spend, read live", (up, c) => {
    let s = play(g, withCard("case_board", up), 1);
    expect([where(s, 1), p(s).energy]).toEqual(["habits", 3 - c]);
    expect(widestSpend(s)).toBe(2);
    expect(widestSpend(withWindow(s, 1))).toBe(2);
    expect(widestSpend(withWindow(s, 2))).toBe(3);
    const r = endSpend(withWindow(s, 2), [2, 3, 4]);
    expect(Number(caseShape(r.state)[0]!.split("/")[0])).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// Fixer

describe("Fixer", () => {
  it.each([
    [false, false, 5],
    [false, true, 8],
    [true, false, 7],
    [true, true, 11],
  ])("Sleeve Card (upgraded %s, Paired %s) gains %i Block for 1 energy", (up, paired, b) => {
    const s = play(g, setHand(withCard("sleeve_card", up), [1, 2, 3, 4, 5], paired ? [1] : []), 1);
    expect([p(s).block, p(s).energy]).toEqual([b, 2]);
    expect(where(s, 1)).toBe("discard");
  });

  it("Sleeve Card is Pocket: kept unplayed, it stays in the hand on the left", () => {
    const s = end(g, setHand(withCard("sleeve_card"), [2, 1, 3, 4, 5]));
    expect(hand(s)[0]).toBe(1);
    expect(where(s, 2)).toBe("discard");
  });

  // 2026-12-06, BRIEF 5.10: the Fixer's first Attack.
  it.each([
    [false, [], [3, 3]],
    [false, [1, 3, 4], [3, 3, 3, 3]],
    [true, [], [4, 4]],
    [true, [1, 3, 4], [4, 4, 4, 4]],
  ])("Jimmy (upgraded %s) with Paired %j hits %j: its own Pairing does not count", (up, paired, h) => {
    const s = setHand(withCard("jimmy", up), [1, 2, 3, 4, 5], paired);
    const r = act(g, s, { t: "play", card: cardUid(1), target: 1 as never });
    expect(flatEvents(r.events).filter((e) => e.e === "hit").map((e) => e["amount"])).toEqual(h);
    expect(p(r.state).energy).toBe(2);
  });

  it.each([[false, 1], [true, 2]])("Inside Job (upgraded %s) draws %i, and the next card played has Both, its symbols spent outside the limit", (up, d) => {
    let s = play(g, withCard("inside_job", up), 1);
    expect(hand(s)).toEqual([2, 3, 4, 5, 6, 7].slice(0, 4 + d));
    expect(enc(s).turnState.nextPlayHasBoth).toBe(true);
    s = play(g, s, 2, 1); // Jab (boot)
    expect(hp(s, 1)).toBe(194);
    expect(enc(s).turnState.bothPlayed).toEqual([2]);
    expect(enc(s).turnState.nextPlayHasBoth).toBe(false);
    s = play(g, s, 4, 1); // the second card has no Both
    expect(enc(s).turnState.bothPlayed).toEqual([2]);
    // The Both card plus two spends from the hand: snoop (lens) and sweet talk (lips).
    const r = endSpend(s, [3, 5]);
    expect(caseShape(r.state)).toEqual(["3/40"]);
    expect(flatEvents(r.events).find((e) => e.e === "spent")?.["cards"]).toEqual([3, 5, 2]);
  });

  it("Inside Job's marker lapses at the end of the turn when nothing is played", () => {
    const s = end(g, play(g, withCard("inside_job"), 1));
    expect(enc(s).turnState.nextPlayHasBoth).toBe(false);
  });

  it.each([[false, 2], [true, 3]])("Under the Table (upgraded %s) nets 1 energy, draws %i and leaves one spend this turn", (up, d) => {
    const s = play(g, withCard("under_the_table", up), 1);
    expect(p(s).energy).toBe(3 - 1 + 2);
    expect(hand(s).length).toBe(4 + d);
    expect(widestSpend(s)).toBe(1);
    expect(widestSpend(end(g, s))).toBe(2);
  });

  it.each([[false, 1, 6], [true, 0, 9]])("Rainy Day Fund (upgraded %s, costs %i): at the end of the turn, 3 Block for each energy left (%i)", (up, _c, b) => {
    const s = play(g, withCard("rainy_day_fund", up), 1);
    expect(where(s, 1)).toBe("habits");
    expect(blockGained(endSpend(s, []).events)).toEqual([b]);
    // Spending all of it leaves nothing to pay.
    const spentOut = play(g, play(g, s, 2, 1), 4, 1);
    expect(blockGained(endSpend(spentOut, []).events)).toEqual(up ? [3] : []);
  });

  it.each([
    [false, false, 3],
    [false, true, 4],
    [true, false, 3],
    [true, true, 5],
  ])("Marked Bill (upgraded %s, Paired %s) played costs 0, leaves %i energy, and Exhausts", (up, paired, energy) => {
    const s = play(g, setHand(withCard("marked_bill", up), [1, 2, 3, 4, 5], paired ? [1] : []), 1);
    expect(p(s).energy).toBe(energy);
    expect(where(s, 1)).toBe("exhausted");
  });

  it.each([false, true])("Marked Bill (upgraded %s) spent: its key and wild reach the case, it goes to the discard pile, and next turn draws 1 more", (up) => {
    const s = endSpend(setHand(withCard("marked_bill", up), [1, 2, 3, 4, 5]), [1]).state;
    expect(caseShape(s)).toEqual(["2/40"]);
    expect(where(s, 1)).toBe("discard");
    expect(hand(s).length).toBe(5 + 1);
    expect(enc(s).delayed).toEqual([]);
  });

  it("Marked Bill is Pocket: neither played nor spent, it stays in the hand", () => {
    const s = end(g, setHand(withCard("marked_bill"), [2, 1, 3, 4, 5]));
    expect(hand(s)[0]).toBe(1);
    expect(hand(s).length).toBe(6);
  });

  // 2026-12-06, BRIEF 5.10: the Fixer's Demon Form. Rule 13 draws, then start-of-turn effects read the hand just drawn.
  it.each([[false, 1], [true, 0]])("On the Payroll (upgraded %s, costs %i): each later turn draws a card for each Paired card in the hand", (up, c) => {
    // Turn 2 draws uids 6 to 10: Duck, Duck (a pair), Jab, Snoop, Jab; so it draws 2 more.
    const deck = ["jab", "snoop", "jab", "sweet_talk", "duck", "duck", "jab", "snoop", "jab", "sweet_talk", "jab", "snoop", "jab", "duck", "jab"];
    let s = play(g, withCard("on_the_payroll", up, deck), 1);
    expect([where(s, 1), p(s).energy]).toEqual(["habits", 3 - c]);
    s = end(g, s);
    expect(enc(s).piles.hand.filter((h) => h.paired).map((h) => h.uid as number)).toEqual([6, 7]);
    expect(hand(s)).toEqual([6, 7, 8, 9, 10, 11, 12]);
    // With no pair in the hand it draws nothing.
    const none = end(g, play(g, withCard("on_the_payroll", up), 1));
    expect(hand(none).length).toBe(5);
  });

  it.each([[false, 2], [true, 1]])("The Fix Is In (upgraded %s, costs %i): Paired cards left in the hand stay, still Paired; the rest are discarded", (up, c) => {
    let s = play(g, withCard("the_fix_is_in", up), 1);
    expect([where(s, 1), p(s).energy]).toEqual(["habits", 3 - c]);
    s = end(g, setHand(s, [2, 3, 4, 5], [3, 5]), [2]);
    expect(enc(s).piles.hand.slice(0, 2)).toEqual([{ uid: 3, paired: true }, { uid: 5, paired: true }]);
    expect([where(s, 2), where(s, 4)]).toEqual(["discard", "discard"]);
    expect(hand(s).length).toBe(2 + 5);
  });

  it("costs match the bible", () => {
    expect([cost("sleeve_card", false), cost("jimmy", false), cost("inside_job", true), cost("under_the_table", true), cost("marked_bill", true)]).toEqual([1, 1, 1, 1, 0]);
  });
});

// ---------------------------------------------------------------------------
// The doubled pool (plan 2026-12-19, section 4): each new card's own effect, base and upgraded, and what the upgrade
// changes. The texts are the renderer's (T4), above.

const statusOn = (s: GameState, uid: number, status: "exposed" | "shaken" | "bleeding") => enc(s).enemies.find((e) => e.uid === uid)?.statuses[status] ?? 0;
const hesitates = (s: GameState, uid: number) => enc(s).enemies.find((e) => e.uid === uid)?.intent?.hesitate ?? false;
const hits = (events: ReturnType<typeof act>["events"]) => flatEvents(events).filter((e) => e.e === "hit").map((e) => e["amount"]);
const hitsOn = (events: ReturnType<typeof act>["events"]) => flatEvents(events).filter((e) => e.e === "hit").map((e) => `${(e["target"] as { uid: number }).uid}:${e["amount"]}`);
const playAt = (s: GameState, uid: number, target: number | null) => act(g, s, { t: "play", card: cardUid(uid), target: target as never });
const withShaken = (s: GameState, uid: number, n: number) => edit(s, (c) => void (enc(c).enemies.find((e) => e.uid === uid)!.statuses.shaken = n));
const withEnergy = (s: GameState, n: number) => edit(s, (c) => void (enc(c).player.energy = n));
/** The card under test in the first hand, Paired or not. */
const paired = (card: string, up: boolean, isPaired: boolean) => setHand(withCard(card, up), [1, 2, 3, 4, 5], isPaired ? [1] : []);
const spendsOf = (s: GameState) => legalActions(g, s).flatMap((l) => (l.action.t === "endTurn" ? [parseSpendPayload(l.action.payload)!.spend.map(Number)] : []));
const enemyStatusGains = (events: ReturnType<typeof act>["events"]) =>
  flatEvents(events)
    .filter((e) => e.e === "status" && (e["unit"] as { unit: string }).unit === "enemy" && (e["delta"] as number) > 0)
    .map((e) => `${e["status"]}@${(e["unit"] as { uid: number }).uid}+${e["delta"]}`);
/** Turn 2 draws uids 6 to 10: Duck, Duck (a pair), Jab, Snoop, Jab. */
const PAIR_NEXT = ["jab", "snoop", "jab", "sweet_talk", "duck", "duck", "jab", "snoop", "jab", "sweet_talk", "jab", "snoop", "jab", "duck", "jab"];
const answerAll = (s: GameState): [GameState, number] => {
  let out = s;
  let n = 0;
  for (; enc(out).pending?.choice.choice === "scryPlace"; n++) out = scryKeep(g, out, scryShows(out));
  return [out, n];
};

describe("Legwork, the doubled pool", () => {
  it.each([false, true])("Keep an Eye Out (upgraded %s): every scry, once answered, gains 3 Block; upgraded it scries 2 as it lands and its own scry pays (F5)", (up) => {
    let s = play(g, withCard("keep_an_eye_out", up), 1);
    expect(scryShows(s)).toEqual(up ? [6, 7] : []);
    s = scryAllBack(s);
    expect([where(s, 1), p(s).energy, p(s).block]).toEqual(["habits", 2, up ? 3 : 0]);
    s = scryAllBack(play(g, s, 3)); // Snoop
    expect(p(s).block).toBe(up ? 6 : 3);
  });

  it.each([
    [false, 2, 2, 0],
    [false, 1, 0, 0],
    [true, 2, 2, 2],
    [true, 1, 2, 0],
  ])("Police Whistle (upgraded %s) keeping %i in the window: %i Exposed and %i Shaken on every enemy", (up, kept, exposed, shaken) => {
    let s = play(g, withCard("police_whistle", up), 1);
    s = scryKeep(g, s, scryShows(s).slice(0, kept));
    for (const uid of [1, 2]) expect([statusOn(s, uid, "exposed"), statusOn(s, uid, "shaken")]).toEqual([exposed, shaken]);
    expect(p(s).energy).toBe(2);
  });

  it.each([false, true])("Plant a Tail (upgraded %s) scries 2 now, and next turn draws 2 more after the hand: the window it set first", (up) => {
    let s = play(g, withCard("plant_a_tail", up), 1);
    s = scryKeep(g, s, [7, 6]);
    expect([windowOf(s), p(s).energy]).toEqual([[7, 6], 2]);
    s = end(g, s);
    expect(hand(s)).toEqual([7, 6, 8, 9, 10, 11, 12]);
  });

  it.each([[false, 5], [true, 6]])("Plant a Tail (upgraded %s) spent: next turn's hand holds %i cards", (up, n) => {
    const s = endSpend(withCard("plant_a_tail", up), [1]).state;
    expect([hand(s).length, enc(s).delayed]).toEqual([n, []]);
  });

  it.each([[false, 9], [true, 12]])("Tail Him (upgraded %s) deals %i; with the target standing only the upgrade scries", (up, n) => {
    const s = play(g, withCard("tail_him", up), 1, 1);
    expect([hp(s, 1), hp(s, 2), p(s).energy]).toEqual([200 - n, 200, 2]);
    expect(scryShows(s)).toEqual(up ? [6, 7, 8, 9] : []);
  });

  it.each([[false, 2], [true, 3]])("Tail Him (upgraded %s) defeating the target scries 4, and upgraded gains 1 energy first (%i left)", (up, energy) => {
    const s = play(g, start(g, { case: "lf_dummy", deck: [{ card: "tail_him", upgraded: up }, ...FILLER] }), 1, 1);
    expect([enc(s).enemies.map((e) => e.uid), p(s).energy, scryShows(s)]).toEqual([[2], energy, [6, 7, 8, 9]]);
  });

  it.each([
    [false, 0, 0],
    [false, 2, 6],
    [true, 0, 9],
    [true, 2, 15],
  ])("Casing the Joint (upgraded %s) with %i in the window: at the end of the turn every enemy takes %i; upgraded it scries 3 as it lands", (up, w, dmg) => {
    let s = scryAllBack(play(g, withWindow(withCard("casing_the_joint", up), w), 1));
    expect([where(s, 1), windowOf(s).length, hp(s, 1)]).toEqual(["habits", w + (up ? 3 : 0), 200]);
    s = end(g, s);
    expect([hp(s, 1), hp(s, 2)]).toEqual([200 - dmg, 200 - dmg]);
  });

  it.each([[false, 0, 1], [true, 2, 3]])("Every Move He Makes (upgraded %s): %i Exposed on every enemy as it lands, then 1 more for each scry", (up, first, after) => {
    let s = play(g, withCard("every_move_he_makes", up), 1);
    expect([where(s, 1), statusOn(s, 1, "exposed"), statusOn(s, 2, "exposed")]).toEqual(["habits", first, first]);
    s = scryAllBack(play(g, s, 3)); // Snoop
    expect([statusOn(s, 1, "exposed"), statusOn(s, 2, "exposed")]).toEqual([after, after]);
  });

  it("Legman: the window's front card may be one of the two cards spent, and no other window card; the limit stays 2", () => {
    const before = withWindow(withCard("legman"), 2); // the window is [6, 7]
    expect(spendsOf(before).some((sp) => sp.includes(6))).toBe(false);
    const s = play(g, before, 1);
    expect([where(s, 1), enc(s).pending]).toEqual(["habits", null]);
    expect(spendsOf(s).some((sp) => sp.includes(6))).toBe(true);
    expect(spendsOf(s).some((sp) => sp.includes(7))).toBe(false);
    expect(widestSpend(s)).toBe(2);
    // Duck from the window and Jab from the hand: a key and a boot.
    const r = endSpend(s, [6, 2]);
    expect([caseShape(r.state), where(r.state, 6) === "hand" ? "drawn" : "spent"]).toEqual([["2/40"], "spent"]);
  });

  it.each([[false, [], [6, 7, 8]], [true, [6, 7], [6, 7, 8, 9, 10, 11]]])("Legman (upgraded %s) scries %j as it lands, and Snoop then shows %j: upgraded every scry shows 1 more", (up, landed, snoop) => {
    let s = play(g, withCard("legman", up), 1);
    expect(scryShows(s)).toEqual(landed);
    s = play(g, scryAllBack(s), 3);
    expect(scryShows(s)).toEqual(snoop);
  });

  it.each([
    [false, 0, 3],
    [false, 2, 5],
    [true, 0, 4],
    [true, 2, 6],
  ])("Sweat Him (upgraded %s) on a target with %i Shaken scries %i; upgraded every enemy gets 2 Shaken", (up, had, n) => {
    const s = play(g, withShaken(withCard("sweat_him", up), 1, had), 1, 1);
    expect([scryShows(s).length, statusOn(s, 2, "shaken"), p(s).energy]).toEqual([n, up ? 2 : 0, 2]);
  });

  it.each([[false, 2], [true, 3]])("Second Look (upgraded %s) scries 2, %i times: Long Way Round draws once for each (T5)", (up, k) => {
    let s = play(g, setHand(withCard("second_look", up, ["long_way_round", ...FILLER]), [1, 2, 3, 4, 5]), 2);
    s = play(g, s, 1);
    expect(scryShows(s)).toEqual([6, 7]);
    const [after, answered] = answerAll(s);
    expect([answered, hand(after).length, p(after).energy]).toEqual([k, 3 + k, 1]);
  });

  it.each([[false, 5], [true, 7]])("Throw Out the Duds (upgraded %s) Exhausts the 2 cards chosen, then scries %i", (up, n) => {
    let s = play(g, withCard("throw_out_the_duds", up), 1);
    expect(enc(s).pending?.choice.choice).toBe("exhaustFromHand");
    s = choose(choose(s, 2), 4);
    expect([where(s, 2), where(s, 4), scryShows(s).length]).toEqual(["exhausted", "exhausted", n]);
  });

  it.each([[false, 5], [true, 6]])("Throw Out the Duds (upgraded %s) may Exhaust none, and upgraded counts every card Exhausted this encounter (here 1 earlier): scries %i", (up, n) => {
    const earlier = edit(withCard("throw_out_the_duds", up), (c) => {
      const piles = enc(c).piles;
      piles.exhausted = [piles.unseen[0]!];
      piles.unseen = piles.unseen.slice(1);
    });
    const s = act(g, play(g, earlier, 1), { t: "doneChoosing" }).state;
    expect(scryShows(s).length).toBe(n);
  });

  it.each([
    [false, 3, true, 0],
    [false, 2, false, 0],
    [true, 3, true, 3],
    [true, 2, false, 0],
  ])("Read His Moves (upgraded %s) keeping %i: the target Hesitates %s with %i Shaken, and the card Exhausts", (up, kept, hes, shaken) => {
    let s = play(g, withCard("read_his_moves", up), 1, 1);
    s = scryKeep(g, s, scryShows(s).slice(0, kept));
    expect([hesitates(s, 1), statusOn(s, 1, "shaken"), hesitates(s, 2), where(s, 1), p(s).energy]).toEqual([hes, shaken, false, "exhausted", 2]);
  });

  it.each([[false, "exhausted"], [true, "discard"]])("Caught Red-Handed (upgraded %s) hits 3 once for each card scried this encounter, then goes to its %s pile", (up, pile) => {
    const s = scryAllBack(play(g, setHand(withCard("caught_red_handed", up), [1, 3, 2, 4, 5]), 3)); // Snoop scries 3
    const r = playAt(s, 1, 1);
    expect(hits(r.events)).toEqual([3, 3, 3]);
    expect([hp(r.state, 1), p(r.state).energy, where(r.state, 1)]).toEqual([191, 0, pile]);
  });

  it("Caught Red-Handed with nothing scried hits nothing", () => {
    const r = playAt(withCard("caught_red_handed"), 1, 1);
    expect([hits(r.events), p(r.state).energy]).toEqual([[], 1]);
  });

  it("Caught Red-Handed: once the target is gone, the hits left land on the next enemy (F0)", () => {
    const s = scryAllBack(play(g, start(g, { case: "lf_dummy", deck: ["caught_red_handed", "snoop", ...FILLER] }), 2));
    const r = playAt(s, 1, 1);
    expect(hitsOn(r.events)).toEqual(["1:3", "1:3", "2:3"]);
    expect([enc(r.state).enemies.map((e) => e.uid), hp(r.state, 2)]).toEqual([[2], 197]);
  });

  it.each([[false, 5], [true, 6]])("Same Time Tomorrow (upgraded %s): the cards left in the hand go on top of the draw pile, drawn again next turn (%i in all)", (up, n) => {
    let s = play(g, withCard("same_time_tomorrow", up), 1);
    expect([where(s, 1), p(s).energy]).toEqual(["habits", 1]);
    s = end(g, s, [2]);
    expect([where(s, 2), hand(s)]).toEqual(["discard", [3, 4, 5, 6, 7, 8].slice(0, n)]);
  });

  it("lint 12, run alone over the faces that scry more than once: each of Second Look's scries is counted (T5), and none loops in the pool", () => {
    const cash = (id: string, energy: number): CardDef => {
      const f = { cost: 0, keywords: [], effect: [{ op: "gainEnergy", n: energy }] } satisfies CardFace;
      return { id: cardId(id), name: "Planted", rarity: "common", archetype: "neutral", type: "skill", symbols: ["key"], base: f, upgraded: f };
    };
    const planted: Content = { ...g.content, cards: { ...g.content.cards, [cardId("lf_cash")]: cash("lf_cash", 2) } };
    // Second Look draws 2 (3 upgraded) beside Long Way Round for 1 energy; a free card worth 2 energy pays for it.
    expect(loopOf(planted, ["second_look", "long_way_round", "lf_cash"])).not.toBe(null);
    // One Scry 4 draws 1 for its 1 energy: the same planted card makes no loop of it.
    expect(loopOf(planted, ["canvass", "long_way_round", "lf_cash"])).toBe(null);
    for (const partner of ["long_way_round", "dead_to_rights", "keep_an_eye_out", "every_move_he_makes", "legman", "casing_the_joint"]) {
      expect(loopOf(g.content, ["second_look", partner])).toBe(null);
    }
  });
});

describe("Fixer, the doubled pool", () => {
  it("Palm a Card puts back 2 chosen cards and draws 3: the two, the last chosen first, so two that share a symbol come back Paired", () => {
    let s = play(g, withCard("palm_a_card"), 1);
    expect(enc(s).pending?.choice.choice).toBe("topdeck");
    s = choose(choose(s, 2), 4); // the two Jabs
    expect(enc(s).piles.hand).toEqual([{ uid: 3, paired: false }, { uid: 5, paired: false }, { uid: 4, paired: true }, { uid: 2, paired: true }, { uid: 6, paired: false }]);
  });

  it.each([
    [false, false, 2],
    [false, true, 2],
    [true, false, 2],
    [true, true, 3],
  ])("Palm a Card (upgraded %s, Paired %s) ends with %i energy: upgraded, a Paired play gains 1", (up, isPaired, energy) => {
    const s = choose(choose(play(g, paired("palm_a_card", up, isPaired), 1), 2), 4);
    expect(p(s).energy).toBe(energy);
  });

  it.each([
    [false, false, 2, 2],
    [false, true, 3, 2],
    [true, false, 3, 2],
    [true, true, 3, 3],
  ])("Pass the Hat (upgraded %s, Paired %s) gains 6 Block, sets a spend limit of %i this turn and leaves %i energy", (up, isPaired, limit, energy) => {
    const s = play(g, paired("pass_the_hat", up, isPaired), 1);
    expect([p(s).block, widestSpend(s), p(s).energy]).toEqual([6, limit, energy]);
    expect(widestSpend(end(g, s))).toBe(2);
  });

  it.each([
    [false, false, 4, 4],
    [false, true, 5, 5],
    [true, false, 4, 4],
    [true, true, 5, 5],
  ])("Two Fingers (upgraded %s, Paired %s) costs 0, leaves %i energy and %i cards in the hand, and adds 1 Drunk", (up, isPaired, energy, cards) => {
    const s = play(g, paired("two_fingers", up, isPaired), 1);
    expect([p(s).energy, hand(s).length, p(s).drunk]).toEqual([energy, cards, 1]);
  });

  it.each([[false, 3], [true, 4]])("Two Fingers (upgraded %s) spent adds no Drunk (rule 10), and next turn starts with %i energy", (up, energy) => {
    const s = endSpend(withCard("two_fingers", up), [1]).state;
    expect([p(s).energy, p(s).drunk, where(s, 1)]).toEqual([energy, 0, "discard"]);
  });

  it.each([
    [false, false, [5]],
    [false, true, [5, 5, 5]],
    [true, false, [5]],
    [true, true, [5, 5, 5, 5]],
  ])("Blackjack (upgraded %s, Paired %s) hits %j for 1 energy", (up, isPaired, h) => {
    const r = playAt(paired("blackjack", up, isPaired), 1, 1);
    expect([hits(r.events), p(r.state).energy, where(r.state, 1)]).toEqual([h, 2, "discard"]);
  });

  it("Blackjack is Pocket: kept unplayed, it stays in the hand on the left", () => {
    const s = end(g, setHand(withCard("blackjack"), [2, 1, 3, 4, 5]));
    expect(hand(s)[0]).toBe(1);
  });

  it("Blackjack Paired: once the target is gone, the hits left land on the next enemy (F0)", () => {
    const s = setHand(start(g, { case: "lf_dummy", deck: ["blackjack", ...FILLER] }), [1, 2, 3, 4, 5], [1]);
    const r = playAt(s, 1, 1);
    expect(hitsOn(r.events)).toEqual(["1:5", "2:5", "2:5"]);
    expect(hp(r.state, 2)).toBe(190);
  });

  it.each([[false, 5], [true, 6]])("Connections (upgraded %s): each card drawn that becomes Paired deals 3 to every enemy; upgraded each turn draws 1 more (%i)", (up, n) => {
    let s = play(g, withCard("connections", up, PAIR_NEXT), 1);
    expect([where(s, 1), p(s).energy]).toEqual(["habits", 2]);
    s = end(g, s);
    expect(enc(s).piles.hand.filter((h) => h.paired).map((h) => h.uid as number)).toEqual([6, 7]);
    expect([hp(s, 1), hp(s, 2), hand(s).length]).toEqual([197, 197, n]);
    // No pair drawn, no damage.
    const none = end(g, play(g, withCard("connections", up), 1));
    expect([hp(none, 1), hp(none, 2)]).toEqual([200, 200]);
  });

  it.each([[false, 4], [true, 5]])("Kickback (upgraded %s): a turn that starts with 2 Paired cards in the hand gains energy (%i) and draws 1", (up, energy) => {
    let s = play(g, withCard("kickback", up, PAIR_NEXT), 1);
    expect([where(s, 1), p(s).energy]).toEqual(["habits", 2]);
    s = end(g, s);
    expect([p(s).energy, hand(s)]).toEqual([energy, [6, 7, 8, 9, 10, 11]]);
    const none = end(g, play(g, withCard("kickback", up), 1));
    expect([p(none).energy, hand(none).length]).toEqual([3, 5]);
  });

  it.each([[false, 0], [true, 6]])("Cut Me In (upgraded %s): %i to every enemy as it lands; each Paired card spent deals 6 to every enemy", (up, first) => {
    let s = play(g, withCard("cut_me_in", up), 1);
    expect([where(s, 1), hp(s, 1), hp(s, 2)]).toEqual(["habits", 200 - first, 200 - first]);
    s = setHand(s, [2, 3, 4, 5], [2, 4]);
    const one = endSpend(s, [2, 3]).state;
    expect([hp(one, 1), hp(one, 2)]).toEqual([194 - first, 194 - first]);
    const two = endSpend(s, [2, 4]).state;
    expect([hp(two, 1), hp(two, 2)]).toEqual([188 - first, 188 - first]);
  });

  it.each([
    [false, false, false, 0],
    [false, true, true, 0],
    [true, false, false, 0],
    [true, true, true, 2],
  ])("Hush Money (upgraded %s, Paired %s) gains 9 Block; the target Hesitates %s with %i Exposed; it Exhausts", (up, isPaired, hes, exposed) => {
    const s = play(g, paired("hush_money", up, isPaired), 1, 1);
    expect([p(s).block, hesitates(s, 1), statusOn(s, 1, "exposed"), hesitates(s, 2), where(s, 1), p(s).energy]).toEqual([9, hes, exposed, false, "exhausted", 2]);
  });

  it.each([
    [false, 3, [3, 3, 3]],
    [false, 1, [3]],
    [false, 0, []],
    [true, 3, [3, 3, 3, 3]],
    [true, 0, [3]],
  ])("Spare No Expense (upgraded %s) with %i energy hits %j and costs 0", (up, energy, h) => {
    const r = playAt(withEnergy(withCard("spare_no_expense", up), energy), 1, 1);
    expect([hits(r.events), p(r.state).energy, where(r.state, 1)]).toEqual([h, energy, "discard"]);
  });

  it.each([
    [false, false, "0/40", "exhausted"],
    [false, true, "1/40", "exhausted"],
    [true, false, "0/40", "discard"],
    [true, true, "1/40", "discard"],
  ])("Dot the I's (upgraded %s, Paired %s) draws 1, fills the case to %s, and goes to its %s pile", (up, isPaired, shape, pile) => {
    const s = play(g, paired("dot_the_is", up, isPaired), 1);
    expect([caseShape(s), hand(s).length, where(s, 1), p(s).energy]).toEqual([[shape], 5, pile, 2]);
  });

  it.each([[false, [] as number[], 3], [false, [2, 4], 5], [true, [] as number[], 3], [true, [2, 4], 5]])("Payday (upgraded %s) with %j Paired gains 1 energy for each (%i), costs 0 and Exhausts", (up, pairs, energy) => {
    const s = play(g, setHand(withCard("payday", up), [1, 2, 3, 4, 5], pairs), 1);
    expect([p(s).energy, hand(s).length, where(s, 1)]).toEqual([energy, up ? 6 : 4, "exhausted"]);
  });

  it("Payday upgraded draws first, so a pair its draw makes counts too", () => {
    // Sweet Talk (uid 5) is on the right of the hand; the draw brings another Sweet Talk beside it.
    const deck = ["jab", "snoop", "jab", "sweet_talk", "sweet_talk", "duck", ...FILLER.slice(6)];
    const base = play(g, setHand(withCard("payday", false, deck), [1, 2, 3, 4, 5]), 1);
    const up = play(g, setHand(withCard("payday", true, deck), [1, 2, 3, 4, 5]), 1);
    expect([p(base).energy, p(up).energy]).toEqual([3, 5]);
  });

  it.each([[false, [] as string[]], [true, ["exposed@1+2", "exposed@2+2", "shaken@1+2", "shaken@2+2"]]])("Friends in Low Places (upgraded %s): %j as it lands; each Paired card spent puts 2 Exposed and 2 Shaken on every enemy", (up, landing) => {
    const r = playAt(withCard("friends_in_low_places", up), 1, null);
    expect([where(r.state, 1), p(r.state).energy, enemyStatusGains(r.events)]).toEqual(["habits", 1, landing]);
    const s = setHand(r.state, [2, 3, 4, 5], [2, 4]);
    expect(enemyStatusGains(endSpend(s, [2, 3]).events)).toEqual(["exposed@1+2", "exposed@2+2", "shaken@1+2", "shaken@2+2"]);
    expect(enemyStatusGains(endSpend(s, [3, 5]).events)).toEqual([]);
  });

  it.each([false, true])("Two-Timer (upgraded %s): each turn starts with the next card played having Both; upgraded, the turn it lands too", (up) => {
    let s = play(g, withCard("two_timer", up), 1);
    expect([where(s, 1), p(s).energy, enc(s).turnState.nextPlayHasBoth]).toEqual(["habits", 1, up]);
    s = end(g, s);
    expect(enc(s).turnState.nextPlayHasBoth).toBe(true);
    s = play(g, s, 6); // Duck
    expect([enc(s).turnState.bothPlayed, enc(s).turnState.nextPlayHasBoth]).toEqual([[6], false]);
  });

  it("Pocket is on 4 Fixer cards, lint 9's cap: Sleeve Card, Ace in the Hole, Marked Bill and Blackjack", () => {
    const pocket = fixerCards.filter((c) => c.type !== "junk" && (c.base.keywords.includes("pocket") || c.upgraded.keywords.includes("pocket"))).map((c) => c.id);
    expect(pocket).toEqual(["sleeve_card", "ace_in_the_hole", "marked_bill", "blackjack"]);
  });
});
