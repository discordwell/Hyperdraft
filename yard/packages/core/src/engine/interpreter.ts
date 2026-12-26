// The effect interpreter: runs operations one at a time (rule 68) from an
// explicit frame stack, so a paused effect is data (state.ts Pending).
// Unit: operations and text (U2).
//
// Loop: take the top frame; if it is finished, pop it (and if its `done` is
// set, a played card moves on or the turn has begun); else run effect[next] through
// game.rules.ops[op.op].execute and advance `next`. Stop when the stack is
// empty, when `enc.pending` is set (scry; the remaining stack moves into it),
// or when `enc.outcome` is set (rule 39: nothing else happens).
//
// A multi-target operation must not run its targets in one call when a target
// can trigger something (rule 79: Con Artist hits between two statuses): the
// executor pushes one single-target frame per target, rightmost first.
// Rule 70: an operation aimed at an enemy that is gone does nothing to it.
//
// `runEffect` drives only down to the stack height it started from. The engine
// may call it while another effect is part-way through (a hit settles, a
// Defeat step fills, its on-fill effect runs): the new effect then finishes
// first, and the outer frames stay for the loop that was already running them.

import type { EnemyUid } from "../ids.ts";
import type { Amount, Condition, Count, Effect, Op, Sel } from "../ops.ts";
import type { EncSim } from "../rules.ts";
import type { Choice, EffectCtx, Frame } from "../state.ts";
import type { GameEvent, UnitRef } from "../events.ts";
import { idiv } from "../math.ts";
import { SYMBOLS } from "../symbols.ts";
import type { Sym } from "../symbols.ts";
import { finishCardPlay } from "./encounter.ts";
import { spendLimit } from "./turn.ts";
import { toldWave, waveSlotsAt } from "./waves.ts";
import { aboutToAttack } from "./intents.ts";
import { blowsOf } from "./blows.ts";
import { differentStatuses, statusesOf } from "./statuses.ts";
import { effectiveSymbols } from "./triggers.ts";
import { opsIn, progressSteps, stepsFilled, windowsLit } from "../query.ts";
import { caseDef, defOf, enemyDef, faceOf, touchable } from "./lookup.ts";
import { dealtBoss } from "../run/flags.ts";
import { kitHolds } from "../run/kit.ts";
import { mechCount, runTurnBegun } from "../mechanic.ts";

/** Pushes the effect and drives the stack until it is empty, paused or the encounter ended. */
export function runEffect(es: EncSim, effect: Effect, ctx: EffectCtx, done: Frame["done"]): void {
  const floor = es.stack.length;
  pushEffect(es, effect, ctx, done);
  driveDownTo(es, floor);
}

/** Pushes a frame without driving (triggers push and let the running loop pick them up). */
export function pushEffect(es: EncSim, effect: Effect, ctx: EffectCtx, done: Frame["done"]): void {
  es.stack.push({ effect, next: 0, ctx, done });
}

/** Pushes a trigger's frame: its condition is read when the frame starts (see Frame.gate). */
export function pushTrigger(es: EncSim, effect: Effect, ctx: EffectCtx, gate: NonNullable<Frame["gate"]>): void {
  es.stack.push({ effect, next: 0, ctx, done: null, gate });
}

/**
 * Runs what `push` puts on the stack now, above whatever was there, and leaves the frames below as they were: a hook
 * that fires in the middle of other work and resolves before that work goes on (rule 54's arrival, LN466), as
 * `runEffect` does for one effect.
 */
export function runPushed(es: EncSim, push: () => void): void {
  const floor = es.stack.length;
  push();
  driveDownTo(es, floor);
}

/** Drives the stack (after a pending choice was answered and its stack restored). */
export function drive(es: EncSim): void {
  driveDownTo(es, 0);
}

/**
 * Ruling 20 (2026-12-04): "Words that say something happened when nothing did are a lie. ... A relic's trigger is
 * narrated only when it changes something." A trigger's `triggered` event and the state as it fired, kept beside its
 * frame until the frame finishes; if the state is then the same (its effect, and whatever that set off, changed
 * nothing), the event is taken back. Read only by a log that keeps the record. Not state: a frame a choice pauses
 * keeps its event, since the pause is something.
 */
const announced = new WeakMap<Frame, { readonly event: GameEvent; readonly before: string }>();

