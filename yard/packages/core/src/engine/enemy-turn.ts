// The enemy turn. Unit: engine (U1).

import { mechFoesKeepBlock } from "../mechanic.ts";
import type { EncSim } from "../rules.ts";
import type { EnemyUid } from "../ids.ts";
import type { IntentActor } from "../rng-keys.ts";
import { enemyByUid, enemyDef } from "./lookup.ts";
import { bleed, decayStatuses } from "./statuses.ts";
import { aboutToAttack, aboutToSwing, actionDef, patternOf, showEnemyIntent, showIntents } from "./intents.ts";
import { drive, runEffect } from "./interpreter.ts";
import { fireHook } from "./triggers.ts";
import { wavesOnTheirTurn } from "./waves.ts";
import { runFoeActed, runFoeActs, runFoeAgain, runFoesDone } from "../mechanic.ts";
import { settleUp, standUp } from "./down.ts";
import { progressSteps } from "../query.ts";
import { dealRule } from "../content.ts";
import { caseHere } from "../run/jobs.ts";

/**
 * Lets the screen's forecast (forecast.ts) watch the enemy turn: each actor as
 * it comes to act ("comes": an enemy before its Block goes and it bleeds, the
 * Scene before it acts), right before its intent runs ("runs") and right after
 * ("ran", or "instead" when a foe's own rule stood in the move's place). It
 * changes nothing.
 */
export type ActWatch = (es: EncSim, actor: IntentActor, at: "comes" | "runs" | "ran" | "instead") => void;

/**
 * Rule 51, in order: each enemy on the board when the turn began acts left to
 * right (rule 52: Block removed, Bleeding, then its intent, Hesitate doing
 * nothing), but one just in (rule 54); then the Scene acts; then the wave whose turn is the next one
 * comes in (rule 177, engine/waves.ts). Then rule 53: every enemy's Exposed
 * and Shaken drop by 1, and every enemy and the Scene show their next
 * intents, one just in keeping its own (intents.ts showIntents). In a case that closes once the last blows have landed
 * (content CaseDef `lastBlows`), only those who had one ready act, and it ends there. Stops at once if the encounter ends. Nothing here counts turns
 * toward a penalty: Heat and Stalling went with encounter v2 (the owner,
 * 2026-12-04: "I don't want a timer."), and a wave's turn is its own.
 */
export function runEnemyTurn(es: EncSim, watch?: ActWatch): void {
  const { enc, log } = es;
  settleUp(es);
  enc.phase = "enemy";
  if ((enc.turnState as { wentFirst?: true }).wentFirst === true) return; // TRIAL think:hers
  log.open("enemyTurn", `Enemy turn ${enc.turn}`);
  enemyPhase(es, watch);
  log.close();
}

/** The move an enemy on the board shows, made: nothing for one that has fallen, that Hesitates or that shows none. */
function act(es: EncSim, uid: EnemyUid, watch: ActWatch | undefined): void {
  const { enc } = es;
  const e = enemyByUid(es, uid);
  const actor: IntentActor = { actor: "enemy", uid };
  const intent = e?.intent ?? null;
  if (enc.outcome !== null || e === null || intent === null || intent.hesitate) return;
  const action = actionDef(patternOf(es.game, es, actor), intent.action, es.run.difficulty);
  // A move a forecast cannot see does nothing there, but the foe's own rules run, since what they do to the player's
  // side is shown.
  const seen = intent.unseen !== true;
  const attacks = aboutToAttack(es, e);
  enc.turnState.tookFromYou = 0;
  if (seen) watch?.(es, actor, "runs");
  const instead = runFoeActs(es, uid);
  const goesOn = (): boolean => enc.outcome === null && enemyByUid(es, uid) !== null;
  const moves = seen && !instead && goesOn();
  if (moves) runEffect(es, action.effect, { source: { src: "enemy", enemy: uid }, target: null, subject: null, paired: false }, null);
  if (goesOn()) runFoeActed(es, uid);
  if (seen) watch?.(es, actor, instead ? "instead" : "ran");
  if (moves && attacks && enc.outcome === null) {
    fireHook(es, { on: "enemyAttacked", enemy: uid });
    drive(es);
  }
  // Made anew and not deleted from: V8 turns a record that loses a member into a hash table, slow to read and to copy.
  const { tookFromYou: _took, ...turn } = enc.turnState;
  enc.turnState = turn;
}

/** TRIAL think:hers: one of them makes his move now, in the middle of your turn, and has no other this turn. */
export function goesFirst(es: EncSim, uid: EnemyUid): void {
  const e = enemyByUid(es, uid);
  if (e === null) return;
  const { enc, log } = es;
  enc.phase = "enemy";
  log.open("enemyAct", enemyDef(es.game.content, e.enemy).name);
  if (e.block > 0 && !mechFoesKeepBlock(es, uid)) {
    const removed = e.block;
    e.block = 0;
    log.emit({ e: "block", unit: { unit: "enemy", uid }, delta: -removed, after: 0 });
  }
  act(es, uid, undefined);
  log.close();
  if (enc.outcome !== null) return;
  enc.phase = "player";
  const now = enemyByUid(es, uid);
  if (now !== null) { now.justIn = false; now.intent = null; }
}

