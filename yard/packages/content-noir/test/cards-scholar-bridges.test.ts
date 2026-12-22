// Bible part 4 sections 5 and 6: the Scholar's reward cards and the bridges
// written in cards/scholar.ts and cards/bridges.ts. Each card's text is
// rendered by the engine and compared with the printed text, and each card is
// played (or spent) through the real `step` in a small hand-built state.

import { describe, expect, it } from "vitest";
import type { CardDef, CardFace, Content, Effect, GameState, HabitFace, Op, PlayableCardDef } from "@yard/core";
import { cardId, cardText, cardUid, loopOf, observe, OPS_ALLOWED_IN, spendAction, stepKey, triggerFeedsItself, upgradeText } from "@yard/core";
import { scholarCards } from "../src/cards/scholar.ts";
import { bridgeCards } from "../src/cards/bridges.ts";
import { act, caseOf, caseShape, DUMMY, edit, enc, end, flatEvents, gameWith, play, POST, scryKeep, scryShows, setHand, skill, start, sym, symbolsGoal } from "./verify/helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const big = { key: "big", goals: [symbolsGoal(40, ...ALL)] as never };
const one = (key: string, s: (typeof ALL)[number]) => ({ key, goals: [symbolsGoal(1, s)] as never });
const optional = (size: number) => ({ key: stepKey("o"), name: "o", goal: symbolsGoal(size, "book") as never, reward: [] });

const testCards: CardDef[] = [
  sym("s_boot", "boot"), sym("s_lens", "lens"), sym("s_lips", "lips"), sym("s_key", "key"), sym("s_book", "book"), sym("s_wild", "wild"),
  sym("s_bootlens", "boot", "lens"), sym("s_lipskey", "lips", "key"), sym("s_lipskeybook", "lips", "key", "book"),
  // The doubled pool's tests: a free card that gains 2 Grit (Mean Streak's hook).
  skill("s_grit", ["lips"], [{ op: "gainGrit", n: 2 }]),
];

const G = gameWith({
  cards: [...scholarCards, ...bridgeCards, ...testCards],
  cases: [
    caseOf("sb_arena", { enemies: [POST, POST], steps: [big] }),
    caseOf("sb_steps", { enemies: [POST], steps: [one("a", "lips"), one("b", "key"), big] }),
    caseOf("sb_opt2", { enemies: [POST], steps: [big], optional: optional(2) }),
    caseOf("sb_opt3", { enemies: [POST], steps: [big], optional: optional(3) }),
    // The doubled pool's kill tests: enemy 1 has 5 HP, enemy 2 200; neither acts.
    caseOf("sb_dummy", { enemies: [DUMMY, POST], steps: [big] }),
    caseOf("sb_dummy_steps", { enemies: [DUMMY, POST], steps: [one("a", "lips"), one("b", "key"), big] }),
    caseOf("sb_steps2", { enemies: [POST, POST], steps: [one("a", "lips"), one("b", "key"), big] }),
  ],
});

const PAD = Array.from({ length: 10 }, () => "s_book");
type Entry = string | { card: string; upgraded: boolean };
/** The listed cards on top (uid 1 first), then book-only padding; the first hand is uids 1-5. */
const begin = (first: Entry[], opts: { case?: string; up?: boolean } = {}): GameState =>
  start(G, {
    case: opts.case ?? "sb_arena",
    deck: [...first.map((c, i) => (i === 0 && opts.up === true && typeof c === "string" ? { card: c, upgraded: true } : c)), ...PAD],
  });

const hp = (s: GameState, uid: number) => enc(s).enemies.find((e) => e.uid === uid)!.hp;
const hand = (s: GameState) => enc(s).piles.hand.map((h) => h.uid as number);
const energy = (s: GameState) => enc(s).player.energy;
type Events = ReturnType<typeof act>["events"];
const blockGained = (events: Events) =>
  flatEvents(events).filter((e) => e.e === "block" && (e["unit"] as { unit: string }).unit === "player" && (e["delta"] as number) > 0).map((e) => e["delta"]);
const hits = (events: Events) => flatEvents(events).filter((e) => e.e === "hit").map((e) => e["amount"]);
const hunchWilds = (events: Events) => flatEvents(events).find((e) => e.e === "hunch")?.["wilds"] ?? 0;
const endTurn = (s: GameState, spend: number[] = []) => act(G, s, spendAction(spend.map(cardUid).sort((a, b) => a - b)));
/** Moves deck uids from the unseen draw pile into the window, in order. */
const withWindow = (s: GameState, uids: number[]) =>
  edit(s, (c) => {
    const p = enc(c).piles;
    p.unseen = p.unseen.filter((u) => !uids.includes(u));
    p.window = uids.map(cardUid);
  });
/** Answers every pending scry keeping each card where it lies, but discarding the revealed cards listed by reveal order (counted across scries). */
function scryAll(s: GameState, discard: number[] = []): GameState {
  let i = 0;
  for (let p = enc(s).pending?.choice; p?.choice === "scryPlace"; p = enc(s).pending?.choice) {
    const out = new Set(p.revealed.filter((_, k) => discard.includes(i + k)));
    i += p.revealed.length;
    s = scryKeep(G, s, scryShows(s).filter((u) => !out.has(cardUid(u))));
  }
  return s;
}

// ---------------------------------------------------------------------------

const tc = { game: G, combat: null } as const;
const byName = (name: string): PlayableCardDef => {
  const d = [...scholarCards, ...bridgeCards].find((c) => c.name === name);
  if (d === undefined || d.type === "junk") throw new Error(name);
  return d;
};

