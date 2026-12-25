// The turn's search in a game whose module says how a card is played and acts in the turn (wide-search.ts), on a made-up
// one (ways-game.ts): it finds the turn that needs a way not listed first, an act before a play and an act between two;
// it agrees with a search of every order on random hands; and its plan is carried out move for move.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { actionKey, cloneState, legalAction, legalActions, observe, step } from "@yard/core";
import type { SearchCounter, T2Params } from "../src/index.ts";
import { BOT_DEFAULTS, NO_CONTEXT, SearchBot, T2_DEFAULTS, applyInPlace, evaluate, leafValue, nodeKey, outcomeKey, publicModel, rand, rankedMoves, searchTurn, simIn, turnMoves } from "../src/index.ts";
import type { Smithy } from "./ways-game.ts";
import { bestPlay, searchPlay } from "./ways-exact.ts";
import { BIG, CALL, GUARD, JAB, LOOK, ONE, PEEK, PICK, SWING, TWO, smithyGame, smithyOf, smithyTurn } from "./ways-game.ts";

const W = T2_DEFAULTS.weights;
const KNOWN: T2Params = { ...T2_DEFAULTS, chanceSamples: 0 };
const best = (game: Game, s: GameState, p: T2Params = KNOWN, c: SearchCounter = { steps: 0 }) => searchTurn(game, s, p, c).plans[0]!;

/** The best a turn can come to, by every order of every legal move. */
function everyOrder(game: Game, root: GameState): number {
  const seen = new Set<string>();
  let top = -Infinity;
  const go = (s: GameState): void => {
    const key = JSON.stringify([s.run, s.screen]);
    if (seen.has(key)) return;
    seen.add(key);
    top = Math.max(top, leafValue(game, s, W, { steps: 0 }, false, { ...NO_CONTEXT, dues: [] }).value);
    for (const l of legalActions(game, s)) {
      if (l.action.t === "endTurn") continue;
      const es = simIn(game, cloneState(s));
      applyInPlace(es, l.action);
      if (es.enc.outcome !== null) top = Math.max(top, evaluate(es, W));
      else go(es.state);
    }
  };
  go(root);
  return top;
}

const foe = (hp: number) => (s: GameState): void => {
  if (s.screen.screen === "encounter") s.screen.enc.enemies[0]!.hp = hp;
};

/** The forge's heat, and each foe's health in order. */
const foes = (heat: number, ...health: readonly number[]) => (s: GameState, k: Smithy): void => {
  k.heat = heat;
  if (s.screen.screen === "encounter") for (const [i, e] of s.screen.enc.enemies.entries()) e.hp = health[i]!;
};

