// Symbols taken off the case by hand, for The Murder Weapon (ops/takeSymbols.ts, ops/putSymbolsBack.ts). Unit: case track.

import type { EncSim, OptionalState, StepKey, StepState } from "@yard/core";
import { computeHit, evalAmount, hitFactors, hitOn, onHimself, openSteps, progressSteps, statusTableOf, statusesOf, stepSize } from "@yard/core";
import { symbolGoalOf } from "./place.ts";
import { settle } from "./steps.ts";

/** The word of a card that takes symbols off the case, one at a time (core `Mechanic.handChoice`). */
export const TEAR = "tear";

const keyOf = (s: StepState | OptionalState): StepKey => ("key" in s ? s.key : s.def.key);

/** Every step symbols can be taken off now, the optional one too; not a man himself, whose symbols are his health gone already. */
const holding = (es: EncSim): readonly (StepState | OptionalState)[] => {
  const { optional } = es.enc.progress;
  return [...openSteps(es.enc.progress).filter((s) => symbolGoalOf(s.def) !== null && onHimself(s.def) === null), ...(optional === null || optional.filled ? [] : [optional])];
};

/** Those steps, each named once for each symbol on it. */
export const torable = (es: EncSim): readonly StepKey[] => holding(es).flatMap((s) => Array.from({ length: s.placed }, () => keyOf(s)));

/** One symbol comes off this step and counts for the card being played. */
export function tearOff(es: EncSim, key: StepKey): void {
  const s = holding(es).find((x) => keyOf(x) === key);
  if (s === undefined || s.placed === 0) return;
  s.placed -= 1;
  const torn = es.enc.turnState.torn ?? {};
  es.enc.turnState.torn = { ...torn, [key]: (torn[key] ?? 0) + 1 };
  es.log.emit({ e: "unplaced", step: key, n: 1, after: s.placed });
}

/** All of it goes back where it came off, as far as there is room; what a step filled since has no use for is lost. */
export function putBack(es: EncSim): void {
  const { optional } = es.enc.progress;
  for (const [key, n] of Object.entries(es.enc.turnState.torn ?? {})) {
    const s = optional?.def.key === key ? optional : progressSteps(es.enc.progress).find((x) => x.key === key);
    const size = s === undefined || s.filled ? 0 : s === optional ? optional.def.goal.count : (stepSize((s as StepState).def) ?? 0);
    const back = s === undefined ? 0 : Math.min(n, size - s.placed);
    if (s === undefined || back <= 0) continue;
    s.placed += back;
    es.log.emit({ e: "placed", step: keyOf(s), optional: s === optional, n: back, after: s.placed });
  }
  settle(es);
}

/** What the blow being thrown does to him with `more` symbols than are in the fist now, and what it takes to put him down; null with nobody aimed at. */
function blowWith(es: EncSim, more: number): { readonly does: number; readonly takes: number } | null {
  const frame = es.enc.pending?.stack.at(-1);
  const him = es.enc.enemies.find((e) => e.uid === frame?.ctx.target);
  const hit = frame?.effect.find((op) => op.op === "damage");
  if (frame === undefined || him === undefined || hit?.op !== "damage") return null;
  const per = typeof hit.amount === "number" ? 0 : (hit.amount.per ?? 0);
  const amount = computeHit(evalAmount(es, hit.amount, frame.ctx) + per * more, statusesOf(es, { unit: "player" }), him.statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game));
  return { does: hitOn(es, { unit: "player" }, { unit: "enemy", uid: him.uid }, amount, frame.ctx.source), takes: him.hp + him.block };
}

/** What the blow does to him alone, then what each symbol in the fist has added. */
export function blowSum(es: EncSim): readonly number[] {
  const n = Object.values(es.enc.turnState.torn ?? {}).reduce((a, b) => a + b, 0);
  const does = Array.from({ length: n + 1 }, (_, k) => blowWith(es, k - n)?.does ?? 0);
  return does.map((d, k) => (k === 0 ? d : d - does[k - 1]!));
}

/** The test players' answer to TEAR: as few as put him down, or none, off the step with the fewest on it first. */
export function pickToTear(es: EncSim): StepKey | null {
  const choice = es.enc.pending?.choice;
  const steps = choice?.choice === "exhaustFromHand" ? (choice.steps ?? []) : [];
  const [now, all] = [blowWith(es, 0), blowWith(es, steps.length)];
  if (now === null || all === null || now.does >= now.takes || all.does < all.takes) return null;
  const on = (key: StepKey): number => steps.filter((k) => k === key).length;
  return [...new Set(steps)].sort((a, b) => on(a) - on(b))[0] ?? null;
}
