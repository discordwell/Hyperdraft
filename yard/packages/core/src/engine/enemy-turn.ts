// The enemy turn. Unit: engine (U1).

import type { EncSim } from "../rules.ts";
import type { IntentActor } from "../rng-keys.ts";
import { enemyByUid, enemyDef } from "./lookup.ts";
import { bleed, changeStacks, decayStatuses } from "./statuses.ts";
import { actionDef, patternOf, showIntents } from "./intents.ts";
import { runEffect } from "./interpreter.ts";
import { loseHp } from "./damage.ts";
import { heatTurnsSoFar } from "./forecast.ts";

/**
 * Lets the screen's forecast (forecast.ts) watch the enemy turn: each actor as
 * it comes to act ("comes": an enemy before its Block goes and it bleeds, the
 * Scene before it acts), right before its intent runs ("runs") and right after
 * ("ran"). It changes nothing.
 */
export type ActWatch = (es: EncSim, actor: IntentActor, at: "comes" | "runs" | "ran") => void;

/**
 * Rule 51, in order: from the Heat turn on, every enemy gains economy.heatGrit
 * Grit; each enemy on the board when the turn began acts left to right (rule
 * 52: Block removed, Bleeding, then its intent, Hesitate doing nothing); then
 * the Scene acts. Then rule 153, Stalling: if no enemy was on the board at any
 * point of the turn, or (rule 159) from economy.stallingEveryTurnFrom Heat
 * turns on, you lose HP equal to the Heat turns so far. Then rule 53: caseTrack.afterEnemyTurn (Survive), every
 * enemy's Exposed and Shaken drop by 1, and every enemy and the Scene show
 * their next intents. Stops at once if the encounter ends.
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
  // Rule 153: with no enemy at the start only the Scene acts, and it can only add
  // enemies, so "none at the start and none at the end" is "none at any point".
  const emptyAtStart = enc.enemies.length === 0;
  // Rule 51: Heat. A rule, not an effect, so it fires no statusApplied triggers (rule 79).
  if (enc.turn >= enc.heatTurn) {
    log.emit({ e: "heat", turn: enc.turn });
    for (const e of enc.enemies) changeStacks(es, { unit: "enemy", uid: e.uid }, "grit", es.game.content.economy.heatGrit);
  }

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

  // Rule 153: Stalling, and rule 159: every enemy turn once the fight has run long.
  const stalling = heatTurnsSoFar(enc, enc.turn);
  const empty = emptyAtStart && enc.enemies.length === 0;
  if (stalling > 0 && (empty || stalling >= es.game.content.economy.stallingEveryTurnFrom)) {
    loseHp(es, { unit: "player" }, stalling, "stalling");
    if (enc.outcome !== null) return;
  }

  // Rule 53, in order.
  es.game.rules.caseTrack.afterEnemyTurn(es);
  if (enc.outcome !== null) return;
  decayStatuses(es, "enemies");
  showIntents(es, enc.turn + 1);
}
