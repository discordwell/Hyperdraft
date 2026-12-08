// Staging as the engine moves it (rules 175, 183, 184; encounter v2 2.6): the
// step Augie stands at, the line on screen, and a beat opening. Nothing here
// changes what any rule does. Unit: engine (U1).

import type { StepKey } from "../ids.ts";
import type { CaseDef, EnemySlot, Line } from "../content.ts";
import type { EncSim } from "../rules.ts";
import type { EncounterState } from "../state.ts";
import { caseDef } from "./lookup.ts";
import { openBeatIndex, openSteps } from "../query.ts";
import { beatLine, beatStart } from "../stage.ts";

/** Augie goes to work a main step (he puts symbols on it, or it is what the beat has left): to its spot and pose, if he is not there already. */
export function workStep(es: EncSim, key: StepKey): void {
  if (es.enc.stage.augie === key) return;
  es.enc.stage.augie = key;
  es.log.emit({ e: "stepWorked", step: key });
}

/**
 * Rule 175: a beat's line is said unless its speaker is an enemy that has left
 * the fight, one neither on the board nor waiting in a wave still to come. The
 * check (core2-check.md) found Big Sal, put down before anyone talked terms,
 * saying "That's enough talk." as the talk opened his beat. The owner,
 * 2026-12-04: "it should still make sense."
 */
function lineSaid(es: EncSim, def: CaseDef, line: Line | null): Line | null {
  if (line === null || line.who.by !== "enemy") return line;
  const { enemy: who, cast } = line.who;
  const here = es.enc.enemies.some((e) => e.enemy === who && (cast === undefined || e.cast === cast));
  const isWho = (slot: EnemySlot) => slot.enemy === who && (cast === undefined || (slot.cast?.cast === "fixed" && slot.cast.name === cast));
  const waiting = es.enc.waves.some((w, i) => w.came === 0 && (def.waves[i]?.enemies.some(isWho) ?? false));
  return here || waiting ? line : null;
}

/**
 * Rule 183, after a step of beat `was` filled: if that made the next beat the
 * open one, Augie walks to its first step, its line is said (rule 175), and
 * the screen hears what it changes. If the beat goes on with only Defeat steps
 * left, Augie turns to the first of them, to its spot and pose, facing the one
 * he fights (screen look 3, defect 4, 2026-12-05: for 8 to 12 turns of a boss
 * fight he read the shelves with his back to the Ragman, or kicked at air, at a
 * step long done; a Defeat takes no symbols, so "the step he last put symbols
 * on" never moved him there). While a step that takes symbols is open, he stays
 * at the step he last put symbols on, and his next spend moves him.
 */
export function openNextBeat(es: EncSim, was: number): void {
  const { enc } = es;
  const open = openBeatIndex(enc.progress.beats);
  if (enc.outcome !== null || open === -1) return;
  if (open === was) {
    const left = openSteps(enc.progress);
    const fight = left.length > 0 && left.every((s) => s.def.goals.every((g) => g.goal === "defeat"));
    if (fight && !left.some((s) => s.key === enc.stage.augie)) workStep(es, left[0]!.key);
    return;
  }
  const def = caseDef(es.game.content, enc.caseId);
  const beat = def.beats[open];
  if (beat === undefined) return;
  enc.stage.augie = beatStart(def, open);
  const line = lineSaid(es, def, beatLine(def, open));
  if (line !== null) enc.stage.line = open;
  es.log.emit({ e: "beatOpened", beat: open, augie: enc.stage.augie, place: beat.place ?? null, people: beat.people ?? null, line, ...(beat.panel === undefined ? {} : { panel: beat.panel }) });
}

/** Rule 175 and a beat's line show until your next action. */
export function clearLine(enc: EncounterState): void {
  enc.stage.line = null;
}
