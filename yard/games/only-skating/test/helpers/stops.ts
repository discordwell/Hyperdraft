// A run's stops without its fights: each fight is won where it stands.

import type { GameState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, gameForRun, legalActions, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import { createLog } from "../../../../packages/core/src/engine/log.ts";
import { finishEndedEncounters } from "../../../../packages/core/src/engine/step.ts";
import { game } from "../../content/index.ts";

/** The fight she stands in, won as it stands, with coin for the next shop. */
export function won(s: GameState): GameState {
  const state = structuredClone(s);
  if (state.screen.screen !== "encounter") return s;
  Object.assign(state.screen.enc, { outcome: "victory", pending: null });
  const sim = { game: gameForRun(game, state.run), state, log: createLog(true) };
  finishEndedEncounters(sim as never);
  sim.state.run.gold += 100;
  return sim.state;
}

/** The first shop of the first run that comes to one, always by the last way open. */
export function atShop(): GameState {
  for (let n = 1; n < 40; n++)
    for (let s = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE }), i = 0; i < 60 && s.screen.screen !== "over"; i++) {
      if (s.screen.screen === "fence") return s;
      if (s.screen.screen === "encounter") s = won(s);
      else {
        const g = gameForRun(game, s.run), r = step(g, s, legalActions(g, s).at(-1)!.action);
        if (!r.ok) throw new Error(r.rejected.reason);
        s = r.state;
      }
    }
  throw new Error("no run comes to a shop");
}