describe("the search of a turn with ways of playing a card and acts", () => {
  const game = smithyGame();
  // Three energy: stoke, call, and one Swing. Only the Swing played hot, after the stoking and after the helper it has
  // just called has blown on the forge, reaches the 14 the rat has.
  const needsAll = smithyTurn(game, [SWING, CALL, GUARD], { edit: foe(14) });

  it("finds a kill that needs a way not listed first, an act before a play and an act between two plays", () => {
    const plan = best(game, needsAll);
    expect(plan.end).toBeNull();
    const line = plan.plays.map((a) => (a.t === "play" ? `${a.card}${a.how ?? ""}` : a.t === "mech" ? a.payload : a.t));
    const at = (x: string): number => line.indexOf(x);
    expect(line).toHaveLength(4);
    expect(at("1hot")).toBe(3);
    expect(at("stoke")).toBeLessThan(3);
    expect(at("blow:f1")).toBeGreaterThan(at("2"));
  });

  it("makes its plan move for move through `step`, and the fight is won as it said", () => {
    const plan = best(game, needsAll, T2_DEFAULTS);
    const bot = new SearchBot(game, BOT_DEFAULTS);
    let s = needsAll;
    const made: string[] = [];
    let searches = 0;
    while (s.screen.screen === "encounter") {
      const d = bot.decide(observe(game, s), publicModel(game, s));
      if (d.steps > 0) searches++;
      made.push(d.key);
      const r = step(game, s, legalAction(game, s, d.key)!.action, { events: false });
      if (!r.ok) throw new Error(`${d.key} was refused`);
      s = r.state;
    }
    expect(made).toEqual(plan.plays.map(actionKey));
    expect(searches).toBe(1);
    expect(s.run.lastEncounter?.result).toBe("victory");
  });

  it("agrees with every order of every move on 60 random hands", { timeout: 300_000 }, () => {
    const cards = [SWING, SWING, JAB, CALL, CALL, GUARD];
    const wrong: string[] = [];
    for (let i = 0; i < 60; i++) {
      const r = rand(1000 + i);
      const hand = Array.from({ length: i % 3 === 0 ? 4 : 3 }, () => cards[r.below(cards.length)]!);
      const s = smithyTurn(game, hand, {
        at: [ONE, TWO, BIG][r.below(3)]!, seed: i + 1, hp: 5 + r.below(30),
        edit: (st, k) => {
          k.heat = r.below(3);
          if (st.screen.screen === "encounter") for (const e of st.screen.enc.enemies) e.hp = 4 + r.below(24);
        },
      });
      const [found, all] = [best(game, s).value, everyOrder(game, s)];
      if (Math.abs(found - all) > 1e-9) wrong.push(`hand ${i} (${hand.join(" ")}): ${found}, every order ${all}`);
    }
    expect(wrong).toEqual([]);
  });

  it("leaves no listed way out of a small turn, the last one of seven included", () => {
    const g = smithyGame({ spare: 4, last: 15 });
    const plan = best(g, smithyTurn(g, [GUARD, SWING, GUARD], { edit: foe(20) }));
    expect(plan.plays.map(actionKey)).toEqual(["play:2:e1>true"]);
  });

  it("strikes where it would guard, once a fight has gone on too long (clock.ts)", () => {
    const at = (turn: number) => {
      const s = smithyTurn(game, [GUARD, SWING], { edit: (st) => {
        foe(30)(st);
        if (st.screen.screen === "encounter") Object.assign(st.screen.enc, { turn }).player.energy = 1;
      } });
      return best(game, s).plays.map(actionKey);
    };
    expect([at(1), at(40)]).toEqual([["play:1"], ["play:2:e1"]]);
  });

  it("finds a long kill on the one foe whose fall ends the fight, with a stronger foe beside it", () => {
    const g = smithyGame({ spare: 3, helpers: 2 });
    const s = smithyTurn(g, [CALL, JAB, CALL, JAB, JAB, SWING, JAB, SWING], {
      at: TWO,
      edit: (st) => {
        if (st.screen.screen === "encounter") [st.screen.enc.enemies[0]!.hp, st.screen.enc.enemies[1]!.hp] = [32, 69];
      },
    });
    const plan = best(g, s, { ...KNOWN, maxSteps: 50_000 }, { steps: 0, cap: 50_000 });
    expect(plan.end).toBeNull();
    expect(plan.value).toBeGreaterThan(100);
  });

  // Each hand's kill needs one part of the search: the first is seen only from inside a line already found (a helper called
  // and sent to blow before the hot blow), the second only by looking for a kill with no end of the turn paid for.
  it.each([
    { hand: [CALL, JAB, GUARD, JAB, JAB, JAB, GUARD, SWING], at: BIG, health: [36, 25], hp: 22, maxSteps: 7000 },
    { hand: [SWING, SWING, JAB, GUARD, CALL, JAB, CALL, SWING], at: TWO, health: [33, 49], hp: 38, maxSteps: 2000 },
  ])("finds the long kill of a wide hand in $maxSteps steps", ({ hand, at, health, hp, maxSteps }) => {
    const g = smithyGame({ spare: 2, helpers: 2 });
    const s = smithyTurn(g, hand, { at, hp, edit: foes(1, ...health) });
    const plan = best(g, s, { ...KNOWN, probes: true, distinct: true, maxSteps }, { steps: 0, cap: maxSteps });
    expect(plan.end).toBeNull();
    expect(plan.value).toBeGreaterThan(150);
  });

  it("keeps to its steps in a wide turn, with draws or without, and looks at each card's likely ways first", () => {
    const g = smithyGame({ spare: 3, helpers: 2 });
    for (const hand of [[SWING, SWING, JAB, JAB, CALL, GUARD, SWING, JAB], [SWING, PEEK, PEEK, JAB, LOOK, CALL, PICK, PEEK]]) {
      const s = smithyTurn(g, hand, { rest: [SWING, JAB, GUARD, PEEK, SWING, CALL, JAB, SWING], edit: foe(200) });
      for (const maxSteps of [300, 3000]) {
        const counter: SearchCounter = { steps: 0, cap: maxSteps };
        const r = searchTurn(g, s, { ...T2_DEFAULTS, maxSteps }, counter);
        expect(counter.steps).toBeLessThan(maxSteps * 1.2 + 200);
        expect(r.capHit).toBe(true);
        expect(r.plans[0]!.value).toBeGreaterThan(r.plans.find((p) => p.plays.length === 0)!.value);
      }
    }
    const listed = rankedMoves(simIn(g, smithyTurn(g, [SWING, CALL, GUARD])));
    expect(listed.slice(0, 3).map((m) => actionKey(m.move))).toEqual(["play:1:e1", "play:2", "play:3"]);
    expect(listed.map((m) => m.rank)).toEqual([...listed.map((m) => m.rank)].sort((a, b) => a - b));
    expect(new Set(listed.map((m) => actionKey(m.move))).size).toBe(legalActions(g, smithyTurn(g, [SWING, CALL, GUARD])).length - 1);
  });

  it("weighs a draw, plays up to it, and goes on from the card that came", () => {
    // The hand cannot kill. Every card it can draw can, once drawn.
    const s = smithyTurn(game, [LOOK, GUARD], { rest: [SWING, SWING, SWING, SWING], edit: foe(5) });
    const plan = best(game, s, T2_DEFAULTS);
    expect(plan.chance).toBe(true);
    expect(actionKey(plan.plays.at(-1)!)).toBe("play:1");
    expect(plan.value).toBeGreaterThan(100);
  });

  it("takes the card of a look that makes the best turn, with a share of the steps for each", () => {
    const s = smithyTurn(game, [PICK], { rest: [GUARD, SWING, GUARD], edit: foe(5) });
    const r = step(game, s, legalActions(game, s).find((l) => l.action.t === "play")!.action, { events: false });
    if (!r.ok) throw new Error("refused");
    const bot = new SearchBot(game, { ...BOT_DEFAULTS, t2: { ...T2_DEFAULTS, maxSteps: 600 } });
    const d = bot.decide(observe(game, r.state), publicModel(game, r.state));
    const taken = legalAction(game, r.state, d.key)!.action;
    expect(taken.t === "scryPlace" && taken.window.map((u) => r.state.run.deck[u]!.card)).toEqual([SWING]);
    // And inside a search, where the look is one move of a line.
    expect(best(game, s).value).toBeGreaterThan(100);
  });
});

