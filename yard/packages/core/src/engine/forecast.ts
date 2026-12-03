// What the coming enemy turn will do to you, as the screen shows it (rules 47
// and 153). Unit: engine (U1).
//
// A shown intent's number is the hit as it will land if you end your turn
// without changing anything: your Exposed and Shaken after they drop at the end
// of your turn (rule 21), each enemy's Grit after Heat (rule 51), and the
// statuses the intents before it in that enemy turn apply. The forecast works
// on a copy of the units' statuses, so showing an intent changes nothing.

import type { EnemyUid } from "../ids.ts";
import type { Effect, SummonOp } from "../ops.ts";
import type { EncSim } from "../rules.ts";
import type { EffectCtx, EncounterState, GameState } from "../state.ts";
import { createLog } from "./log.ts";
import { encSim, enemyByUid } from "./lookup.ts";
import { changeStacks, decayStatuses } from "./statuses.ts";
import { actionDef, patternOf } from "./intents.ts";
import { evalAmount, evalCondition, selectUnits } from "./interpreter.ts";

const quiet = createLog(false);

/** Rule 153: how many Heat turns there have been by the enemy turn of `turn`, 0 before the Heat turn. */
export function heatTurnsSoFar(enc: EncounterState, turn: number): number {
  return Math.max(0, turn - enc.heatTurn + 1);
}

/**
 * The encounter as the coming enemy turn will find it, before any enemy acts:
 * a copy of every unit's statuses with your Exposed and Shaken dropped (rule
 * 21) and Heat's Grit added (rule 51). Outside your turn nothing is ahead of
 * the enemy turn, so the copy is unchanged.
 */
export function forecast(es: EncSim): EncSim {
  const enc = es.enc;
  const copy: EncounterState = {
    ...enc,
    player: { ...enc.player, statuses: { ...enc.player.statuses } },
    enemies: enc.enemies.map((e) => ({ ...e, statuses: { ...e.statuses } })),
  };
  const state: GameState = { ...es.state, screen: { screen: "encounter", enc: copy } };
  const fes = encSim({ game: es.game, state, log: quiet });
  if (enc.phase === "player" && enc.outcome === null) {
    decayStatuses(fes, "player");
    if (enc.turn >= enc.heatTurn) for (const e of copy.enemies) changeStacks(fes, { unit: "enemy", uid: e.uid }, "grit", es.game.content.economy.heatGrit);
  }
  return fes;
}

/** Rules 52 and 77: whether the enemy lives to do its intent. Its Block is removed first, and Bleeding ignores Block. */
export function livesToAct(fes: EncSim, uid: EnemyUid): boolean {
  const e = enemyByUid(fes, uid);
  return e !== null && e.statuses.bleeding < e.hp;
}

/**
 * The enemy acts in the forecast: the statuses its shown intent applies are
 * added to the copy, so the hits after it count them (Grab's Exposed before a
 * second Goon's Punch). An enemy that Bleeding defeats as it comes to act
 * leaves the copy, so the intents after it do not count it (Foreclose's
 * Debtors). Triggers do not run; the forecast reads statuses only.
 */
export function forecastAct(fes: EncSim, uid: EnemyUid): void {
  const e = enemyByUid(fes, uid);
  if (e === null) return;
  if (!livesToAct(fes, uid)) {
    fes.enc.enemies = fes.enc.enemies.filter((x) => x.uid !== uid);
    return;
  }
  if (e.intent === null || e.intent.hesitate) return;
  const action = actionDef(patternOf(fes.game, fes, { actor: "enemy", uid }), e.intent.action);
  applyStatuses(fes, action.effect, { source: { src: "enemy", enemy: uid }, target: null, subject: null, paired: false });
}

function applyStatuses(fes: EncSim, effect: Effect, ctx: EffectCtx): void {
  for (const op of effect) {
    if (op.op === "if") applyStatuses(fes, evalCondition(fes, op.cond, ctx) ? op.then : op.else, ctx);
    else if (op.op === "applyStatus") {
      const n = evalAmount(fes, op.stacks, ctx);
      if (n > 0) for (const unit of selectUnits(fes, op.target, ctx)) changeStacks(fes, unit, op.status, n);
    }
  }
}

/**
 * Rule 153 as the screen shows it: the HP Stalling will take at the end of the
 * coming enemy turn, or 0. It happens when the Heat turn has come, no enemy is
 * on the board, and the Scene's shown intent brings none; or, by rule 159,
 * whenever economy.stallingEveryTurnFrom Heat turns have come.
 */
export function stallingAhead(es: EncSim): number {
  const enc = es.enc;
  if (enc.phase !== "player" || enc.outcome !== null) return 0;
  const loss = heatTurnsSoFar(enc, enc.turn);
  if (loss === 0) return 0;
  if (loss >= es.game.content.economy.stallingEveryTurnFrom) return loss;
  if (enc.enemies.length > 0) return 0;
  const shown = enc.scene.intent;
  if (shown !== null && !shown.hesitate) {
    const effect = actionDef(patternOf(es.game, es, { actor: "scene" }), shown.action).effect;
    if (bringsEnemies(es, effect, { source: { src: "scene" }, target: null, subject: null, paired: false })) return 0;
  }
  return loss;
}

function bringsEnemies(es: EncSim, effect: Effect, ctx: EffectCtx): boolean {
  return effect.some((op) => {
    if (op.op === "if") return bringsEnemies(es, evalCondition(es, op.cond, ctx) ? op.then : op.else, ctx);
    return op.op === "summon" && arriving(es, op) > 0;
  });
}

/** Rule 55: how many of this summon would arrive now. */
export function arriving(es: EncSim, op: SummonOp): number {
  if (op.upTo === null) return op.count;
  const onBoard = es.enc.enemies.filter((e) => e.enemy === op.enemy).length;
  return Math.max(0, Math.min(op.count, op.upTo - onBoard));
}
