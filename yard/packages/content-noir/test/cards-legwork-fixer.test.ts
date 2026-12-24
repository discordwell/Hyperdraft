// Bible part 4 sections 2 and 4: every Legwork and Fixer reward card not
// already among part 1's samples. Each card's text is rendered from its data
// and compared with the bible's, and each is played through the real `step`
// with exact amounts, targets and timing, base and upgraded, every branch.

import { describe, expect, it } from "vitest";
import type { CardDef, CardFace, Content, Effect, EncSim, GameState } from "@yard/core";
import { cardDef, cardId, cardText, cardUid, legalActions, loopOf, observe, OPS_ALLOWED_IN, parseSpendPayload, spendAction, spendLimit, triggerFeedsItself, upgradeText } from "@yard/core";
import { fixerCards } from "../src/cards/fixer.ts";
import { laidAsideCards } from "../src/cards/laid-aside.ts";
import { legworkCards } from "../src/cards/legwork.ts";
import { neutralCards } from "../src/cards/neutral.ts";
import { act, caseOf, caseShape, DUMMY, edit, enc, end, flatEvents, gameWith, play, POST, scryKeep, scryKeepAll, scryShows, setHand, start, symbolsGoal } from "./verify/helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const arena = caseOf("lf_arena", { enemies: [POST, POST], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });
/** The doubled pool's kill tests: enemy 1 has 5 HP, enemy 2 200; neither acts. */
const dummyFirst = caseOf("lf_dummy", { enemies: [DUMMY, POST], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });
const g = gameWith({ cards: [...legworkCards, ...fixerCards, ...laidAsideCards], cases: [arena, dummyFirst] });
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
  if (piles.exhausted.includes(uid as never)) return "discard";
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
  stakeout: ["Gain 4 Block, plus 2 for each card in your window.", "Scry 3. Gain 4 Block, plus 2 for each card in your window."],
  follow_the_trail: ["Draw 1 card for each card in your window.", "Costs 1. Draw 1 card for each card in your window."],
  long_way_round: ["Whenever you scry, draw 1 card.", "Costs 0. Whenever you scry, draw 1 card."],
  dead_to_rights: ["Whenever you scry, gain 2 Grit.", "Costs 0. Whenever you scry, gain 2 Grit."],
  crime_scene: ["Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust.", "Costs 0. Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust."],
  jimmy: ["The cards you spent last turn come back to your hand, Paired. Your spend limit is 1 higher this turn. Once a turn.", "The cards you spent last turn come back to your hand, Paired, and cost nothing until you use them. Your spend limit is 1 higher this turn. Once a turn."],
  inside_job: ["The next card you play this turn has Both. Draw 1 card.", "Every card you play this turn has Both. Draw 1 card. Exhaust."],
  switcheroo: ["This turn, your energy and your spend limit change places. Once a turn.", "This turn, the lower of your energy and your spend limit rises to match the other. Once a turn."],
  under_the_table: ["Your spend limit is 1 lower this turn. Gain 2 energy. Draw 2 cards. Exhaust.", "Gain 2 energy. Draw 2 cards. Exhaust."],
  rainy_day_fund: ["At the end of your turn, gain 3 Block for each energy you have.", "Costs 0. At the end of your turn, gain 3 Block for each energy you have."],
  marked_bill: ["Pocket. Paired: gain 2 energy. Exhaust.", "Pocket. Gain 2 energy. Exhaust."],
  on_the_payroll: ["Each turn, after you draw your hand, draw 1 card for each Paired card in it.", "Costs 0. Each turn, after you draw your hand, draw 1 card for each Paired card in it."],
  the_fix_is_in: ["At the end of your turn, Paired cards left in your hand stay in your hand. Your unused spend limit carries over to your next turn.", "Costs 1. At the end of your turn, Paired cards left in your hand stay in your hand. Your unused spend limit carries over to your next turn."],
  // The doubled pool (plan 2026-12-19, section 4): the renderer's print (T4).
  police_whistle: ["Scry 2. If your window holds 2 or more cards, apply 2 Exposed to all enemies.", "Scry 2. Apply 2 Exposed to all enemies. If your window holds 2 or more cards, apply 2 Shaken to all enemies."],
  plant_a_tail: ["Scry 2. Next turn, draw 2 cards.", "Scry 2. Next turn, draw 2 cards. Spent: next turn, draw 1 card."],
  casing_the_joint: ["At the end of your turn, deal 3 damage to all enemies for each card in your window.", "Scry 3. At the end of your turn, deal 3 damage to all enemies for each card in your window."],
  legman: ["The front card of your window may be one of the cards you spend.", "Scry 1. The front card of your window may be one of the cards you spend. Whenever you scry, scry 1 more."],
  second_look: ["Scry 2. Scry 2.", "Scry 2. Scry 2. Scry 2."],
  read_his_moves: ["Scry 3. If your window holds 3 or more cards, make an enemy Hesitate. Exhaust.", "Scry 3. If your window holds 3 or more cards, make an enemy Hesitate and apply 3 Shaken. Exhaust."],
  same_time_tomorrow: ["At the end of your turn, the cards left in your hand go on top of your draw pile instead of to your discard pile.", "At the end of your turn, the cards left in your hand go on top of your draw pile instead of to your discard pile. Draw 1 more card each turn."],
  palm_a_card: ["Put 2 cards from your hand on top of your draw pile. Draw 3 cards.", "Put 2 cards from your hand on top of your draw pile. Draw 3 cards. Paired: gain 1 energy. Once a turn."],
  two_fingers: ["Gain 1 energy. Paired: gain 2 energy and draw 1 card instead. Drink.", "Gain 1 energy. Paired: gain 2 energy and draw 1 card instead. Drink. Spent: next turn, gain 1 energy."],
  blackjack: ["Pocket. Deal 5 damage. Paired: deal 5 damage 3 times instead.", "Pocket. Deal 7 damage. Paired: deal 7 damage 3 times instead."],
  connections: ["Whenever a card in your hand becomes Paired, deal 3 damage to all enemies. A pair you draw counts once.", "Draw 1 more card each turn. Whenever a card in your hand becomes Paired, deal 3 damage to all enemies. A pair you draw counts once."],
  cut_me_in: ["Whenever you spend a Paired card, deal 6 damage to all enemies.", "Deal 6 damage to all enemies. Whenever you spend a Paired card, deal 6 damage to all enemies."],
  hush_money: ["Gain 9 Block. Paired: make an enemy Hesitate. Exhaust.", "Gain 9 Block. Paired: make an enemy Hesitate and apply 2 Exposed. Exhaust."],
  spare_no_expense: ["Deal 3 damage once for each energy you have.", "Deal 3 damage, and again for each energy you have."],
  dot_the_is: ["Draw 1 card. Paired: Fill 1. Exhaust.", "Draw 1 card. Paired: Fill 1."],
  payday: ["Gain 1 energy for each Paired card in your hand. Exhaust.", "Draw 2 cards. Gain 1 energy for each Paired card in your hand. Exhaust."],
  friends_in_low_places: ["Whenever you spend a Paired card, apply 2 Exposed and 2 Shaken to all enemies.", "Apply 2 Exposed and 2 Shaken to all enemies. Whenever you spend a Paired card, apply 2 Exposed and 2 Shaken to all enemies."],
  two_timer: ["The first card you play each turn has Both.", "The next card you play this turn has Both. The first card you play each turn has Both."],
};

