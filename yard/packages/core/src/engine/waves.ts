// Waves (rules 176-182): a case's later waves, the coin that sets a wave's
// turn, the tell, the cleared room, and passing a case by fighting. Encounter
// v2 (the owner, 2026-12-04: "Maybe around turn 5, more or harder enemies
// show up. If you beat them you don't get anything extra but you can pass
// just by fighting."). Unit: engine (U1).
//
// A wave comes in on its turn (rule 177, at the end of the enemy turn
// before), when a step's on-fill effect calls it (rule 138), or when the room
// is cleared (rule 180), whichever comes first, and then only once, except an
// elite's or boss's last wave, which a cleared room brings in again, up to
// LAST_WAVE_AGAIN times (rule 182). A cleared room brings only the first wave
// still to come, so a kill never drags a later wave's own turn forward.

import type { EnemyId, EnemyOrigin, EnemyUid } from "../ids.ts";
import type { CaseDef, EnemySlot } from "../content.ts";
import type { CallOp, Effect, Op } from "../ops.ts";
import type { EncounterWay, WaveWhy } from "../events.ts";
import type { EncSim } from "../rules.ts";
import type { EffectSource, EncounterState, EnemyState, WaveState } from "../state.ts";
import { keepOpen } from "../state.ts";
import { rngKeys } from "../rng-keys.ts";
import { rollIndex } from "../rng.ts";
import { enemyDef } from "./lookup.ts";
import { enemyMaxHp } from "../run/difficulty.ts";
import { caseHere } from "../run/jobs.ts";
import { laterFirst, nobodyComes } from "../run/worn.ts";
import { changeStacks } from "./statuses.ts";
import { mulBps } from "../math.ts";
import type { Bps } from "../math.ts";
import { addEnemy, castName, opensWithOf, slotHealth } from "./encounter.ts";
import { openBeatIndex, opsIn, progressSteps, slotComes, stepAt } from "../query.ts";
import { waveMark } from "../stage.ts";
import { runEffect } from "./interpreter.ts";
import { LAST_WAVE_AGAIN, definingTurnEnds, runCleared } from "../mechanic.ts";
import { everybodyRises, hereOf, lying } from "./down.ts";

/** The waves as the encounter starts: each one's turn as the case, already adjusted (run/difficulty.ts effectiveCase), gives it, one wave a turn. */
export function initWaves(def: CaseDef): WaveState[] {
  const waves = def.waves.map((w): WaveState => ({ due: w.turn, came: 0 }));
  oneWaveATurn(waves);
  return waves;
}

/**
 * Rule 177's last clause (ruling 14, 2026-12-04: "At most one wave comes in on
 * a turn, in the engine and not only in the lint"): a wave still to come whose
 * turn is one an earlier wave of the case still to come is due on waits a
 * turn, and again if that one is taken. Hard and souring move every wave 1
 * earlier, never before turn 2 (rules 134, 148), so two waves could meet; the
 * later in the case's order comes the turn after. A coin's wave takes part
 * once its coin is tossed, so its tell, shown the turn before, is the only one.
 */
function oneWaveATurn(waves: WaveState[]): void {
  const taken = new Set<number>();
  for (const w of waves) {
    if (w.came > 0 || typeof w.due !== "number") continue;
    while (taken.has(w.due)) w.due += 1;
    taken.add(w.due);
  }
}

/**
 * Rule 178: as the intents of `turn` are shown, the coin of each wave due on
 * "turn N or N+1" with N-1 at `turn` or before is tossed by its own keyed
 * roll, and the wave is due on N (0) or N+1 (1). Until then the state holds
 * both turns, so nothing about the toss is known before the screen could show it.
 */
export function tossCoins(es: EncSim, turn: number): void {
  let tossed = false;
  es.enc.waves.forEach((w, i) => {
    if (w.came > 0 || w.due === null || typeof w.due === "number" || w.due[0] - 1 > turn) return;
    w.due = rollIndex(es.run, rngKeys.coin(es.enc.key, i), 2) === 0 ? w.due[0] : w.due[1];
    tossed = true;
  });
  if (tossed) oneWaveATurn(es.enc.waves);
}

