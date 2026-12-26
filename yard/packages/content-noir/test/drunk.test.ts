// Drinking (rules 81, 83, 143, 165-174). The owner's numbers and his words (BRIEF 5.3, 2026-12-04, R12): play now, pay later;
// "You refuse to drink any more once you've hit ten." A roll is stated where a test needs it to fall one way: an index just under
// a chance lands only at that chance or more, so it also shows which Drunk was read.

import { describe, expect, it } from "vitest";
import type { ForcedRoll, GameState, RngKey } from "@yard/core";
import { cardUid, cloneState, createLog, drunkChances, encSim, endTurnThroughEnemyTurn, legalActions, parseSpendPayload, rngKeys, seed, step } from "@yard/core";
import { BARTENDER, caseOf, edit, enc, end as endOf, gameWith, play as playOf, POST, see as seeOf, start, symbolsGoal } from "./verify/helpers.ts";

const steps = [{ key: "big", goals: [symbolsGoal(60, "boot", "lens", "lips", "key", "book")] as never }];
const G = gameWith({ cases: [caseOf("d_post", { enemies: [POST], steps }), caseOf("d_bar", { enemies: [BARTENDER], steps }), caseOf("d_two", { enemies: [POST, POST], steps })] });
const end = (s: GameState) => endOf(G, s);
const play = (s: GameState, card: number, target: number | null = null) => playOf(G, s, card, target);
const see = (s: GameState) => seeOf(s, G);
const card = (s: GameState, uid: number) => see(s).hand.find((h) => h.uid === uid)!;
const DUCKS = Array<string>(5).fill("duck");
/** Turn 1 at this Drunk, five Ducks in hand, and these the hand of turn 2 (cards 6 to 10). */
const begin = (drunk: number, next: string[], more: { relics?: string[]; case?: string } = {}): GameState =>
  edit(start(G, { case: more.case ?? "d_post", deck: [...DUCKS, ...next, ...DUCKS, ...DUCKS], relics: more.relics ?? [] }), (c) => void (enc(c).player.drunk = drunk));
/** The next turn's rolls for each card of its draw, in [0, 10000); one left out never lands. */
const rolls = (s: GameState, miss: readonly number[], dead: readonly number[]): GameState =>
  edit(s, (c) => {
    const e = enc(c), forced: Partial<Record<RngKey, ForcedRoll>> = { ...c.run.forced };
    for (let i = 0; i < 6; i++) {
      forced[rngKeys.miss(e.key, e.turn + 1, i)] = { forced: "index", index: miss[i] ?? 9999 };
      forced[rngKeys.dead(e.key, e.turn + 1, i)] = { forced: "index", index: dead[i] ?? 9999 };
    }
    c.run = { ...c.run, forced };
  });
const marks = (s: GameState, mark: "miss" | "dead") => enc(s).piles.hand.filter((h) => h[mark] === true).map((h) => h.uid as number);
const plays = (s: GameState) => legalActions(G, s).flatMap((l) => (l.action.t === "play" ? [l.action.card as number] : []));
const spends = (s: GameState) => new Set(legalActions(G, s).flatMap((l) => (l.action.t === "endTurn" ? parseSpendPayload(l.action.payload)!.spend : [])).map(Number));
const lost = (s: GameState) => enc(s).enemies.map((e) => 200 - e.hp);

it("the owner's numbers: nothing up to 2; from 3 the miss and then the dead symbols rise 20 points in turn, to 80 and 80 at 10", () => {
  const table = Array.from({ length: 11 }, (_, d) => { const c = drunkChances(d, G.content.tuning); return [c.miss / 100, c.dead / 100]; });
  expect(table).toEqual([[0, 0], [0, 0], [0, 0], [20, 0], [20, 20], [40, 20], [40, 40], [60, 40], [60, 60], [80, 60], [80, 80]]);
});