function driveDownTo(es: EncSim, floor: number): void {
  while (es.stack.length > floor && es.enc.pending === null && es.enc.outcome === null) {
    let frame = es.stack[es.stack.length - 1]!;
    if (frame.gate !== undefined) {
      const { gate, ...opened } = frame;
      es.stack[es.stack.length - 1] = frame = opened;
      if (gate.when !== null && !evalCondition(es, gate.when, frame.ctx)) {
        es.stack.pop();
        continue;
      }
      const event: GameEvent = { e: "triggered", by: gate.by, on: gate.on };
      es.log.emit(event);
      if (es.log.enabled && es.log.retract !== undefined) announced.set(frame, { event, before: JSON.stringify(es.state) });
    }
    const op = frame.effect[frame.next];
    if (op === undefined) {
      es.stack.pop();
      if (es.log.enabled) {
        const fired = announced.get(frame);
        if (fired !== undefined && JSON.stringify(es.state) === fired.before) es.log.retract?.(fired.event);
      }
      if (frame.done?.done === "cardPlayed") finishCardPlay(es, frame.done.card, frame.ctx);
      if (frame.done?.done === "turnBegun") runTurnBegun(es);
      continue;
    }
    frame.next += 1;
    execute(es, op, frame.ctx);
  }
  // What is pushed while a choice waits for its answer comes after it: it waits under the stack the choice holds.
  const waits = es.enc.pending;
  if (waits !== null && es.stack.length > 0) es.enc.pending = { ...waits, stack: [...es.stack.splice(0), ...waits.stack] };
}

function execute(es: EncSim, op: Op, ctx: EffectCtx): void {
  // The registry is a mapped type over op kinds; indexing it with a union kind
  // loses the link between the module and its operation, so it is restored here.
  const mod = es.game.rules.ops[op.op] as { readonly execute: (op: Op, ctx: EffectCtx, es: EncSim) => void };
  mod.execute(op, ctx, es);
}

/**
 * Pushes one single-operation frame per part so the parts run in the order
 * given, each as its own step of the loop: rule 79's triggers, rule 69's
 * settling and rule 39's victory all happen between two parts.
 */
export function pushInOrder(es: EncSim, parts: readonly { readonly op: Op; readonly ctx: EffectCtx }[]): void {
  for (let i = parts.length - 1; i >= 0; i--) {
    const part = parts[i]!;
    pushEffect(es, [part.op], part.ctx, null);
  }
}

/** The same effect context aimed at one unit: an enemy becomes the `chosen` target, the player stays the player. */
export function aimedAt(ctx: EffectCtx, unit: UnitRef): { readonly sel: SelOne; readonly ctx: EffectCtx } {
  if (unit.unit === "player") return { sel: { sel: "player" }, ctx };
  return { sel: { sel: "chosen" }, ctx: { ...ctx, target: unit.uid } };
}

type SelOne = { readonly sel: "chosen" } | { readonly sel: "player" };

/** Moves the running stack into `enc.pending` with this choice. Called by the scry executor. */
export function pause(es: EncSim, choice: Choice): void {
  es.enc.pending = { choice, stack: es.stack.splice(0) };
}

/** `base + per × count`, or the constant. Integer. */
export function evalAmount(es: EncSim, amount: Amount, ctx: EffectCtx): number {
  if (typeof amount === "number") return amount;
  return amount.base + amount.per * evalCount(es, amount.of, ctx);
}