describe("bible part 4 sections 2 and 4: text", () => {
  const mine: CardDef[] = [...legworkCards, ...fixerCards, ...laidAsideCards].filter((c) => c.id in designed);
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

  it.each([[false, 0, 4], [false, 4, 12]])("Stakeout (upgraded %s) with a window of %i gains %i Block", (up, w, b) => {
    const s = play(g, withWindow(withCard("stakeout", up), w), 1);
    expect([p(s).block, p(s).energy]).toEqual([b, 2]);
  });
  it("Stakeout upgraded scries 3 first, so an empty window is worth 10 Block", () => {
    let s = play(g, withCard("stakeout", true), 1);
    const c = enc(s).pending!.choice;
    if (c.choice !== "scryPlace") throw new Error("no scry");
    s = act(g, s, { t: "scryPlace", window: c.revealed }).state;
    expect(p(s).block).toBe(4 + 2 * 3);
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
    expect(where(s, 1)).toBe("discard");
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

});

// ---------------------------------------------------------------------------
// Fixer

describe("Fixer", () => {

  it("Sleeve Card is Pocket: kept unplayed, it stays in the hand on the left", () => {
    const s = end(g, setHand(withCard("sleeve_card"), [2, 1, 3, 4, 5]));
    expect(hand(s)[0]).toBe(1);
    expect(where(s, 2)).toBe("discard");
  });

  it("Inside Job draws 1, and the next card played has Both, its symbols spent outside the limit", () => {
    let s = play(g, withCard("inside_job", false), 1);
    expect(hand(s)).toEqual([2, 3, 4, 5, 6]);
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

  // [upgraded, energy and spends before, energy and spends after]
  it.each([
    [false, [3, 2], [2, 3]], [false, [0, 2], [2, 1]], [false, [5, 2], [2, 5]], [false, [2, 2], [2, 2]],
    [true, [3, 2], [3, 3]], [true, [0, 2], [2, 2]], [true, [5, 2], [5, 5]],
  ] as const)("Switcheroo (upgraded %s) makes %j energy and spends into %j, for this turn, and once a turn", (up, before, after) => {
    const room = (s: GameState) => spendLimit({ state: s, run: s.run, enc: enc(s), game: g } as unknown as EncSim);
    const held = edit(withCard("switcheroo", up), (c) => void (enc(c).player.energy = before[0]));
    expect([p(held).energy, room(held)]).toEqual(before);
    // The numbers its words come to are what comes, the least spend of 1 too.
    const { screen } = observe(g, held);
    const said = screen.view === "encounter" ? screen.hand.find((h) => h.uid === cardUid(1))!.text : "";
    const [e, l] = before;
    expect(said).toBe(`This turn, ${up ? `the lower of your energy (${e}) and your spend limit (${l}) rises to match the other` : e === 0 ? "your energy (0) becomes 2 and your spend limit (2) becomes 1" : `your energy (${e}) and your spend limit (${l}) change places`}. Once a turn.`);
    const s = play(g, held, 1);
    expect([p(s).energy, room(s)]).toEqual(after);
    const back = edit(s, (c) => { enc(c).piles.discard = enc(c).piles.discard.filter((u) => u !== cardUid(1)); enc(c).piles.hand.push({ uid: cardUid(1), paired: false }); });
    expect(legalActions(g, back).some((l) => l.action.t === "play" && l.action.card === cardUid(1))).toBe(false);
    expect([3, 2]).toEqual([p(end(g, s)).energy, room(end(g, s))]);
  });

  it.each([[false, 1], [true, 2]])("Under the Table (upgraded %s) nets 1 energy, draws 2 and leaves %i of the 2 spends this turn", (up, spends) => {
    const s = play(g, withCard("under_the_table", up), 1);
    expect(p(s).energy).toBe(3 - 1 + 2);
    expect(hand(s).length).toBe(4 + 2);
    expect(widestSpend(s)).toBe(spends);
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
    [false, true, 5],
    [true, false, 5],
    [true, true, 5],
  ])("Marked Bill (upgraded %s, Paired %s) played costs 0, leaves %i energy, and Exhausts", (up, paired, energy) => {
    const s = play(g, setHand(withCard("marked_bill", up), [1, 2, 3, 4, 5], paired ? [1] : []), 1);
    expect(p(s).energy).toBe(energy);
    expect(where(s, 1)).toBe("discard");
  });

  it.each([false, true])("Marked Bill (upgraded %s) spent: its key and wild reach the case, and it goes to the discard pile", (up) => {
    const s = endSpend(setHand(withCard("marked_bill", up), [1, 2, 3, 4, 5]), [1]).state;
    expect(caseShape(s)).toEqual(["2/40"]);
    expect(where(s, 1)).toBe("discard");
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

  it("The Fix Is In: what a turn leaves of the spend limit is there on the next, on top of its own, and adds up", () => {
    const room = (s: GameState) => { const v = observe(g, s).screen; return v.view === "encounter" ? v.spendLimit : -1; };
    const s = play(g, withCard("the_fix_is_in", false), 1), all = room(s);
    const one = end(g, s, [2]);
    expect(room(one)).toBe(all + (all - 1));
    expect(room(end(g, one))).toBe(all + room(one));
    expect(room(end(g, end(g, withCard("the_fix_is_in", false))))).toBe(all);
  });

  it("The Fix Is In: a card played with Both leaves the whole limit, as it takes no spend (regression: it was taken off what carries over)", () => {
    const room = (s: GameState) => { const v = observe(withBoth, s).screen; return v.view === "encounter" ? v.spendLimit : -1; };
    const withBoth = gameWith({ cards: [...legworkCards, ...fixerCards, ...neutralCards], cases: [arena] });
    const begun = start(withBoth, { case: "lf_arena", deck: [{ card: "the_fix_is_in", upgraded: false }, { card: "smoking_gun", upgraded: false }, ...FILLER] });
    const all = room(begun), gun = play(withBoth, play(withBoth, begun, 1), 2, 1);
    expect(room(end(withBoth, gun))).toBe(2 * all);
    expect(room(end(withBoth, gun, [3]))).toBe(2 * all - 1);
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

  it.each([[false, 2], [true, 3]])("Second Look (upgraded %s) scries 2, %i times: Long Way Round draws once for each (T5)", (up, k) => {
    let s = play(g, setHand(withCard("second_look", up, ["long_way_round", ...FILLER]), [1, 2, 3, 4, 5]), 2);
    s = play(g, s, 1);
    expect(scryShows(s)).toEqual([6, 7]);
    const [after, answered] = answerAll(s);
    expect([answered, hand(after).length, p(after).energy]).toEqual([k, 3 + k, 1]);
  });

  it.each([
    [false, 3, true, 0],
    [false, 2, false, 0],
    [true, 3, true, 3],
    [true, 2, false, 0],
  ])("Read His Moves (upgraded %s) keeping %i: the target Hesitates %s with %i Shaken, and the card Exhausts", (up, kept, hes, shaken) => {
    let s = play(g, withCard("read_his_moves", up), 1, 1);
    s = scryKeep(g, s, scryShows(s).slice(0, kept));
    expect([hesitates(s, 1), statusOn(s, 1, "shaken"), hesitates(s, 2), where(s, 1), p(s).energy]).toEqual([hes, shaken, false, "discard", 2]);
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
    [true, false, [7]],
    [true, true, [7, 7, 7]],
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

  it.each([[false, 0], [true, 6]])("Everybody Gets Theirs (upgraded %s): %i to every enemy as it lands; each Paired card spent deals 6 to every enemy", (up, first) => {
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
    expect([p(s).block, hesitates(s, 1), statusOn(s, 1, "exposed"), hesitates(s, 2), where(s, 1), p(s).energy]).toEqual([9, hes, exposed, false, "discard", 2]);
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
    [false, false, "0/40", "discard"],
    [false, true, "1/40", "discard"],
    [true, false, "0/40", "discard"],
    [true, true, "1/40", "discard"],
  ])("Dot the I's (upgraded %s, Paired %s) draws 1, fills the case to %s, and goes to its %s pile", (up, isPaired, shape, pile) => {
    const s = play(g, paired("dot_the_is", up, isPaired), 1);
    expect([caseShape(s), hand(s).length, where(s, 1), p(s).energy]).toEqual([[shape], 5, pile, 2]);
  });

  it.each([[false, [] as number[], 3], [false, [2, 4], 5], [true, [] as number[], 3], [true, [2, 4], 5]])("Payday (upgraded %s) with %j Paired gains 1 energy for each (%i), costs 0 and Exhausts", (up, pairs, energy) => {
    const s = play(g, setHand(withCard("payday", up), [1, 2, 3, 4, 5], pairs), 1);
    expect([p(s).energy, hand(s).length, where(s, 1)]).toEqual([energy, up ? 6 : 4, "discard"]);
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
