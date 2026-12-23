// The player that plays its best few lines one turn on (next-turn.ts), on the made-up game (ways-game.ts), whose Bank puts
// heat in the forge for the next turn and whose module says nothing of what that is worth.

import { describe, expect, it } from "vitest";
import type { ActionKey, Game, GameState, Mechanic } from "@yard/core";
import { cloneState, legalAction, observe, step } from "@yard/core";
import type { Plan, SearchCounter, T2Params } from "../src/index.ts";
import { BOT_DEFAULTS, SearchBot, T2_DEFAULTS, linesToSeeOn, makeBot, nextTurn, parseFlags, planActions, publicModel, rand, rolloutBot, searchTurn, simIn, LOOKAHEAD_DEFAULTS } from "../src/index.ts";
import { applyInPlace } from "../src/model.ts";
import { BANK, BIG, CALL, GUARD, JAB, LOOK, SWING, smithy, smithyGame, smithyOf, smithyTurn } from "./ways-game.ts";

const game = smithyGame();
const { plays: _ways, ...plain } = smithy({ hot: true });
/** The same game with no ways of playing listed and every Swing hot, which the older search of a turn plays (turn-search.ts). */
const listsNone: Game = { ...game, rules: { ...game.rules, mechanics: { defining: plain as unknown as Mechanic } } };