describe("what you drank is paid for with the next hand", () => {
  const JABS = Array<string>(5).fill("jab");

  it("by the Drunk of the turn's end, before it wears off by one: each card drawn has its own roll", () => {
    const at = (drunk: number) => { const s = end(rolls(begin(drunk, JABS), [1999, 2000, 1999], [1999, 2000])); return [enc(s).player.drunk, marks(s, "miss"), marks(s, "dead")]; };
    expect([2, 3, 4].map(at)).toEqual([[1, [], []], [2, [6, 8], []], [3, [6, 8], [6]]]);
    // What an enemy pours is read with it (rule 143).
    expect(marks(end(rolls(begin(2, JABS, { case: "d_bar" }), [1999], [])), "miss")).toEqual([6]);
  });

  it("only an Attack misses, and only a card of the turn's own draw is rolled: none kept in a pocket, none drawn later", () => {
    const zero = Array<number>(6).fill(0), deck = ["sleeve_card", "duck", "duck", "duck", "duck", "jab", "snoop", "jab", "jab", "case_file", "jab", "jab"];
    const s = end(rolls(edit(start(G, { case: "d_post", deck }), (c) => void (enc(c).player.drunk = 10)), zero, [...zero.slice(0, 4)]));
    expect([marks(s, "miss"), marks(s, "dead")]).toEqual([[6, 8, 9], [6, 7, 8, 9]]);
    const drew = play(s, 10);
    expect([enc(drew).piles.hand.length, marks(drew, "miss")]).toEqual([7, [6, 8, 9]]);
  });

  it("a miss does no damage, the rest of the card happens, and it can still be spent", () => {
    const s = end(rolls(begin(3, ["cheap_shot", "jab", "duck", "duck", "duck"]), [0], []));
    const missed = play(s, 6, 1);
    expect([card(s, 6).miss, lost(missed), (enc(missed).enemies[0]!.statuses.bleeding ?? 0) > 0, spends(s).has(6)]).toEqual(["misses", [0], true, true]);
    expect(lost(play(s, 7, 1))[0]).toBeGreaterThan(0);
  });

  it("a card with dead symbols can be played, and neither spent nor paired", () => {
    const s = end(rolls(begin(4, ["duck", "duck", "duck", "snoop", "snoop"]), [], [9999, 0]));
    expect([marks(s, "dead"), plays(s).includes(7), spends(s).has(7), spends(s).has(6), enc(s).piles.hand.slice(0, 2).map((h) => h.paired)]).toEqual([[7], true, false, true, [false, false]]);
  });

  it("over many drunken fights the turn can always be ended, and no mark outlasts its turn", () => {
    let x = 0x2545f491;
    const below = (n: number) => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) % n; };
    const any = <T,>(xs: readonly T[]): T => xs[below(xs.length)]!;
    const DRINKS = ["bourbon", "bathtub_gin", "rotgut", "needle_beer", "coffee_royale"], OTHERS = ["jab", "cheap_shot", "duck", "case_file", "sleeve_card", "black_coffee", "smoking_gun", "bruise"];
    let turns = 0, marked = 0;
    for (let i = 0; i < 20; i++) {
      let s = start(G, { case: any(["d_post", "d_bar"]), deck: Array.from({ length: 14 }, (_, j) => any(j % 2 === 0 ? DRINKS : OTHERS)), relics: [any(["hip_flask", "iron_liver", "hair_of_the_dog", "rosas_tab", "gin_mill", "sleeve_holdout"])] });
      s = edit(s, (c) => void (c.run = { ...c.run, seed: seed(8_800_000 + i) }));
      while (s.screen.screen === "encounter" && enc(s).turn <= 10) {
        const legal = legalActions(G, s), ends = legal.filter((l) => l.action.t === "endTurn"), waits = enc(s).pending !== null;
        expect(waits || ends.length > 0).toBe(true);
        expect(enc(s).player.drunk).toBeLessThanOrEqual(10);
        const cards = legal.filter((l) => l.action.t === "play"), { action } = any(waits ? legal : cards.length === 0 || below(4) === 0 ? ends : cards);
        if (action.t === "endTurn") {
          const copy = cloneState(s);
          endTurnThroughEnemyTurn(encSim({ game: G, state: copy, log: createLog(false) }), action.payload);
          if (copy.screen.screen === "encounter") expect([marks(copy, "miss"), marks(copy, "dead")]).toEqual([[], []]);
          turns++;
        }
        const r = step(G, s, action, { events: false });
        s = r.ok ? r.state : s;
        expect(r.ok).toBe(true);
        if (action.t === "endTurn" && s.screen.screen === "encounter") marked += marks(s, "miss").length + marks(s, "dead").length;
      }
    }
    expect([turns > 100, marked > 40]).toEqual([true, true]);
  });
});

it("at 10 he refuses another drink, a free one too, and nothing takes him past it (rule 81)", () => {
  const at = (n: number, relics = ["hip_flask"]) => edit(start(G, { case: "d_post", deck: ["bourbon", "shot_of_rye", "bathtub_gin", "jab", "snoop", ...DUCKS], relics }), (c) => void (enc(c).player.drunk = n));
  expect(plays(at(10)).filter((u) => u <= 3)).toEqual([]);
  expect([plays(at(10)).includes(4), see(at(10)).drinking.refuses, card(at(10), 1).refused, enc(play(at(9, []), 3)).player.drunk]).toEqual([true, true, true, 10]);
});

describe("Drunk and Disorderly: a miss hits the whole room", () => {
  const laid = (deck: string[], miss: number[]) => end(rolls(begin(3, ["drunk_and_disorderly", ...deck], { case: "d_two" }), [9999, ...miss], []));

  it("the card marked to miss says so, and does to everybody what one that lands does to one", () => {
    const s = play(laid(["jab", "jab", "duck", "duck"], [0]), 6);
    const [all, one] = [lost(play(s, 7, 1)), lost(play(s, 8, 1))];
    expect([card(s, 7).miss, card(s, 8).miss, all, one[1]]).toEqual(["sweeps", null, [one[0], one[0]], 0]);
  });

  // Regression (played, 2026-12-24): a Called Shot wore the sign and hit one man a turn later.
  it("a blow that lands next turn lands on everybody then", () => {
    // The Habit lies in play as the hand is drawn: a card is rolled as it joins the hand.
    const habit = edit(begin(3, ["called_shot", "drunk_and_disorderly", "duck", "duck", "duck"], { case: "d_two" }), (c) => {
      const { piles } = enc(c);
      piles.unseen = piles.unseen.filter((u) => u !== cardUid(7));
      piles.habits.push(cardUid(7));
    });
    const s = end(rolls(habit, [0], []));
    expect(card(s, 6).miss).toBe("sweeps");
    const [one, two] = lost(end(play(s, 6, 1)));
    expect([one! > 0, two]).toEqual([true, one]);
  });
});