describe("bible part 4 sections 5 and 6: printed card lines", () => {
  it.each<[string, string, number, string, string[], string, string]>([
    ["Index Cards", "common", 1, "skill", ["boot", "lips", "book"], "Gain 6 Block. Spent: gain 2 Block.", "Gain 9 Block. Spent: gain 3 Block."],
    ["Make the Connection", "common", 1, "skill", ["lips"], "Draw 1 card, plus 1 for each filled step.", "Draw 2 cards, plus 1 for each filled step."],
    [
      "Lateral Thinking", "uncommon", 1, "skill", ["book", "wild"],
      "Draw 2 cards. If the other cards in your hand show 4 or more different symbols, gain 1 energy.",
      "Draw 3 cards. If the other cards in your hand show 4 or more different symbols, gain 1 energy.",
    ],
    ["Process of Elimination", "uncommon", 1, "skill", ["lens", "book"], "Exhaust up to 2 cards from your hand. Draw 2 cards.", "Exhaust up to 3 cards from your hand. Draw 2 cards."],
    [
      "Train of Thought", "uncommon", 1, "habit", ["book"],
      "Whenever you get a Hunch, next turn, gain 1 energy and draw 1 card.", "Costs 0. Whenever you get a Hunch, next turn, gain 1 energy and draw 1 card.",
    ],
    ["Loose Thread", "uncommon", 1, "skill", ["boot", "lips", "key"], "Draw 1 card. Spent: next turn, draw 2 cards.", "Costs 0. Draw 1 card. Spent: next turn, draw 2 cards."],
    ["Method", "uncommon", 1, "habit", ["wild"], "Whenever you get a Hunch, gain 3 Grit.", "Costs 0. Whenever you get a Hunch, gain 3 Grit."],
    [
      "Throw the Book at Him", "uncommon", 1, "attack", ["book"],
      "Exhaust up to 4 cards from your hand. Deal 6 damage once, plus once for each card Exhausted this encounter. Exhaust.",
      "Exhaust up to 4 cards from your hand. Deal 8 damage once, plus once for each card Exhausted this encounter.",
    ],
    [
      "Airtight Case", "uncommon", 2, "habit", ["book"],
      "At the start of your turn, deal 3 damage to all enemies, plus 3 for each filled step.", "Costs 1. At the start of your turn, deal 3 damage to all enemies, plus 3 for each filled step.",
    ],
    ["Mind Palace", "rare", 2, "habit", ["book", "wild"], "Hunch needs 3 different symbols, not 4.", "Costs 1. Hunch needs 3 different symbols, not 4."],
    [
      "Telegraphed", "uncommon", 2, "attack", ["boot", "lens"],
      "Deal 5 damage twice. If your window holds 2 or more cards, deal 5 damage twice.", "Deal 6 damage twice. If your window holds 2 or more cards, deal 6 damage twice.",
    ],
    [
      "Dig Up Dirt", "uncommon", 1, "skill", ["lens", "lips"],
      "Scry 2. Apply Shaken equal to the number of cards in your window.", "Scry 3. Apply Shaken equal to the number of cards in your window.",
    ],
    ["Stack the Deck", "uncommon", 1, "skill", ["lens", "key"], "Scry 3. Put a card from your hand on top of your draw pile.", "Scry 4. Put a card from your hand on top of your draw pile."],
    [
      "Cross-Check", "uncommon", 1, "skill", ["lens", "book"],
      "Scry 3. If your window shows 3 or more different symbols, draw 2 cards.", "Scry 4. If your window shows 3 or more different symbols, draw 2 cards.",
    ],
    ["Squeeze", "uncommon", 1, "skill", ["lips", "key"], "Apply 2 Exposed. Paired: apply 2 Shaken.", "Apply 3 Exposed. Paired: apply 3 Shaken."],
    ["Filing System", "uncommon", 1, "habit", ["key", "book"], "Whenever you spend a card, gain 2 Block.", "Costs 0. Whenever you spend a card, gain 2 Block."],
  ])("%s: %s, cost %i, %s, symbols, text and upgraded text", (name, rarity, cost, type, symbols, text, upText) => {
    const d = byName(name);
    expect([d.rarity, d.base.cost, d.type, [...d.symbols]]).toEqual([rarity, cost, type, symbols]);
    expect(cardText(tc, d, false)).toBe(text);
    expect(upgradeText(tc, d)).toBe(upText);
  });

  it("each slot uses only its operations (OPS_ALLOWED_IN), and no Habit trigger feeds itself (V28)", () => {
    const opsIn = (effect: Effect): Op[] =>
      effect.flatMap((op) => (op.op === "if" ? [op, ...opsIn(op.then), ...opsIn(op.else)] : op.op === "delay" ? [op, ...opsIn(op.effect)] : [op]));
    const bad: string[] = [];
    const check = (where: string, slot: keyof typeof OPS_ALLOWED_IN, effect: Effect) => {
      const allowed: readonly string[] = OPS_ALLOWED_IN[slot];
      for (const op of opsIn(effect)) if (!allowed.includes(op.op)) bad.push(`${where} ${slot}: ${op.op}`);
    };
    for (const d of [...scholarCards, ...bridgeCards]) {
      if (d.type === "junk") continue;
      for (const f of [d.base, d.upgraded]) {
        check(d.name, "card", f.effect);
        if (f.spent !== undefined) check(d.name, "spent", f.spent);
        if (d.type === "habit") {
          for (const t of (f as HabitFace).passives.triggers) {
            check(d.name, "passive", t.effect);
            if (triggerFeedsItself(t)) bad.push(`${d.name} feeds itself`);
          }
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("the Scholar's own cards keep part 4's archetype and bridges are archetype bridge", () => {
    expect(scholarCards.every((c) => c.type !== "junk" && c.archetype === "scholar")).toBe(true);
    // The doubled pool's bridges hold two commons and a rare beside the uncommons (content-plan.test.ts counts them).
    expect(bridgeCards.every((c) => c.type !== "junk" && c.archetype === "bridge")).toBe(true);
  });
});

// ---------------------------------------------------------------------------

describe("Scholar (book)", () => {
  it.each([[false, 6, 2], [true, 9, 3]])("Index Cards (upgraded %s): played, %i Block for 1 energy; spent, %i Block at the end of the turn", (up, played, spent) => {
    const p = play(G, begin(["index_cards"], { up }), 1);
    expect([enc(p).player.block, energy(p)]).toEqual([played, 2]);
    expect(blockGained(endTurn(begin(["index_cards"], { up }), [1]).events)).toEqual([spent]);
    // Not spent and not played, it does nothing.
    expect(blockGained(endTurn(begin(["index_cards"], { up }), []).events)).toEqual([]);
  });

  it("Make the Connection draws 1 with no filled step, 1 plus 1 for each filled step after the case moves", () => {
    const none = play(G, begin(["make_the_connection"], { case: "sb_steps" }), 1);
    expect([hand(none).length, energy(none)]).toEqual([5, 2]);
    // Turn 1 spends lips and key: two steps fill. Turn 2's hand is uids 6-10, Make the Connection first.
    let s = begin(["s_lips", "s_key", "s_book", "s_book", "s_book", "make_the_connection"], { case: "sb_steps" });
    s = end(G, s, [1, 2]);
    expect(caseShape(s)).toEqual(["done", "done", "0/40"]);
    expect(hand(s)[0]).toBe(6);
    s = play(G, s, 6);
    expect(hand(s).length).toBe(4 + 3);
  });

  it("Make the Connection upgraded draws 2 plus 1 for each filled step", () => {
    let s = begin(["s_lips", "s_key", "s_book", "s_book", "s_book", { card: "make_the_connection", upgraded: true }], { case: "sb_steps" });
    s = play(G, end(G, s, [1, 2]), 6);
    expect(hand(s).length).toBe(4 + 4);
  });

  it("Lateral Thinking draws 2, then gains 1 energy if the other cards show 4 or more different symbols, read after the draw", () => {
    const four = play(G, begin(["lateral_thinking", "s_boot", "s_lens", "s_lips", "s_key"]), 1);
    expect([hand(four).length, energy(four)]).toEqual([6, 3]);
    const few = play(G, begin(["lateral_thinking", "s_book", "s_book", "s_book", "s_book"]), 1);
    expect([hand(few).length, energy(few)]).toEqual([6, 2]);
    // Three different before the draw; the drawn lips makes four.
    const drawn = play(G, begin(["lateral_thinking", "s_boot", "s_lens", "s_book", "s_book", "s_lips"]), 1);
    expect(energy(drawn)).toBe(3);
    // Wilds show no symbol.
    const wild = play(G, begin(["lateral_thinking", "s_boot", "s_lens", "s_wild", "s_book"]), 1);
    expect(energy(wild)).toBe(2);
  });

  it("Lateral Thinking upgraded draws 3", () => {
    const s = play(G, begin(["lateral_thinking", "s_boot", "s_lens", "s_lips", "s_key"], { up: true }), 1);
    expect([hand(s).length, energy(s)]).toEqual([7, 3]);
  });

  it("Process of Elimination Exhausts up to 2 chosen cards (Junk included), then draws 2", () => {
    let s = play(G, begin(["process_of_elimination", "bruise", "s_boot", "s_lens", "s_lips"]), 1);
    expect(enc(s).pending?.choice).toEqual({ choice: "exhaustFromHand", remaining: 2 });
    s = act(G, s, { t: "chooseCard", card: cardUid(2) }).state;
    s = act(G, s, { t: "chooseCard", card: cardUid(3) }).state;
    expect(enc(s).pending).toBeNull();
    expect(enc(s).piles.exhausted).toEqual([2, 3]);
    expect(hand(s)).toEqual([4, 5, 6, 7]);
    expect(energy(s)).toBe(2);
  });

  it("Process of Elimination may stop early, and upgraded takes up to 3", () => {
    let early = play(G, begin(["process_of_elimination", "bruise", "s_boot", "s_lens", "s_lips"]), 1);
    early = act(G, early, { t: "chooseCard", card: cardUid(2) }).state;
    early = act(G, early, { t: "doneChoosing" }).state;
    expect([enc(early).piles.exhausted, hand(early)]).toEqual([[2], [3, 4, 5, 6, 7]]);
    let up = play(G, begin(["process_of_elimination", "bruise", "s_boot", "s_lens", "s_lips"], { up: true }), 1);
    expect(enc(up).pending?.choice).toEqual({ choice: "exhaustFromHand", remaining: 3 });
    for (const u of [2, 3, 4]) up = act(G, up, { t: "chooseCard", card: cardUid(u) }).state;
    expect([enc(up).piles.exhausted, hand(up)]).toEqual([[2, 3, 4], [5, 6, 7]]);
  });

  it.each([[false, 2], [true, 3]])("Train of Thought (upgraded %s): a Hunch turn gives 1 energy and 1 card next turn; no Hunch, nothing", (up, after) => {
    const s = play(G, begin(["train_of_thought", "s_bootlens", "s_lipskey", "s_book", "s_book"], { up }), 1);
    expect([enc(s).piles.habits, energy(s)]).toEqual([[1], after]);
    const r = endTurn(s, [2, 3]);
    expect(hunchWilds(r.events)).toBe(1);
    expect([energy(r.state), hand(r.state).length, enc(r.state).delayed]).toEqual([4, 6, []]);
    const quiet = endTurn(s, [4, 5]);
    expect(hunchWilds(quiet.events)).toBe(0);
    expect([energy(quiet.state), hand(quiet.state).length]).toEqual([3, 5]);
  });

  it("Train of Thought: without it in play a Hunch gives nothing next turn", () => {
    const r = endTurn(begin(["s_book", "s_bootlens", "s_lipskey", "s_book", "s_book"]), [2, 3]);
    expect(hunchWilds(r.events)).toBe(1);
    expect([energy(r.state), hand(r.state).length]).toEqual([3, 5]);
  });

  it.each([[false, 2], [true, 3]])("Loose Thread (upgraded %s): played, draw 1; spent, draw 2 more next turn", (up, after) => {
    const p = play(G, begin(["loose_thread"], { up }), 1);
    expect([hand(p).length, energy(p)]).toEqual([5, after]);
    // Played, the Spent: text does not happen.
    expect(hand(end(G, p)).length).toBe(5);
    const spent = end(G, begin(["loose_thread"], { up }), [1]);
    expect([enc(spent).turn, hand(spent).length]).toEqual([2, 7]);
  });

  // 2026-12-06, BRIEF 5.10: the Hunch grows Grit for the fight.
  it.each([[false, 2], [true, 3]])("Method (upgraded %s): in play, a Hunch gains 3 Grit; out of play it does not", (up, after) => {
    const deck = ["method", "s_bootlens", "s_lipskey", "s_book", "s_book"];
    const s = play(G, begin(deck, { up }), 1);
    expect([enc(s).piles.habits, energy(s)]).toEqual([[1], after]);
    const r = endTurn(s, [2, 3]);
    expect(hunchWilds(r.events)).toBe(1);
    expect(enc(r.state).player.statuses.grit).toBe(3);
    expect(enc(endTurn(begin(deck, { up }), [2, 3]).state).player.statuses.grit).toBe(0);
    // No Hunch, no Grit.
    expect(enc(endTurn(s, [4]).state).player.statuses.grit).toBe(0);
  });

  // 2026-12-06, BRIEF 5.8: Fiend Fire in the scholar's voice.
  // Extra loose (the one tuning): up to 4, and the upgrade no longer Exhausts itself.
  it.each([[false, 6], [true, 8]])("Throw the Book at Him (upgraded %s): Exhaust up to 4 chosen cards, then %i once plus once per card Exhausted this encounter; the base Exhausts itself", (up, n) => {
    let s = play(G, begin(["throw_the_book", "s_boot", "s_lens", "s_lips", "s_key", "s_book"], { up }), 1, 1);
    expect(enc(s).pending?.choice).toEqual({ choice: "exhaustFromHand", remaining: 4 });
    for (const uid of [2, 3, 4]) s = act(G, s, { t: "chooseCard", card: cardUid(uid) }).state;
    s = act(G, s, { t: "doneChoosing" }).state;
    expect([hp(s, 1), enc(s).piles.exhausted, hand(s)]).toEqual([200 - 4 * n, up ? [2, 3, 4] : [2, 3, 4, 1], [5]]);
    // Nothing chosen: one hit.
    let none = play(G, begin(["throw_the_book"], { up }), 1, 1);
    none = act(G, none, { t: "doneChoosing" }).state;
    expect(hp(none, 1)).toBe(200 - n);
  });

  // 2026-12-06, BRIEF 5.10: the Scholar's Demon Form; not an attack (rule 64), so no Grit and no Exposed.
  it.each([[false, 2], [true, 1]])("Airtight Case (upgraded %s, costs %i): every later turn deals 3, plus 3 a filled step, to every enemy", (up, c) => {
    let s = play(G, begin(["airtight_case", "s_lips", "s_key", "s_book", "s_book"], { case: "sb_steps", up }), 1);
    expect([enc(s).piles.habits, energy(s)]).toEqual([[1], 3 - c]);
    s = edit(s, (x) => { enc(x).player.statuses.grit = 5; enc(x).enemies[0]!.statuses.exposed = 2; });
    // Spend lips and key: steps a and b fill; the next turn deals 3 + 3 x 2.
    s = endTurn(s, [2, 3]).state;
    expect([enc(s).turn, hp(s, 1)]).toEqual([2, 200 - 9]);
  });

  it.each([[false, 1], [true, 2]])("Mind Palace (upgraded %s): in play, 3 different spent symbols make a Hunch; out of play they do not", (up, after) => {
    const deck = ["mind_palace", "s_bootlens", "s_lips", "index_cards", "s_lipskeybook"];
    const s = play(G, begin(deck, { up }), 1);
    expect(energy(s)).toBe(after);
    expect(hunchWilds(endTurn(s, [2, 3]).events)).toBe(1);
    // Index Cards alone shows three symbols, so spending it alone is a Hunch.
    expect(hunchWilds(endTurn(s, [4]).events)).toBe(1);
    // All five still give 2.
    expect(hunchWilds(endTurn(s, [2, 5]).events)).toBe(2);
    expect(hunchWilds(endTurn(begin(deck, { up }), [2, 3]).events)).toBe(0);
  });
});

// ---------------------------------------------------------------------------

describe("bridges", () => {
  it.each([[false, 5], [true, 6]])("Telegraphed (upgraded %s): %i twice; with 2 or more cards in the window, twice more", (up, n) => {
    const s = begin(["telegraphed"], { up });
    const short = act(G, withWindow(s, [6]), { t: "play", card: cardUid(1), target: 1 as never });
    expect(hits(short.events)).toEqual([n, n]);
    expect([hp(short.state, 1), energy(short.state)]).toEqual([200 - 2 * n, 1]);
    const long = act(G, withWindow(s, [6, 7]), { t: "play", card: cardUid(1), target: 1 as never });
    expect(hits(long.events)).toEqual([n, n, n, n]);
    expect(hp(long.state, 2)).toBe(200);
  });

  it("Telegraphed: Grit adds to every hit (28 damage with a window of 3 and 2 Grit)", () => {
    const s = edit(withWindow(begin(["telegraphed"]), [6, 7, 8]), (c) => void (enc(c).player.statuses.grit = 2));
    expect(hp(play(G, s, 1, 1), 1)).toBe(200 - 28);
  });

  it.each([[false, 2], [true, 3]])("Dig Up Dirt (upgraded %s) scries %i, then applies Shaken equal to the window to the chosen enemy", (up, n) => {
    let s = play(G, begin(["dig_up_dirt"], { up }), 1, 2);
    s = scryAll(s);
    expect(enc(s).piles.window.length).toBe(n);
    expect([enc(s).enemies[0]!.statuses.shaken, enc(s).enemies[1]!.statuses.shaken, energy(s)]).toEqual([0, n, 2]);
  });

  it("Dig Up Dirt counts the window after the scry: discards lower it, an earlier window raises it", () => {
    const discarded = scryAll(play(G, begin(["dig_up_dirt"]), 1, 1), [0]);
    expect(enc(discarded).enemies[0]!.statuses.shaken).toBe(1);
    const built = scryAll(play(G, withWindow(begin(["dig_up_dirt"]), [6, 7]), 1, 1));
    expect(enc(built).enemies[0]!.statuses.shaken).toBe(4);
  });

  it.each([[false, 3], [true, 4]])("Stack the Deck (upgraded %s) scries %i, then the card put back is drawn first next turn", (up, n) => {
    let s = scryAll(play(G, begin(["stack_the_deck", "s_boot", "s_lens", "s_lips", "s_key"], { up }), 1));
    expect(enc(s).piles.window.length).toBe(n);
    expect(enc(s).pending?.choice).toEqual({ choice: "topdeck", remaining: 1 });
    s = act(G, s, { t: "chooseCard", card: cardUid(3) }).state;
    expect([enc(s).pending, enc(s).piles.window[0], hand(s)]).toEqual([null, 3, [2, 4, 5]]);
    s = end(G, s);
    expect(hand(s)[0]).toBe(3);
  });

  it.each([[false, 3], [true, 4]])("Cross-Check (upgraded %s) scries %i, then draws 2 only if the window shows 3 or more different symbols", (up, n) => {
    // The window already holds a key; the scry reveals boot, lens, lips (and a book upgraded).
    const deck = ["cross_check", "s_book", "s_book", "s_book", "s_book", "s_key", "s_boot", "s_lens", "s_lips"];
    const yes = scryAll(play(G, withWindow(begin(deck, { up }), [6]), 1));
    expect([enc(yes).piles.window.length, hand(yes).length]).toEqual([1 + n - 2, 6]);
    // Without the key: boot, lens, lips (and book upgraded) in the window, 3 or more kinds.
    const no = scryAll(play(G, begin(deck.filter((c) => c !== "s_key"), { up }), 1));
    expect(hand(no).length).toBe(6);
    // Discarding during the scry takes symbols out of the window: key and lips (and book) are too few base.
    const lost = scryAll(play(G, withWindow(begin(deck, { up }), [6]), 1), [0, 1]);
    expect(hand(lost).length).toBe(up ? 6 : 4);
  });

  it.each([[false, 2], [true, 3]])("Squeeze (upgraded %s) applies %i Exposed; Paired, the same in Shaken too", (up, n) => {
    const plain = play(G, begin(["squeeze"], { up }), 1, 2);
    expect([enc(plain).enemies[1]!.statuses.exposed, enc(plain).enemies[1]!.statuses.shaken, enc(plain).enemies[0]!.statuses.exposed]).toEqual([n, 0, 0]);
    const paired = play(G, setHand(begin(["squeeze", "s_key"], { up }), [1, 2, 3, 4, 5], [1]), 1, 2);
    expect([enc(paired).enemies[1]!.statuses.exposed, enc(paired).enemies[1]!.statuses.shaken]).toEqual([n, n]);
  });

  it.each([[false, 2], [true, 3]])("Filing System (upgraded %s): in play, 2 Block once per card spent", (up, after) => {
    const s = play(G, begin(["filing_system", "s_boot", "s_lens", "s_book", "s_book"], { up }), 1);
    expect([enc(s).piles.habits, energy(s)]).toEqual([[1], after]);
    expect(blockGained(endTurn(s, [2, 3]).events)).toEqual([2, 2]);
    expect(blockGained(endTurn(s, [2]).events)).toEqual([2]);
    expect(blockGained(endTurn(s, []).events)).toEqual([]);
    // Not in play, spending gives nothing.
    expect(blockGained(endTurn(begin(["filing_system", "s_boot", "s_lens"], { up }), [2, 3]).events)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// The doubled pool (plan 2026-12-19, section 4): the Scholar's 13 and the bridges' 10 more, each printed as the renderer
// prints it (T4), each played for its own effect and for what its upgrade changes.

const NEW_SCHOLAR = ["shorthand", "weed_out", "by_the_book", "see_through_him", "the_big_picture", "public_record", "breakthrough", "blue_pencil", "midnight_oil", "jack_of_all_trades", "private_collection", "closing_argument", "the_whole_story"];
const NEW_BRIDGES = ["called_shot", "mean_streak", "knock_heads", "shake_him_down", "stool_pigeon", "spotter", "cast_a_wide_net", "three_card_monte", "get_it_in_writing", "double_entry"];

describe("the doubled pool: printed card lines (the renderer's print)", () => {
  it.each<[string, string, number, string, string[], string, string]>([
    ["Shorthand", "common", 1, "skill", ["boot", "key", "book"], "Gain 5 Block. Draw 1 card.", "Gain 5 Block. Draw 1 card. The next card you play this turn has Both."],
    [
      "Weed Out", "common", 1, "skill", ["wild"],
      "Exhaust up to 1 card from your hand. Gain 4 Block, plus 2 for each card Exhausted this encounter.",
      "Exhaust up to 2 cards from your hand. Gain 4 Block, plus 2 for each card Exhausted this encounter.",
    ],
    ["By the Book", "common", 1, "attack", ["boot", "lens", "book"], "Deal 8 damage. If 2 or more steps are filled, deal 8 damage.", "Deal 8 damage. If 2 or more steps are filled, deal 8 damage twice."],
    [
      "See Through Him", "common", 1, "skill", ["lips", "key", "book"],
      "Apply Exposed equal to the number of different symbols among the other cards in your hand.",
      "Apply Exposed equal to the number of different symbols among the other cards in your hand to all enemies.",
    ],
    ["The Big Picture", "uncommon", 1, "habit", ["book"], "Whenever you get a Hunch, deal 10 damage to all enemies.", "Draw 1 card. Whenever you get a Hunch, deal 10 damage to all enemies twice."],
    [
      "Public Record", "uncommon", 2, "attack", ["book"],
      "Deal 6 damage to all enemies for each different symbol in your hand.", "Apply 1 Exposed to all enemies. Deal 6 damage to all enemies for each different symbol in your hand.",
    ],
    ["Breakthrough", "uncommon", 1, "skill", ["lens"], "Gain energy equal to the number of filled steps. Exhaust.", "Fill 1. Gain energy equal to the number of filled steps. Exhaust."],
    [
      "Blue Pencil", "uncommon", 1, "skill", ["book"],
      "Exhaust up to 2 cards from your hand. If 4 or more cards are Exhausted this encounter, Fill 1.",
      "Exhaust up to 2 cards from your hand. If 4 or more cards are Exhausted this encounter, Fill 2.",
    ],
    ["Midnight Oil", "uncommon", 0, "skill", ["lens", "lips", "book"], "Next turn, draw 2 cards. Drink.", "Next turn, draw 2 cards and gain 1 energy. Drink."],
    [
      "Jack of All Trades", "uncommon", 0, "skill", ["book", "wild"],
      "Gain energy equal to the number of different symbols among the other cards in your hand. Exhaust.",
      "Gain energy equal to the number of different symbols among the other cards in your hand. Spent: next turn, gain 1 energy. Exhaust.",
    ],
    [
      "Private Collection", "uncommon", 1, "habit", ["book", "wild"],
      "Draw 1 card. Whenever you get a Hunch, next turn, draw cards equal to the number of filled steps.",
      "Fill 1. Draw 1 card. Whenever you get a Hunch, next turn, draw cards equal to the number of filled steps.",
    ],
    ["Closing Argument", "rare", 1, "habit", ["boot", "book"], "Whenever a step fills, deal 14 damage to all enemies.", "Fill 1. Whenever a step fills, deal 14 damage to all enemies."],
    [
      "The Whole Story", "rare", 2, "skill", ["boot", "key", "book"],
      "Draw 3 cards. If the other cards in your hand show 4 or more different symbols, Fill 3. Exhaust.",
      "Draw 3 cards. If the other cards in your hand show 3 or more different symbols, Fill 3. Exhaust.",
    ],
    ["Called Shot", "common", 1, "attack", ["boot", "lens"], "Scry 2. Deal 3 damage once for each card in your window.", "Scry 2. Deal 3 damage once, plus once for each card in your window."],
    ["Mean Streak", "uncommon", 1, "habit", ["boot", "lips"], "Whenever you gain Grit, apply 2 Bleeding to all enemies.", "Gain 2 Grit. Whenever you gain Grit, apply 2 Bleeding to all enemies."],
    ["Knock Heads", "uncommon", 1, "attack", ["boot", "key"], "Deal 5 damage to all enemies. Paired: deal 5 damage to all enemies again.", "Deal 5 damage to all enemies. Paired: deal 5 damage to all enemies twice."],
    ["Shake Him Down", "common", 1, "attack", ["boot", "book"], "Deal 6 damage. If you have 4 or more Grit, Fill 1.", "Gain 1 Grit. Deal 6 damage. If you have 4 or more Grit, Fill 1."],
    ["Stool Pigeon", "uncommon", 1, "skill", ["lens", "lips"], "Scry 2. If your window holds 3 or more cards, apply 4 Bleeding.", "Scry 2. If your window holds 3 or more cards, apply 4 Bleeding to all enemies."],
    ["Spotter", "uncommon", 0, "skill", ["lens", "key"], "Scry 1. Paired: scry 4 instead.", "Scry 2. Paired: scry 5 instead."],
    ["Cast a Wide Net", "uncommon", 1, "skill", ["lens", "book"], "Scry 1, plus 1 for each different symbol among the other cards in your hand.", "Scry 1, plus 2 for each different symbol among the other cards in your hand."],
    ["Three-Card Monte", "uncommon", 1, "skill", ["lips", "key"], "Apply 3 Bleeding. Paired: apply 3 Bleeding to all enemies.", "Apply 3 Bleeding. Paired: apply 3 Bleeding and 1 Exposed to all enemies."],
    [
      "Get It in Writing", "uncommon", 1, "skill", ["lips", "book"],
      "Draw 1 card. If the target has 2 or more different statuses, Fill 1.", "Apply 1 Shaken. Draw 1 card. If the target has 2 or more different statuses, Fill 1.",
    ],
    ["Double Entry", "rare", 2, "habit", ["key", "book"], "Whenever you spend a Paired card, Fill 1.", "Fill 1. Whenever you spend a Paired card, Fill 1."],
  ])("%s: %s, cost %i, %s, symbols, text and upgraded text", (name, rarity, cost, type, symbols, text, upText) => {
    const d = byName(name);
    expect([d.rarity, d.base.cost, d.type, [...d.symbols]]).toEqual([rarity, cost, type, symbols]);
    expect(cardText(tc, d, false)).toBe(text);
    expect(upgradeText(tc, d)).toBe(upText);
  });

  it("the files hold the 13 and the 10, after their first 13 and 10, in the plan's order", () => {
    expect(scholarCards.slice(13).map((c) => c.id)).toEqual(NEW_SCHOLAR);
    expect(bridgeCards.slice(10).map((c) => c.id)).toEqual(NEW_BRIDGES);
  });
});

/** Moves deck uids from the draw pile into the Exhausted pile, as earlier Exhausts this encounter would have. */
const withExhausted = (s: GameState, uids: number[]) =>
  edit(s, (c) => {
    const p = enc(c).piles;
    p.unseen = p.unseen.filter((u) => !uids.includes(u));
    p.exhausted = uids.map(cardUid);
  });
const choose = (s: GameState, uid: number) => act(G, s, { t: "chooseCard", card: cardUid(uid) }).state;
const done = (s: GameState) => act(G, s, { t: "doneChoosing" }).state;
const statusOn = (s: GameState, uid: number, status: "exposed" | "shaken" | "bleeding") => enc(s).enemies.find((e) => e.uid === uid)!.statuses[status];
const grit = (s: GameState, n: number) => edit(s, (c) => void (enc(c).player.statuses.grit = n));
/** Turn 1 spends a lips and a key in sb_steps (steps a and b fill); the card listed sits first in turn 2's hand, as uid 6. */
const twoFilled = (card: Entry, caseId = "sb_steps") => end(G, begin(["s_lips", "s_key", "s_book", "s_book", "s_book", card], { case: caseId }), [1, 2]);

describe("Scholar, the doubled pool", () => {
  it.each([[false], [true]])("Shorthand (upgraded %s): 5 Block and a card for 1 energy; upgraded, the next card played has Both, so its symbol is spent outside the limit", (up) => {
    let s = play(G, begin(["shorthand", "s_boot", "s_lens", "s_lips", "s_key", "s_book"], { up }), 1);
    expect([enc(s).player.block, hand(s), energy(s), enc(s).turnState.nextPlayHasBoth]).toEqual([5, [2, 3, 4, 5, 6], 2, up]);
    s = play(G, s, 2); // the boot card
    expect(enc(s).turnState.bothPlayed).toEqual(up ? [2] : []);
    expect(caseShape(end(G, s, [3, 4]))).toEqual([up ? "3/40" : "2/40"]);
  });

  it.each([[false, 1], [true, 2]])("Weed Out (upgraded %s) Exhausts up to %i chosen cards, then gains 4 Block plus 2 for each card Exhausted this encounter", (up, n) => {
    let s = play(G, begin(["weed_out", "bruise", "s_boot", "s_lens", "s_lips"], { up }), 1);
    expect(enc(s).pending?.choice).toEqual({ choice: "exhaustFromHand", remaining: n });
    s = choose(s, 2);
    if (up) s = choose(s, 3);
    expect([enc(s).pending, enc(s).piles.exhausted, enc(s).player.block, energy(s)]).toEqual([null, up ? [2, 3] : [2], 4 + 2 * n, 2]);
  });

  it("Weed Out counts the cards Exhausted earlier this encounter, and gives its 4 with none chosen", () => {
    const before = withExhausted(begin(["weed_out", "s_boot", "s_lens", "s_lips", "s_key"]), [7, 8]);
    expect(enc(choose(play(G, before, 1), 2)).player.block).toBe(4 + 2 * 3);
    expect(enc(done(play(G, before, 1))).player.block).toBe(4 + 2 * 2);
    expect(enc(done(play(G, begin(["weed_out"]), 1))).player.block).toBe(4);
  });

  it.each([[false, [8, 8]], [true, [8, 8, 8]]])("By the Book (upgraded %s): 8, and with 2 steps filled the gate's hits too: %j", (up, after) => {
    const none = act(G, begin(["by_the_book"], { up }), { t: "play", card: cardUid(1), target: 2 as never });
    expect([hits(none.events), hp(none.state, 2), hp(none.state, 1), energy(none.state)]).toEqual([[8], 192, 200, 2]);
    const s = twoFilled({ card: "by_the_book", upgraded: up }, "sb_steps2");
    expect(caseShape(s)).toEqual(["done", "done", "0/40"]);
    const r = act(G, s, { t: "play", card: cardUid(6), target: 2 as never });
    expect([hits(r.events), hp(r.state, 2)]).toEqual([after, 200 - 8 * after.length]);
  });

  it("By the Book (F0): with the target down to the first 8, the gate's hit lands on the next enemy", () => {
    const s = twoFilled("by_the_book", "sb_dummy_steps");
    const r = act(G, s, { t: "play", card: cardUid(6), target: 1 as never });
    expect(enc(r.state).enemies.map((e) => [e.uid, e.hp])).toEqual([[2, 192]]);
  });

  it.each([[false], [true]])("See Through Him (upgraded %s): Exposed equal to the different symbols among the other cards in hand, on the target, upgraded on every enemy", (up) => {
    // Upgraded it aims at no one (rule 71).
    const at = up ? null : 2;
    const four = play(G, begin(["see_through_him", "s_boot", "s_lens", "s_lips", "s_key"], { up }), 1, at);
    expect([statusOn(four, 2, "exposed"), statusOn(four, 1, "exposed"), energy(four)]).toEqual([4, up ? 4 : 0, 2]);
    // Books are one symbol however many; wilds are none (rule 2).
    const books = play(G, begin(["see_through_him", "s_book", "s_book", "s_wild", "s_wild"], { up }), 1, at);
    expect([statusOn(books, 2, "exposed"), statusOn(books, 1, "exposed")]).toEqual([1, up ? 1 : 0]);
  });

  it.each([[false, [10, 10], 4], [true, [10, 10, 10, 10], 5]])("The Big Picture (upgraded %s): in play, a Hunch deals 10 to every enemy, not an attack, no Grit added: %j", (up, h, held) => {
    const deck = ["the_big_picture", "s_bootlens", "s_lipskey", "s_book", "s_book"];
    const s = grit(play(G, begin(deck, { up }), 1), 5);
    // Upgraded it draws a card as it lands.
    expect([enc(s).piles.habits, energy(s), hand(s).length]).toEqual([[1], 2, held]);
    const r = endTurn(s, [2, 3]);
    expect(hunchWilds(r.events)).toBe(1);
    expect(hits(r.events)).toEqual(h);
    expect([hp(r.state, 1), hp(r.state, 2)]).toEqual([200 - 5 * h.length, 200 - 5 * h.length]);
    // No Hunch, nothing; out of play, nothing.
    expect(hits(endTurn(s, [4]).events)).toEqual([]);
    expect(hits(endTurn(begin(deck, { up }), [2, 3]).events)).toEqual([]);
  });

  it.each([[false, 24], [true, 36]])("Public Record (upgraded %s): one hit to every enemy, 6 for each different symbol in hand; upgraded on 1 Exposed: %i", (up, n) => {
    const r = act(G, begin(["public_record", "s_boot", "s_lens", "s_lips", "s_key"], { up }), { t: "play", card: cardUid(1), target: null });
    expect([hits(r.events), hp(r.state, 1), hp(r.state, 2), energy(r.state)]).toEqual([[n, n], 200 - n, 200 - n, 1]);
    // Wilds add no symbol, and Grit counts once on each enemy: 6 for the books, plus 2.
    const wild = act(G, grit(begin(["public_record", "s_book", "s_wild", "s_wild", "s_book"]), 2), { t: "play", card: cardUid(1), target: null });
    expect(hits(wild.events)).toEqual([8, 8]);
  });

  it.each([[false, 2, 0], [true, 3, 1]])("Breakthrough (upgraded %s): energy equal to the filled steps, then Exhaust; on turn 1, %i energy left with %i filled", (up, left, filled) => {
    const t1 = play(G, begin(["breakthrough"], { case: "sb_steps", up }), 1);
    expect([energy(t1), caseShape(t1).filter((x) => x === "done").length, enc(t1).piles.exhausted]).toEqual([left, filled, [1]]);
    // Turn 2 with steps a and b filled: 2 energy back for 1.
    const t2 = play(G, twoFilled({ card: "breakthrough", upgraded: up }), 6);
    expect(energy(t2)).toBe(3 - 1 + 2);
  });

  it.each([[false, "1/40"], [true, "2/40"]])("Blue Pencil (upgraded %s) Exhausts up to 2, then with 4 or more Exhausted this encounter fills: %s", (up, filled) => {
    const s = withExhausted(begin(["blue_pencil", "bruise", "s_boot", "s_lens", "s_lips"], { up }), [7, 8]);
    let r = play(G, s, 1);
    expect(enc(r).pending?.choice).toEqual({ choice: "exhaustFromHand", remaining: 2 });
    r = choose(choose(r, 2), 3);
    expect([enc(r).piles.exhausted, caseShape(r), energy(r)]).toEqual([[7, 8, 2, 3], [filled], 2]);
    // Three Exhausted: no Fill.
    expect(caseShape(done(choose(play(G, s, 1), 2)))).toEqual(["0/40"]);
  });

  it.each([[false, 3], [true, 4]])("Midnight Oil (upgraded %s) costs 0 and adds 1 Drunk; next turn 2 cards, and %i energy", (up, after) => {
    const s = play(G, begin(["midnight_oil"], { up }), 1);
    expect([energy(s), enc(s).player.drunk, hand(s)]).toEqual([3, 1, [2, 3, 4, 5]]);
    const t2 = end(G, s);
    expect([hand(t2).length, energy(t2), enc(t2).delayed]).toEqual([7, after, []]);
  });

  it("Midnight Oil spent adds no Drunk and draws nothing next turn (rule 10): three symbols to spend", () => {
    const r = endTurn(begin(["midnight_oil", "s_boot", "s_book", "s_book", "s_book"]), [1, 2]);
    expect(hunchWilds(r.events)).toBe(1);
    expect([enc(r.state).player.drunk, hand(r.state).length, energy(r.state)]).toEqual([0, 5, 3]);
  });

  it("Jack of All Trades costs 0, gains 1 energy for each different symbol among the other cards in hand, wilds none, and Exhausts", () => {
    const four = play(G, begin(["jack_of_all_trades", "s_boot", "s_lens", "s_lips", "s_key"]), 1);
    expect([energy(four), enc(four).piles.exhausted]).toEqual([3 + 4, [1]]);
    expect(energy(play(G, begin(["jack_of_all_trades", "s_book", "s_wild", "s_wild", "s_book"]), 1))).toBe(3 + 1);
  });

  it.each([[false, 3], [true, 4]])("Jack of All Trades (upgraded %s) spent: next turn %i energy, the upgrade's Spent: text", (up, after) => {
    const t2 = end(G, begin(["jack_of_all_trades"], { up }), [1]);
    expect([enc(t2).turn, energy(t2)]).toEqual([2, after]);
  });

  it("Private Collection draws 1 as it lands; in play, a Hunch draws cards next turn equal to the filled steps then", () => {
    let s = play(G, begin(["private_collection", "s_bootlens", "s_lipskey", "s_book", "s_book"], { case: "sb_steps" }), 1);
    expect([enc(s).piles.habits, energy(s), hand(s)]).toEqual([[1], 2, [2, 3, 4, 5, 6]]);
    // Spending boot, lens, lips and key: a Hunch, and the lips and the key fill steps a and b.
    const r = endTurn(s, [2, 3]);
    expect([hunchWilds(r.events), caseShape(r.state).slice(0, 2), hand(r.state).length]).toEqual([1, ["done", "done"], 5 + 2]);
    // A Hunch on an untouched case draws nothing; no Hunch, nothing stored.
    s = play(G, begin(["private_collection", "s_bootlens", "s_lipskey", "s_book", "s_book"]), 1);
    expect(hand(endTurn(s, [2, 3]).state).length).toBe(5);
    expect(enc(endTurn(s, [4]).state).delayed).toEqual([]);
  });

  it("Private Collection upgraded fills 1 as it lands, then draws 1", () => {
    const base = play(G, begin(["private_collection"], { case: "sb_steps" }), 1);
    const up = play(G, begin(["private_collection"], { case: "sb_steps", up: true }), 1);
    expect([caseShape(base), caseShape(up)]).toEqual([["0/1", "0/1", "0/40"], ["done", "0/1", "0/40"]]);
    expect([hand(base).length, hand(up).length]).toEqual([5, 5]);
  });

  it("Closing Argument: in play, every step that fills deals 14 to every enemy, not an attack; out of play, nothing", () => {
    const s = grit(play(G, begin(["closing_argument", "s_lips", "s_key", "s_book", "s_book"], { case: "sb_steps2" }), 1), 5);
    expect([enc(s).piles.habits, energy(s)]).toEqual([[1], 2]);
    const r = endTurn(s, [2, 3]);
    expect([caseShape(r.state), hits(r.events)]).toEqual([["done", "done", "0/40"], [14, 14, 14, 14]]);
    expect([hp(r.state, 1), hp(r.state, 2)]).toEqual([200 - 28, 200 - 28]);
    expect(hits(endTurn(begin(["closing_argument", "s_lips", "s_key"], { case: "sb_steps2" }), [2, 3]).events)).toEqual([]);
  });

  it("Closing Argument upgraded fills 1 as it lands, and is in play to hear it (F5): 14 to every enemy at once", () => {
    const base = act(G, begin(["closing_argument"], { case: "sb_steps2" }), { t: "play", card: cardUid(1), target: null });
    const up = act(G, begin(["closing_argument"], { case: "sb_steps2", up: true }), { t: "play", card: cardUid(1), target: null });
    expect([caseShape(base.state), hits(base.events)]).toEqual([["0/1", "0/1", "0/40"], []]);
    expect([caseShape(up.state), hits(up.events), hp(up.state, 1)]).toEqual([["done", "0/1", "0/40"], [14, 14], 186]);
  });

  it.each([[false, ["3/40"], ["0/40"]], [true, ["3/40"], ["3/40"]]])("The Whole Story (upgraded %s) draws 3, then Fill 3 if the other cards show 4 (upgraded 3) different symbols, read after the draw", (up, wide, three) => {
    const w = play(G, begin(["the_whole_story", "s_boot", "s_lens", "s_lips", "s_key"], { up }), 1);
    expect([hand(w).length, energy(w), caseShape(w), enc(w).piles.exhausted]).toEqual([7, 1, wide, [1]]);
    // Boot and lens, and the drawn books: three different.
    expect(caseShape(play(G, begin(["the_whole_story", "s_boot", "s_lens", "s_wild", "s_wild"], { up }), 1))).toEqual(three);
    expect(caseShape(play(G, begin(["the_whole_story", "s_book", "s_book", "s_book", "s_book"], { up }), 1))).toEqual(["0/40"]);
  });
});

describe("bridges, the doubled pool", () => {
  it.each([[false, 0], [true, 1]])("Called Shot (upgraded %s) scries 2, then hits 3 once (plus %i) for each card in the window", (up, extra) => {
    const s = begin(["called_shot"], { up });
    const kept = scryAll(play(G, s, 1, 2));
    expect([enc(kept).piles.window.length, hp(kept, 2), hp(kept, 1), energy(kept)]).toEqual([2, 200 - 3 * (2 + extra), 200, 2]);
    // An earlier window of 2 and the 2 scried: four hits.
    expect(hp(scryAll(play(G, withWindow(s, [6, 7]), 1, 2)), 2)).toBe(200 - 3 * (4 + extra));
    // Both scried cards discarded: an empty window.
    expect(hp(scryAll(play(G, s, 1, 2), [0, 1]), 2)).toBe(200 - 3 * extra);
  });

  it("Called Shot: Grit adds to every hit, and with the target down the rest land on the next enemy (F0)", () => {
    const s = grit(withWindow(begin(["called_shot"], { case: "sb_dummy" }), [6, 7]), 2);
    const r = scryAll(play(G, s, 1, 1));
    // Four hits of 5: the first takes the 5 HP enemy down, the other three land on enemy 2.
    expect(enc(r).enemies.map((e) => [e.uid, e.hp])).toEqual([[2, 200 - 15]]);
  });

  it.each([[false], [true]])("Mean Streak (upgraded %s): in play, each gain of Grit applies 2 Bleeding to every enemy; out of play, nothing", (up) => {
    let s = play(G, begin(["mean_streak", "s_grit", "s_grit", "s_book", "s_book"], { up }), 1);
    const landed = up ? 2 : 0;
    expect([enc(s).piles.habits, energy(s), enc(s).player.statuses.grit, statusOn(s, 1, "bleeding"), statusOn(s, 2, "bleeding")]).toEqual([[1], 2, landed, landed, landed]);
    s = play(G, s, 2);
    expect([enc(s).player.statuses.grit, statusOn(s, 1, "bleeding"), statusOn(s, 2, "bleeding")]).toEqual([landed + 2, landed + 2, landed + 2]);
    s = play(G, s, 3);
    expect([statusOn(s, 1, "bleeding"), statusOn(s, 2, "bleeding")]).toEqual([landed + 4, landed + 4]);
    const without = play(G, begin(["s_grit"]), 1);
    expect([enc(without).player.statuses.grit, statusOn(without, 1, "bleeding")]).toEqual([2, 0]);
  });

  it.each([
    [false, false, [5, 5]],
    [false, true, [5, 5, 5, 5]],
    [true, false, [5, 5]],
    [true, true, [5, 5, 5, 5, 5, 5]],
  ])("Knock Heads (upgraded %s, Paired %s) hits every enemy: %j", (up, isPaired, h) => {
    const s = setHand(begin(["knock_heads", "s_key"], { up }), [1, 2, 3, 4, 5], isPaired ? [1, 2] : []);
    const r = act(G, s, { t: "play", card: cardUid(1), target: null });
    expect([hits(r.events), hp(r.state, 1), hp(r.state, 2), energy(r.state)]).toEqual([h, 200 - 5 * (h.length / 2), 200 - 5 * (h.length / 2), 2]);
  });

  it("Knock Heads: Grit adds to each hit on each enemy", () => {
    const r = act(G, grit(begin(["knock_heads"]), 2), { t: "play", card: cardUid(1), target: null });
    expect(hits(r.events)).toEqual([7, 7]);
  });

  it.each([
    [false, 0, [6], "0/40"],
    [false, 3, [9], "0/40"],
    [false, 4, [10], "1/40"],
    [true, 0, [7], "0/40"],
    [true, 3, [10], "1/40"],
  ])("Shake Him Down (upgraded %s) at %i Grit hits %j, and fills 1 with 4 or more Grit: %s", (up, g0, h, filled) => {
    const r = act(G, grit(begin(["shake_him_down"], { up }), g0), { t: "play", card: cardUid(1), target: 2 as never });
    expect([hits(r.events), caseShape(r.state), enc(r.state).player.statuses.grit, energy(r.state)]).toEqual([h, [filled], g0 + (up ? 1 : 0), 2]);
  });

  it.each([[false], [true]])("Stool Pigeon (upgraded %s) scries 2, then with 3 or more in the window applies 4 Bleeding, upgraded to every enemy", (up) => {
    const s = begin(["stool_pigeon"], { up });
    // Upgraded it aims at no one (rule 71).
    const at = up ? null : 2;
    const short = scryAll(play(G, s, 1, at));
    expect([enc(short).piles.window.length, statusOn(short, 2, "bleeding"), energy(short)]).toEqual([2, 0, 2]);
    const long = scryAll(play(G, withWindow(s, [6]), 1, at));
    expect([enc(long).piles.window.length, statusOn(long, 2, "bleeding"), statusOn(long, 1, "bleeding")]).toEqual([3, 4, up ? 4 : 0]);
    // A card scried to the discard pile leaves the window short.
    expect(statusOn(scryAll(play(G, withWindow(s, [6]), 1, at), [0]), 2, "bleeding")).toBe(0);
  });

  it.each([[false, 1], [true, 4]])("Spotter costs 0 and scries 1; Paired (%s), 4 instead: it reveals %i", (isPaired, n) => {
    const s = play(G, setHand(begin(["spotter", "s_key"]), [1, 2, 3, 4, 5], isPaired ? [1, 2] : []), 1);
    expect([energy(s), scryShows(s).length]).toEqual([3, n]);
    const r = scryAll(s);
    expect([enc(r).pending, enc(r).piles.window.length]).toEqual([null, n]);
  });

  // The doubled pool's review (2026-12-20): the upgrade put a card back, a step the base did not have and could not be
  // declined. Now it scries one more, and stops for nothing after.
  it.each([[false, 2], [true, 5]])("Spotter upgraded scries 2; Paired (%s), 5 instead: it reveals %i, and nothing waits after", (isPaired, n) => {
    const s = play(G, setHand(begin(["spotter", "s_key"], { up: true }), [1, 2, 3, 4, 5], isPaired ? [1, 2] : []), 1);
    expect([energy(s), scryShows(s).length]).toEqual([3, n]);
    const r = scryAll(s);
    expect([enc(r).pending, enc(r).piles.window.length, hand(r).length]).toEqual([null, n, 4]);
  });

  // The doubled pool's review (2026-12-20): upgraded it was 2 for each other symbol and nothing more, the base's number
  // at one symbol and less at none.
  it.each([[false, 5, 2, 1], [true, 9, 3, 1]])("Cast a Wide Net (upgraded %s): four different symbols among the other cards scry %i, books alone %i, wilds alone %i", (up, wide, narrow, none) => {
    const w = play(G, begin(["cast_a_wide_net", "s_boot", "s_lens", "s_lips", "s_key"], { up }), 1);
    expect([scryShows(w).length, energy(w)]).toEqual([wide, 2]);
    expect(scryShows(play(G, begin(["cast_a_wide_net", "s_book", "s_book", "s_wild", "s_book"], { up }), 1)).length).toBe(narrow);
    expect(scryShows(play(G, begin(["cast_a_wide_net", "s_wild", "s_wild", "s_wild", "s_wild"], { up }), 1)).length).toBe(none);
  });

  it.each([
    [false, false, [3, 0], [0, 0]],
    [false, true, [6, 3], [0, 0]],
    [true, false, [3, 0], [0, 0]],
    [true, true, [6, 3], [1, 1]],
  ])("Three-Card Monte (upgraded %s, Paired %s): Bleeding on the target and the other %j, Exposed %j", (up, isPaired, bleeding, exposed) => {
    const s = play(G, setHand(begin(["three_card_monte", "s_key"], { up }), [1, 2, 3, 4, 5], isPaired ? [1, 2] : []), 1, 2);
    expect([statusOn(s, 2, "bleeding"), statusOn(s, 1, "bleeding")]).toEqual(bleeding);
    expect([statusOn(s, 2, "exposed"), statusOn(s, 1, "exposed")]).toEqual(exposed);
    expect(energy(s)).toBe(2);
  });

  it("Get It in Writing draws 1, and fills 1 only on a target with 2 or more different statuses", () => {
    const s = begin(["get_it_in_writing"]);
    const plain = play(G, s, 1, 2);
    expect([hand(plain).length, caseShape(plain), energy(plain)]).toEqual([5, ["0/40"], 2]);
    const marked = (statuses: Partial<Record<"exposed" | "shaken" | "bleeding", number>>) =>
      edit(s, (c) => void Object.assign(enc(c).enemies.find((e) => e.uid === 2)!.statuses, statuses));
    expect(caseShape(play(G, marked({ exposed: 1 }), 1, 2))).toEqual(["0/40"]);
    expect(caseShape(play(G, marked({ exposed: 1, bleeding: 2 }), 1, 2))).toEqual(["1/40"]);
    // The other enemy's statuses are not the target's.
    expect(caseShape(play(G, marked({ exposed: 1, bleeding: 2 }), 1, 1))).toEqual(["0/40"]);
  });

  it("Get It in Writing upgraded applies 1 Shaken first, so a target with one other status fills", () => {
    const s = edit(begin(["get_it_in_writing"], { up: true }), (c) => void (enc(c).enemies.find((e) => e.uid === 2)!.statuses.exposed = 1));
    const r = play(G, s, 1, 2);
    expect([statusOn(r, 2, "shaken"), hand(r).length, caseShape(r)]).toEqual([1, 5, ["1/40"]]);
    expect(caseShape(play(G, begin(["get_it_in_writing"], { up: true }), 1, 2))).toEqual(["0/40"]);
  });

  it("Double Entry: in play, each Paired card spent fills 1 beside its symbols; an unpaired spend does not; out of play, nothing", () => {
    const deck = ["double_entry", "s_key", "s_key", "s_book", "s_lens"];
    const s = setHand(play(G, begin(deck), 1), [2, 3, 4, 5], [2, 3]);
    expect([enc(s).piles.habits, energy(s)]).toEqual([[1], 1]);
    expect(caseShape(end(G, s, [2]))).toEqual(["2/40"]);
    expect(caseShape(end(G, s, [4]))).toEqual(["1/40"]);
    expect(caseShape(end(G, setHand(begin(deck), [1, 2, 3, 4, 5], [2, 3]), [2]))).toEqual(["1/40"]);
  });

  it("Double Entry upgraded fills 1 as it lands", () => {
    expect(caseShape(play(G, begin(["double_entry"]), 1))).toEqual(["0/40"]);
    expect(caseShape(play(G, begin(["double_entry"], { up: true }), 1))).toEqual(["1/40"]);
  });

  it("lint 12, run alone over Spotter and the scry cards beside Long Way Round and the scry readers (T5): none loops; a planted card worth 2 energy makes Spotter's own free scry one", () => {
    const cash = (id: string, energy: number): CardDef => {
      const f = { cost: 0, keywords: [], effect: [{ op: "gainEnergy", n: energy }] } satisfies CardFace;
      return { id: cardId(id), name: "Planted", rarity: "common", archetype: "neutral", type: "skill", symbols: ["key"], base: f, upgraded: f };
    };
    for (const card of ["spotter", "called_shot", "stool_pigeon", "cast_a_wide_net"]) {
      for (const partner of ["long_way_round", "dead_to_rights", "filing_system"]) expect(loopOf(G.content, [card, partner]), `${card} + ${partner}`).toBe(null);
    }
    // Spotter beside Long Way Round only replaces itself: at break-even it is a loop, past it none.
    expect(loopOf(G.content, ["spotter", "long_way_round"], true)).not.toBe(null);
    const planted: Content = { ...G.content, cards: { ...G.content.cards, [cardId("sb_cash")]: cash("sb_cash", 2) } };
    expect(loopOf(planted, ["spotter", "long_way_round", "sb_cash"])).toBe(null);
  });
});

describe("observation", () => {
  it("a spent Loose Thread's stored draw happens at the start of the next turn and leaves nothing pending", () => {
    const s = end(G, begin(["loose_thread"]), [1]);
    const v = observe(G, s).screen;
    expect(v.view === "encounter" && v.nextTurn).toEqual([]);
  });
});
