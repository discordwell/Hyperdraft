// The text game's forecast of an end of the turn (promise 16; T5 r1 finding 6: `play:session forecast` refused, as the
// pack exported none, and every seat learned the highball's price by blowing it). The pack exports `forecastWork`, which
// the session's `forecast` reads (packages/players/src/forecast.ts): the whistle the payload names, run on a copy of the
// fight drawn from public information (core `redrawPiles`, as core's `payloadForecast` draws its copy, so a car's draw
// reads no hidden card), with the log on, and the state after it, before the foes' turn. Null for an end the train
// refuses. It reads `state` and writes nothing.

import type { EventBlock, Game, GameState } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, cloneState, createLog, encSim, payloadsOf, redrawPiles, runTurnEnd } from "../../../../packages/core/src/index.ts";

export function forecastWork(game: Game, state: GameState, payload: string): { readonly events: readonly EventBlock[]; readonly after: GameState } | null {
  if (state.screen.screen !== "encounter") return null;
  const after = cloneState(state);
  redrawPiles(after, SCREEN_SEED);
  const log = createLog(true);
  const es = encSim({ game, state: after, log });
  if (payloadsOf(game).problem(es, payload) !== null) return null;
  log.open("endTurn", "Forecast of the whistle");
  runTurnEnd(es, payload);
  log.close();
  return { events: log.take(), after };
}