describe("a turn with draws, searched in 5,000 steps", { timeout: 300_000 }, () => {
  const game = smithyGame();
  const P: T2Params = { ...T2_DEFAULTS, probes: true, distinct: true, maxSteps: 5000 };

  // Regression (2026-12-22): the lines weighed were the likeliest on samples whose draws were known, so the draw made at
  // once was left out, and each had too few steps to see the kill after it: Guard, stoke, stoke, Jab, for 3.6 against 185.
  it("draws first where every card that can come kills", () => {
    const s = smithyTurn(game, [LOOK, GUARD, JAB], { at: TWO, rest: [LOOK, SWING, SWING, PEEK, LOOK], seed: 39, hp: 35, edit: foes(0, 13, 19) });
    expect(bestPlay(game, s, P)).toBe(185);
    expect(searchPlay(game, s, P)).toBe(185);
  });

  // Five first draws. With few steps each card that draws is weighed at once; with more, the whole turn is searched on each
  // sample and the three that did best there are weighed, which may leave out one that is worth as much.
  it("weighs each card that draws, played at once, or the few that did best on samples of the whole turn", () => {
    const s = smithyTurn(game, [LOOK, PEEK, GUARD, JAB], { at: TWO, rest: [GUARD, SWING, GUARD, JAB], edit: foes(1, 30, 40) });
    const weighed = (maxSteps: number) => searchTurn(game, s, { ...P, maxSteps }, { steps: 0, cap: maxSteps }).plans.filter((p) => p.chance).map((p) => p.plays.map(actionKey).join());
    expect(weighed(600)).toEqual(expect.arrayContaining(["play:1", "play:2:e1"]));
    expect(weighed(5000)).toHaveLength(3);
    expect(searchPlay(game, s, P)).toBeGreaterThan(bestPlay(game, s, P) - 0.5);
  });

  // Regression (2026-12-22): one sample in three lives, and its mean less its error is the sure loss itself; of the two,
  // the turn was ended. In the second hand none of the first samples lives, and one card in five of the pile saves him.
  it.each([
    { hand: [LOOK, SWING, CALL], rest: [PEEK, LOOK, SWING, GUARD, CALL], seed: 190, hp: 11, heat: 1, health: [29, 28] },
    { hand: [LOOK, CALL, CALL], rest: [SWING, LOOK, LOOK, LOOK, GUARD], seed: 242, hp: 13, heat: 0, health: [37, 26] },
  ])("draws where a card may save the hero and nothing else does ($hand)", ({ hand, rest, seed, hp, heat, health }) => {
    const s = smithyTurn(game, hand, { at: BIG, rest, seed, hp, edit: foes(heat, ...health) });
    const most = bestPlay(game, s, P);
    // He mostly dies whatever he does, and not always.
    expect(most).toBeGreaterThan(W.loss * 0.9);
    expect(most).toBeLessThan(W.loss / 2);
    expect(searchPlay(game, s, P)).toBeGreaterThan(most - 30);
  });

  it("ends a lost turn where only what it has seen is left to draw, however free the draws", () => {
    let s = smithyTurn(game, [LOOK, LOOK, SWING], { at: TWO, rest: [LOOK], hp: 3, edit: foes(0, 60, 60) });
    const bot = new SearchBot(game, { ...BOT_DEFAULTS, t2: P });
    const made: string[] = [];
    while (s.screen.screen === "encounter" && s.screen.enc.turn === 1 && made.length < 60) {
      const { key } = bot.decide(observe(game, s), publicModel(game, s));
      made.push(key);
      const r = step(game, s, legalAction(game, s, key)!.action, { events: false });
      if (!r.ok) throw new Error(`${key} was refused`);
      s = r.state;
    }
    expect(made.at(-1)).toMatch(/^endTurn/);
  });

  it("takes a kill it holds before a draw that killed on every sample it looked at", () => {
    const s = smithyTurn(game, [GUARD, CALL, PEEK], { at: TWO, rest: [CALL, PEEK, GUARD, CALL, GUARD], seed: 40, hp: 31, edit: foes(1, 10, 16) });
    expect(searchPlay(game, s, P)).toBe(bestPlay(game, s, P));
  });

  it("comes near the best play over every card that can come, on 12 random hands, and misses no likely kill", () => {
    const cards = [SWING, JAB, CALL, GUARD, LOOK, PEEK, LOOK];
    let short = 0;
    const missed: string[] = [];
    for (let i = 20; i < 32; i++) {
      const r = rand(70_000 + i);
      const some = (n: number) => Array.from({ length: n }, () => cards[r.below(cards.length)]!);
      const hand = some(3);
      if (!hand.some((c) => c === LOOK || c === PEEK)) hand[0] = LOOK;
      const rest = some(5);
      const at = [ONE, TWO, BIG][r.below(3)]!;
      const hp = 10 + r.below(30);
      const s = smithyTurn(game, hand, { at, rest, seed: i + 3, hp, edit: (st, k) => foes(r.below(2), 6 + r.below(34), 6 + r.below(34))(st, k) });
      const [most, played] = [bestPlay(game, s, P), searchPlay(game, s, P)];
      short += most - played;
      if (most > 60 && played < most / 2) missed.push(`hand ${i} (${hand.join(" ")}): ${played} of ${most}`);
    }
    expect(missed).toEqual([]);
    expect(short / 12).toBeLessThan(6);
  });

  // Regression (2026-12-22): where nearly every card draws one there were a dozen first draws and no steps for any, and the
  // kill two draws on was seen after none of them. Over 440 such hands the turn came to 3.4 more (95% interval 1.6 to 5.2).
  it.each([
    { hand: [SWING, CALL, CALL, SWING, GUARD], at: TWO, rest: [CALL, CALL, GUARD, CALL, JAB, CALL, GUARD, CALL], seed: 8, hp: 10, heat: 1, health: [20, 30] },
    { hand: [CALL, CALL, SWING, JAB, GUARD], at: TWO, rest: [GUARD, CALL, GUARD, GUARD, CALL, SWING, CALL, CALL], seed: 61, hp: 17, heat: 0, health: [17, 39] },
  ])("finds the kill two draws on where nearly every card draws ($hand)", ({ hand, at, rest, seed, hp, heat, health }) => {
    const all = smithyGame({ draws: true });
    const s = smithyTurn(all, hand, { at, rest, seed, hp, edit: foes(heat, ...health) });
    expect(searchPlay(all, s, P)).toBeGreaterThan(bestPlay(all, s, P) - 20);
  });

  it("says that it was cut where a line that ends in a draw had no steps left to be weighed whole", () => {
    const cut = (hand: Parameters<typeof smithyTurn>[1], maxSteps: number) => searchTurn(game, smithyTurn(game, hand, { rest: [GUARD, SWING, GUARD], edit: foes(0, 30) }), { ...P, maxSteps }, { steps: 0, cap: maxSteps }).capHit;
    expect([cut([LOOK, GUARD, JAB], 400), cut([LOOK, GUARD], 200), cut([LOOK, GUARD], 5000)]).toEqual([true, true, false]);
  });
});

