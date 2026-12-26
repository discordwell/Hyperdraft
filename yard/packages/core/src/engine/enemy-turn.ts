// The enemy turn. Unit: engine (U1).

import { mechFoesKeepBlock } from "../mechanic.ts";
import type { EncSim } from "../rules.ts";
import type { EnemyState } from "../state.ts";
import type { EnemyUid } from "../ids.ts";
import type { IntentActor } from "../rng-keys.ts";
import { enemyByUid, enemyDef, openedWith } from "./lookup.ts";
import { bleed, decayStatuses } from "./statuses.ts";
import { aboutToAttack, aboutToSwing, actionDef, patternOf, showEnemyIntent, showIntents } from "./intents.ts";
import { runEffect, runPushed } from "./interpreter.ts";
import { fireHook } from "./triggers.ts";
import { wavesOnTheirTurn } from "./waves.ts";
import { runFoeActed, runFoeActs, runFoeAgain, runFoesDone } from "../mechanic.ts";
import { settleUp, standUp } from "./down.ts";
import { progressSteps } from "../query.ts";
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
 * nothing), but one just in (rule 54) and one that has moved in your turn (`movesNow`); then the Scene acts; then the wave whose turn is the next one
 * comes in (rule 177, engine/waves.ts). Then rule 53: every enemy's Exposed
 * and Shaken drop by 1, and every enemy and the Scene show their next
 * intents, one just in keeping its own (intents.ts showIntents). In a case that closes once the last blows have landed
 * (content CaseDef `lastBlows`), only those who had one ready act, and it ends there. Stops at once if the encounter ends. Nothing here counts turns
 * toward a penalty: Heat and Stalling went with encounter v2 (the owner,
 * 2026-12-04: "I don't want a timer."), and a wave's turn is its own.
 */
export function runEnemyTurn(es: EncSim, watch?: ActWatch): void {
  if (watch !== undefined) es.watch = watch;
  const { enc, log } = es;
  settleUp(es);
  enc.phase = "enemy";
  log.open("enemyTurn", `Enemy turn ${enc.turn}`);
  enemyPhase(es);
  log.close();
}

/** The move an enemy on the board shows, made: nothing for one that has fallen, that Hesitates or that shows none. */
function act(es: EncSim, uid: EnemyUid): void {
  const { enc, watch } = es;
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
  if (goesOn()) runPushed(es, () => runFoeActed(es, uid));
  if (seen) watch?.(es, actor, instead ? "instead" : "ran");
  // Here and above, what it sets off alone: a card that has it move in your turn (`movesNow`) is not done yet.
  if (moves && attacks && enc.outcome === null) runPushed(es, () => fireHook(es, { on: "enemyAttacked", enemy: uid }));
  // Made anew and not deleted from: V8 turns a record that loses a member into a hash table, slow to read and to copy.
  const { tookFromYou: _took, ...turn } = enc.turnState;
  enc.turnState = turn;
}

/** Whether every step of the case is filled and what holds it open is a blow or two still to come (content CaseDef `lastBlows`, Hard's alone). */
export function closesAfterBlows(es: EncSim): boolean {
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
  if (!closesAfterBlows(es)) return false;
  return es.enc.closing === true || (es.enc.phase === "player" && es.enc.enemies.some((e) => aboutToSwing(es, e)));
}

/** One enemy's part of the enemy turn: its Block goes and it bleeds, then its move, and the next one too where a module has it move again. */
function takesTurn(es: EncSim, uid: EnemyUid): void {
  const { enc, log } = es;
  const e = enemyByUid(es, uid);
  if (e === null) return;
  const { name } = enemyDef(es.game.content, e.enemy);
  // Whoever shows no blow as the case closes has his block all the same, empty.
  if (enc.closing === true && !aboutToSwing(es, e)) {
    log.open("enemyAct", name, uid);
    log.close();
    return;
  }
  es.watch?.(es, { actor: "enemy", uid }, "comes");
  log.open("enemyAct", name, uid);
  // Rule 52 / 72: its Block is removed when it acts, unless a module keeps it.
  if (e.block > 0 && !mechFoesKeepBlock(es, uid)) {
    const removed = e.block;
    e.block = 0;
    log.emit({ e: "block", unit: { unit: "enemy", uid }, delta: -removed, after: 0 });
  }
  // Rule 77.
  bleed(es, { unit: "enemy", uid });
  act(es, uid);
  log.close();
  if (enc.outcome !== null) return;
  // One that a module has move again makes its order's next move, as a turn of its own to whoever listens.
  while (enemyByUid(es, uid) !== null && runFoeAgain(es, uid)) {
    const unseen = e.intent?.unseen;
    showEnemyIntent(es, uid, enc.turn + 1);
    // What a forecast could not see of its first move it cannot see of the next.
    if (unseen === true && e.intent !== null) e.intent.unseen = true;
    log.open("enemyAct", name, uid);
    act(es, uid);
    log.close();
    if (enc.outcome !== null) return;
  }
}

/**
 * An enemy makes its move while it is still your turn, for a module that has it answer something you do: all of its part of
 * the enemy turn, which it then takes no part in (`EnemyState.moved`). Nothing for one that has moved or is just in.
 */
export function movesNow(es: EncSim, uid: EnemyUid): void {
  const e = enemyByUid(es, uid);
  if (e === null || e.justIn || e.moved === true || es.enc.outcome !== null) return;
  takesTurn(es, uid);
  e.intent = null;
  e.moved = true;
}

/**
 * Whether he can go first (content `DealRules` oneGoesFirst): he stands, and has a move this turn that nothing stopped.
 * On turn 1, when nobody the case opened with swings, it is the one he shows for the next. Whoever came in since has none.
 */
const canGo = (es: EncSim, e: EnemyState): boolean =>
  e.hp > 0 && e.intent !== null && !e.intent.hesitate && (!e.justIn || (es.enc.turn === 1 && openedWith(e.origin)));

/** Whoever can still go first this turn, in the order they would: a card past your limit takes the first of them. */
export const canGoFirst = (es: EncSim): readonly EnemyUid[] => es.enc.enemies.filter((e) => canGo(es, e)).map((e) => e.uid);

/**
 * For a card spent past your limit (content `DealRules` oneGoesFirst) the first of the row who has not moved this turn
 * has his turn now, out of its place, and no other in it; with nobody left to move nothing happens. Your own turn goes on after him.
 */
export function oneGoesFirst(es: EncSim): void {
  const { enc } = es;
  const e = enc.enemies.find((x) => canGo(es, x));
  if (e === undefined) return;
  enc.phase = "enemy";
  takesTurn(es, e.uid);
  if (enc.outcome !== null) return;
  enc.phase = "player";
  e.moved = true;
  e.justIn = false;
  e.intent = null;
}

function enemyPhase(es: EncSim): void {
  const { enc, log, watch } = es;
  // Rule 54: an enemy that arrives during this turn first acts on the next one, and one just in (it came in during your
  // turn) takes no part in this one: its Block stays, it does not bleed and it does not act (rules 51, 72, 77). So does one
  // that has made its move already.
  for (const uid of enc.enemies.filter((e) => !e.justIn && e.moved !== true).map((e) => e.uid)) {
    takesTurn(es, uid);
    if (enc.outcome !== null) return;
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