const P: T2Params = { ...T2_DEFAULTS, probes: true, distinct: true, maxSteps: 5000 };
const AHEAD = { lines: 6, samples: 4, steps: 600 };
const foes = (...health: readonly number[]) => (s: GameState): void => {
  if (s.screen.screen === "encounter") for (const [i, e] of s.screen.enc.enemies.entries()) e.hp = e.maxHp = health[i]!;
};
const player = (g: Game, t2: T2Params) => new SearchBot(g, { ...BOT_DEFAULTS, t2 });
/** Plays until the turn is over or the fight is; returns the cards played. */
function playTurn(g: Game, from: GameState, bot: SearchBot): readonly string[] {
  const played: string[] = [];
  let s = from;
  while (s.screen.screen === "encounter" && s.screen.enc.turn === 1) {
    const { action } = legalAction(g, s, bot.decide(observe(g, s), publicModel(g, s)).key as ActionKey)!;
    if (action.t === "play") played.push(s.run.deck[action.card]!.card);
    const r = step(g, s, action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  return played;
}

describe("the player that looks one turn on", () => {
  const hand = [SWING, SWING, GUARD, BANK, BANK];
  const rest = [SWING, SWING, GUARD, GUARD, CALL, JAB, LOOK];
  it.each([["a game that lists ways", game], ["a game that lists none", listsNone]] as const)("lays up what pays a turn later, in %s", (_name, g) => {
    const s = smithyTurn(g, hand, { at: BIG, rest, seed: 3, hp: 60, edit: foes(70, 70) });
    expect(playTurn(g, s, player(g, P))).not.toContain(BANK);
    expect(playTurn(g, s, player(g, { ...P, ahead: AHEAD }))).toContain(BANK);
  });

  it("kills where it can, and lays up nothing", () => {
    const s = smithyTurn(game, hand, { at: BIG, rest, seed: 3, hp: 60, edit: foes(10, 70) });
    const played = playTurn(game, s, player(game, { ...P, ahead: AHEAD }));
    expect(played).toContain(SWING);
    expect(played).not.toContain(BANK);
    // The kill is taken as found: no step goes to what would come after it.
    const steps = (t2: T2Params): number => player(game, t2).decide(observe(game, s), publicModel(game, s)).steps;
    expect(steps({ ...P, ahead: AHEAD })).toBe(steps(P));
  });

  // Of 80 such fights the search of one turn won 62 and the look one turn on 71 (2026-12-22). These are four of the 12 that
  // only the second won; 3 of the 80 only the first did.
  it.each([107, 111, 113, 119])("wins the made-up fight %i, which the search of one turn loses", { timeout: 300_000 }, (i) => {
    const r = rand(5000 + i);
    const deck = [SWING, SWING, SWING, SWING, GUARD, GUARD, GUARD, CALL, BANK, BANK, JAB, LOOK];
    for (let k = deck.length - 1; k > 0; k--) {
      const j = r.below(k + 1);
      [deck[k], deck[j]] = [deck[j]!, deck[k]!];
    }
    const start = smithyTurn(game, deck.slice(0, 5), { at: BIG, rest: deck.slice(5), seed: i + 1, hp: 60, edit: (s) => foes(110 + r.below(40), 110 + r.below(40))(s) });
    const result = (t2: T2Params): string | undefined => {
      const bot = player(game, t2);
      let s = start;
      while (s.screen.screen === "encounter") {
        const q = step(game, s, legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!.action, { events: false });
        if (!q.ok) throw new Error("refused");
        s = q.state;
      }
      return s.run.lastEncounter?.result;
    };
    expect([result(P), result({ ...P, ahead: { ...AHEAD, lines: 4 } })]).toEqual(["loss", "victory"]);
  });
});

describe("the lines played on", () => {
  const linesOf = (g: Game, s: GameState, most: number): readonly Plan[] => {
    const sample = publicModel(g, s).sample(0);
    return linesToSeeOn(g, sample, searchTurn(g, sample, P, { steps: 0, cap: 5000 }), P, most, { steps: 0 });
  };
  const s = smithyTurn(game, [SWING, SWING, GUARD, BANK, BANK], { at: BIG, rest: [SWING, GUARD, CALL], seed: 3, hp: 60, edit: foes(70, 70) });

  it("leave different things standing, and are not one line in several orders", () => {
    const left = linesOf(game, s, 4).map((plan) => {
      const es = simIn(game, cloneState(s));
      for (const a of plan.plays) applyInPlace(es, a);
      const { heat, banked } = smithyOf(es.state);
      return `heat ${heat}, for the next turn ${banked ?? 0}`;
    });
    expect(left).toHaveLength(4);
    expect(new Set(left).size).toBe(4);
  });

  it("begin with the search's own best", () => {
    const sample = publicModel(game, s).sample(0);
    const result = searchTurn(game, sample, P, { steps: 0, cap: 5000 });
    expect(linesToSeeOn(game, sample, result, P, 4, { steps: 0 })[0]).toBe(result.plans[0]);
  });

  it("are the ends of the turn where nothing is left but to end it", () => {
    const g = smithyGame({ orders: true, helpers: 2, over: { acts: undefined } as never });
    const t = smithyTurn(g, [], { at: BIG, rest: [SWING, GUARD, CALL, SWING, GUARD, JAB], hp: 60, edit: foes(70, 70) });
    const ends = linesOf(g, t, 4).map((plan) => plan.end);
    expect(ends.length).toBeGreaterThan(1);
    expect(new Set(ends).size).toBe(ends.length);
  });

  // 2026-12-23, Delve! at The Keystone: of the best four rows laid none was a short one, so the player never saw that it did
  // better to keep its cards for the next turn.
  it.each([2, 3])("hold an end that uses less, though many that use all are worth more now, with %i helpers", (helpers) => {
    const g = smithyGame({ orders: true, helpers, over: { acts: undefined } as never });
    const t = smithyTurn(g, [], { at: BIG, rest: [SWING, GUARD, CALL, SWING, GUARD, JAB], hp: 60, edit: foes(70, 70) });
    const told = linesOf(g, t, 4).map((plan) => (plan.end === "" ? 0 : plan.end!.split(",").length));
    expect(told[0]).toBe(helpers);
    expect(told.some((n) => n < helpers)).toBe(true);
  });

  // 2026-12-23: a card whose whole worth came next turn was in none of the best 4, 8 or 16 lines, and never played.
  it("with one for each card the best few play none of, hold every card that can be played", () => {
    const sample = publicModel(game, s).sample(0);
    const result = searchTurn(game, sample, P, { steps: 0, cap: 5000 });
    const cards = (each: boolean): readonly string[] => [...new Set(linesToSeeOn(game, sample, result, P, 2, { steps: 0 }, each).flatMap((p) => p.plays.flatMap((a) => (a.t === "play" ? [s.run.deck[a.card]!.card] : []))))].sort();
    expect(cards(false)).not.toContain(BANK);
    expect(cards(true)).toEqual([BANK, GUARD, SWING].sort());
  });

  it("are played on for as many turns as are asked", () => {
    const sample = publicModel(game, s).sample(0);
    const [best] = searchTurn(game, sample, P, { steps: 0, cap: 5000 }).plans;
    const small = { ...P, beam: 4, maxNodes: 24, chanceSamples: 0, maxSteps: 300 };
    for (const turns of [1, 3]) {
      const state = publicModel(game, s).sample(1);
      nextTurn(game, state, best!, 1, small, { steps: 0 }, turns);
      expect(simIn(game, state).enc.turn).toBe(1 + turns);
    }
  });
});

describe("what looking on costs and where it is not done", () => {
  it("takes a win that the turn's end brings, and looks no further", () => {
    const g = smithyGame({ orders: true, helpers: 2, over: { acts: undefined } as never });
    const s = smithyTurn(g, [], { at: BIG, rest: [SWING, GUARD, CALL, SWING, GUARD, JAB], hp: 60, edit: foes(2, 2) });
    const decide = (t2: T2Params) => player(g, t2).decide(observe(g, s), publicModel(g, s));
    const looking = decide({ ...P, ahead: AHEAD });
    const after = step(g, s, legalAction(g, s, looking.key as ActionKey)!.action, { events: false });
    expect(after.ok && after.state.screen.screen).not.toBe("encounter");
    expect(looking.steps - decide(P).steps).toBeLessThan(4);
  });

  it("keeps to its steps: two small searches at the most for each line on each sample", () => {
    const s = smithyTurn(game, [SWING, LOOK, GUARD, BANK, LOOK, CALL], { at: BIG, rest: [SWING, SWING, GUARD, JAB, LOOK, BANK], seed: 3, hp: 60, edit: foes(200, 200) });
    const cost = (t2: T2Params): number => player(game, t2).decide(observe(game, s), publicModel(game, s)).steps;
    const [without, with_] = [cost(P), cost({ ...P, ahead: { lines: 3, samples: 2, steps: 300 } })];
    expect(with_).toBeGreaterThan(without);
    expect(with_ - without).toBeLessThan(3 * 2 * 2 * 300 * 1.3 + 300);
  });

  it("is a flag of the ordinary player, and no rollout's", () => {
    const { spec } = parseFlags(["--ahead", "4,3,600"]);
    expect(spec.t2?.ahead).toEqual({ lines: 4, samples: 3, steps: 600 });
    expect(parseFlags(["--ahead", "4,3,600,2"]).spec.t2?.ahead).toEqual({ lines: 4, samples: 3, steps: 600, turns: 2 });
    expect(parseFlags(["--ahead", "4,3,600,each"]).spec.t2?.ahead).toEqual({ lines: 4, samples: 3, steps: 600, each: true });
    for (const wrong of ["4,3", "1,3,600", "4,0,600", "4,3,0", "4,3,600,0", "4,3,600,2,1", "x"]) expect(() => parseFlags(["--ahead", wrong])).toThrow(/--ahead/);
    const s = smithyTurn(game, [SWING, GUARD, BANK], { at: BIG, rest: [SWING, GUARD, CALL], hp: 60, edit: foes(70, 70) });
    const steps = (bot: { decide: SearchBot["decide"] }): number => bot.decide(observe(game, s), publicModel(game, s)).steps;
    const o = { ...BOT_DEFAULTS, t2: P };
    expect(steps(rolloutBot(game, { ...o, t2: { ...P, ahead: AHEAD } }, LOOKAHEAD_DEFAULTS))).toBe(steps(rolloutBot(game, o, LOOKAHEAD_DEFAULTS)));
    expect(steps(makeBot(game, { bot: "greedy", t2: { ahead: AHEAD } }))).toBe(steps(makeBot(game, { bot: "greedy" })));
  });
});
