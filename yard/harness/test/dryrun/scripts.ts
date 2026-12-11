// The dry run's scenarios. Every check passes and every workflow returns nothing special unless a line here says
// otherwise. Rounds are each stage's own, as state.json counts them.

import type { Script, VerdictSpec, WorkSpec } from "./session.ts";

const fail = (value?: number, evidence?: string): VerdictSpec => ({ state: "fail", ...(value === undefined ? {} : { value, interval: [value - 2, value + 2] as const }), ...(evidence ? { evidence } : {}) });
const rounds = (from: number, to: number, v: VerdictSpec): Record<string, VerdictSpec> => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [String(from + i), v]));

const DEFECTS: WorkSpec = { open: [{ what: "the end-turn button is clipped at 1024 by 768", worst: 3 }, { what: "a tooltip covers the hand", worst: 2 }] };
/** A defect a player cannot go on past (run/state.ts BLOCKS_PLAY), open through every look round. */
const BLOCKS: WorkSpec = { open: [{ what: "a fight neither side can finish", worst: 4 }] };
const REDO: WorkSpec = { redo: { keys: ["card.a", "card.b", "relic.c", "enemy.d", "enemy.e", "person.f"], batch: 40 } };
const FLAT = { "*": { state: "fail", evidence: "the best searched deck is 1.1 times the median deck, and no model player beats the baseline" } } as const;

/**
 * The whole graph with no stops. In order: every cell of 2.6; every loop's ceiling, and at the look rounds' a defect that
 * blocks play opening the fix ladder (G4); a premise attack (A1); a step
 * back (A1 to T3); the progress rule (A6, F2); a step-back bound (F2's one return to the pool); the degraded mode
 * through to the last page, graded "complete, untuned"; one halt with its message (F8's gate red past its ceiling),
 * answered, and the run finished.
 */
export const NO_STOPS: Script = {
  name: "no stops",
  stops: [],
  verdicts: {
    // Cells of 2.6: bands and censuses on T1 and T2, gates on T2, T3 and A6.
    "dry.t1-band": { "1": fail(10), "2": { state: "blind", evidence: "the player succeeds in 97% of the fights read; the losses are in the boss fight" } },
    "dry.t1-census": { "1": { state: "fail" }, "2": { state: "blind" } },
    "dry.t2": { "1": fail(), "2": { state: "blind" } },
    "dry.t2-band": { "1": { state: "undecided" }, "2": { state: "untrusted" } },
    "dry.t2-census": { "1": { state: "undecided" }, "2": { state: "untrusted" } },
    "dry.t3": { "1": { state: "undecided" } },
    "dry.a6": { "1": { state: "untrusted", evidence: "the certificate is stale: the mechanics hash moved" } },
    // The fix loop's ceiling: the first try, three fix rounds and the premise attack fail; one step back to T3.
    "dry.a1": rounds(1, 5, fail()),
    // Tuning with no stops: the gap moves by less than the interval three rounds running.
    "dry.a6-band": { "2": fail(10), "3": fail(11), "4": fail(11.5), "5": fail(12) },
    // Getting good with no stops: two flat rounds, the premise attack, a third flat round; flat; one return to the
    // pool; the same again; the bound; the degraded mode.
    "dry.f2": { ...rounds(1, 1, fail(5)), "2": fail(6), "3": fail(7), "4": fail(7.5), ...rounds(5, 8, fail(5)) },
    "players.flat-game": FLAT,
    "dry.f3-band": { "*": { state: "untrusted", evidence: "the reference level is closed" } },
    // The halt: the last page's gate red past its fix rounds and its premise attack. F8 has no step back.
    "dry.f8": rounds(1, 5, fail(undefined, "ledger check: a row is held by a check that is not registered")),
  },
  work: {
    "T7:1:1": DEFECTS,
    "T7:2": DEFECTS,
    "T7:3": DEFECTS,
    "T7:4": DEFECTS,
    "G4:1:1": BLOCKS,
    "G4:2": BLOCKS,
    "G4:3": BLOCKS,
    "G4:4": BLOCKS,
    "G3:1": REDO,
    "G3:2": REDO,
    "G3:3": REDO,
    "G3:4": REDO,
    "G3:5": { redo: { keys: ["card.a", "relic.c", "enemy.d"], batch: 40, drawn: ["card.a", "relic.c"], missing: ["enemy.d"] } },
    "W1:1:0": { stopped: [{ label: "solo:W1", why: "agent stalled on all 6 attempts" }] },
  },
  resume: ["The owner: the row was mine and is fixed; carry on."],
};

/**
 * The three default stops. The column "with a stop waiting": getting good ends at three rounds (A5), tuning at its
 * hours (A6, 15) and at the phase's budget (F3). A stage at twice its plan gets a premise attack (G1); the game at
 * twice its plan sends one message (F1). A slow workflow is flagged in STATUS.md. An API that does not come back
 * halts the run (J1) until the owner answers and the stage is revived.
 */
export const STOPS: Script = {
  name: "stops",
  stops: [1, 2, 3],
  verdicts: {
    "dry.a5": { "1": fail(5), "2": fail(6), "3": fail(7) },
    "players.flat-game": FLAT,
    "dry.a6-band": { "1": fail(10), "2": fail(14), "3": fail(18) },
    "dry.g1": { "1": fail() },
    "dry.f3-band": { "*": fail(10) },
  },
  work: {
    "A6:*": { hours: 6 },
    "G1:1": { agentHours: 20 },
    "J1:1:1": { stopped: [{ label: "looker:J1#1", why: "not started: the API did not come back" }] },
    "F1:1:0": { slow: 4, hours: 30, agentHours: 600 },
    "F3:*": { hours: 4 },
  },
  resume: ["The API answers again."],
};

/** Everything passes and the player stands at go: the grade is "tuned". */
export const CLEAN: Script = { name: "clean", stops: [], verdicts: {}, work: {} };

/** T5 fails past its ceiling twice: one step back to the mechanic, then the bound, then a halt. */
export const BOUND: Script = { name: "bound", stops: [], verdicts: { "dry.t5": { "*": fail(undefined, "two forks are still open and a third has no measure") } }, work: {} };

/** CLEAN, with A2's first gate slow enough to kill `advance` inside it. */
export const SLOW_GATE: Script = { ...CLEAN, name: "slow gate", verdicts: { "dry.a2": { "1": { state: "pass", sleepMs: 1500 } } } };

/** The go line read short at A5: the degraded mode at once (2.7's second trigger), and the run goes on. */
export const SHORT_OF_GO: Script = {
  ...CLEAN,
  name: "short of go",
  verdicts: { "players.go": { "*": { state: "fail", evidence: "weak go: the reference wins 9% on Hard, and C2 misses the owner's deck" } } },
};