/**
 * Rule 179 (ruling 24, 2026-12-04: "Who a wave brings is fixed when its tell first shows; what a later fill changes
 * applies from the next wave on"): as the intents of `turn` are shown, after the coins (rule 178), the wave due on the
 * turn after it, whose tell shows through `turn`, has the enemies it brings fixed: the slots its flags let in now.
 */
export function fixTold(es: EncSim, turn: number): void {
  const w = es.enc.waves.find((x) => x.came === 0 && x.due === turn + 1);
  if (w === undefined || w.brings !== undefined) return;
  w.brings = waveSlotsAt(es, es.enc.waves.indexOf(w));
}

/**
 * The places of the slots wave `i` brings if it comes in now, before rule 55's cap: those fixed as its tell showed
 * (rule 179, ruling 24) the first time it comes, otherwise those its flags let in now.
 */
export function waveSlotsAt(es: EncSim, i: number): readonly number[] {
  const def = caseHere(es).waves[i];
  const w = es.enc.waves[i];
  if (def === undefined || w === undefined) return [];
  if (w.came === 0 && w.brings !== undefined) return w.brings;
  return def.enemies.flatMap((slot, s) => (slotComes(es.run, slot) ? [s] : []));
}

/** waveSlotsAt's slots. */
export function waveSlots(es: EncSim, i: number): EnemySlot[] {
  const def = caseHere(es).waves[i];
  return def === undefined ? [] : waveSlotsAt(es, i).map((s) => def.enemies[s]!);
}

/** Rule 179: the wave whose tell shows now, during your turn: the one still to come whose turn is the next one (one a turn, rule 177), or null. */
export function toldWave(enc: EncounterState): number | null {
  const i = enc.waves.findIndex((w) => w.came === 0 && w.due === enc.turn + 1);
  return i === -1 ? null : i;
}

/** Rules 51 and 177: at the end of the enemy turn, after the Scene acts, the wave whose turn is the next one comes in. */
export function wavesOnTheirTurn(es: EncSim): void {
  const i = toldWave(es.enc);
  if (es.enc.outcome === null && i !== null) bringIn(es, i, "turn");
}

/** Whether he came in with a wave whose turn is `turn` and sits it out (content `WaveDef.hardLate`). */
export function sitOut(es: EncSim, { origin }: Pick<EnemyState, "origin">, turn: number): boolean {
  if (es.run.difficulty !== "hard") return false;
  const i = es.enc.waves.findIndex((w, n) => w.due === turn && origin.startsWith(`w${n}s`));
  return i !== -1 && caseHere(es).waves[i]?.hardLate === true;
}

/** Rule 182's growth: the health a last wave's enemy comes with on the `times`-th return in a row, each `bps` of the last's (15000: half again), rounded down. */
function grownHealth(base: number, bps: Bps, times: number): number {
  let hp = base;
  for (let k = 0; k < times; k++) hp = mulBps(hp, bps);
  return Math.max(1, hp);
}

/**
 * On Hard, with nobody left standing who would ever hit you, the next wave comes sooner where it says so (content
 * `WaveDef.ifQuiet`): with your next turn, and its tell shows from the moment the last of them is down. One that falls
 * while they act leaves you the turn after to see who comes. What holds the first to come in back a turn (the Black
 * Cloth) holds him back here too.
 */
function comeIfQuiet(es: EncSim): void {
  const { enc } = es;
  const next = enc.waves.findIndex((w) => w.came === 0);
  const w = enc.waves[next];
  if (w === undefined || es.run.difficulty !== "hard" || caseHere(es).waves[next]?.ifQuiet !== true) return;
  const hits = (enemy: EnemyId): boolean => enemyDef(es.game.content, enemy).pattern.actions.some((a) => opsIn(a.effect).some((op) => op.op === "attack"));
  if (enc.enemies.some((e) => e.beside !== true && hits(e.enemy))) return;
  const first = next === caseHere(es).waves.findIndex((x) => x.turn !== null);
  const soon = enc.turn + (enc.phase === "player" ? 1 : 2) + (first ? laterFirst(es.game, es.run) : 0);
  if (typeof w.due === "number" && w.due <= soon) return;
  w.due = soon;
  oneWaveATurn(enc.waves);
  fixTold(es, enc.turn);
}

/** What of a call says which waves it brings (ops.ts CallOp). */
export type Calls = Pick<CallOp, "waves" | "again">;

