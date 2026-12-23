// A stand-in for engine/interpreter.ts (unit U2), so the engine's tests run
// on hand-built states whatever state that unit is in. It follows the
// documented contract: frames on an explicit stack, the top frame runs first,
// `runEffect` drives down to the height it started from, and the loop stops
// on a pending choice or an ended encounter.
//
// It imports no engine code at run time, so mocking the real module with it
// creates no import cycle; the test hands it finishCardPlay instead.

import type { CardUid } from "../../../src/ids.ts";
import type { Amount, Condition, Effect, Op, Sel } from "../../../src/ops.ts";
import type { EncSim } from "../../../src/rules.ts";
import type { Choice, EffectCtx, Frame } from "../../../src/state.ts";
import type { UnitRef } from "../../../src/events.ts";

let finishCardPlay: ((es: EncSim, uid: CardUid, ctx: EffectCtx) => void) | null = null;

export function setFinishCardPlay(fn: (es: EncSim, uid: CardUid, ctx: EffectCtx) => void): void {
  finishCardPlay = fn;
}

export function runEffect(es: EncSim, effect: Effect, ctx: EffectCtx, done: Frame["done"]): void {
  const floor = es.stack.length;
  pushEffect(es, effect, ctx, done);
  driveDownTo(es, floor);
}

export function pushEffect(es: EncSim, effect: Effect, ctx: EffectCtx, done: Frame["done"]): void {
  es.stack.push({ effect, next: 0, ctx, done });
}

export function pushTrigger(es: EncSim, effect: Effect, ctx: EffectCtx, gate: NonNullable<Frame["gate"]>): void {
  es.stack.push({ effect, next: 0, ctx, done: null, gate });
}

export function runPushed(es: EncSim, push: () => void): void {
  const floor = es.stack.length;
  push();
  driveDownTo(es, floor);
}

export function drive(es: EncSim): void {
  driveDownTo(es, 0);
}

function driveDownTo(es: EncSim, floor: number): void {
  while (es.stack.length > floor && es.enc.pending === null && es.enc.outcome === null) {
    const frame = es.stack[es.stack.length - 1]!;
    if (frame.gate !== undefined) {
      const gate = frame.gate;
      delete frame.gate;
      if (gate.when !== null && !evalCondition(es, gate.when, frame.ctx)) {
        es.stack.pop();
        continue;
      }
      es.log.emit({ e: "triggered", by: gate.by, on: gate.on });
    }
    const op = frame.effect[frame.next];
    if (op === undefined) {
      es.stack.pop();
      if (frame.done?.done === "cardPlayed") {
        if (finishCardPlay === null) throw new Error("fake interpreter: setFinishCardPlay first");
        finishCardPlay(es, frame.done.card, frame.ctx);
      }
      continue;
    }
    frame.next += 1;
    const mod = es.game.rules.ops[op.op] as { readonly execute: (op: Op, ctx: EffectCtx, es: EncSim) => void };
    mod.execute(op, frame.ctx, es);
  }
}

export function pause(es: EncSim, choice: Choice): void {
  es.enc.pending = { choice, stack: es.stack.splice(0) };
}

export function evalAmount(_es: EncSim, amount: Amount, _ctx: EffectCtx): number {
  if (typeof amount !== "number") throw new Error("fake interpreter: constant amounts only");
  return amount;
}

export function evalCondition(es: EncSim, cond: Condition, ctx: EffectCtx): boolean {
  switch (cond.cond) {
    case "paired":
      return ctx.paired;
    case "turnIs":
      return es.enc.turn === cond.turn;
    case "flag":
      return es.run.flags.includes(cond.flag) === cond.set;
    default:
      throw new Error(`fake interpreter: condition ${cond.cond}`);
  }
}

export function selectUnits(es: EncSim, sel: Sel, ctx: EffectCtx): UnitRef[] {
  switch (sel.sel) {
    case "player":
      return [{ unit: "player" }];
    case "self":
      return ctx.source.src === "enemy" ? [{ unit: "enemy", uid: ctx.source.enemy }] : [{ unit: "player" }];
    case "chosen":
      return ctx.target !== null && es.enc.enemies.some((e) => e.uid === ctx.target) ? [{ unit: "enemy", uid: ctx.target }] : [];
    case "subject":
      if (ctx.subject === null || ctx.subject.subj === "card") return [];
      return ctx.subject.subj === "player" ? [{ unit: "player" }] : [{ unit: "enemy", uid: ctx.subject.uid }];
    case "allEnemies":
      return es.enc.enemies.map((e) => ({ unit: "enemy", uid: e.uid }));
    default:
      throw new Error(`fake interpreter: selector ${sel.sel}`);
  }
}
