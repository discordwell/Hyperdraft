// The rule of the limit, and what is said beforehand. Promises of the game's first day, 25 December 2026.

import { describe, expect, it } from "vitest";
import type { Action, GameState } from "../../../packages/core/src/index.ts";
import { caseId, createLog, encSim, newRun, observe, relicId, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { santa } from "../content/index.ts";
import { LIMIT, SACK, ahead, fightOf } from "../content/limit.ts";

/** With the last house, which a night does not go on to yet. */
const game = santa(true);

/** A fight as he comes in, with health enough to stand there for as long as one likes. */
function into(room: string, deck?: readonly string[], relics: readonly string[] = []): GameState {
  const state = newRun(game, { seed: seed(7), difficulty: "regular", hp: 4000, relics: relics.map(relicId), ...(deck === undefined ? {} : { deck: deck.map((card) => ({ card, upgraded: false })) }) } as never);
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId(room), soured: false, street: null });
  return state;
}
function after(state: GameState, ...actions: readonly Action[]): GameState {
  return actions.reduce((s, a) => { const r = step(game, s, a); if (!r.ok) throw new Error(`refused ${JSON.stringify(a)}`); return r.state; }, state);
}
const END: Action = { t: "endTurn", payload: "" } as Action, OPEN: Action = { t: "mech", id: "limit", payload: "open" } as Action;
const enc = (s: GameState) => { if (s.screen.screen !== "encounter") throw new Error("the fight is over"); return s.screen.enc; };
const left = (s: GameState): number => enc(s).player.energy;
const hand = (s: GameState): readonly number[] => enc(s).piles.hand.map((h) => h.uid);
/** Plays the first card of this kind in the hand; one that is not there is the test's own fault. */
const play = (s: GameState, card: string): GameState => {
  const uid = hand(s).find((u) => s.run.deck[u as never]!.card === card), foe = enc(s).enemies[0]!.uid;
  const way = observe(game, s).legal.find((l) => l.action.t === "play" && l.action.card === uid && (l.action.target === null || l.action.target === foe));
  if (way === undefined) throw new Error(`no ${card} to play`);
  return after(s, way.action);
};

describe("the limit", () => {
  it("is whole on turns 1, 4 and 7, and what is used stays used in between", () => {
    let s = into("clock", ["fix", "fix", "fix", "fix", "fix"]);
    const seen: number[] = [];
    for (let turn = 1; turn <= 7; turn++) { seen.push(left(s)); s = after(play(s, "fix"), END); }
    expect(seen).toEqual([LIMIT, LIMIT - 1, LIMIT - 2, LIMIT, LIMIT - 1, LIMIT - 2, LIMIT]);
  });

  it("is whole at once out of a present, with a new hand, and the clock goes on as it did", () => {
    const before = after(play(play(into("clock", Array.from({ length: 20 }, () => "fix")), "fix"), "fix"), END), s = after(play(before, "fix"), OPEN);
    expect(left(s)).toBe(LIMIT);
    expect(hand(s).filter((u) => hand(before).includes(u))).toEqual([]);
    expect(fightOf(s)!.sack).toBe(SACK - 1);
    expect(fightOf(s)!.left).toBe(fightOf(before)!.left);
  });

  it("is smaller once for what was borrowed from it", () => {
    let s = play(into("clock", ["borrow", "fix", "fix", "fix", "fix"]), "borrow");
    const seen: number[] = [];
    for (let turn = 1; turn <= 7; turn++) { seen.push(left(s)); s = after(s, END); }
    expect(seen[3]).toBeLessThan(LIMIT);
    expect(seen[6]).toBe(LIMIT);
  });
});

describe("what is said beforehand", () => {
  it.each(Object.keys(game.content.cases))("is what every foe then does, over nine turns: %s", (room) => {
    let s = into(room), said = ahead(game, s);
    const told: string[] = [], came: string[] = [];
    for (let turn = 1, at = 0; turn <= 9 && s.screen.screen === "encounter"; turn++, at++) {
      if (at === said.length) { said = ahead(game, s); at = 0; }
      const o = observe(game, s).screen;
      if (o.view !== "encounter") break;
      told.push(...o.enemies.map((e) => `${turn} ${e.uid} ${said[at]!.foes.get(e.uid)?.text}`));
      came.push(...o.enemies.map((e) => `${turn} ${e.uid} ${e.intent?.text}`));
      s = after(s, END);
    }
    expect(came).toEqual(told);
  });
});
