// A whole run walked in a moment, for the page tests: each fight won as it opens, and what she does between them drawn at random.

import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, finishEndedEncounters, gameForRun } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Difficulty } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { rowOf as laidAs } from "../../mechanics/course/row.ts";
import { engine } from "../engine.tsx";
import type { DelveObs, DelveState } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { eased, obsOf, rowOf } from "./deep-run.ts";

/** `s` with the fight it stands in won. */
export function won(s: DelveState): DelveState {
  const state: GameState = cloneState(s.inner);
  if (state.screen.screen !== "encounter") throw new Error("no fight stands here");
  state.screen.enc.outcome = "victory";
  finishEndedEncounters({ game: gameForRun(game, state.run), state, log: createLog(false) });
  return { inner: state, row: [] };
}

/** The state whose Work ends the fight `s` stands in: `wins` with each foe at its last point, else with nothing laid until she falls. */
export function lastWork(s: DelveState, wins: boolean): DelveState {
  let at = s;
  for (let i = 0; i < 60; i++) {
    const inner = wins ? eased(at.inner, 0) : at.inner;
    at = { ...at, inner, row: wins ? laidAs(rowOf(inner, obsOf(inner)))! : [] };
    const r = engine.step(at, KEY.work);
    if (!r.ok) throw new Error(r.reason);
    if (r.state.inner.screen.screen !== "encounter") return at;
    at = r.state;
  }
  throw new Error("the fight never ended");
}

/** One of `xs` after another, at random and the same every time for one `n`. */
export function dice(n: number): <T>(xs: readonly T[]) => T {
  let x = n * 7919 + 1;
  return (xs) => xs[(x = (x * 48271) % 2147483647) % xs.length]!;
}

/** Every page of run `n` with what is pressed on it (null: its fight is won), to its end. */
export function* walked(n: number, difficulty: Difficulty = "regular"): Generator<{ readonly s: DelveState; readonly o: DelveObs; readonly key: ActionKey | null; readonly next: DelveState }> {
  const any = dice(n);
  let s = engine.newRun({ seed: n * 1009 + 17, difficulty, variant: null }, engine.profiles.fresh);
  for (let i = 0; i < 400 && s.inner.screen.screen !== "over"; i++) {
    const o = engine.observe(s), key = s.inner.screen.screen === "encounter" ? null : any(engine.legal(o)).key;
    const r = key === null ? null : engine.step(s, key);
    if (r !== null && !r.ok) throw new Error(`${key} was refused: ${r.reason}`);
    const next = r === null ? won(s) : r.state;
    yield { s, o, key, next };
    s = next;
  }
}
