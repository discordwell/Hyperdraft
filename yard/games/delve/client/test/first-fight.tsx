// A run's first fight, on the client's engine (A1 r2, 2026-12-12, LN162): a new run opens on the first morning's choice
// (content `firstChoice` at start, LN122) and then travels its map, whose first row is the act's cold open alone, so the
// run goes straight into that fight once the choice is left. The pack's own state is the gameplay tests' helper
// (games/delve/test/helpers/first-fight.ts). The hand and the foes' moves are those the run dealt before the choice was
// added: the run's draws are keyed, so the choice left changes none of them.

import type { Difficulty } from "../../../../packages/shell/src/game.ts";
import { engine } from "../engine.tsx";
import type { DelveState } from "../shape.tsx";

export { intoFirstFight } from "../../test/helpers/first-fight.ts";

/** The first choice of a state on it left, with no card taken; any other state as it is. */
export function pastFirstChoice(s: DelveState): DelveState {
  if (s.inner.screen.screen !== "reward" || s.inner.screen.opening !== true) return s;
  const skip = engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard");
  if (skip === undefined) throw new Error("the first choice cannot be left");
  const r = engine.step(s, skip.key);
  if (!r.ok) throw new Error(`the first choice was not left: ${r.reason}`);
  return r.state;
}

/** A new run on the client's engine, its first choice left: the state its first fight opens on. */
export function firstFight(seed: number, difficulty: Difficulty = "regular", variant: string | null = null): DelveState {
  const s = pastFirstChoice(engine.newRun({ seed, difficulty, variant }, engine.profiles.fresh));
  if (s.inner.screen.screen !== "encounter") throw new Error(`the run did not go into its first fight (${s.inner.screen.screen})`);
  return s;
}
