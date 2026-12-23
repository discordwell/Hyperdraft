// Runs played by pressing anything, for the tests of every Book here.

import { type Game, loose, pick, type Player, type Run, type RunEvent, type RunState } from "../src/index.ts";

/** Presses until the run ends, at random where no player is given, a fight's own acts included, and calls `look` on every state it comes to and what led there. */
export function wander<G extends Game>(run: Run<G>, seed: number, look: (s: RunState<G>, was: RunState<G> | null, events: readonly RunEvent<G>[], key: string, reveals: boolean) => void = () => undefined, player?: Player<G>): RunState<G> {
  const d = loose(seed);
  let s = run.newRun({ seed, difficulty: seed % 2 === 0 ? "hard" : "regular" });
  look(s, null, [], "", false);
  for (let n = 0; run.ended(s) === null; n++) {
    if (n > 5000) throw new Error(`seed ${seed}: no end after ${n} steps`);
    const key = player ? player(s) : pick(d, run.legal(s)).key;
    const r = run.step(s, key);
    if (!r.ok) throw new Error(`seed ${seed}: "${key}" was on offer and is refused: ${r.why}`);
    look(r.state, s, r.events, key, r.reveals);
    s = r.state;
  }
  return s;
}

/** The first state, over seeds from 1 on, that is as asked. */
export function find<G extends Game>(run: Run<G>, want: (s: RunState<G>) => boolean): RunState<G> {
  for (let seed = 1; seed < 400; seed++) {
    let found: RunState<G> | null = null;
    wander(run, seed, (s) => void (found === null && want(s) && (found = s)));
    if (found !== null) return found;
  }
  throw new Error("no such state in 400 runs");
}

export function press<G extends Game>(run: Run<G>, s: RunState<G>, ...keys: readonly string[]): RunState<G> {
  return keys.reduce((at, key) => {
    const r = run.step(at, key);
    if (!r.ok) throw new Error(`${r.why}; there is: ${run.legal(at).map((a) => a.key).join(" ")}`);
    return r.state;
  }, s);
}
