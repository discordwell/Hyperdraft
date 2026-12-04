// What the coming enemy turn will do to you, as the screen shows it (rules 47,
// 154, 155). Unit: engine (U1).
//
// Rules 47 and 154 promise what lands "if you end your turn now". The forecast
// therefore ends the turn on a copy of the state, with no further spend, and
// runs the enemy turn there: all of rule 21 (Both cards' symbols, end-of-turn
// effects, the steps they fill with their on-fill effects and swaps, your
// Exposed and Shaken dropping), then each actor left to right and the Scene.
// It keeps a copy of the encounter as each actor comes to act, so an intent's
// number is read from the state its hits land in, and it records the hits
// that land. An actor that never acts there (it flees or
// falls first, or the case closes first) does nothing, so shows no intent.
//
// Rule 179 reads the same copy for the tell: who the waves due next turn
// bring in at the end of the enemy turn, under rule 55's caps as they stand
// then.
//
// Rule 172 reads the same copy for the bill: the Drunk your next turn starts
// with (after your end-of-turn effects, such as Breath Mints, and the Drunk
// the enemies that live to act add), and the Drunk the turn after it starts
// with if that turn drinks nothing. It stops before the next draw, so it
// never rolls the next turn's Blur or Reeling (rule 171).
//
// It reads nothing hidden: the copy's seed, forced rolls and unseen order are
// drawn again from public information (public-sample.ts), and under
// hideIntents (V34f) the enemies' hidden intents do nothing in it, so the
// Scene's number is before them. A choice still pending is dropped, so the
// rest of a paused card does not run in it. You never fall to 0 HP in it, so
// every hit is counted.

import type { EnemyId, EnemyUid } from "../ids.ts";
import type { ActionDef } from "../content.ts";
import type { Effect, SummonOp } from "../ops.ts";
import type { EncSim, EventLog } from "../rules.ts";
import type { EffectCtx, ShownIntent } from "../state.ts";
import { freshTurnState } from "../state.ts";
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
import { SCREEN_SEED, redrawPiles } from "./public-sample.ts";
import { toldWaves } from "./waves.ts";

const quiet = createLog(false);

/** The copy's HP: so high that no hit ends the forecast before the last one. */
const UNHURT = 1_000_000_000;

/** Rule 55: how many of this summon would arrive now. */
export function arriving(es: EncSim, op: SummonOp): number {
  if (op.upTo === null) return op.count;
  const onBoard = es.enc.enemies.filter((e) => e.enemy === op.enemy).length;
  return Math.max(0, Math.min(op.count, op.upTo - onBoard));
}

