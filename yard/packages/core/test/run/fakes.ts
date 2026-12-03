// Fakes for the collaborators other units own (rng, startEncounter,
// healPlayer, createLog, runEffect), so the run layer's tests run on
// hand-built states whatever state those units are in. Each follows its
// documented contract. A test file mocks the modules with:
//
//   vi.mock("../../src/rng.ts", async (orig) => ({ ...(await orig()), ...(await import("./fakes.ts")).rngFakes }));
//
// and likewise for the others.

import type { Effect, EncSim, EncounterState, EventLog, GameEvent, GameState, RngKey, RunState, Seed, Sim } from "../../src/index.ts";
import { encounterKey } from "../../src/rng-keys.ts";
import type { EncounterStart } from "../../src/engine/encounter.ts";
import { caseDef } from "../../src/engine/lookup.ts";
import { effectiveCase } from "../../src/run/difficulty.ts";
import { setFlag } from "../../src/run/flags.ts";

// ---------------------------------------------------------------------------
// Rolls

export type Roll = { readonly key: string; readonly n: number; readonly bound: number };

/** Every roll made, in order. */
export const rolls: Roll[] = [];
/** Scripted results, by `${key}#${n}`. Unscripted rolls use a fixed string hash. */
export const script = new Map<string, number>();

export function resetRolls(): void {
  rolls.length = 0;
  script.clear();
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function rollBelow(seed: Seed, key: RngKey, n: number, bound: number): number {
  rolls.push({ key, n, bound });
  const scripted = script.get(`${key}#${n}`);
  if (scripted !== undefined) {
    if (scripted < 0 || scripted >= bound) throw new Error(`scripted roll ${key}#${n} = ${scripted} is outside [0, ${bound})`);
    return scripted;
  }
  return hashString(`${seed}/${key}/${n}`) % bound;
}

function rollIndex(run: RunState, key: RngKey, bound: number): number {
  const forced = run.forced[key];
  if (forced !== undefined) {
    if (forced.forced !== "index") throw new Error(`forced roll ${key} is not an index`);
    rolls.push({ key, n: 0, bound });
    return forced.index;
  }
  return rollBelow(run.seed, key, 0, bound);
}

/** A draw is one scripted roll in [0, pool size), an index into the pool as given. */
function drawFrom<T>(seed: Seed, key: RngKey, n: number, pool: readonly T[]): T | undefined {
  return pool.length === 0 ? undefined : pool[rollBelow(seed, key, n, pool.length)];
}

function rollFrom<T>(run: RunState, key: RngKey, pool: readonly T[]): T | undefined {
  return pool.length === 0 ? undefined : pool[rollIndex(run, key, pool.length)];
}

export const rngFakes = { rollBelow, rollIndex, drawFrom, rollFrom, contentHash: () => "test-content" };

// ---------------------------------------------------------------------------
// Encounters

/** Every encounter started, in order. */
export const started: EncounterStart[] = [];

/** Puts a minimal encounter on screen, enough for closeCase. */
function startEncounter(sim: Sim, start: EncounterStart): void {
  started.push(start);
  const def = effectiveCase(sim.game, sim.state.run, start.caseId, start.soured);
  const enc = {
    key: encounterKey(start.caseId, start.street),
    caseId: start.caseId,
    soured: start.soured,
    tier: caseDef(sim.game.content, start.caseId).tier,
    heatTurn: def.heatTurn,
    turn: 1,
    phase: "player",
    outcome: null,
    enemies: [],
    piles: { window: [], unseen: [], hand: [], discard: [], exhausted: [], habits: [], resolving: null },
    bonusRewards: [],
    delayed: [],
    pending: null,
  } as unknown as EncounterState;
  sim.state.screen = { screen: "encounter", enc };
}

export const encounterFakes = { startEncounter };

// ---------------------------------------------------------------------------
// Healing (rule 98)

function healPlayer(run: RunState, n: number): number {
  const healed = Math.max(0, Math.min(n, run.maxHp - run.hp));
  run.hp += healed;
  return healed;
}

export const damageFakes = { healPlayer };

// ---------------------------------------------------------------------------
// The log

export type TestLog = EventLog & { readonly events: GameEvent[] };

export function testLog(): TestLog {
  const events: GameEvent[] = [];
  return {
    enabled: true,
    events,
    emit: (e) => void events.push(e),
    open: () => {},
    close: () => {},
    take: () => [],
  };
}

export const logFakes = { createLog: () => testLog() };

// ---------------------------------------------------------------------------
// The interpreter, for case effects: setFlag, if(flag), reward.

/** The encounter outcome seen by each runEffect call. */
export const outcomesSeen: (string | null)[] = [];

function runEffect(es: EncSim, effect: Effect): void {
  outcomesSeen.push(es.enc.outcome);
  if (es.enc.outcome !== null) return;
  for (const op of effect) {
    if (op.op === "setFlag") setFlag(es, op.flag);
    else if (op.op === "reward") es.enc.bonusRewards.push(op.grant);
    else if (op.op === "if" && op.cond.cond === "flag") {
      const holds = es.state.run.flags.includes(op.cond.flag) === op.cond.set;
      runEffect(es, holds ? op.then : op.else);
    } else throw new Error(`the fake interpreter cannot run ${op.op}`);
  }
}

export const interpreterFakes = { runEffect };

export function resetFakes(): void {
  resetRolls();
  started.length = 0;
  outcomesSeen.length = 0;
}

export type { GameState };