/** A count's value now (rule 68: read when the operation runs). */
export function evalCount(es: EncSim, c: Count, ctx: EffectCtx): number {
  const enc = es.enc;
  switch (c.count) {
    case "windowSize":
      return enc.piles.window.length;
    case "drunk":
      return enc.player.drunk;
    case "differentSymbols": {
      // The played card is in `resolving`, not the hand (rule 16). Wilds count as no symbol (rule 2).
      const cards = c.in === "window" ? enc.piles.window : c.in === "spent" ? (enc.turnState.spentNow ?? []) : enc.piles.hand.map((h) => h.uid);
      const seen = new Set<Sym>();
      for (const uid of cards) for (const s of effectiveSymbols(es, uid)) if (s !== "wild") seen.add(s);
      return SYMBOLS.filter((s) => seen.has(s)).length;
    }
    case "differentStatusesOn": {
      const unit = selectUnits(es, c.target, ctx)[0];
      return unit === undefined ? 0 : differentStatuses(statusesOf(es, unit), c.among);
    }
    case "statusStacks": {
      const unit = selectUnits(es, c.target, ctx)[0];
      if (ctx.his !== undefined && c.status === "grit" && unit?.unit === "player") return idiv(ctx.his.grit, c.every ?? 1);
      return unit === undefined ? 0 : idiv(statusesOf(es, unit)[c.status] ?? 0, c.every ?? 1);
    }
    case "stepsLeft":
      return progressSteps(enc.progress).filter((s) => !s.filled).length;
    case "symbolsOnCase":
      return progressSteps(enc.progress).reduce((n, s) => n + s.placed, 0);
    case "drinksThisEncounter":
      return enc.drinks ?? 0;
    case "timesPlayed":
      return enc.timesPlayed?.[c.card] ?? 0;
    case "dealt":
      if (ctx.his !== undefined) return c.over === true ? 0 : ctx.his.dealt;
      return (c.over === true ? enc.turnState.over : enc.turnState.dealt) ?? 0;
    case "onEnemies":
      return enc.enemies.reduce((n, e) => n + (e.statuses[c.status] ?? 0), 0);
    case "quiet":
      return ctx.his !== undefined ? enc.enemies.length : enc.enemies.filter((e) => !aboutToAttack(es, e)).length;
    case "blows":
      return ctx.his !== undefined ? 0 : enc.enemies.reduce((n, e) => n + blowsOf(es, e).length, 0);
    case "blow": {
      const him = enc.enemies.find((e) => e.uid === selectEnemies(es, c.target, ctx)[0]);
      return him === undefined ? 0 : blowsOf(es, him).reduce((n, b) => n + b, 0);
    }
    case "tookFromYou":
      return enc.turnState.tookFromYou ?? 0;
    case "met":
      return enc.enemies.length + enc.defeated.length + (enc.down ?? []).length;
    case "inHand":
      return enc.piles.hand.length;
    case "filledSteps":
      return stepsFilled(enc.progress);
    case "deed":
      return progressSteps(enc.progress).find((s) => s.deeds !== undefined)?.deeds?.last ?? 0;
    case "enemiesNamed":
      return enc.enemies.filter((e) => e.enemy === c.enemy).length;
    case "meterFilled":
      return enc.progress.meter?.filled ?? 0;
    case "enemies":
      return enc.enemies.length;
    case "beaten":
      if (c.only === undefined) return enc.defeated.length;
      return enc.defeated.filter((d) => d.left !== true || (c.only === "everDown" && d.fell === true)).length + (enc.down ?? []).length + (c.only === "everDown" ? enc.enemies.filter((e) => e.falls !== undefined).length : 0);
    case "litWindows":
      return windowsLit(caseDef(es.game.content, enc.caseId), enc.progress).filter((lit) => lit).length;
    case "topCost": {
      const top = enc.piles.window[0];
      return top === undefined ? 0 : (faceOf(es.game, es.run, top)?.cost ?? 0);
    }
    case "tagged":
      return enc.tagged?.length ?? 0;
    case "taken":
      return enc.taken?.length ?? 0;
    case "cameIn":
      return enc.turnState.cameIn?.length ?? 0;
    case "goaded":
      return enc.turnState.goaded ?? 0;
    case "torn":
      return Object.values(enc.turnState.torn ?? {}).reduce((n, k) => n + k, 0);
    case "aboutToAttack":
      return ctx.his !== undefined ? 0 : enc.enemies.filter((e) => aboutToAttack(es, e)).length;
    case "comingIn": {
      const next = toldWave(enc);
      return next === null ? 0 : waveSlotsAt(es, next).length;
    }
    case "turn":
      return enc.turn;
    case "energy":
      return enc.player.energy;
    case "playedThisTurn":
      return c.only === "drink" ? enc.turnState.drinksPlayed : enc.turnState.played;
    case "pairedInHand":
      return enc.piles.hand.filter((h) => h.paired).length;
    case "held":
      return enc.piles.hand.filter((h) => defOf(es.game, es.run, h.uid).type !== "junk").length;
    case "exhausted":
      return c.in === "turn" ? (enc.turnState.exhausted ?? 0) : enc.piles.exhausted.length;
    case "scriedThisEncounter":
      return enc.scried;
    case "spentThisEncounter":
      return enc.spent ?? 0;
    case "spendLimit":
      return spendLimit(es);
    case "block":
      return enc.player.block;
    case "mech":
      return mechCount(es, c.id, c.of, ctx);
  }
}