// Regression (2026-12-22), from a new game's own fights: where a turn ends on an order for each helper, one end tried at
// the full beam costs hundreds of steps, so 5,000 bought a dozen lines and the draws beside them were never weighed.
describe("a turn that ends on orders to its helpers, searched in 5,000 steps", { timeout: 300_000 }, () => {
  const game = smithyGame({ orders: true, helpers: 4 });
  const P: T2Params = { ...T2_DEFAULTS, probes: true, distinct: true, maxSteps: 5000 };

  it("weighs a draw to the end of the turn after it, and makes it where it is best", () => {
    const s = smithyTurn(game, [CALL, LOOK, LOOK], { at: TWO, rest: [CALL, PEEK, LOOK, CALL, SWING, LOOK], seed: 13, hp: 17, edit: foes(1, 20, 39) });
    expect(searchPlay(game, s, P)).toBeGreaterThan(60);
  });

  it("does not spend the turn on which card a look would take", () => {
    const s = smithyTurn(game, [PICK, GUARD, PICK], { at: BIG, rest: [GUARD, GUARD, JAB, CALL, PICK, GUARD], seed: 9, hp: 32, edit: foes(0, 31, 19) });
    const { plans } = searchTurn(game, s, P, { steps: 0, cap: 5000 });
    expect(plans[0]!.plays.map(actionKey)).toContain("play:2");
    expect(plans.some((p) => p.chance)).toBe(true);
  });

  // Regression (2026-12-22), from a new game's own fights: a look's card was chosen by a search cut short where the steps ran
  // out, so a line made again near its last step was given another card, and its next play was of a card not in the hand.
  // Stays: a play of a card not in the hand ended a run, 22 December 2026.
  it("is given the same card by a look however few steps are left", () => {
    const pair = smithyGame({ orders: true, helpers: 2 });
    const s = smithyTurn(pair, [LOOK], { at: BIG, rest: [PICK, PICK, PICK, PEEK, SWING, CALL, CALL, CALL], seed: 8470, hp: 36 });
    for (const cap of [5201, 5238, 5571]) expect(searchTurn(pair, s, { ...T2_DEFAULTS, maxSteps: cap }, { steps: 0, cap }).plans[0]!.plays.map(actionKey)).toEqual(["play:1"]);
  });
});