/** One actor in the forecast. */
export type ActorForecast = {
  readonly actor: IntentActor;
  /** The intent it comes to act with (an end-of-turn swap applied), or its intent now when it never comes to act (then not shown, rule 155). */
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
  /**
   * Rule 172: the Drunk your next turn starts with (`next`), and the Drunk
   * the turn after it starts with if that turn drinks nothing and no enemy
   * adds more (`then`); null when the encounter ends before your next turn.
   */
  readonly drunk: { readonly next: number; readonly then: number } | null;
  /** Rule 179: each enemy the waves due next turn bring in at the end of the enemy turn, in the order they come; empty when none is due. */
  readonly comes: readonly EnemyId[];
  /** Rule 154 by source: each actor's hits on you (null: the Scene), in the order they first land, and what of them gets past your Block. */
  readonly bySource: readonly { readonly actor: EnemyUid | null; readonly hits: number; readonly pastBlock: number }[];
  /** The copy met a card the player has not seen (a draw or a shuffle at the end of the turn), so what lands may differ from it. */
  readonly drew: boolean;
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

/** The enemy turn that follows if you end your turn now with no further spend. Changes nothing in `es`. */
export function forecastTurn(es: EncSim): TurnForecast {
  const hidden = hasStatic(es, "hideIntents");
  // Whether the copy plays the coming enemy turn: on your turn, the encounter going on.
  const plays = es.enc.phase === "player" && es.enc.outcome === null;
  // An actor that never comes to act keeps its intent as it stands now.
  const now = (actor: IntentActor, intent: ShownIntent | null) => ({ actor, intent, at: es, ran: false, didNothing: false });
  type Entry = ReturnType<typeof now>;
  const enemies = new Map<EnemyUid, Entry>(es.enc.enemies.map((e) => [e.uid, now({ actor: "enemy", uid: e.uid }, e.intent)]));
  let scene: Entry = now({ actor: "scene" }, es.enc.scene.intent);
  let hits = 0;
  let pastBlock = 0;
  let drunk: TurnForecast["drunk"] = null;
  const comes: EnemyId[] = [];
  const bySource: { actor: EnemyUid | null; hits: number; pastBlock: number }[] = [];
  let drew = false;
  let met = false;
  const told = new Set(toldWaves(es.enc));

  if (plays) {
    const state = cloneState(es.state);
    redrawPiles(state, SCREEN_SEED);
    state.run.hp = UNHURT;
    let acting: IntentActor | null = null;
    let events = 0;
    // Rule 179: a told wave's enemies are the `arrived` events right after its `waveIn`.
    let wave = false;
    const log: EventLog = {
      enabled: true,
      emit(e) {
        events += 1;
        if (e.e === "hit" && e.target.unit === "player" && acting !== null) {
          hits += e.amount;
          pastBlock += e.amount - e.absorbed;
          const who = acting.actor === "scene" ? null : acting.uid;
          let source = bySource.find((x) => x.actor === who);
          if (source === undefined) bySource.push((source = { actor: who, hits: 0, pastBlock: 0 }));
          source.hits += e.amount;
          source.pastBlock += e.amount - e.absorbed;
        }
        if ((e.e === "cardMoved" && e.from === "unseen") || e.e === "shuffled") drew = true;
        if (e.e === "waveIn") wave = told.has(e.wave);
        else if (e.e === "arrived" && wave) comes.push(e.def);
        else wave = false;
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
        if (entry !== undefined) {
          const done = { ...entry, ran: true, didNothing };
          if (actor.actor === "scene") scene = done;
          else if (!hidden) enemies.set(actor.uid, done);
        }
      }
    });
    // What follows reads the next turn's Drunk, after every hit has landed.
    met = drew;
    if (sim.enc.outcome === null) {
      const next = sim.enc.player.drunk;
      // Only a next turn that starts above the free line plus 1 can leave a bill for the turn after it.
      drunk = { next, then: next > es.game.content.tuning.drunkFree + 1 ? dryTurnDrunk(sim) : Math.max(0, next - 1) };
    }
  }

  const shown = (x: Entry): ActorForecast => {
    // Hesitate (rule 57) shows though it does nothing, whether a card changed the intent or a swap made it the action.
    const hesitates = x.intent !== null && (x.intent.hesitate || x.intent.action === HESITATE.id);
    // Rules 47 and 155: an actor the copy's enemy turn never runs (its enemy leaves or dies first, or the case
    // closes first) does nothing if you end your turn now, so it shows no intent; with no copy, its effect decides.
    const acts = x.ran ? !x.didNothing : !plays && x.intent !== null && intentNumbers(x.at, x.actor, x.intent).acts;
    const visible = x.intent !== null && !(hidden && x.actor.actor === "enemy") && (hesitates || acts);
    return { actor: x.actor, intent: x.intent, at: x.at, shown: visible };
  };
  return {
    enemies: new Map([...enemies].map(([uid, x]) => [uid, shown(x)])),
    scene: shown(scene),
    hits,
    pastBlock,
    drunk,
    comes,
    bySource,
    drew: met,
  };
}

/**
 * Rule 172's second bill of the night, on the forecast's copy after the enemy
 * turn: the next turn's drop (rule 82), then a turn that plays nothing and
 * spends nothing, with its end-of-turn effects (Breath Mints after a dry
 * turn). Its start-of-turn effects and its draw are left out: nothing there
 * moves Drunk, and the draw would read the unseen pile.
 */
function dryTurnDrunk(sim: EncSim): number {
  const enc = sim.enc;
  enc.turn += 1;
  enc.phase = "player";
  enc.turnState = freshTurnState();
  sim.game.rules.drink.turnStart(sim);
  sim.game.rules.caseTrack.endTurnSpend(sim, [], false);
  return enc.player.drunk;
}
