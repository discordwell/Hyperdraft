// Bible part 4 sections 5 and 6: the Scholar's reward cards and the bridges
// written in cards/scholar.ts and cards/bridges.ts. Each card's text is
// rendered by the engine and compared with the printed text, and each card is
// played (or spent) through the real `step` in a small hand-built state.

import { describe, expect, it } from "vitest";
import type { CardDef, Effect, GameState, HabitFace, Op, PlayableCardDef } from "@yard/core";
import { cardText, cardUid, observe, OPS_ALLOWED_IN, stepKey, triggerFeedsItself, upgradeText } from "@yard/core";
import { scholarCards } from "../src/cards/scholar.ts";
import { bridgeCards } from "../src/cards/bridges.ts";
import { act, caseOf, caseShape, edit, enc, end, flatEvents, gameWith, play, POST, scryKeep, scryShows, setHand, start, sym, symbolsGoal } from "./verify/helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const big = { key: "big", goals: [symbolsGoal(40, ...ALL)] as never };
const one = (key: string, s: (typeof ALL)[number]) => ({ key, goals: [symbolsGoal(1, s)] as never });
const optional = (size: number) => ({ key: stepKey("o"), name: "o", goal: symbolsGoal(size, "book") as never, reward: [] });

const testCards: CardDef[] = [
  sym("s_boot", "boot"), sym("s_lens", "lens"), sym("s_lips", "lips"), sym("s_key", "key"), sym("s_book", "book"), sym("s_wild", "wild"),
  sym("s_bootlens", "boot", "lens"), sym("s_lipskey", "lips", "key"), sym("s_lipskeybook", "lips", "key", "book"),
];

const G = gameWith({
  cards: [...scholarCards, ...bridgeCards, ...testCards],
  cases: [
    caseOf("sb_arena", { enemies: [POST, POST], steps: [big] }),
    caseOf("sb_steps", { enemies: [POST], steps: [one("a", "lips"), one("b", "key"), big] }),
    caseOf("sb_opt2", { enemies: [POST], steps: [big], optional: optional(2) }),
    caseOf("sb_opt3", { enemies: [POST], steps: [big], optional: optional(3) }),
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
const endTurn = (s: GameState, spend: number[] = []) => act(G, s, { t: "endTurn", spend: spend.map(cardUid).sort((a, b) => a - b), optionalFirst: false });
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
    expect(bridgeCards.every((c) => c.type !== "junk" && c.archetype === "bridge" && c.rarity === "uncommon")).toBe(true);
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

describe("observation", () => {
  it("a spent Loose Thread's stored draw happens at the start of the next turn and leaves nothing pending", () => {
    const s = end(G, begin(["loose_thread"]), [1]);
    const v = observe(G, s).screen;
    expect(v.view === "encounter" && v.nextTurn).toEqual([]);
  });
});
