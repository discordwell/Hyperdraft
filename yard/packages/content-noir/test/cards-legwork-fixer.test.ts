// Bible part 4 sections 2 and 4: every Legwork and Fixer reward card not
// already among part 1's samples. Each card's text is rendered from its data
// and compared with the bible's, and each is played through the real `step`
// with exact amounts, targets and timing, base and upgraded, every branch.

import { describe, expect, it } from "vitest";
import type { CardDef, Effect, GameState } from "@yard/core";
import { cardDef, cardId, cardText, cardUid, legalActions, OPS_ALLOWED_IN, parseSpendPayload, spendAction, triggerFeedsItself, upgradeText } from "@yard/core";
import { fixerCards } from "../src/cards/fixer.ts";
import { legworkCards } from "../src/cards/legwork.ts";
import { act, caseOf, notSample, caseShape, edit, enc, end, flatEvents, gameWith, play, POST, scryKeep, scryKeepAll, scryShows, setHand, start, symbolsGoal } from "./verify/helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const arena = caseOf("lf_arena", { enemies: [POST, POST], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });
const g = gameWith({ cards: [...legworkCards, ...fixerCards], cases: [arena] });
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
  shoe_leather: ["Deal 5 damage. Scry 2.", "Deal 7 damage. Scry 3."],
  peephole: ["Scry 2.", "Scry 3."],
  stakeout: ["Gain 3 Block, plus 1 for each card in your window.", "Gain 4 Block, plus 2 for each card in your window."],
  follow_the_trail: ["Draw cards equal to the number of cards in your window.", "Costs 1. Draw cards equal to the number of cards in your window."],
  tip_off: ["Draw 2 cards. Put 2 cards from your hand on top of your draw pile.", "Draw 3 cards. Put 2 cards from your hand on top of your draw pile."],
  dragnet: ["Deal 4 damage to all enemies. Scry 3.", "Deal 6 damage to all enemies. Scry 4."],
  long_way_round: ["Whenever you scry, draw 1 card.", "Costs 0. Whenever you scry, draw 1 card."],
  eyes_open: ["Scry 3. If your window holds 3 or more cards, gain 1 energy.", "Scry 4. If your window holds 3 or more cards, gain 1 energy."],
  dead_to_rights: ["Whenever you scry, gain 1 Grit.", "Costs 0. Whenever you scry, gain 1 Grit."],
  crime_scene: [
    "Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust.",
    "Costs 0. Put 5 cards from your hand on top of your draw pile. Scry 5. Draw 5 cards. Exhaust.",
  ],
  case_board: ["If your window holds 3 or more cards, your spend limit is 1 higher.", "Costs 1. If your window holds 3 or more cards, your spend limit is 1 higher."],
  sleeve_card: ["Pocket. Gain 5 Block. Paired: gain 8 Block instead.", "Pocket. Gain 7 Block. Paired: gain 11 Block instead."],
  jimmy: ["Deal 3 damage twice, plus once for each Paired card in your hand.", "Deal 4 damage twice, plus once for each Paired card in your hand."],
  inside_job: ["The next card you play this turn has Both. Draw 1 card.", "The next card you play this turn has Both. Draw 2 cards."],
  under_the_table: [
    "Your spend limit is 1 lower this turn. Gain 2 energy. Draw 2 cards. Exhaust.",
    "Your spend limit is 1 lower this turn. Gain 2 energy. Draw 3 cards. Exhaust.",
  ],
  rainy_day_fund: ["At the end of your turn, gain 3 Block for each energy you have.", "Costs 0. At the end of your turn, gain 3 Block for each energy you have."],
  marked_bill: [
    "Pocket. Paired: gain 1 energy. Spent: next turn, draw 1 card. Exhaust.",
    "Pocket. Paired: gain 2 energy. Spent: next turn, draw 1 card. Exhaust.",
  ],
  on_the_payroll: ["At the start of your turn, draw cards equal to the number of Paired cards in your hand.", "Costs 1. At the start of your turn, draw cards equal to the number of Paired cards in your hand."],
  the_fix_is_in: [
    "At the end of your turn, Paired cards left in your hand stay in your hand.",
    "Costs 1. At the end of your turn, Paired cards left in your hand stay in your hand.",
  ],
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
  it.each([[false, 5, 2], [true, 7, 3]])("Shoe Leather (upgraded %s) deals %i to the chosen enemy only, then scries %i", (up, n, k) => {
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

  it.each([[false, 0, 3], [false, 4, 7], [true, 0, 4], [true, 4, 12]])("Stakeout (upgraded %s) with a window of %i gains %i Block", (up, w, b) => {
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

  it.each([[false, 4, 3], [true, 6, 4]])("Dragnet (upgraded %s) deals %i to every enemy, then scries %i", (up, n, k) => {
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

  // 2026-12-06: both faces ask a window of 3 (the upgrade asked 5 and was worse than the base in a window of 4).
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
    const [a, b, c] = scryShows(s);
    void b;
    s = scryKeep(g, s, [a!, c!]);
    expect([windowOf(s).length, p(s).energy]).toEqual([2, 2]);
  });

  it("Eyes Open (rule 87, 2026-12-06): discarding the card an earlier scry kept also counts against the bar", () => {
    const s = play(g, withWindow(withCard("eyes_open"), 1), 1);
    const [w, x, y] = scryShows(s);
    expect([scryKeep(g, s, [x!, y!]), scryKeep(g, s, [x!, y!, w!])].map((t) => [windowOf(t).length, p(t).energy])).toEqual([[2, 2], [3, 3]]);
  });

  // 2026-12-06, BRIEF 5.10: Legwork's Demon Form, a Grit for each scry that revealed a card (V24).
  it.each([[false, 1], [true, 0]])("Dead to Rights (upgraded %s, costs %i): each scry gains 1 Grit, every later scry too", (up, c) => {
    let s = play(g, withCard("dead_to_rights", up, ["snoop", "snoop", ...FILLER.slice(2)]), 1);
    expect([where(s, 1), p(s).energy, p(s).statuses.grit]).toEqual(["habits", 3 - c, 0]);
    s = scryAllBack(play(g, s, 2)); // Snoop: Scry 3, then draw 1
    expect(p(s).statuses.grit).toBe(1);
    s = scryAllBack(play(g, s, 3)); // the second Snoop
    expect(p(s).statuses.grit).toBe(2);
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

  it.each([[false, 2], [true, 1]])("Case Board (upgraded %s, costs %i): a window of 3 or more gives a third spend, read live", (up, c) => {
    let s = play(g, withCard("case_board", up), 1);
    expect([where(s, 1), p(s).energy]).toEqual(["habits", 3 - c]);
    expect(widestSpend(s)).toBe(2);
    expect(widestSpend(withWindow(s, 2))).toBe(2);
    expect(widestSpend(withWindow(s, 3))).toBe(3);
    const r = endSpend(withWindow(s, 3), [2, 3, 4]);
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
  it.each([[false, 2], [true, 1]])("On the Payroll (upgraded %s, costs %i): each later turn draws a card for each Paired card in the hand", (up, c) => {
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
