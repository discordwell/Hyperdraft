// The enemy turn. Unit: engine (U1).

import type { EncSim } from "../rules.ts";
import type { IntentActor } from "../rng-keys.ts";
import { enemyByUid, enemyDef } from "./lookup.ts";
import { bleed, decayStatuses } from "./statuses.ts";
import { actionDef, patternOf, showIntents } from "./intents.ts";
import { runEffect } from "./interpreter.ts";

/**
 * Lets the screen's forecast (forecast.ts) watch the enemy turn: each actor as
 * it comes to act ("comes": an enemy before its Block goes and it bleeds, the
 * Scene before it acts), right before its intent runs ("runs") and right after
 * ("ran"). It changes nothing.
 */
export type ActWatch = (es: EncSim, actor: IntentActor, at: "comes" | "runs" | "ran") => void;

/**
 * Rule 51, in order: each enemy on the board when the turn began acts left to
 * right (rule 52: Block removed, Bleeding, then its intent, Hesitate doing
 * nothing); then the Scene acts. Then rule 53: every enemy's Exposed and
 * Shaken drop by 1, and every enemy and the Scene show their next intents.
 * Stops at once if the encounter ends. Nothing here reads the turn's number:
 * Heat and Stalling went with encounter v2 (the owner, 2026-12-04: "I don't
 * want a timer.").
 */
export function runEnemyTurn(es: EncSim, watch?: ActWatch): void {
  const { enc, log } = es;
  enc.phase = "enemy";
  log.open("enemyTurn", `Enemy turn ${enc.turn}`);
  enemyPhase(es, watch);
  log.close();
}

function enemyPhase(es: EncSim, watch: ActWatch | undefined): void {
  const { enc, log } = es;
  // Rule 54: an enemy that arrives during this turn first acts on the next one.
  for (const uid of enc.enemies.map((e) => e.uid)) {
    const e = enemyByUid(es, uid);
    if (e === null) continue;
    const actor: IntentActor = { actor: "enemy", uid };
    watch?.(es, actor, "comes");
    log.open("enemyAct", enemyDef(es.game.content, e.enemy).name);
    // Rule 52 / 72: its Block is removed when it acts.
    if (e.block > 0) {
      const removed = e.block;
      e.block = 0;
      log.emit({ e: "block", unit: { unit: "enemy", uid }, delta: -removed, after: 0 });
    }
    // Rule 77.
    bleed(es, { unit: "enemy", uid });
    const intent = e.intent;
    if (enc.outcome === null && enemyByUid(es, uid) !== null && intent !== null && !intent.hesitate) {
      const action = actionDef(patternOf(es.game, es, actor), intent.action);
      watch?.(es, actor, "runs");
      runEffect(es, action.effect, { source: { src: "enemy", enemy: uid }, target: null, subject: null, paired: false }, null);
      watch?.(es, actor, "ran");
    }
    log.close();
    if (enc.outcome !== null) return;
  }

  const scene = enc.scene.intent;
  if (scene !== null && !scene.hesitate) {
    const actor: IntentActor = { actor: "scene" };
    const pattern = patternOf(es.game, es, actor);
    watch?.(es, actor, "comes");
    log.open("sceneAct", "Scene");
    watch?.(es, actor, "runs");
    runEffect(es, actionDef(pattern, scene.action).effect, { source: { src: "scene" }, target: null, subject: null, paired: false }, null);
    watch?.(es, actor, "ran");
    log.close();
    if (enc.outcome !== null) return;
  }

  // Rule 53, in order.
  decayStatuses(es, "enemies");
  showIntents(es, enc.turn + 1);
}
