// Which carriages a word means (language.ts `Who`), front to back, on the train as it stands. One rule reads it for what an
// act does, for what holds and for a carriage's words where it stands.

import type { CarName, TrainCtx, Who } from "../types.ts";
import { at, carNamed } from "../types.ts";
import { cowsAboard } from "./holds.ts";

/** The flatcars with a car on them, front to back: a record keyed by whole numbers gives them in their order. */
export const coupledFlatcars = (ctx: TrainCtx): number[] => Object.keys(ctx.s.cars).map(Number);

/** Every loaded flatcar with its card, front to back: those coupled, and those laid on it this turn, which couple as it ends. */
export function loadedCars(ctx: TrainCtx): Readonly<Record<string, number>> {
  const { cars, laid } = ctx.s;
  return laid.length === 0 ? cars : { ...cars, ...Object.fromEntries(laid.map((l) => [at(l.flatcar), l.card])) };
}

/**
 * The cards on the train in the order they were coupled, those laid this turn last, in the order the player laid them.
 * Regression (2026-12-24): of two laid in one turn the one further back was "the carriage you coupled last", whichever had
 * been laid first.
 */
export function coupledInOrder(ctx: TrainCtx): number[] {
  const { order, laid, turn } = ctx.s;
  const all = [...order, ...laid.map((l) => l.card)];
  return [...all.filter((c) => !turn.laid.includes(c)), ...turn.laid.filter((c) => all.includes(c))];
}

/**
 * The laid cards stand coupled. A foe acts while any is laid only as its move is read ahead, on a copy of the fight (core
 * walk.ts): by the time it does act they will have coupled, and what it goes for is named so (foe-words/cars.ts).
 */
export function laidStand(ctx: TrainCtx): void {
  const { s } = ctx;
  if (s.laid.length === 0) return;
  s.cars = { ...loadedCars(ctx) };
  s.order = coupledInOrder(ctx);
  s.laid = [];
}

/** The flatcar a card is coupled on, or null. */
export function flatcarOf(ctx: TrainCtx, card: number): number | null {
  for (const f in ctx.s.cars) if (ctx.s.cars[f] === card) return Number(f);
  return null;
}

/** The flatcar a car name means from a car (`ahead`, `behind`) or for the train (`rear`, `front`), or null when there is none: the next car, not the next flatcar (types.ts `carNamed`). */
export function carAt(ctx: TrainCtx, name: CarName, from: number | null): number | null {
  return carNamed(coupledFlatcars(ctx), name, from);
}

/**
 * What a name is read by: the place it is said from (none for a card played or a fitting), the card that says it, and the
 * flatcar of what it heard. `sharedHerd`: whether that holds, for a reader that must not ask what holds now (side.ts `worksAt`).
 */
export type From = { readonly flatcar: number | null; readonly card: number | null; readonly heard?: number | null; readonly sharedHerd?: boolean };

/** The flatcars a word means now, front to back. */
export function carriages(ctx: TrainCtx, who: Who, from: From): number[] {
  const all = coupledFlatcars(ctx);
  if (typeof who === "object") return "first" in who ? all.slice(0, who.first) : all.slice(-who.last);
  const uid = (f: number): string => String(ctx.s.cars[at(f)]);
  const named = (...names: readonly CarName[]): number[] => names.flatMap((n) => carNamed(all, n, from.flatcar) ?? []);
  switch (who) {
    case "ahead":
    case "behind":
    case "rear":
    case "front":
      return named(who);
    case "sides":
      return named("ahead", "behind");
    case "self":
      return all.filter((f) => ctx.s.cars[at(f)] === from.card);
    case "heard":
      return all.filter((f) => f === from.heard);
    case "all":
      return all;
    case "others":
      return all.filter((f) => ctx.s.cars[at(f)] !== from.card);
    case "allAhead":
      return from.flatcar === null ? [] : all.filter((f) => f < from.flatcar!);
    case "heaters":
      return all.filter((f) => (ctx.s.run.heatBy[uid(f)] ?? 0) > 0);
    case "cowed":
      return all.filter((f) => cowsAboard(ctx, ctx.s.cars[at(f)]!, from.sharedHerd) > 0);
  }
}

/**
 * The two flatcars a swap takes among the coupled ones, in flatcar order: `ends` the front and rear cars; `sides` the cars
 * either side of the swapping car at `from`, or with a car on one side only, the two nearest it on that side (ask
 * T7-early-rod-ends). With one car to take, `[that car, null]`: nothing swaps, and that car alone fires. With none, or a
 * `sides` swap from no car (a Played face), `[null, null]`. The one rule the act and a car's words where it stands read.
 */
export function swapPair(coupled: readonly number[], which: "ends" | "sides", from: number | null): readonly [number | null, number | null] {
  const pair = (x: number | null, y: number | null): readonly [number | null, number | null] => (x === null || y === null || x === y ? [x ?? y, null] : [Math.min(x, y), Math.max(x, y)]);
  if (which === "ends") return pair(carNamed(coupled, "front", null), carNamed(coupled, "rear", null));
  if (from === null) return [null, null];
  const ahead = carNamed(coupled, "ahead", from);
  const behind = carNamed(coupled, "behind", from);
  if (ahead !== null && behind !== null) return pair(ahead, behind);
  const near = ahead ?? behind;
  return near === null ? [null, null] : pair(near, carNamed(coupled, ahead === null ? "behind" : "ahead", near));
}
