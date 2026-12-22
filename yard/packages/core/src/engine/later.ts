// What is set for a later turn (V11): the line as it is stored, with its numbers, and the lines as they happen.

import type { EncSim } from "../rules.ts";
import type { Amount, DelayOp, Effect, Op } from "../ops.ts";
import type { DelayedEffect, EffectCtx } from "../state.ts";
import type { EnemyUid } from "../ids.ts";
import { evalAmount, runEffect } from "./interpreter.ts";
import { namesChosen } from "./encounter.ts";
import { mechLineSet, mechLineTimes } from "../mechanic.ts";

export function setForLater(es: EncSim, op: DelayOp, ctx: EffectCtx): void {
  if (op.effect.length === 0) return;
  const aimed = ctx.target !== null && namesChosen(op.effect);
  es.enc.delayed.push(mechLineSet(es, {
    effect: op.fixed === "now" ? withNumbers(es, op.effect, ctx) : op.effect,
    source: ctx.source,
    turn: es.enc.turn + 1,
    ...(op.turns === undefined || op.turns <= 1 ? {} : { turns: op.turns }),
    ...(aimed ? { target: ctx.target } : {}),
    ...(op.fixed === "turnEnd" ? { open: true as const } : {}),
  }));
}

const ctxOf = (line: DelayedEffect): EffectCtx => ({ source: line.source, target: line.target ?? null, subject: null, paired: false });

/** The lines whose numbers wait for the turn's end get them. */
export function closeLines(es: EncSim): void {
  if (!es.enc.delayed.some((line) => line.open === true)) return;
  es.enc.delayed = es.enc.delayed.map((line) => {
    if (line.open !== true) return line;
    const { open: _, ...rest } = line;
    return { ...rest, effect: withNumbers(es, line.effect, ctxOf(line)) };
  });
}

/** Takes the lines due now off the list, all but those with a turn left, which wait for it. */
export function takeDue(es: EncSim): readonly DelayedEffect[] {
  const { enc } = es;
  const due = enc.delayed.filter((line) => line.turn === enc.turn);
  enc.delayed = enc.delayed.flatMap((line) => {
    if (line.turn !== enc.turn) return [line];
    const turns = (line.turns ?? 1) - 1;
    return turns > 0 ? [{ ...line, turn: enc.turn + 1, turns }] : [];
  });
  return due;
}

/** The lines happen, in the order they were set. One aimed at an enemy that has fallen goes to the one with the most health. */
export function runLines(es: EncSim, lines: readonly DelayedEffect[]): void {
  const times = lines.length === 0 ? 1 : mechLineTimes(es);
  for (const line of lines) {
    for (let k = 0; k < times && es.enc.outcome === null; k++) {
      runEffect(es, line.effect, { ...ctxOf(line), target: line.target === undefined ? null : standingOr(es, line.target) }, null);
    }
  }
}

/** The enemy while it stands, or else the one with the most health; null with nobody there. */
export function standingOr(es: EncSim, uid: EnemyUid): EnemyUid | null {
  const row = es.enc.enemies;
  if (row.some((e) => e.uid === uid)) return uid;
  return row.reduce<(typeof row)[number] | null>((most, e) => (most === null || e.hp > most.hp ? e : most), null)?.uid ?? null;
}

/** The effect with every amount read now, as a number. */
export function withNumbers(es: EncSim, effect: Effect, ctx: EffectCtx): Effect {
  const n = (a: Amount): number => evalAmount(es, a, ctx);
  return effect.map((op): Op => {
    switch (op.op) {
      case "damage":
        return { ...op, amount: n(op.amount), times: n(op.times) };
      case "block":
      case "heal":
        return { ...op, amount: n(op.amount) };
      case "draw":
      case "gainEnergy":
      case "gainGrit":
      case "mech":
        return { ...op, n: n(op.n) };
      case "applyStatus":
        return { ...op, stacks: n(op.stacks) };
      case "repeat":
        return { ...op, times: n(op.times), effect: withNumbers(es, op.effect, ctx) };
      case "if":
        return { ...op, then: withNumbers(es, op.then, ctx), else: withNumbers(es, op.else, ctx) };
      default:
        return op;
    }
  });
}
