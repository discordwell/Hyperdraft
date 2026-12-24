// What is seen in a state, worked out once.

import type { Engine, GameShape, ObsOf, StateOf } from "../engine.ts";

/** By the engine's own `observe`: a board of the lesson is played with an engine that stands on the game's. */
const known = new WeakMap<object, WeakMap<object, unknown>>();

/**
 * `engine.observe(state)`, which the shell asks for nowhere else. A state never changes, and the title of somebody with a run
 * looked at the same one four times over, a run's beginning twice. A look takes 4 to 12 ms on a desk and about four times that
 * on a phone (a game's lead and three games counted, 2026-12-24).
 */
export function seenIn<G extends GameShape>(engine: Pick<Engine<G>, "observe">, state: StateOf<G>): ObsOf<G> {
  let looks = known.get(engine.observe);
  if (looks === undefined) known.set(engine.observe, (looks = new WeakMap()));
  const of = state as object;
  if (looks.has(of)) return looks.get(of) as ObsOf<G>;
  const obs = engine.observe(state);
  looks.set(of, obs);
  return obs;
}
