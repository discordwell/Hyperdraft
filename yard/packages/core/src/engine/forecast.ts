// What the coming enemy turn will do to you, as the screen shows it (rules 47,
// 153, 154, 155). Unit: engine (U1).
//
// Rules 47 and 154 promise what lands "if you end your turn now". The forecast
// therefore ends the turn on a copy of the state, with no further spend, and
// runs the enemy turn there: all of rule 21 (Both cards' symbols, end-of-turn
// effects, the steps they fill with their on-fill effects and swaps, your
// Exposed and Shaken dropping), then Heat, each actor left to right, the
// Scene, and Stalling. It keeps a copy of the encounter as each actor comes to
// act, so an intent's number is read from the state its hits land in, and it
// records the hits that land.
//
// It reads nothing hidden: the copy's seed, forced rolls and unseen order are
// drawn again from public information (public-sample.ts), and under
// hideIntents (V34f) the enemies' hidden intents do nothing in it, so the
// Scene's number is before them. A choice still pending is dropped, so the
// rest of a paused card does not run in it. You never fall to 0 HP in it, so
// every hit is counted.

import type { EnemyUid } from "../ids.ts";
import { seed } from "../ids.ts";
import type { ActionDef } from "../content.ts";
import type { Effect, SummonOp } from "../ops.ts";
import type { EncSim, EventLog } from "../rules.ts";
import type { EffectCtx, EncounterState, ShownIntent } from "../state.ts";
import type { Statuses } from "../statuses.ts";
import type { IntentActor } from "../rng-keys.ts";
import { cloneState } from "./clone.ts";
import { createLog } from "./log.ts";
import { encSim, enemyByUid } from "./lookup.ts";
import { HESITATE, actionDef, patternOf } from "./intents.ts";
import { evalAmount, evalCondition } from "./interpreter.ts";
import { computeHit, isAttack } from "./damage.ts";
import { hasStatic } from "./triggers.ts";
import { endTurnThroughEnemyTurn } from "./turn.ts";
import { redrawPiles } from "./public-sample.ts";

const quiet = createLog(false);

/** The copy's HP: so high that no hit ends the forecast before the last one. */
const UNHURT = 1_000_000_000;

/** The copy's seed: a public one, so a draw or a shuffle in the forecast reads nothing hidden. */
const PUBLIC_SEED = seed(0);

/** Rule 153: how many Heat turns there have been by the enemy turn of `turn`, 0 before the Heat turn. */
export function heatTurnsSoFar(enc: EncounterState, turn: number): number {
  return Math.max(0, turn - enc.heatTurn + 1);
}

/** Rule 55: how many of this summon would arrive now. */
export function arriving(es: EncSim, op: SummonOp): number {
  if (op.upTo === null) return op.count;
  const onBoard = es.enc.enemies.filter((e) => e.enemy === op.enemy).length;
  return Math.max(0, Math.min(op.count, op.upTo - onBoard));
}

/** One actor in the forecast. */
export type ActorForecast = {
  readonly actor: IntentActor;
  /** The intent it comes to act with (an end-of-turn swap applied), or its intent now when it never comes to act. */
  readonly intent: ShownIntent | null;
  /** The encounter as it comes to act, or now when it never does: its intent's numbers are read here (rule 47). */
  readonly at: EncSim;
  /** Whether the screen shows its intent: not hidden (V34f), and doing something (rule 155) unless it is Hesitate. */
  readonly shown: boolean;
};

export type TurnForecast = {
  /** Each enemy on the board now. */
  readonly enemies: ReadonlyMap<EnemyUid, ActorForecast>;
  readonly scene: ActorForecast;
  /** Rule 154: every hit the enemy turn lands on you, before Block. */
  readonly hits: number;
  /** What of those hits gets past your Block as it stands when each one lands. */
  readonly pastBlock: number;
  /** Rule 153: the HP Stalling takes at the end of the enemy turn, or 0. */
  readonly stalling: number;
};

/** An intent's numbers as it would run at `at` (rule 47): its first attack, its hits on you, and whether any part does something. */
export type IntentNumbers = {
  readonly def: ActionDef;
  readonly ctx: EffectCtx;
  readonly attack: { readonly perHit: number; readonly hits: number } | null;
  readonly toPlayer: number;
  /** Rule 155: an attack or damage with 0 hits, or a summon that brings no one, does nothing; any other part does something. */
  readonly acts: boolean;
};

export function intentNumbers(at: EncSim, actor: IntentActor, intent: ShownIntent): IntentNumbers {
  const def = intent.hesitate ? HESITATE : actionDef(patternOf(at.game, at, actor), intent.action);
  const ctx: EffectCtx = { source: actor.actor === "scene" ? { src: "scene" } : { src: "enemy", enemy: actor.uid }, target: null, subject: null, paired: false };
  const statuses = actor.actor === "scene" ? null : (enemyByUid(at, actor.uid)?.statuses ?? null);
  const out = { attack: null as IntentNumbers["attack"], toPlayer: 0, acts: false };
  walk(at, def.effect, ctx, statuses, out);
  return { def, ctx, ...out };
}

