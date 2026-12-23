// The game's own content with a fight that is over in one press, so that a test can stand on any page of a run.

import { book } from "../content/index.ts";
import { loose, pick } from "../../../packages/run/src/dice.ts";
import type { FightDoor, FightSetup } from "../../../packages/run/src/fight-door.ts";
import type { Page } from "../../../packages/run/src/observe.ts";
import { runOf } from "../../../packages/run/src/run.ts";
import type { RunEvent, RunState } from "../../../packages/run/src/types.ts";

type Quick = { readonly setup: FightSetup; readonly over: "won" | "lost" | null; readonly hull: number };
const ACTS = [
  { key: "win", kind: "end", moves: false, text: "" },
  { key: "graze", kind: "end", moves: false, text: "" },
  { key: "lose", kind: "end", moves: false, text: "" },
];

/** Won untouched, won with 10 hull lost (never the last of it), or lost. */
export const quickDoor: FightDoor<Quick> = {
  start: (setup) => ({ setup, over: null, hull: setup.hull }),
  legal: (f) => (f.over === null ? ACTS : []),
  read: (f, key) => (f.over === null ? (ACTS.find((a) => a.key === key) ?? null) : null),
  step: (f, a) => ({ state: { ...f, over: a.key === "lose" ? "lost" : "won", hull: a.key === "graze" ? Math.max(1, f.hull - 10) : f.hull }, events: [], reveals: true }),
  forecast: (f) => f,
  over: (f) => f.over,
  health: (f) => ({ you: f.hull, youMax: f.setup.hullMax, foes: 1, foesMax: 1 }),
  value: () => 0,
  guess: (f, seed) => ({ ...f, setup: { ...f.setup, seed } }),
  see: (f) => ({ foes: f.setup.foes, hull: f.hull }),
  result: (f) => ({ hull: f.hull, turns: 1, earned: [], counts: {} }),
};

export const quick = runOf({ ...book, door: quickDoor });

export const press = (s: RunState, ...keys: readonly string[]): RunState => keys.reduce((at, key) => must(at, key).state, s);

export function must(s: RunState, key: string): { state: RunState; events: readonly RunEvent[]; reveals: boolean } {
  const r = quick.step(s, key);
  if (!r.ok) throw new Error(`${r.why}; there is: ${quick.legal(s).map((a) => a.key).join(" ")}`);
  return r;
}

export const begin = (seed: number, difficulty: "regular" | "hard" = "hard"): RunState => quick.newRun({ seed, difficulty });

/** Presses at random, winning every fight unless told otherwise, and calls `look` on every state it comes to. */
export function wander(seed: number, look: (s: RunState, events: readonly RunEvent[]) => void | "stop", fight: "win" | "graze" = "win", from = begin(seed)): RunState {
  const d = loose(seed);
  let s = from;
  if (look(s, []) === "stop") return s;
  while (quick.ended(s) === null) {
    const r = must(s, s.place.at === "fight" && s.asks.length === 0 ? `f:${fight}` : pick(d, quick.legal(s)).key);
    s = r.state;
    if (look(s, r.events) === "stop") return s;
  }
  return s;
}

/** The first state, over seeds from `from` on, whose page is as asked. */
export function find(want: (s: RunState, page: Page) => boolean, from = 1): RunState {
  for (let seed = from; seed < from + 200; seed++) {
    let found: RunState | null = null;
    wander(seed, (s) => (want(s, quick.observe(s).page) ? ((found = s), "stop") : undefined));
    if (found) return found;
  }
  throw new Error("no run comes to such a page");
}

/** The same run with every die it has still to roll another. */
export const otherDice = (s: RunState): RunState => ({ ...s, dice: { ...s.dice, seed: s.dice.seed ^ 0x5bd1e995 } });