export function evalCondition(es: EncSim, cond: Condition, ctx: EffectCtx): boolean {
  switch (cond.cond) {
    case "paired":
      return ctx.paired;
    case "turnIs":
      return es.enc.turn === cond.turn;
    case "flag":
      return es.run.flags.includes(cond.flag) === cond.set;
    case "statusesOnEnemies":
      return cond.statuses.every((s) => es.enc.enemies.some((e) => e.statuses[s] > 0));
    case "hasMeter": {
      const meter = es.enc.progress.meter;
      return meter !== null && meter.filled < meter.size;
    }
    case "compare": {
      const n = evalCount(es, cond.of, ctx);
      if ("exactly" in cond) return n === cond.exactly;
      return "atLeast" in cond ? n >= cond.atLeast : n <= cond.atMost;
    }
    case "targetDefeated":
      // Rule 70: the card chose a target, and it is no longer on the board (killed or fled, rule 58).
      return ctx.target !== null && !es.enc.enemies.some((e) => e.uid === ctx.target);
    case "targetAtMost":
      return es.enc.enemies.some((e) => e.uid === ctx.target && e.hp <= evalAmount(es, cond.health, ctx));
    case "targetHurt":
      // One your card has just put down has none left, and what it still does to him goes to the next (ops/damage.ts `reaimed`).
      return ctx.target !== null && es.enc.enemies.every((e) => e.uid !== ctx.target || e.hp * 2 <= e.maxHp);
    case "targetAboutToAttack":
      return es.enc.enemies.some((e) => e.uid === ctx.target && aboutToAttack(es, e) === cond.is);
    case "subjectHas": {
      // F2: "a boot card" is a card that shows a boot, and a wild counts as any one (rule 2); "a Drink card" one with a
      // Drink operation (rule 173). Nothing where the subject is not a card.
      if (ctx.subject?.subj !== "card") return false;
      if (cond.has === "drink") {
        const face = faceOf(es.game, es.run, ctx.subject.uid);
        return face !== null && opsIn(face.effect).some((op) => op.op === "drink");
      }
      const shows = ctx.shows ?? effectiveSymbols(es, ctx.subject.uid);
      return shows.includes(cond.has) || shows.includes("wild");
    }
    case "stepDone":
      return progressSteps(es.enc.progress).some((s) => s.key === cond.step && s.filled && s.over !== true);
    case "busy":
      return es.enc.turnState.played > es.enc.enemies.length;
    case "passed":
      // Rule 181: a case closes with every step filled (cracked) or with one left (passed by fighting); the onClose
      // effect runs as it closes, with the outcome put aside (run/rewards.ts), so the steps say which.
      return progressSteps(es.enc.progress).some((s) => !s.filled);
    case "piece":
      return kitHolds(es.run.kit, cond.kind) === cond.held;
    case "boss":
      return dealtBoss(es.game, es.run, cond.case) === cond.is;
  }
}

function onBoard(es: EncSim, uid: EnemyUid | null): EnemyUid[] {
  return uid !== null && es.enc.enemies.some((e) => e.uid === uid) ? [uid] : [];
}

/** The enemies a selector names now, left to right. Empty when the chosen enemy is gone (rule 70). */
export function selectEnemies(es: EncSim, sel: Sel, ctx: EffectCtx): EnemyUid[] {
  const row = es.enc.enemies;
  switch (sel.sel) {
    case "chosen":
      return onBoard(es, ctx.target);
    case "allEnemies":
      return (actorOf(ctx)?.unit === "player" ? touchable(es) : row).map((e) => e.uid);
    case "player":
      return [];
    case "self":
      return ctx.source.src === "enemy" ? onBoard(es, ctx.source.enemy) : [];
    case "leftOfSelf": {
      if (ctx.source.src !== "enemy") return [];
      const self = ctx.source.enemy;
      const i = row.findIndex((e) => e.uid === self);
      const left = i > 0 ? row[i - 1] : undefined;
      return left === undefined ? [] : [left.uid];
    }
    case "subject": {
      // One who is not yours to hit is passed by here too: a relic that hits whoever hit you, hits nobody.
      const subject = ctx.subject;
      const passed = subject?.subj === "enemy" && actorOf(ctx)?.unit === "player" && row.some((e) => e.uid === subject.uid && enemyDef(es.game.content, e.enemy).untouchable === true);
      return subject?.subj === "enemy" && !passed ? onBoard(es, subject.uid) : [];
    }
    case "cameIn":
      return row.filter((e) => es.enc.turnState.cameIn?.includes(e.uid) === true).map((e) => e.uid);
    case "named":
      return row.filter((e) => e.enemy === sel.enemy && (sel.cast === undefined || e.cast === sel.cast)).map((e) => e.uid);
  }
}

/** The units a selector names now (the player included for `player` / `self` on player effects). */
export function selectUnits(es: EncSim, sel: Sel, ctx: EffectCtx): UnitRef[] {
  const player: UnitRef = { unit: "player" };
  if (sel.sel === "player") return [player];
  if (sel.sel === "self" && actorOf(ctx)?.unit === "player") return [player];
  if (sel.sel === "subject" && ctx.subject?.subj === "player") return [player];
  return selectEnemies(es, sel, ctx).map((uid) => ({ unit: "enemy", uid }));
}

/** The acting unit of an effect source: the player for cards, relics, Habits and the case; the enemy for its intent; null for the Scene and a module's own effect. */
export function actorOf(ctx: EffectCtx): UnitRef | null {
  switch (ctx.source.src) {
    case "enemy":
      return { unit: "enemy", uid: ctx.source.enemy };
    case "scene":
    case "module":
      return null;
    case "card":
    case "habit":
    case "relic":
    case "step":
    case "optional":
    case "rival":
    case "case":
      return { unit: "player" };
  }
}
