// Staging as the engine moves it (rules 175, 183, 184; encounter v2 2.6): the
// step Augie stands at, the line on screen, and a beat opening. Nothing here
// changes what any rule does. Unit: engine (U1).

import type { PersonId, StepKey } from "../ids.ts";
import type { CaseDef, EnemySlot, Line } from "../content.ts";
import type { Effect } from "../ops.ts";
import type { EncSim } from "../rules.ts";
import type { EncounterState } from "../state.ts";
import { caseHere } from "../run/jobs.ts";
import { openBeatIndex, openSteps, progressSteps } from "../query.ts";
import { beatLine, beatStart, peopleIn, stepLine } from "../stage.ts";
import { runEffect } from "./interpreter.ts";

/** Augie goes to work a main step (he puts symbols on it, or it is what the beat has left): to its spot and pose, if he is not there already. */
export function workStep(es: EncSim, key: StepKey): void {
  if (es.enc.stage.augie === key) return;
  es.enc.stage.augie = key;
  es.log.emit({ e: "stepWorked", step: key });
}

/**
 * Rule 175: a beat's line, or a step's, is said unless its speaker is an enemy
 * that has left the fight, one neither on the board nor waiting in a wave still
 * to come. The check (core2-check.md) found Big Sal, put down before anyone
 * talked terms, saying "That's enough talk." as the talk opened his beat. The
 * owner, 2026-12-04: "it should still make sense."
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
 * `over`: the steps of the beat before that nobody filled, where the room goes on without them.
 */
export function openNextBeat(es: EncSim, was: number, over: readonly StepKey[] = []): void {
  const { enc } = es;
  const open = openBeatIndex(enc.progress.beats);
  if (enc.outcome !== null || open === -1) return;
  if (open === was) {
    const left = openSteps(enc.progress);
    const fight = left.length > 0 && left.every((s) => s.def.goals.every((g) => g.goal === "defeat"));
    if (fight && !left.some((s) => s.key === enc.stage.augie)) workStep(es, left[0]!.key);
    return;
  }
  const def = caseHere(es);
  const beat = def.beats[open];
  if (beat === undefined || enc.progress.beats[open]!.nextTurn === true) return;
  enc.stage.augie = beatStart(def, open);
  // Rule 183: what the beat does as it opens (summon, flee, swap an action), run to its end now, before its line is
  // chosen, so a speaker it brings in is in the room to say it (rule 175). Its events come before `beatOpened`.
  if (beat.onOpen !== undefined) runOnOpen(es, beat.onOpen);
  if (enc.outcome !== null) return;
  const line = lineSaid(es, def, beatLine(def, open));
  if (line !== null) enc.stage.line = open;
  es.log.emit({ e: "beatOpened", beat: open, ...(over.length === 0 ? {} : { over }), augie: enc.stage.augie, place: beat.place ?? null, people: beat.people ?? null, line, ...(beat.panel === undefined ? {} : { panel: beat.panel }) });
}

/** As a turn starts: a beat that opens only then (BeatDef `nextTurn`) opens, if every beat before it is full. */
export function openWithTheTurn(es: EncSim): void {
  const beat = es.enc.progress.beats[openBeatIndex(es.enc.progress.beats)];
  if (es.enc.outcome !== null || beat?.nextTurn !== true) return;
  delete beat.nextTurn;
  openNextBeat(es, -1);
}

/** A beat's onOpen, as the case's own effect, on a stack of its own so an effect it interrupts resumes after it. */
function runOnOpen(es: EncSim, effect: Effect): void {
  if (effect.length === 0) return;
  const saved = es.stack.splice(0, es.stack.length);
  runEffect(es, effect, { source: { src: "case" }, target: null, subject: null, paired: false }, null);
  es.stack.length = 0;
  es.stack.push(...saved);
}

/**
 * Rules 175 and 184 as a main step of beat `beat` fills, read the moment it fills (before its on-fill effect): its own
 * line if it has one whose speaker is still in the fight (Hale's as the paymaster's book fills; Her Mark 4b ruling 10),
 * which shows until your next action (somebody lost says nothing), and the bystanders in that beat's picture whose `until` it is, who leave it now.
 */
export function stepFilledStaging(es: EncSim, key: StepKey, beat: number, lost = false): { readonly line?: Line; readonly leaves?: readonly PersonId[] } {
  const { enc } = es;
  const def = caseHere(es);
  const line = lost ? null : lineSaid(es, def, stepLine(def, key));
  if (line !== null) enc.stage.line = { step: key };
  // The step itself is marked filled already: those leaving are the ones it now takes out of the picture.
  const filled = new Set(progressSteps(enc.progress).filter((s) => s.filled && s.key !== key).map((s) => s.key));
  const leaves = peopleIn(def, beat, (s) => filled.has(s))
    .filter((p) => p.until === key)
    .map((p) => p.who);
  return { ...(line === null ? {} : { line }), ...(leaves.length === 0 ? {} : { leaves }) };
}

/** Rule 175: a beat's or a step's line shows until your next action. */
export function clearLine(enc: EncounterState): void {
  enc.stage.line = null;
}
