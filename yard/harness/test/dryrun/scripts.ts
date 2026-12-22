// The dry run's scenarios. Every check passes and every workflow returns nothing special unless a line here says
// otherwise. Rounds are each stage's own, as state.json counts them.

import type { Script, VerdictSpec, WorkSpec } from "./session.ts";

const fail = (value?: number, evidence?: string): VerdictSpec => ({ state: "fail", ...(value === undefined ? {} : { value, interval: [value - 2, value + 2] as const }), ...(evidence ? { evidence } : {}) });
const rounds = (from: number, to: number, v: VerdictSpec): Record<string, VerdictSpec> => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [String(from + i), v]));

const DEFECTS: WorkSpec = { open: [{ what: "the end-turn button is clipped at 1024 by 768", worst: 3 }, { what: "a tooltip covers the hand", worst: 2 }] };
/** A defect a player cannot go on past (run/state.ts BLOCKS_PLAY). */
const BLOCKS: WorkSpec = { open: [{ what: "a fight neither side can finish", worst: 4 }] };
const PICTURES: WorkSpec = { redo: { keys: ["card.a", "relic.c", "enemy.d"], batch: 40, drawn: ["relic.c"], missing: ["enemy.d"] } };
const FLAT = { "*": { state: "fail", evidence: "the best searched deck is 1.1 times the median deck, and no model player beats the baseline" } } as const;
/** The game crashes in one place, in what the stage's work left. */
const CRASHES: WorkSpec = { breaks: [{ kind: "crash", where: "the third fight" }] };

/**
 * The whole graph with no stops. In order: every kind of check read out, with no round for any (T1, T2, T3); what a round
 * leaves open (T7's defects, G3's pictures); a game that cannot be played through sent round until it can (A1: its fix
 * rounds, a premise attack, a step back to T3); the progress rule (A6, F2); the getting-good loop's end, with the return
 * to the pool carried and the degraded mode through to the last page, graded "complete, untuned"; one halt with its
 * message (F5 leaves open what blocks play past its ladder), answered, and the run finished.
 */
export const NO_STOPS: Script = {
  name: "no stops",
  stops: [],
  verdicts: {
    "dry.t1-band": { "1": fail(10) },
    "dry.t1-census": { "1": { state: "fail", evidence: "two sources are read by nobody" } },
    "dry.t2": { "1": fail(undefined, "a name is already a work's") },
    "dry.t2-band": { "1": { state: "undecided" } },
    "dry.t3": { "1": { state: "untrusted", evidence: "the certificate is stale: the mechanics hash moved" } },
    // Tuning with no stops: the gap moves by less than the interval three rounds running.
    "dry.a6-band": { "1": fail(10), "2": fail(11), "3": fail(11.5), "4": fail(12) },
    // Getting good with no stops: two flat rounds, the premise attack, a third flat round; flat; the degraded mode.
    "dry.f2": { "1": fail(5), "2": fail(6), "3": fail(7), "*": fail(7.5) },
    "players.flat-game": FLAT,
    "dry.f3-band": { "*": { state: "untrusted", evidence: "the reference level is closed" } },
  },
  work: {
    "T7:1:1": DEFECTS,
    // The first try, three fix rounds and the premise attack crash; after the step back it plays.
    ...Object.fromEntries([1, 2, 3, 4, 5].map((r) => [`A1:${r}`, CRASHES])),
    "A1:*": { breaks: [] },
    "G3:1": PICTURES,
    "W1:1:0": { stopped: [{ label: "solo:W1", why: "agent stalled on all 6 attempts" }] },
    ...Object.fromEntries([1, 2, 3, 4, 5].map((r) => [`F5:${r}`, BLOCKS])),
  },
  resume: ["The owner: play it as it is; carry on."],
};

/**
 * The three default stops. With a stop waiting, getting good ends at three rounds (A5), tuning at its hours (A6, 15) and
 * at the phase's budget (F3). A tuning stage at twice its plan gets a premise attack (A6); the game at twice its plan
 * sends one message (F1). A slow workflow is flagged in STATUS.md. An API that does not come back halts the run (J1)
 * until the owner answers and the stage is revived.
 */
export const STOPS: Script = {
  name: "stops",
  stops: [1, 2, 3],
  verdicts: {
    "dry.a5": { "1": fail(5), "2": fail(6), "3": fail(7) },
    "players.flat-game": FLAT,
    "dry.a6-band": { "1": fail(10), "2": fail(14), "3": fail(18) },
    "dry.f3-band": { "*": fail(10) },
  },
  work: {
    "A6:1": { hours: 6, agentHours: 60 },
    "A6:*": { hours: 6 },
    "J1:1:1": { stopped: [{ label: "looker:J1#1", why: "not started: the API did not come back" }] },
    "F1:1:0": { slow: 4, hours: 30, agentHours: 600 },
    "F3:*": { hours: 4 },
  },
  resume: ["The API answers again."],
};

/** Everything passes and the player stands at go: the grade is "tuned". */
export const CLEAN: Script = { name: "clean", stops: [], verdicts: {}, work: {} };

/** T5's game cannot be played through past its ladder, twice: one step back to the mechanic, then the bound, then a halt. */
export const BOUND: Script = { name: "bound", stops: [], verdicts: {}, work: { "T5:*": CRASHES } };

/** The go line read short at A5: the reference level closes, and the run goes on. */
export const SHORT_OF_GO: Script = {
  ...CLEAN,
  name: "short of go",
  verdicts: { "players.go": { "*": { state: "fail", evidence: "weak go: the reference wins 9% on Hard, and C2 misses the owner's deck" } } },
};
