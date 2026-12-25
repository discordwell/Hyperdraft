// Bible part 4 sections 5 and 6: the Scholar's reward cards and the bridges
// written in cards/scholar.ts and cards/bridges.ts. Each card's text is
// rendered by the engine and compared with the printed text, and each card is
// played (or spent) through the real `step` in a small hand-built state.

import { describe, expect, it } from "vitest";
import type { CardDef, CardFace, Content, Effect, EnemyDef, GameState, HabitFace, Op, PlayableCardDef } from "@yard/core";
import { actionId, cardId, cardText, cardUid, enemyId, loopOf, observe, OPS_ALLOWED_IN, relicId, spendAction, stepKey, triggerFeedsItself, upgradeText } from "@yard/core";
import { scholarCards } from "../src/cards/scholar.ts";
import { bridgeCards } from "../src/cards/bridges.ts";
import { laidAsideCards } from "../src/cards/laid-aside.ts";
import { act, caseOf, caseShape, DUMMY, edit, enc, end, flatEvents, gameWith, play, POST, scryKeep, scryShows, setHand, skill, start, sym, symbolsGoal } from "./verify/helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const big = { key: "big", goals: [symbolsGoal(40, ...ALL)] as never };
const slotOf = (enemy: typeof POST) => ({ enemy, cast: null, ownStep: null });
const one = (key: string, s: (typeof ALL)[number]) => ({ key, goals: [symbolsGoal(1, s)] as never });
const optional = (size: number) => ({ key: stepKey("o"), name: "o", goal: symbolsGoal(size, "book") as never, reward: [] });

const MORNING: HabitFace = { cost: 0, keywords: [], effect: [], passives: { triggers: [{ on: "turnStart", when: null, effect: [{ op: "fill", n: 1 }] }], statics: [] } } as never;
const WATCH: HabitFace = { cost: 0, keywords: [], effect: [], passives: { triggers: [{ on: "cardSpent", when: null, effect: [{ op: "block", amount: 3 }] }], statics: [] } } as never;
const testCards: CardDef[] = [
  sym("s_boot", "boot"), sym("s_lens", "lens"), sym("s_lips", "lips"), sym("s_key", "key"), sym("s_book", "book"), sym("s_wild", "wild"),
  sym("s_bootlens", "boot", "lens"), sym("s_lipskey", "lips", "key"), sym("s_lipskeybook", "lips", "key", "book"),
  // The doubled pool's tests: a free card that gains 2 Grit (Mean Streak's hook).
  skill("s_grit", ["lips"], [{ op: "gainGrit", n: 2 }]),
  // Pin It on Him: what fells a man, what sends him off, and a man who goes by himself.
  skill("s_fell", ["lips"], [{ op: "damage", amount: 60, times: 1, target: { sel: "chosen" } }]),
  skill("s_scare", ["lips"], [{ op: "flee", target: { sel: "chosen" } }]),
  // Sleep on It: a Fill, and a Habit that Fills as each turn starts.
  skill("s_fill", ["lips"], [{ op: "fill", n: 1 }]),
  // Every Man Has His Price: a Habit that waits for a spend.
  { ...skill("s_watch", ["lips"], []), type: "habit", base: WATCH, upgraded: WATCH } as CardDef,
  { ...skill("s_morning", ["lips"], []), type: "habit", base: MORNING, upgraded: MORNING } as CardDef,
];
const RUNNER = enemyId("sb_runner"), RISER = enemyId("sb_riser"), SWINGER = enemyId("sb_swinger");
const idle = { id: actionId("wait"), name: "Wait", effect: [] };
const man = (id: typeof RUNNER, more: Partial<EnemyDef>): EnemyDef => ({ id, name: String(id), acts: [1], role: "test", hp: 34, pattern: { actions: [idle], opener: [], then: { kind: "cycle", order: [idle.id] }, swaps: [] }, triggers: [], ...more }) as EnemyDef;

