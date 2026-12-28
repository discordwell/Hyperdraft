// The game's own content with a fight that is over in one press, so that a test can stand on any page of a run.

import { book } from "../content/index.ts";
import { loose, pick } from "../rules/dice.ts";
import type { FightDoor, FightSetup } from "../rules/fight-door.ts";
import type { Page } from "../rules/observe.ts";
import { runOf } from "../rules/run.ts";
import type { Difficulty, RunEvent, RunState } from "../rules/types.ts";

type Quick = { readonly setup: FightSetup; readonly over: "won" | "lost" | null; readonly how: string };
const ACTS = ["hold", "graze", "slip", "lose"].map((key) => ({ key, kind: "end", moves: false, text: "" }));

/** Won holding every wreck; won holding every wreck with 10 blood and a container lost; won with nothing in her hands; lost. */
export const quickDoor: FightDoor<Quick> = {
  start: (setup) => ({ setup, over: null, how: "" }),
  legal: (f) => (f.over === null ? ACTS : []),
  read: (f, key) => (f.over === null ? (ACTS.find((a) => a.key === key) ?? null) : null),
  step: (f, a) => ({ state: { ...f, over: a.key === "lose" ? "lost" : "won", how: a.key }, events: [], reveals: true }),
  noted: (f) => ({ from: f, acts: [] }), without: () => null,
  forecast: (f) => f,
  won: () => false,
  over: (f) => f.over,
  health: (f) => ({ you: f.setup.blood, youMax: f.setup.bloodMax, foes: 1, foesMax: 1 }),
  value: () => 0,
  guess: (f, seed) => ({ ...f, setup: { ...f.setup, seed } }),
  see: (f) => ({ foes: f.setup.foes }),
  result: ({ setup, how }) => ({
    blood: how === "graze" ? Math.max(1, setup.blood - 10) : setup.blood, containers: how === "graze" ? Math.max(0, setup.containers - 1) : setup.containers, turns: 1, earned: [], carry: {}, counts: {}, cost: {}, wounds: how === "lose" ? [0, 6, 0, 0, 14] : [0, 0, 0, 0, 0],
    kept: [], wrecks: how === "slip" ? [] : setup.foes.map((foe) => ({ foe, parts: book.foes[foe]?.parts ?? [] })),
  }),
};

export const quick = runOf({ ...book, door: quickDoor });

export const begin = (seed: number, difficulty: Difficulty = "hard"): RunState => quick.newRun({ seed, difficulty });

export function must(s: RunState, key: string): { state: RunState; events: readonly RunEvent[]; reveals: boolean } {
  const r = quick.step(s, key);
  if (!r.ok) throw new Error(`${r.why}; there is: ${quick.legal(s).map((a) => a.key).join(" ")}`);
  return r;
}
export const press = (s: RunState, ...keys: readonly string[]): RunState => keys.reduce((at, key) => must(at, key).state, s);

/** Presses at random, winning every fight in one of three ways, and calls `look` on every state it comes to. */
export function wander(seed: number, look: (s: RunState, events: readonly RunEvent[]) => void | "stop", from = begin(seed)): RunState {
  const d = loose(seed);
  let s = from;
  if (look(s, []) === "stop") return s;
  while (quick.ended(s) === null) {
    const r = must(s, s.place.at === "fight" && s.asks.length === 0 ? `f:${pick(d, ["hold", "graze", "slip"])}` : pick(d, quick.legal(s)).key);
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