/**
 * The waves a call brings in now (ops.ts CallOp): the first still to come, or the first `waves` of them that bring somebody,
 * one that waits for its own turn (`onItsTurn`) passed over. With `again` and none of those left, the last that came, once a case.
 */
export function calledWaves(es: EncSim, { waves, again }: Calls = {}): number[] {
  const coming = es.enc.waves.flatMap((w, i) => (w.came === 0 ? [i] : []));
  if (waves === undefined) return coming.slice(0, 1);
  const hear = coming.filter((i) => caseHere(es).waves[i]?.onItsTurn !== true);
  const bring = hear.filter((i) => bringsSomebody(es, i));
  if (bring.length === 0 && again === true && es.enc.calledAgain !== true) {
    const back = es.enc.waves.findLastIndex((w, i) => w.came > 0 && caseHere(es).waves[i] !== undefined && bringsSomebody(es, i));
    if (back !== -1) return [back];
  }
  const last = bring[waves - 1];
  return last === undefined ? hear : hear.filter((i) => i <= last);
}

/** How many of the waves still to come a card can call in one after another: those that bring somebody and do not wait for their own turn. */
export const wavesToCall = (es: EncSim): number => es.enc.waves.filter((w, i) => w.came === 0 && caseHere(es).waves[i]?.onItsTurn !== true && bringsSomebody(es, i)).length;

/** Whether anybody of wave `i` would come in now, under rule 55's cap. */
function bringsSomebody(es: EncSim, i: number): boolean {
  const { upTo } = caseHere(es).waves[i]!;
  return waveSlots(es, i).some((s) => upTo === undefined || hereOf(es, s.enemy) < upTo);
}

/** Whether this is a card that calls somebody in, and nobody is left to come. */
export const nobodyToCall = (es: EncSim, effect: Effect): boolean => effect.some((op) => op.op === "call" && op.waves !== undefined && !calledWaves(es, op).some((i) => bringsSomebody(es, i)));

/** Rules 138 and 176: a call brings the first wave still to come in now, or so many; nothing when none is left. `told`: a card of yours does it, and has said who comes. `at`: the place in the row the first of them takes, the rest after him; without it they come at the right end (rule 54). Who came in. */
export function callWave(es: EncSim, call: Calls = {}, told?: true, at?: number): EnemyUid[] {
  const came: EnemyUid[] = [];
  for (const i of calledWaves(es, call)) {
    if (es.enc.waves[i]!.came > 0) es.enc.calledAgain = true;
    came.push(...bringIn(es, i, "called", told, at === undefined ? undefined : at + came.length));
  }
  return came;
}

/** A call with `upTo` (ops.ts CallOp): the waves still to come, one after another, until `n` enemies stand or none is left. */
export function callUpTo(es: EncSim, n: number): void {
  while (es.enc.outcome === null && keepOpen(es.enc) < n && es.enc.waves.some((w) => w.came === 0)) callWave(es);
}

/**
 * Rules 40, 69 and 180-182, after the victory check: in a case with enemies,
 * a room with no enemy on the board brings in the first wave still to come,
 * at once; with none left an ordinary case is passed (rule 181) and an
 * elite's or boss's last wave comes in again (rule 182) when the defining
 * module has a second way (mechanic.ts), up to LAST_WAVE_AGAIN times, and is
 * passed after that, or at once when the module has no second way. A wave that
 * brings no one (rule 55's cap, an enemy its flag leaves out) leaves the room
 * cleared, so the next is brought, except a last wave coming again. Before
 * the room ends that way, a module may bring in what it told (X4c, mechanic.ts
 * `cleared`), and then the room is not cleared. A wave that waits for the
 * turn end (content `WaveDef.afterTurnEnd`) leaves the room empty and the
 * fight open until it is done (`waveAfterTurnEnd`).
 */