const G = gameWith({
  enemies: [man(SWINGER, { hp: 200, pattern: { actions: [{ id: actionId("swing"), name: "Swing", effect: [{ op: "attack", amount: 6, times: 1, how: "fist" }] }], opener: [], then: { kind: "cycle", order: [actionId("swing")] }, swaps: [] } as never }), man(RUNNER, { pattern: { actions: [{ id: actionId("run"), name: "Run", effect: [{ op: "flee", target: { sel: "self" } }] }], opener: [], then: { kind: "cycle", order: [actionId("run")] }, swaps: [] } }), man(RISER, { getsUp: { times: 1, in: 1, hp: 20 } as never })],
  cards: [...scholarCards, ...bridgeCards, ...testCards],
  cases: [
    caseOf("sb_arena", { enemies: [POST, POST], steps: [big] }),
    caseOf("sb_steps", { enemies: [POST], steps: [one("a", "lips"), one("b", "key"), big] }),
    caseOf("sb_opt2", { enemies: [POST], steps: [big], optional: optional(2) }),
    caseOf("sb_opt3", { enemies: [POST], steps: [big], optional: optional(3) }),
    // The doubled pool's kill tests: enemy 1 has 5 HP, enemy 2 200; neither acts.
    caseOf("sb_dummy", { enemies: [DUMMY, POST], steps: [big] }),
    caseOf("sb_dummy_steps", { enemies: [DUMMY, POST], steps: [one("a", "lips"), one("b", "key"), big] }),
    // Two open steps side by side: what is on them is torn off again (The Murder Weapon). Enemy 1 has 5 HP.
    caseOf("sb_two", { enemies: [DUMMY, POST], steps: [{ key: "left", goals: [symbolsGoal(4, ...ALL)] as never }, { key: "right", goals: [symbolsGoal(4, ...ALL)] as never }, { key: "later", goals: [symbolsGoal(4, ...ALL)] as never }], beats: [[0, 1], [2]] }),
    caseOf("sb_pin", { enemies: [RUNNER, RISER, DUMMY, POST], steps: [{ key: "him", goals: [{ goal: "defeat", enemy: RUNNER, count: 1 }] as never }, big] }),
    caseOf("sb_door", { enemies: [POST], steps: [big], waves: [{ enemies: [slotOf(DUMMY), slotOf(POST)], turn: 4 }, { enemies: [slotOf(POST)], turn: null }, { enemies: [slotOf(POST)], turn: 9, onItsTurn: true }] }),
    caseOf("sb_swing", { enemies: [SWINGER, SWINGER], steps: [big] }),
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
  const d = [...scholarCards, ...bridgeCards, ...laidAsideCards].find((c) => c.name === name);
  if (d === undefined || d.type === "junk") throw new Error(name);
  return d;
};

describe("bible part 4 sections 5 and 6: printed card lines", () => {
  it.each<[string, string, number, string, string[], string, string]>([
    ["Make the Connection", "common", 1, "skill", ["lips"], "Draw 1 card, plus 1 for each filled step.", "Draw 1 card, plus 1 for each filled step. If 2 or more steps are filled, get a Hunch."],
    [
      "Lateral Thinking", "uncommon", 1, "skill", ["book", "wild"],
      "Draw 2 cards. If the other cards in your hand show 4 or more different symbols, gain 1 energy. Once a turn.",
      "Draw 2 cards. If the other cards in your hand show 4 or more different symbols, gain 1 energy and your spend limit is 1 higher this turn. Once a turn.",
    ],
    ["Process of Elimination", "uncommon", 1, "skill", ["lens", "book"], "Exhaust up to 2 cards from your hand. Draw 2 cards.", "Exhaust up to 2 cards from your hand. Draw 1 card for each card Exhausted this case."],
    [
      "Train of Thought", "uncommon", 1, "habit", ["book"],
      "Whenever you get a Hunch, next turn, gain 1 energy and draw 1 card.", "Costs 0. Whenever you get a Hunch, next turn, gain 1 energy and draw 1 card.",
    ],
    ["Loose Thread", "uncommon", 1, "skill", ["boot", "lips", "key"], "Draw 1 card. Spent: next turn, draw 2 cards.", "Costs 0. Draw 1 card. Once a turn. Spent: next turn, draw 2 cards."],
    ["Method", "uncommon", 1, "habit", ["wild"], "The first time you spend each symbol, Fill 1.", "The first time you spend each symbol, Fill 1 and gain 1 Grit."],
    [
      "Throw the Book at Him", "uncommon", 1, "attack", ["book"],
      "Exhaust up to 4 cards from your hand. Deal 6 damage, and again for each card Exhausted this case. Exhaust.",
      "Exhaust up to 4 cards from your hand. Deal 8 damage, and again for each card Exhausted this case.",
    ],
    [
      "Airtight Case", "uncommon", 2, "habit", ["book"],
      "At the start of your turn, deal 3 damage to all enemies, plus 3 for each filled step.", "Costs 1. At the start of your turn, deal 3 damage to all enemies, plus 3 for each filled step.",
    ],
    ["Mind Palace", "rare", 2, "habit", ["book", "wild"], "Hunch needs 3 different symbols, not 4.", "Costs 1. Hunch needs 3 different symbols, not 4."],
    [
      "Cross-Check", "uncommon", 1, "skill", ["lens", "book"],
      "Scry 3. If your window shows 3 or more different symbols, draw 2 cards.", "Scry 3. Draw 1 card for each different symbol in your window.",
    ],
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

  it("Make the Connection upgraded gets a Hunch once 2 steps are filled, and not before", () => {
    const late = { card: "make_the_connection", upgraded: true };
    const s = end(G, begin(["s_lips", "s_key", "s_book", "s_book", "s_book", late], { case: "sb_steps" }), [1, 2]);
    const got = act(G, s, { t: "play", card: cardUid(6), target: null });
    expect([hand(got.state).length, JSON.stringify(got.events).includes('"hunch"')]).toEqual([4 + 3, true]);
    const early = act(G, begin([late], { case: "sb_steps" }), { t: "play", card: cardUid(1), target: null });
    expect(JSON.stringify(early.events)).not.toContain('"hunch"');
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

  it("Lateral Thinking upgraded, with four symbols in the hand, also spends one more", () => {
    const s = play(G, begin(["lateral_thinking", "s_boot", "s_lens", "s_lips", "s_key"], { up: true }), 1);
    expect([hand(s).length, energy(s), enc(s).turnState.spendDelta]).toEqual([6, 3, 1]);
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

  it("Process of Elimination may stop early, and upgraded draws for every card Exhausted this case", () => {
    let early = play(G, begin(["process_of_elimination", "bruise", "s_boot", "s_lens", "s_lips"]), 1);
    early = act(G, early, { t: "chooseCard", card: cardUid(2) }).state;
    early = act(G, early, { t: "doneChoosing" }).state;
    expect([enc(early).piles.exhausted, hand(early)]).toEqual([[2], [3, 4, 5, 6, 7]]);
    let up = play(G, withExhausted(begin(["process_of_elimination", "bruise", "s_boot", "s_lens", "s_lips"], { up: true }), [6]), 1);
    for (const u of [2, 3]) up = act(G, up, { t: "chooseCard", card: cardUid(u) }).state;
    expect([enc(up).piles.exhausted, hand(up)]).toEqual([[6, 2, 3], [4, 5, 7, 8, 9]]);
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

  // 2026-12-06, BRIEF 5.8: Fiend Fire in the scholar's voice.
  // Extra loose (the one tuning): up to 4, and the upgrade no longer Exhausts itself.
  it.each([[false, 6], [true, 8]])("Throw the Book at Him (upgraded %s): Exhaust up to 4 chosen cards, then %i once plus once per card Exhausted this case; the base Exhausts itself", (up, n) => {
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

  it.each([[false, 6, 6, 4], [true, 8, 7, 6]])("Cross-Check (upgraded %s) scries 3, then draws 2 if the window shows 3 or more different symbols, upgraded one for each", (up, four, three, two) => {
    // The window already holds a key; the scry reveals boot, lens, lips.
    const deck = ["cross_check", "s_book", "s_book", "s_book", "s_book", "s_key", "s_boot", "s_lens", "s_lips"];
    const yes = scryAll(play(G, withWindow(begin(deck, { up }), [6]), 1));
    expect(hand(yes).length).toBe(four);
    // Without the key: boot, lens and lips.
    expect(hand(scryAll(play(G, begin(deck.filter((c) => c !== "s_key"), { up }), 1))).length).toBe(three);
    // Discarding during the scry takes symbols out of the window: two are left.
    expect(hand(scryAll(play(G, withWindow(begin(deck, { up }), [6]), 1), [0, 1])).length).toBe(two);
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
// The doubled pool (plan 2026-12-19, section 4): the Scholar's 13 and the bridges' 11 more, each printed as the renderer
// prints it (T4), each played for its own effect and for what its upgrade changes.

describe("the doubled pool: printed card lines (the renderer's print)", () => {
  it.each<[string, string, number, string, string[], string, string]>([
    ["Shorthand", "common", 1, "skill", ["boot", "key", "book"], "Gain 5 Block. Draw 1 card.", "Gain 5 Block. Draw 1 card. The next card you play this turn has Both."],
    [
      "Weed Out", "common", 1, "skill", ["wild"],
      "You may Exhaust a card from your hand. Gain 4 Block, plus 2 for each card Exhausted this case.",
      "Costs 0. You may Exhaust a card from your hand. Gain 4 Block, plus 2 for each card Exhausted this case.",
    ],
    ["Unfinished Business", "common", 1, "attack", ["boot", "lens", "book"], "Deal 4 damage once for each step still to fill.", "Deal 4 damage once for each step still to fill. If only 1 step is still to fill, Fill 2."],
    [
      "Anything Goes", "common", 1, "skill", ["lips", "key", "book"],
      "Every symbol in your hand is wild this turn.",
      "Every symbol in your hand is wild this turn. Your spend limit is 1 higher this turn.",
    ],
    ["The Big Picture", "uncommon", 1, "habit", ["book"], "Get a Hunch. Whenever you get a Hunch, deal 10 damage to all enemies.", "Get a Hunch. Whenever you get a Hunch, deal 10 damage to all enemies twice."],
    [
      "Public Record", "uncommon", 2, "attack", ["book"],
      "Deal 6 damage to all enemies for each different symbol in your hand.", "Apply 1 Exposed to all enemies. Deal 6 damage to all enemies for each different symbol in your hand.",
    ],
    ["Breakthrough", "uncommon", 1, "skill", ["lens"], "Gain 1 energy for each filled step. Exhaust.", "Fill 1. Gain 1 energy for each filled step. Exhaust."],
    [
      "Blue Pencil", "uncommon", 1, "skill", ["book"],
      "Exhaust up to 2 cards from your hand. If 4 or more cards are Exhausted this case, Fill 1.",
      "Exhaust up to 2 cards from your hand. Fill 1 for each card Exhausted this turn.",
    ],
    ["Midnight Oil", "uncommon", 0, "skill", ["lens", "lips", "book"], "Next turn, draw 2 cards. Drink.", "Next turn, draw 2 cards and gain 1 energy. Drink."],
    [
      "Jack of All Trades", "uncommon", 0, "skill", ["book", "wild"],
      "Gain 1 energy for each different symbol among the other cards in your hand. Exhaust.",
      "Gain 1 energy for each different symbol among the other cards in your hand. Spent: next turn, gain 1 energy. Exhaust.",
    ],
    ["Closing Argument", "rare", 1, "habit", ["boot", "book"], "Whenever a step fills, deal 14 damage to all enemies.", "Fill 1. Whenever a step fills, deal 14 damage to all enemies."],
    [
      "The Whole Story", "rare", 2, "skill", ["boot", "key", "book"],
      "Draw 3 cards. If the other cards in your hand show 4 or more different symbols, Fill 3. Exhaust.",
      "Draw 3 cards. If the other cards in your hand show 4 or more different symbols, Fill 3.",
    ],
    ["Called Shot", "common", 1, "attack", ["boot", "lens"], "Next turn, deal 18 damage.", "Each of your next 2 turns, deal 18 damage."],
    ["Mean Streak", "uncommon", 1, "habit", ["boot", "lips"], "Gain 2 Grit. Each time you gain any Grit, apply 2 Bleeding to all enemies.", "Costs 0. Gain 2 Grit. Each time you gain any Grit, apply 2 Bleeding to all enemies."],
    [
      "The Murder Weapon", "uncommon", 1, "attack", ["boot", "book"],
      "Take any number of symbols off the open steps. Deal 8 damage, plus 10 for each of them.",
      "Take any number of symbols off the open steps. Deal 8 damage, plus 10 for each of them. If this defeats the target, they go back.",
    ],
    ["Knock Heads", "uncommon", 1, "attack", ["boot", "key"], "Deal 5 damage to all enemies. Paired: deal 5 damage to all enemies again.", "Deal 5 damage to all enemies. Paired: deal 5 damage to all enemies twice more."],
    ["Shake the Truth Out", "common", 1, "attack", ["boot", "book"], "Deal 6 damage. If you have 4 or more Grit, Fill 1.", "Gain 1 Grit. Deal 6 damage. If you have 4 or more Grit, Fill 1."],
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
});

/** Moves deck uids from the draw pile into the Exhausted pile, as earlier Exhausts this case would have. */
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

  it.each([[false, 2], [true, 3]])("Weed Out (upgraded %s) Exhausts a chosen card, then gains 4 Block plus 2 for each card Exhausted this case, and leaves %i energy", (up, left) => {
    let s = play(G, begin(["weed_out", "bruise", "s_boot", "s_lens", "s_lips"], { up }), 1);
    expect(enc(s).pending?.choice).toEqual({ choice: "exhaustFromHand", remaining: 1 });
    s = choose(s, 2);
    expect([enc(s).pending, enc(s).piles.exhausted, enc(s).player.block, energy(s)]).toEqual([null, [2], 6, left]);
  });

  it("Weed Out counts the cards Exhausted earlier this case, and gives its 4 with none chosen", () => {
    const before = withExhausted(begin(["weed_out", "s_boot", "s_lens", "s_lips", "s_key"]), [7, 8]);
    expect(enc(choose(play(G, before, 1), 2)).player.block).toBe(4 + 2 * 3);
    expect(enc(done(play(G, before, 1))).player.block).toBe(4 + 2 * 2);
    expect(enc(done(play(G, begin(["weed_out"]), 1))).player.block).toBe(4);
  });

  it.each([[false, [4]], [true, [4]]])("Unfinished Business (upgraded %s) hits 4 once for each step still to fill, one hit %j on the last", (up, last) => {
    const none = act(G, begin([{ card: "by_the_book", upgraded: up }], { case: "sb_steps2" }), { t: "play", card: cardUid(1), target: 2 as never });
    expect([hits(none.events), hp(none.state, 1), energy(none.state)]).toEqual([[4, 4, 4], 200, 2]);
    const s = twoFilled({ card: "by_the_book", upgraded: up }, "sb_steps2");
    expect(caseShape(s)).toEqual(["done", "done", "0/40"]);
    const r = act(G, s, { t: "play", card: cardUid(6), target: 2 as never });
    expect([hits(r.events), caseShape(r.state)]).toEqual([last, ["done", "done", up ? "2/40" : "0/40"]]);
  });

  it("Unfinished Business: with the target down, the hits left land on the next enemy", () => {
    const s = edit(begin(["by_the_book"], { case: "sb_steps2" }), (x) => void (enc(x).enemies[0]!.hp = 4));
    expect(enc(play(G, s, 1, 1)).enemies.map((e) => [e.uid, e.hp])).toEqual([[2, 192]]);
  });

  it.each([[false, [10, 10]], [true, [10, 10, 10, 10]]])("The Big Picture (upgraded %s): each Hunch, its own first, deals 10 to every enemy, not an attack, no Grit added: %j", (up, h) => {
    const deck = ["the_big_picture", "s_bootlens", "s_lipskey", "s_book", "s_book"];
    const s = grit(play(G, begin(deck, { up }), 1), 5);
    const own = 5 * h.length;
    expect([enc(s).piles.habits, energy(s), hp(s, 1), hp(s, 2)]).toEqual([[1], 2, 200 - own, 200 - own]);
    const r = endTurn(s, [2, 3]);
    expect(hunchWilds(r.events)).toBe(1);
    expect(hits(r.events)).toEqual(h);
    expect([hp(r.state, 1), hp(r.state, 2)]).toEqual([200 - 2 * own, 200 - 2 * own]);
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

  it.each([[false, "1/40", "0/40"], [true, "2/40", "1/40"]])("Blue Pencil (upgraded %s) Exhausts up to 2: with 4 Exhausted this case that fills %s, with 3 %s", (up, filled, three) => {
    const s = withExhausted(begin(["blue_pencil", "bruise", "s_boot", "s_lens", "s_lips"], { up }), [7, 8]);
    let r = play(G, s, 1);
    expect(enc(r).pending?.choice).toEqual({ choice: "exhaustFromHand", remaining: 2 });
    r = choose(choose(r, 2), 3);
    expect([enc(r).piles.exhausted, caseShape(r), energy(r)]).toEqual([[7, 8, 2, 3], [filled], 2]);
    expect(caseShape(done(choose(play(G, s, 1), 2)))).toEqual([three]);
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

  it.each([[false, [1]], [true, []]])("The Whole Story (upgraded %s) draws 3, then Fill 3 if the other cards show 4 different symbols, read after the draw, and is Exhausted: %j", (up, gone) => {
    const w = play(G, begin(["the_whole_story", "s_boot", "s_lens", "s_lips", "s_key"], { up }), 1);
    expect([hand(w).length, energy(w), caseShape(w), enc(w).piles.exhausted]).toEqual([7, 1, ["3/40"], gone]);
    // Boot and lens, and the drawn books: three different.
    expect(caseShape(play(G, begin(["the_whole_story", "s_boot", "s_lens", "s_wild", "s_wild"], { up }), 1))).toEqual(["0/40"]);
    expect(caseShape(play(G, begin(["the_whole_story", "s_book", "s_book", "s_book", "s_book"], { up }), 1))).toEqual(["0/40"]);
  });
});

describe("Come On In", () => {
  const at = (up: boolean, relics: readonly string[] = []) => edit(begin(["come_on_in", "come_on_in", "come_on_in"], { up, case: "sb_door" }), (s) => void (s.run.relics = relics.map(relicId)));
  /** The one of 10 HP falls in the doorway. */
  const room = (s: GameState) => enc(s).enemies.map((e) => [e.enemy === DUMMY ? "small" : "post", e.maxHp - e.hp, e.justIn]);
  const says = (s: GameState) => { const v = observe(G, s).screen; return v.view === "encounter" ? v.hand[0]! : null; };

  it("brings the next wave in now and hits each of them and nobody else; who stands sits the enemy turn out", () => {
    const s = at(false);
    const printed = (up: boolean) => cardText({ game: G, combat: null }, G.content.cards[cardId("come_on_in")] as PlayableCardDef, up);
    expect([printed(false), printed(true)]).toEqual(["", " Fill 1 for each of them."].map((x) => `The next wave comes in now. With none left, the last one comes once more, once a case. Deal 12 damage to each of them.${x}`));
    const after = play(G, s, 1);
    expect(room(after)).toEqual([["post", 0, false], ["post", 12, true]]);
    expect(room(play(G, after, 2))).toEqual([["post", 0, false], ["post", 12, true], ["post", 12, true]]);
  });

  it("says in the fight how many waves are left, and with none the last one comes once more, once a case", () => {
    const deck = begin(["come_on_in", "come_on_in", "come_on_in", "come_on_in"], { case: "sb_door" });
    const words: string[] = [];
    let s = edit(deck, (c) => void (enc(c).player.energy = 4));
    for (let uid = 1; uid <= 4; uid++) {
      words.push(says(s)!.text.split(".")[0]!);
      if (uid < 4) s = play(G, s, uid);
    }
    expect(words).toEqual(["The next of 2 waves comes in now", "The last wave comes in now", "The last wave comes in once more", "The next wave comes in now"]);
    expect(room(s)).toEqual([["post", 0, false], ["post", 12, true], ["post", 12, true], ["post", 12, true]]);
    expect(new Set(enc(s).enemies.map((e) => e.origin)).size).toBe(4);
    expect(says(s)?.why).toBe("nobody is left to come in");
    // The next case has its own.
    expect(enc(at(false)).calledAgain).toBeUndefined();
  });

  it("with nobody left who would come when called it cannot be played, and says why; it can still go on the case", () => {
    const s = play(G, edit(play(G, at(false), 1), (c) => void (enc(c).calledAgain = true)), 2);
    const { legal } = observe(G, s);
    const plays = legal.filter((l) => l.action.t === "play" && l.action.card === 3);
    // The third wave comes on its own turn and hears nobody.
    expect(plays).toEqual([]);
    expect(says(s)?.why).toBe("nobody is left to come in");
    expect(legal.some((l) => l.action.t === "endTurn" && l.key.includes("3"))).toBe(true);
  });

  it("upgraded it Fills 1 for each who came in, one who fell in the doorway too", () => {
    const s = play(G, edit(at(true, ["duchess"]), () => {}), 1);
    expect(enc(s).progress.beats[0]!.steps[0]!.placed).toBe(2);
    expect(room(s).slice(1)).toEqual([["post", 18, true]]);
  });
});

describe("Pin It on Him", () => {
  const at = (up = false) => begin(["pin_it_on_him", "pin_it_on_him", "s_fell", "s_scare", "s_fell"], { up, case: "sb_pin" });
  const big = (s: GameState) => enc(s).progress.beats[1]!.steps[0]!.placed;
  const on = (s: GameState) => { const v = observe(G, s).screen; return v.view === "encounter" ? v.enemies.map((e) => e.pinned ?? 0) : []; };

  it("says so, and is Exhausted unless it is better", () => {
    const printed = (up: boolean) => cardText({ game: G, combat: null }, G.content.cards[cardId("pin_it_on_him")] as PlayableCardDef, up);
    expect([printed(false), printed(true)]).toEqual(["When you defeat the target or make it flee, Fill 1 for each 10 health it has now. Exhaust.", "When you defeat the target or make it flee, Fill 1 for each 10 health it has now."]);
    expect([enc(play(G, at(), 1, 1)).piles.exhausted, enc(play(G, at(true), 1, 1)).piles.exhausted]).toEqual([[1], []]);
  });

  it("is read as it is played, shows on him, and goes on the step his fall opens", () => {
    const pinned = play(G, at(), 1, 1);
    expect(on(pinned)).toEqual([3, 0, 0, 0]);
    // 34 health, a wild for each 10; the step that asks for his fall fills first, and the wilds are not lost on it.
    const fell = play(G, pinned, 3, 1);
    expect([big(fell), enc(fell).pinsDue]).toEqual([3, undefined]);
  });

  it("counts as he is made to flee, and not as he goes by himself", () => {
    const pinned = play(G, at(), 1, 1);
    expect(big(play(G, pinned, 4, 1))).toBe(3);
    const gone = end(G, pinned);
    expect([enc(gone).enemies.some((e) => e.enemy === RUNNER), big(gone)]).toEqual([false, 0]);
    // On their turn too: he bleeds out before he can run.
    expect(big(end(G, edit(pinned, (s) => void (enc(s).enemies[0]!.statuses.bleeding = 40))))).toBe(3);
  });

  it("pays once for a man who gets up again, and two pins on one man pay both", () => {
    const twice = play(G, edit(play(G, play(G, at(), 1, 2), 2, 2), (s) => void (enc(s).player.energy = 3)), 3, 2);
    const his = (s: GameState) => enc(s).progress.held.wilds;
    // His fall fills nothing, and a Defeat step alone is open: the wilds are held for the step after it.
    expect(his(twice)).toBe(6);
    const again = edit(end(G, twice), (s) => void (enc(s).player.energy = 3));
    expect(on(again).slice(0, 1)).toEqual([0]);
  });

  it("cannot be played on a man of less than 10 health, and says why where there is nobody else", () => {
    const plays = (s: GameState) => observe(G, s).legal.flatMap((l) => (l.action.t === "play" && l.action.card === 1 ? [l.action.target] : []));
    expect(plays(at())).toEqual([1, 2, 4]);
    const weak = edit(at(), (s) => enc(s).enemies.forEach((e) => void (e.hp = Math.min(e.hp, 9))));
    expect(plays(weak)).toEqual([]);
    const v = observe(G, weak).screen;
    expect(v.view === "encounter" ? v.hand[0]!.why : null).toBe("nobody here has enough health to pin it on");
  });
});

describe("Every Man Has His Price", () => {
  const PRICE = "every_man_has_his_price";
  /** Two men who swing for 6 each, with it in play and five cards in hand. */
  const at = (up = false, more: Entry[] = ["s_boot", "s_lens", "s_lips", "s_key"]) => play(G, begin([PRICE, ...more], { up, case: "sb_swing" }), 1);
  const give = (s: GameState, enemy: number, card: number) => act(G, s, { t: "answer", enemy: enemy as never, card: cardUid(card) });
  const view = (s: GameState) => { const v = observe(G, s).screen; if (v.view !== "encounter") throw new Error("no fight"); return v; };
  const left = (s: GameState) => view(s).enemies.map((e) => (e.bribe === undefined ? 0 : e.bribe.left));

  it("says so", () => {
    const printed = (up: boolean) => cardText({ game: G, combat: null }, G.content.cards[cardId(PRICE)] as PlayableCardDef, up);
    expect([printed(false), printed(true)]).toEqual(["Once for each enemy, you may spend any card on it to make it Hesitate.", "Twice for each enemy, you may spend any card on it to make it Hesitate."]);
  });

  it("holds each man once, for any card, one of the turn's spends each, and the case gets nothing", () => {
    const s = at();
    expect([left(begin([PRICE], { case: "sb_swing" })), left(s)]).toEqual([[0, 0], [1, 1]]);
    const one = give(s, 1, 2).state;
    expect([left(one), view(one).spendLimit, hand(one)]).toEqual([[0, 1], view(s).spendLimit - 1, [3, 4, 5]]);
    expect(enc(one).progress).toEqual(enc(s).progress);
    const lost = (x: GameState) => x.run.hp - end(G, x).run.hp;
    const both = give(one, 2, 3).state;
    expect([lost(s), lost(one), lost(both)]).toEqual([12, 6, 0]);
    // No spend is left, and next turn neither takes another.
    expect(observe(G, both).legal.some((l) => l.key.startsWith("answer:"))).toBe(false);
    expect(left(end(G, both))).toEqual([0, 0]);
    expect(left(end(G, one))).toEqual([0, 1]);
  });

  it("upgraded, each man twice, and not twice in one turn", () => {
    const one = give(at(true), 1, 2).state;
    expect(left(one)).toEqual([0, 2]);
    expect(left(end(G, one))).toEqual([1, 2]);
  });

  it("is a spend for whatever waits for one", () => {
    const { events } = give(at(false, ["s_boot", "s_lens"]), 1, 2);
    expect(flatEvents(events).filter((e) => e.e === "answered")).toMatchObject([{ enemy: 1, card: 2, bribe: true }]);
    const waits = at(false, ["s_watch", "s_boot", "s_lens"]);
    const watched = give(play(G, waits, 2), 1, 3).state;
    expect(enc(watched).player.block).toBe(3);
  });
});

describe("Sleep on It", () => {
  const at = (up = false, more: Entry[] = []) => begin(["sleep_on_it", "s_bootlens", "s_book", "s_book", "s_book", ...more], { up });
  const slept = (s: GameState) => end(G, play(G, s, 1));
  const placed = (s: GameState) => enc(s).progress.beats[0]!.steps[0]!.placed;
  const view = (s: GameState) => { const v = observe(G, s).screen; if (v.view !== "encounter") throw new Error("no fight"); return v; };
  const shows = (s: GameState) => view(s).hand[0]!.symbols;

  it("says so", () => {
    const printed = (up: boolean) => cardText({ game: G, combat: null }, G.content.cards[cardId("sleep_on_it")] as PlayableCardDef, up);
    expect([printed(false), printed(true)]).toEqual(["If you use none of your spend limit this turn, each symbol you spend next turn counts twice.", "If you use none of your spend limit this turn, everything you put on the case next turn counts twice."]);
  });

  it("the turn after a night with nothing spent, each symbol stands on its card twice and counts twice, for that turn", () => {
    const said = view(play(G, at(), 1));
    expect([said.sleepsOn, said.twice]).toEqual(["symbols", undefined]);
    const next = setHand(slept(at()), [2, 3]);
    expect([view(next).sleepsOn, view(next).twice, shows(next)]).toEqual([undefined, "symbols", ["boot", "boot", "lens", "lens"]]);
    const spent = end(G, next, [2, 3]);
    expect([placed(spent), view(spent).twice]).toEqual([6, undefined]);
    // Both in one night count twice, not four times.
    expect(shows(setHand(end(G, play(G, play(G, begin(["sleep_on_it", "sleep_on_it", "s_book"]), 1), 2)), [3]))).toEqual(["book", "book"]);
  });

  it("is lost with a card spent as the turn ends, and with one given to an enemy, after which it cannot be played", () => {
    expect(view(end(G, play(G, at(), 1), [3])).twice).toBeUndefined();
    const paid = edit(at(), (s) => void (enc(s).turnState.answered = 1));
    expect(view(paid).hand[0]!.why).toBe("you have used some of your spend limit this turn");
    const after = edit(play(G, at(), 1), (s) => void (enc(s).turnState.answered = 1));
    expect([view(after).sleepsOn, view(end(G, after)).twice]).toEqual([undefined, undefined]);
  });

  it("upgraded, a Fill, a Hunch and the wild of a bad hand count twice too, a Habit's Fill as the turn starts among them", () => {
    const fills = (up: boolean) => {
      const open = slept(play(G, setHand(at(up, ["s_fill", "s_morning"]), [1, 7]), 7));
      const on = setHand(open, [6]);
      return [placed(open), placed(play(G, on, 6)) - placed(open), view(on).hand[0]!.text];
    };
    expect(fills(false)).toEqual([1, 1, "Fill 1."]);
    expect(fills(true)).toEqual([2, 2, "Fill 2."]);
  });
});

describe("bridges, the doubled pool", () => {
  describe("The Murder Weapon", () => {
    /** Two symbols on the left step, one on the right. */
    const built = (up: boolean) => edit(begin(["the_murder_weapon", "s_boot", "s_lens", "s_book", "s_book"], { up, case: "sb_two" }), (s) => {
      const [left, right] = enc(s).progress.beats[0]!.steps;
      left!.placed = 2;
      right!.placed = 1;
    });
    const tear = (s: GameState, step: string) => act(G, s, { t: "chooseStep", step: stepKey(step) }).state;
    const done = (s: GameState) => act(G, s, { t: "doneChoosing" });
    const placed = (s: GameState) => enc(s).progress.beats[0]!.steps.map((x) => x.placed);

    it("takes symbols off the open steps one at a time, and hits for 10 more for each", () => {
      const asked = play(G, built(false), 1, 2);
      expect(observe(G, asked).legal.map((l) => l.key)).toEqual(["chooseStep:left", "chooseStep:right", "doneChoosing"]);
      expect(hits(done(asked).events)).toEqual([8]);
      const two = tear(tear(asked, "left"), "right");
      expect([placed(two), observe(G, two).legal.map((l) => l.key), hits(done(two).events), placed(done(two).state)]).toEqual([[1, 0], ["chooseStep:left", "doneChoosing"], [28], [1, 0]]);
      // With the last there is in the fist it still waits for his word, and the next one starts from nothing.
      const all = tear(two, "left");
      expect(observe(G, all).legal.map((l) => l.key)).toEqual(["doneChoosing"]);
      const thrown = done(all).state;
      expect([hp(thrown, 2), enc(thrown).pending, enc(thrown).turnState.torn]).toEqual([200 - 38, null, undefined]);
    });

    it("says in the hand what it deals and what each symbol adds as they would land, Exposed counted", () => {
      const s = edit(built(false), (c) => {
        enc(c).enemies = enc(c).enemies.filter((e) => e.uid === 2);
        enc(c).enemies[0]!.statuses.exposed = 2;
      });
      const screen = observe(G, s).screen;
      expect(screen.view === "encounter" && screen.hand[0]!.text).toContain("Deal 12 damage, plus 15 for each");
    });

    it("asks nothing with nothing on the open steps, or where it will miss", () => {
      expect(hp(play(G, begin(["the_murder_weapon"], { case: "sb_two" }), 1, 2), 2)).toBe(192);
      const s = play(G, edit(built(false), (c) => void (enc(c).piles.hand[0]!.miss = true)), 1, 2);
      expect([enc(s).pending, placed(s), hp(s, 2)]).toEqual([null, [2, 1], 200]);
    });

    it("upgraded, what it took goes back where it came off when it puts him down, and only then", () => {
      const blow = (up: boolean, him: number) => placed(done(tear(tear(play(G, built(up), 1, him), "left"), "right")).state);
      expect([blow(false, 1), blow(true, 1), blow(true, 2)]).toEqual([[1, 0], [2, 1], [1, 0]]);
    });

    // Regression (a player, 2026-12-24): Double Shift's second blow counted the first one's symbols too, and with nobody left to hit put them back a second time.
    it("done twice, each blow counts and gives back its own symbols alone, and with nobody left to hit takes none", () => {
      const twice = (up: boolean) => edit(built(up), (c) => void (enc(c).turnState.nextPlayTwice = true));
      const first = done(tear(play(G, twice(false), 1, 2), "left"));
      expect(hits(done(tear(first.state, "left")).events)).toEqual([18]);
      const gone = done(tear(play(G, twice(true), 1, 1), "left")).state;
      expect([enc(gone).pending, placed(gone)]).toEqual([null, [2, 1]]);
    });
  });

  it.each([[false], [true]])("Mean Streak (upgraded %s): in play, each gain of Grit applies 2 Bleeding to every enemy; out of play, nothing", (up) => {
    let s = play(G, begin(["mean_streak", "s_grit", "s_grit", "s_book", "s_book"], { up }), 1);
    // Its own 2 Grit is a gain too.
    const landed = 2;
    expect([enc(s).piles.habits, energy(s), enc(s).player.statuses.grit, statusOn(s, 1, "bleeding"), statusOn(s, 2, "bleeding")]).toEqual([[1], up ? 3 : 2, landed, landed, landed]);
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
  ])("Shake the Truth Out (upgraded %s) at %i Grit hits %j, and fills 1 with 4 or more Grit: %s", (up, g0, h, filled) => {
    const r = act(G, grit(begin(["shake_him_down"], { up }), g0), { t: "play", card: cardUid(1), target: 2 as never });
    expect([hits(r.events), caseShape(r.state), enc(r.state).player.statuses.grit, energy(r.state)]).toEqual([h, [filled], g0 + (up ? 1 : 0), 2]);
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
    for (const card of ["spotter", "stool_pigeon", "cast_a_wide_net"]) {
      for (const partner of ["long_way_round", "dead_to_rights", "filing_system"]) expect(loopOf(G.content, [card, partner]), `${card} + ${partner}`).toBe(null);
    }
    // Spotter beside Long Way Round would replace itself: it is played once a turn.
    expect(loopOf(G.content, ["spotter", "long_way_round"], true)).toBe(null);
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