/** Whether every step of the case is filled and what holds it open is a blow or two still to come (content CaseDef `lastBlows`, Hard's alone). */
export function closesAfterBlows(es: EncSim): boolean {
  if (/(?:^|,)quiet/.test((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env["HERS"] ?? "") && dealRule(es.game, "everybodyGetsUp") !== undefined) return false; // TRIAL think:hers: Dot's, closed within her limit there is no last blow
  // TRIAL think:hers: "still", with go: who went first as the last step filled was the last; the others get no blow in any more. A case of one step keeps its last blows.
  if (/(?:^|,)still/.test((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env["HERS"] ?? "") && progressSteps(es.enc.progress).filter((s) => s.def.goals.some((g) => g.goal === "symbols")).length > 1) return false;
  if ((es.enc.turnState as { wentFirst?: true }).wentFirst === true) return false; // TRIAL think:hers
  if (es.enc.outcome !== null || es.run.difficulty !== "hard") return false;
  const steps = progressSteps(es.enc.progress);
  return steps.length > 0 && steps.every((s) => s.filled) && caseHere(es).lastBlows === true;
}

/**
 * Whether somebody still has a blow to land before a case with every step filled closes, at you or at somebody you keep
 * (intents.ts `aboutToSwing`). In your turn that is whoever shows one, so the rest of the turn is there to put up Block, to beat him down or to spoil his swing, and with nobody
 * left to swing it closes at once. A case whose last step fills while they act closes there, as any other does.
 */
export function blowsToCome(es: EncSim): boolean {
  if ((es.enc.turnState as { wentFirst?: true }).wentFirst === true) return false; // TRIAL think:hers
  if (!closesAfterBlows(es)) return false;
  return es.enc.closing === true || (es.enc.phase === "player" && es.enc.enemies.some((e) => aboutToSwing(es, e)));
}

function enemyPhase(es: EncSim, watch: ActWatch | undefined): void {
  const { enc, log } = es;
  // Rule 54: an enemy that arrives during this turn first acts on the next one, and one just in (it came in during your
  // turn) takes no part in this one: its Block stays, it does not bleed and it does not act (rules 51, 72, 77).
  for (const uid of enc.enemies.filter((e) => !e.justIn).map((e) => e.uid)) {
    const e = enemyByUid(es, uid);
    if (e === null) continue;
    const actor: IntentActor = { actor: "enemy", uid };
    // Whoever shows no blow as the case closes has his block all the same, empty: the page and the logs tell who acts by its place in the row.
    if (enc.closing === true && !aboutToSwing(es, e)) {
      log.open("enemyAct", enemyDef(es.game.content, e.enemy).name);
      log.close();
      continue;
    }
    watch?.(es, actor, "comes");
    log.open("enemyAct", enemyDef(es.game.content, e.enemy).name);
    // Rule 52 / 72: its Block is removed when it acts, unless a module keeps it.
    if (e.block > 0 && !mechFoesKeepBlock(es, uid)) {
      const removed = e.block;
      e.block = 0;
      log.emit({ e: "block", unit: { unit: "enemy", uid }, delta: -removed, after: 0 });
    }
    // Rule 77.
    bleed(es, { unit: "enemy", uid });
    act(es, uid, watch);
    log.close();
    if (enc.outcome !== null) return;
    // One that a module has move again makes its order's next move, as a turn of its own to whoever listens.
    while (enemyByUid(es, uid) !== null && runFoeAgain(es, uid)) {
      const unseen = e.intent?.unseen;
      showEnemyIntent(es, uid, enc.turn + 1);
      // What a forecast could not see of its first move it cannot see of the next.
      if (unseen === true && e.intent !== null) e.intent.unseen = true;
      log.open("enemyAct", enemyDef(es.game.content, e.enemy).name);
      act(es, uid, watch);
      log.close();
      if (enc.outcome !== null) return;
    }
  }

  if (enc.closing === true) {
    enc.outcome = "victory";
    return;
  }

  const scene = enc.scene.intent;
  if (scene !== null && !scene.hesitate) {
    const actor: IntentActor = { actor: "scene" };
    const pattern = patternOf(es.game, es, actor);
    watch?.(es, actor, "comes");
    log.open("sceneAct", "Scene");
    watch?.(es, actor, "runs");
    runEffect(es, actionDef(pattern, scene.action, es.run.difficulty).effect, { source: { src: "scene" }, target: null, subject: null, paired: false }, null);
    watch?.(es, actor, "ran");
    log.close();
    if (enc.outcome !== null) return;
  }

  // Taken in (ops.ts CuffOp), once everybody else has had his swing: the case closes, and pays nothing.
  if (enc.lostDay !== undefined) {
    enc.unpaid = true;
    enc.outcome = "victory";
    return;
  }

  runFoesDone(es);
  if (enc.outcome !== null) return;

  // Rules 51 and 177: a wave due next turn comes in now, shows its first intents with the others and acts next enemy turn.
  wavesOnTheirTurn(es);
  if (enc.outcome !== null) return;
  // Whoever lay beaten and has had his turns stands, and swings next enemy turn (engine/down.ts).
  standUp(es);
  if (enc.outcome !== null) return;

  // Rule 53, in order.
  decayStatuses(es, "enemies");
  showIntents(es, enc.turn + 1);
}