export function checkCleared(es: EncSim): void {
  const { enc } = es;
  const def = caseHere(es);
  // Lint 19: a case with no enemies has no waves and no room to clear; its Scene is the pressure. Nor is there one where
  // nobody is here yet and what you carry keeps out all who were to come (run/worn.ts `nobodyComes`).
  if ((def.enemies.length === 0 && enc.waves.length === 0) || def.shut === true) return;
  if (enc.outcome === null) comeIfQuiet(es);
  for (;;) {
    if (enc.outcome !== null || keepOpen(enc) > 0) return;
    const next = enc.waves.findIndex((w) => w.came === 0);
    // Somebody lies there who will get up (engine/down.ts): the room is quiet, not cleared, and a wave with a turn of its
    // own waits for it. With nobody left to come an ordinary case is passed, all of them being down at once; an elite or a
    // boss waits for his people to stand, and so does every case where the deal gets everybody up.
    if (lying(es).length > 0 && (next === -1 ? enc.tier !== "normal" || everybodyRises(es) : enc.waves[next]!.due !== null && waveSlotsAt(es, next).length > 0)) return;
    if (next !== -1) {
      if (def.waves[next]?.onItsTurn === true) return;
      if (def.waves[next]?.afterTurnEnd === true && definingTurnEnds()) return;
      bringIn(es, next, "cleared");
      continue;
    }
    // X4c: before the room ends, each module's say (mechanic.ts runCleared): what one brings in holds it open.
    if (runCleared(es)) return;
    // The owner, 2026-12-04: "If you beat them you don't get anything extra but you can pass just by fighting." The
    // case closes as cracked does (run/rewards.ts closeCase), so passing pays the same, never more. Rule 182 holds an
    // elite or boss to the defining module's second way; a module with none (mechanic.ts secondWay) is passed by fighting.
    // With everybody else kept out (run/worn.ts), nobody comes again either and the room stays empty until the steps are filled.
    // Its last wave's returns are bounded, so fighting alone ends the fight in the end: `came` counts its first coming.
    const last = enc.waves[enc.waves.length - 1];
    if (enc.tier === "normal" || !es.game.rules.mechanics.defining.secondWay) enc.outcome = "victory";
    else if (last !== undefined && last.came > LAST_WAVE_AGAIN) enc.outcome = "victory";
    else if (last !== undefined && !nobodyComes(es.game, es.run)) bringIn(es, enc.waves.length - 1, "again");
    return;
  }
}

/** The defining module's turn end is done: the wave that waited for it (content `WaveDef.afterTurnEnd`) comes into the room it cleared. */
export function waveAfterTurnEnd(es: EncSim): void {
  const next = es.enc.waves.findIndex((w) => w.came === 0);
  if (next !== -1 && caseHere(es).waves[next]?.afterTurnEnd === true) checkCleared(es);
}

/** Rules 39 and 181: how a won encounter ended: with every step filled it was cracked, with a step left it was passed, as a case with no step always is (X4b). */
export function wayOf(enc: EncounterState): EncounterWay | null {
  if (enc.outcome !== "victory") return null;
  if (enc.unpaid === true) return "unpaid";
  const steps = progressSteps(enc.progress);
  return steps.length > 0 && steps.every((s) => s.filled) ? "cracked" : "passed";
}

/** What wave `i` does the first time it comes in (`WaveDef.onIn`), on this run's difficulty, and on Hard what the first of the `slots` it brings does who has something (`EnemySlot.hardOnIn`). */
export function onInAt(es: EncSim, i: number, slots: Iterable<number> = waveSlotsAt(es, i)): Effect | undefined {
  const def = caseHere(es).waves[i];
  if (def === undefined || es.run.difficulty !== "hard") return def?.onIn;
  const his = [...slots].map((s) => def.enemies[s]?.hardOnIn).find((x) => x !== undefined);
  const own = def.hardOnIn ?? def.onIn;
  return his === undefined ? own : [...(own ?? []), ...his];
}

/**
 * What whoever is called in now does as he comes, as the page says it beforehand. A step that calls them as it fills has
 * nothing taken off it any more. Regression (2026-12-24, the Civic Improvement Ball on Hard): it said they take 1 off the
 * very step that had just filled, and nothing came off.
 */
export function calledDo(es: EncSim, call: Calls, by: EffectSource): readonly Op[] {
  const full = (o: Op): boolean => by.src === "step" && o.op === "rewriteStep" && o.step.step === "open" && stepAt(es.enc, o.step, null) === by.step;
  return calledWaves(es, call).flatMap((i) => (es.enc.waves[i]!.came > 0 ? [] : (onInAt(es, i) ?? []))).filter((o) => !full(o));
}

