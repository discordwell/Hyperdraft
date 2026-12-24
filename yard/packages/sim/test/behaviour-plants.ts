// The behaviour digest's plants (BUILD.md X2): a refactor that moves one field of state, which must leave the digest as
// it was, and a rule change, which must change it. Both tests read them; the soak test also runs this file as a worker
// thread (workerData `{ plants: [item index, ...] }`), each worker playing its share of the trace gate's items.
//
// The move is X4's kind: Drunk, now `enc.player.drunk`, kept as the first game's mechanic's own state at
// `enc.mechanics.drunk.level`. The run holds the moved state; the engine, the bots and the bench read it through the
// move and back, as a refactor would change each reader. The trace gate's byte-equal proof fails on it (the state's JSON
// differs); a digest that reads only the contract cannot tell.

import { isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Game, GameState } from "@yard/core";
import type { Contract } from "../src/behaviour-digest.ts";
import { CORE, behaviourItems, behaviourLine } from "../src/behaviour-digest.ts";
import { applyOverrides } from "../src/overrides.ts";
import { NOIR, loadGame } from "../src/task.ts";

/** A state with Drunk moved: plain JSON of another shape. */
export type Moved = { readonly moved: Record<string, unknown> };

type Json = Record<string, unknown>;

/** States the move changed, so a test can tell the plant did something. */
let moves = 0;

export function movesMade(): number {
  return moves;
}

/** Fight states the digest read through the move, so a test can tell the plant moved every one of them. */
let fightStates = 0;

export function fightStatesRead(): number {
  return fightStates;
}

/** The state as the refactored build would hold it. */
export function moveDrunk(s: GameState): Moved {
  const m = structuredClone(s) as unknown as Json;
  const screen = m["screen"] as Json;
  if (screen["screen"] === "encounter") {
    const enc = screen["enc"] as Json;
    const player = enc["player"] as Json;
    const level = player["drunk"];
    delete player["drunk"];
    enc["mechanics"] = { drunk: { level } };
    moves++;
  }
  return { moved: m };
}

/** The state as the engine reads it today. */
export function unmoveDrunk(m: Moved): GameState {
  const s = structuredClone(m.moved);
  const screen = s["screen"] as Json;
  if (screen["screen"] === "encounter") {
    const enc = screen["enc"] as Json;
    const mech = enc["mechanics"] as { drunk: { level: number } };
    delete enc["mechanics"];
    (enc["player"] as Json)["drunk"] = mech.drunk.level;
  }
  return s as unknown as GameState;
}

/**
 * The state each moved state is read as. One object a state, as a refactored build holds one object a state and hands
 * it to every reader: the observation, the bot's model, the step.
 */
const readAs = new WeakMap<Moved, GameState>();

function read(m: Moved): GameState {
  let s = readAs.get(m);
  if (s === undefined) {
    s = unmoveDrunk(m);
    readAs.set(m, s);
  }
  return s;
}

/** The engine's contract over the moved state. */
export const MOVED: Contract<Moved> = {
  newRun: (game, runSeed, difficulty) => moveDrunk(CORE.newRun(game, runSeed, difficulty)),
  encounter: (game, setup, runSeed) => moveDrunk(CORE.encounter(game, setup, runSeed)),
  observe: (game, m) => {
    const obs = CORE.observe(game, read(m));
    if (obs.screen.view === "encounter") fightStates++;
    return obs;
  },
  legalAction: (game, m, key) => CORE.legalAction(game, read(m), key),
  step: (game, m, action) => {
    const r = CORE.step(game, read(m), action);
    return { state: moveDrunk(r.state), events: r.events };
  },
  model: (game, m) => CORE.model(game, read(m)),
  build: (m) => CORE.build(read(m)),
};

/** Rule 13 changed: a turn starts with 4 energy, not 3. */
export function ruleChanged(game: Game): Game {
  return applyOverrides(game, { tuning: [], content: [{ path: ["economy", "energy"], value: game.content.economy.energy + 1 }] });
}

/** One item played as built, with Drunk moved, and (with `rule`) under the changed rule. */
export type PlantLines = { readonly core: string; readonly moved: string; readonly rule: string | null };

export function plantLines(game: Game, index: number, rule = true): PlantLines {
  const it = behaviourItems()[index]!;
  return { core: behaviourLine(game, it, CORE), moved: behaviourLine(game, it, MOVED), rule: rule ? behaviourLine(ruleChanged(game), it, CORE) : null };
}

/** What the soak test sends a worker: the items it plays, and whether under the changed rule too. */
export type PlantJob = { readonly plants: readonly number[]; readonly rule: boolean };

if (!isMainThread && parentPort !== null && Array.isArray((workerData as Partial<PlantJob> | null)?.plants)) {
  const port = parentPort;
  const job = workerData as PlantJob;
  const game = await loadGame(NOIR);
  port.postMessage(job.plants.map((i) => ({ index: i, ...plantLines(game, i, job.rule) })));
}