/** Walks an effect as it would run at `at`, `if` branches decided there. */
function walk(es: EncSim, effect: Effect, ctx: EffectCtx, actor: Statuses | null, out: { attack: IntentNumbers["attack"]; toPlayer: number; acts: boolean }): void {
  const you = es.enc.player.statuses;
  for (const op of effect) {
    if (op.op === "if") {
      walk(es, evalCondition(es, op.cond, ctx) ? op.then : op.else, ctx, actor, out);
    } else if (op.op === "attack" || (op.op === "damage" && op.target.sel === "player")) {
      const perHit = computeHit(evalAmount(es, op.amount, ctx), actor, you, isAttack(ctx.source, op.op));
      const hits = Math.max(0, evalAmount(es, op.times, ctx));
      if (hits === 0) continue;
      out.acts = true;
      if (op.op === "attack" && out.attack === null) out.attack = { perHit, hits };
      out.toPlayer += perHit * hits;
    } else if (op.op === "summon") {
      // A summon with the board at its cap brings no one.
      if (arriving(es, op) > 0) out.acts = true;
    } else {
      out.acts = true;
    }
  }
}

const sameActor = (a: IntentActor, b: IntentActor): boolean => (a.actor === "scene" ? b.actor === "scene" : b.actor === "enemy" && a.uid === b.uid);

/** The enemy turn that follows if you end your turn now with no further spend. Changes nothing in `es`. */
export function forecastTurn(es: EncSim): TurnForecast {
  const hidden = hasStatic(es, "hideIntents");
  // An actor that never comes to act is read as it stands now (rule 155 from its effect alone).
  const now = (actor: IntentActor, intent: ShownIntent | null) => ({ actor, intent, at: es, ran: false, didNothing: false });
  type Entry = ReturnType<typeof now>;
  const enemies = new Map<EnemyUid, Entry>(es.enc.enemies.map((e) => [e.uid, now({ actor: "enemy", uid: e.uid }, e.intent)]));
  let scene: Entry = now({ actor: "scene" }, es.enc.scene.intent);
  let hits = 0;
  let pastBlock = 0;
  let stalling = 0;

  if (es.enc.phase === "player" && es.enc.outcome === null) {
    const state = cloneState(es.state);
    redrawPiles(state, PUBLIC_SEED);
    state.run.hp = UNHURT;
    let acting: IntentActor | null = null;
    let events = 0;
    const log: EventLog = {
      enabled: true,
      emit(e) {
        events += 1;
        if (e.e === "hit" && e.target.unit === "player" && acting !== null) {
          hits += e.amount;
          pastBlock += e.amount - e.absorbed;
        }
        if (e.e === "hp" && e.cause === "stalling") stalling -= e.delta;
      },
      open() {},
      close() {},
      take: () => [],
    };
    const sim = encSim({ game: es.game, state, log });
    sim.enc.pending = null;
    if (hidden) for (const e of sim.enc.enemies) e.intent = null;
    let mark = { events: 0, swaps: 0 };
    endTurnThroughEnemyTurn(sim, [], false, (at, actor, moment) => {
      const entry = actor.actor === "scene" ? scene : enemies.get(actor.uid);
      if (moment === "comes") {
        const intent = actor.actor === "scene" ? at.enc.scene.intent : (enemyByUid(at, actor.uid)?.intent ?? null);
        const snapshot: Entry = { actor, intent, at: encSim({ game: at.game, state: cloneState(at.state), log: quiet }), ran: false, didNothing: false };
        // An enemy that arrived at the end of your turn acts too (DESIGN 5.4); the screen has no row for it yet.
        if (actor.actor === "scene") scene = snapshot;
        else if (entry !== undefined && !hidden) enemies.set(actor.uid, snapshot);
      } else if (moment === "runs") {
        acting = actor;
        mark = { events, swaps: at.enc.swaps.length };
      } else {
        acting = null;
        // Rule 155: it did nothing if it changed nothing the log records and added no swap.
        const didNothing = events === mark.events && at.enc.swaps.length === mark.swaps;
        if (entry !== undefined && sameActor(entry.actor, actor)) {
          const done = { ...entry, ran: true, didNothing };
          if (actor.actor === "scene") scene = done;
          else if (!hidden) enemies.set(actor.uid, done);
        }
      }
    });
  }

  const shown = (x: Entry): ActorForecast => {
    // Hesitate (rule 57) shows though it does nothing, whether a card changed the intent or a swap made it the action.
    const hesitates = x.intent !== null && (x.intent.hesitate || x.intent.action === HESITATE.id);
    const visible =
      x.intent !== null &&
      !(hidden && x.actor.actor === "enemy") &&
      (hesitates || (x.ran ? !x.didNothing : intentNumbers(x.at, x.actor, x.intent).acts));
    return { actor: x.actor, intent: x.intent, at: x.at, shown: visible };
  };
  return {
    enemies: new Map([...enemies].map(([uid, x]) => [uid, shown(x)])),
    scene: shown(scene),
    hits,
    pastBlock,
    stalling,
  };
}
