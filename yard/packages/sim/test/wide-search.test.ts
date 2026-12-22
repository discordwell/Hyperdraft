// The turn's search in a game whose module says how a card is played and acts in the turn (wide-search.ts), on a made-up
// one (ways-game.ts): it finds the turn that needs a way not listed first, an act before a play and an act between two;
// it agrees with a search of every order on random hands; and its plan is carried out move for move.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { actionKey, cloneState, legalAction, legalActions, observe, step } from "@yard/core";
import type { SearchCounter, T2Params } from "../src/index.ts";
import { BOT_DEFAULTS, NO_CONTEXT, SearchBot, T2_DEFAULTS, applyInPlace, evaluate, leafValue, nodeKey, outcomeKey, publicModel, rand, rankedMoves, searchTurn, simIn, turnMoves } from "../src/index.ts";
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

  it("agrees with every order of every move on 60 random hands", { timeout: 60_000 }, () => {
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
