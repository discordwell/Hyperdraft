// A run walked for the tests of the pages between its fights: the greedy player plays it, and after each step Maren is
// at full health and every foe at 1, so each fight ends by the first hit that lands, whatever the hunts' numbers are.
// (Healed alone, the walk stood still once: the greedy player never got past a wall of grown squids, 2026-12-21.)

import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/bot.ts";
import { game } from "../../content/index.ts";

const eased = (s: GameState): GameState => {
  const run = { ...s.run, hp: s.run.maxHp };
  if (s.screen.screen !== "encounter") return { ...s, run };
  const { enc } = s.screen;
  return { ...s, run, screen: { ...s.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ({ ...e, hp: Math.min(e.hp, 1) })) } } };
};

/** The states of a Regular run from this seed, in order, to its end. */
export function* walk(n: number): Generator<GameState> {
  const r = rand(1);
  let s = eased(newRun(game, { seed: seed(n), difficulty: "regular" }));
  for (let i = 0; i < 6000 && s.screen.screen !== "over"; i++) {
    yield s;
    const next = step(game, s, greedyPolicy(r, legalActions(game, s), s, game).action, { events: false });
    if (!next.ok) throw new Error("the greedy player's step was refused");
    s = eased(next.state);
  }
}