/**
 * Wave `i` comes in (rule 54: the right end of the row): each of its enemies
 * there under rule 55's cap and its slot's flag. Rule 129: an enemy is named
 * by its wave, how many times that wave came before, and its slot, so its
 * rolls do not depend on when or why the wave came.
 */
function bringIn(es: EncSim, i: number, why: WaveWhy, told?: true, at?: number): EnemyUid[] {
  const w = es.enc.waves[i];
  const def = caseHere(es).waves[i];
  if (w === undefined) throw new Error(`no wave ${i}`);
  // A fight saved with a wave its case has since lost: nobody is left to come (delve's two Lamp-eaters, 2026-12-22).
  if (def === undefined) {
    w.came += 1;
    return [];
  }
  const came: EnemyUid[] = [];
  const times = w.came;
  // Rule 179 (ruling 24): a told wave brings the slots fixed as its tell showed; any other, those its flags let in now.
  const slots = new Set(waveSlotsAt(es, i));
  w.came += 1;
  const from = waveMark(caseHere(es), openBeatIndex(es.enc.progress.beats), i);
  es.log.emit({ e: "waveIn", wave: i, why, from });
  const kase = caseHere(es);
  // Rule 182's growth (Tuning.lastWaveGrows): a last wave coming again with no step filled since it last came comes
  // stronger than the time before; a fill between puts it back as it first came. What repeats costs more each time; the
  // case's own steps are the way out of it. Its first coming counts as a time it came: the independent check
  // (2026-12-12) saw the house's Guests come back at 31 HP with no Grit on the first return with nothing filled since,
  // where the rule's words grow them; the streak was counted from the first return on.
  const grows = why === "again" ? es.game.content.tuning.lastWaveGrows : undefined;
  const filled = progressSteps(es.enc.progress).filter((s) => s.filled).length;
  const streak = why !== "again" ? 0 : w.again !== undefined && w.again.filled === filled ? w.again.streak + 1 : 0;
  // An elite's or boss's last wave keeps what had filled when it came, the first time too (rule 182 brings it again).
  if (why === "again" || (es.enc.tier !== "normal" && i === es.enc.waves.length - 1)) w.again = { streak, filled };
  def.enemies.forEach((slot, s) => {
    if (!slots.has(s)) return;
    if (def.upTo !== undefined && hereOf(es, slot.enemy) >= def.upTo) return;
    const origin = (times === 0 ? `w${i}s${s}` : `w${i}r${times}s${s}`) as EnemyOrigin;
    // Rule 142: an arrival takes the step named for its case's first enemy of that type, as a summon's does (ops/summon.ts).
    const ownStep = slot.ownStep ?? kase.enemies.find((first) => first.enemy === slot.enemy)?.ownStep ?? null;
    const own = slotHealth(es.run, slot).hp;
    const hp = grows === undefined ? own : grownHealth(own ?? enemyMaxHp(es.game, es.run, enemyDef(es.game.content, slot.enemy), kase), grows.healthBps, streak);
    const uid = addEnemy(es, slot.enemy, { origin, cast: castName(es, rngKeys.arrivalCast(es.enc.key, origin), slot.cast), ownStep, from, ...(hp === undefined ? {} : { hp }), ...(slot.opensOn === undefined ? {} : { opensOn: slot.opensOn }), ...opensWithOf(es.run, slot), ...(told === undefined ? {} : { told }), ...(at === undefined ? {} : { at: at + came.length }) });
    came.push(uid);
    if (grows !== undefined && grows.grit > 0) changeStacks(es, { unit: "enemy", uid }, "grit", grows.grit * streak);
  });
  // Rule 176 (ruling 27): the wave's own effect, the first time it comes, on a stack of its own (it can come in the
  // middle of another effect, a kill that clears the room), as the case's own.
  const onIn = onInAt(es, i, slots);
  if (times === 0 && onIn !== undefined && onIn.length > 0 && es.enc.outcome === null) {
    const saved = es.stack.splice(0, es.stack.length);
    runEffect(es, onIn, { source: { src: "case" }, target: null, subject: null, paired: false }, null);
    es.stack.length = 0;
    es.stack.push(...saved);
  }
  return came;
}