describe("positions in a game whose module keeps things of its own", () => {
  const after = (game: Game, s: GameState, ...keys: string[]) => {
    const es = simIn(game, cloneState(s));
    for (const k of keys) applyInPlace(es, turnMoves(es).find((m) => actionKey(m) === k)!);
    return es;
  };

  it("reads a helper called by either copy of a card as one outcome, and as two positions of one sample", () => {
    const game = smithyGame();
    const s = smithyTurn(game, [CALL, SWING, CALL]);
    const [a, b] = [after(game, s, "play:1"), after(game, s, "play:3")];
    expect(smithyOf(a.state).helpers[0]).not.toEqual(smithyOf(b.state).helpers[0]);
    expect(outcomeKey(a)).toBe(outcomeKey(b));
    expect(nodeKey(a)).not.toBe(nodeKey(b));
    expect(outcomeKey(after(game, s, "play:1>young"))).not.toBe(outcomeKey(a));
  });

  // Regression (2026-12-22): a new game kept what a card laid by the card's number alone, and in the run a count of plays
  // by that number, so playing one copy or the other was never one outcome.
  it("reads two copies of a card as one where the fight keeps the card's number alone and the run counts plays by it", () => {
    const game = smithyGame({ counts: true, says: true });
    const s = smithyTurn(game, [SWING, JAB, SWING]);
    const [a, b, other] = ["play:1:e1", "play:3:e1", "play:2:e1"].map((k) => after(game, s, k));
    expect(smithyOf(a!.state).marks).not.toEqual(smithyOf(b!.state).marks);
    expect(a!.run.mech).not.toEqual(b!.run.mech);
    expect(outcomeKey(a!)).toBe(outcomeKey(b!));
    // What the mark is of still counts, and one of two marks is another position than the other.
    const marked = (mark: number) => {
      const es = after(game, s, "play:1:e1");
      smithyOf(es.state).marks = [{ card: mark, hot: false }];
      return outcomeKey(es);
    };
    expect(marked(1)).toBe(marked(3));
    expect(marked(1)).not.toBe(marked(2));
    expect(outcomeKey(other!)).not.toBe(outcomeKey(a!));
    // A module that does not say what decides the rest has all it keeps in the run read.
    const silent = smithyGame({ counts: true });
    const t = smithyTurn(silent, [SWING, JAB, SWING]);
    expect(outcomeKey(after(silent, t, "play:1:e1"))).not.toBe(outcomeKey(after(silent, t, "play:3:e1")));
  });

  it("takes the module's word for what of its state decides the rest, and all of it where it says nothing", () => {
    const lines = [["play:1", "play:2>young"], ["play:2>young", "play:1"]] as const;
    const keys = (o: Parameters<typeof smithyGame>[0]) => {
      const game = smithyGame(o);
      const s = smithyTurn(game, [CALL, CALL, SWING]);
      return lines.map((l) => outcomeKey(after(game, s, ...l)));
    };
    const [a, b] = keys({ tells: true });
    expect(a).not.toBe(b);
    const [c, d] = keys({ tells: true, says: true });
    expect(c).toBe(d);
  });
});
