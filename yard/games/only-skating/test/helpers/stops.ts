// A run's stops without its fights: each fight is won where it stands.

import type { GameState, Profile } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, gameForRun, legalActions, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import { createLog } from "../../../../packages/core/src/engine/log.ts";
import { finishEndedEncounters } from "../../../../packages/core/src/engine/step.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { act } from "./fight.ts";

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

// ---- a run on its map --------------------------------------------------------------------------------------------------------

export const stepped = (s: GameState, key: string): GameState => act(gameForRun(game, s.run), s, key).state;
export const keysOf = (s: GameState): string[] => legalActions(gameForRun(game, s.run), s).map((l) => l.key as string);
/** The fight she stands in, won as it stands. */
export function wonHere(s: GameState): GameState {
  const state = structuredClone(s);
  if (state.screen.screen !== "encounter") return s;
  Object.assign(state.screen.enc, { outcome: "victory", pending: null });
  finishEndedEncounters({ game: gameForRun(game, state.run), state, log: createLog(true) } as never);
  return state;
}
/** What she would sooner do than walk on, if anything. */
export type Way = (keys: readonly string[], s: GameState) => string | undefined;
/** On past everything that may be passed; at a Rest she rests. */
export const onward = (keys: readonly string[]): string => keys.find((k) => k === "offDuty:rest") ?? keys.at(-1)!;
/** To a stop of this kind wherever one is next. */
export const to = (kind: string): Way => (keys, s) => keys.find((k) => k.startsWith("travel:") && s.run.map!.stops.find((x) => x.id === k.slice(7))!.kind === kind);
/** Every state of a run from its first stop on, each fight won where it stands. */
export function* run(n: number, difficulty: "regular" | "hard" = "regular", way: Way = () => undefined, profile: Profile = { ...NEW_PROFILE, coldOpensSeen: [fight("a1-new-boots")] }): Generator<GameState, void> {
  let s = newRun(game, { seed: seed(n), difficulty, profile });
  for (let i = 0; i < 400; i++) {
    yield s;
    if (s.screen.screen === "over") return;
    s = s.screen.screen === "encounter" ? wonHere(s) : stepped(s, way(keysOf(s), s) ?? onward(keysOf(s)));
  }
  throw new Error("the run goes on");
}
export const until = (n: number, stop: (s: GameState) => boolean, difficulty: "regular" | "hard" = "regular", way?: Way, profile?: Profile): GameState => {
  for (const s of run(n, difficulty, way, profile)) if (stop(s)) return s;
  throw new Error(`no such stop in run ${n}`);
};
