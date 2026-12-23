// The hits of an attack left over when its foe falls go on to the next foe. A player killed a louse with the first two of
// five and the other three were lost, with two lice still standing (2026-12-23).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../packages/core/src/index.ts";
import { begin, game } from "../players/things.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
function play(state: GameState, card: string, at: number | null): GameState {
  enc(state).player.energy = 9;
  const found = legalActions(game, state).find(({ action: a }) => a.t === "play" && state.run.deck[a.card]?.card === (card as never) && a.target === at);
  if (found === undefined) throw new Error(`cannot play ${card}`);
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error(`refused: ${card}`);
  return done.state;
}

describe("hits left over go on to the next foe", () => {
  it.each([
    ["All Four at Once", "four", [], 3],
    ["an attack that happens twice", "cut", ["after"], 6],
    ["a hit past Shell that lands twice", "joint", ["after"], 7],
  ] as const)("%s", (_name, card, first, left) => {
    let state = begin("t_two", [card, ...first].join(" "), [], []);
    const [near, far] = enc(state).enemies;
    near!.hp = 1;
    const [falls, stands, had] = [near!.uid, far!.uid, far!.hp];
    for (const c of first) state = play(state, c, null);
    state = play(state, card, falls);
    expect(enc(state).enemies.map((e) => e.uid)).toEqual([stands]);
    expect(had - enc(state).enemies[0]!.hp).toBe(left);
  });
});
