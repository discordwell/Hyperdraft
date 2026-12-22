// Which carriage a foe means (types.ts `FoeCar`), and what it is called.
//
// In the foes' turn a name reads the train as that turn began (`turn.lineup`): the car so named then, wherever it stands
// while it is still coupled, else none, and then a hit lands on Daisy. Read on the train as it stands, a second hit on
// "your rear car" landed on the car ahead once the first knocked the rear one loose, a car no intent had bracketed (T4 r1
// verifier, finding 7). Two are read as they stand: the carriage a foe stands on, and the one it climbs onto.

import type { FoeCar, Paint, TrainCtx } from "../../types.ts";
import { at } from "../../types.ts";
import { dataOfCard } from "../side.ts";
import { coupledFlatcars } from "../who.ts";

const PAINTED: Readonly<Partial<Record<FoeCar, Paint>>> = { blue: "azure", white: "bone", yellow: "lemon" };

/** What a carriage a foe means is called, after "on" or a verb. */
export const FOE_CAR: Readonly<Record<FoeCar, string>> = {
  rear: "your back carriage",
  front: "your front carriage",
  third: "your third carriage",
  middle: "your middle carriage",
  newest: "the carriage you coupled last",
  hardest: "your carriage that hit hardest last pass, or your front carriage if none hit",
  mine: "the carriage it stands on",
  blue: "your first blue carriage",
  white: "your first white carriage",
  yellow: "your first yellow carriage",
};

export const isFoeCar = (x: string): x is FoeCar => Object.hasOwn(FOE_CAR, x);

/** The flatcar a foe means by a name now, or null for none. `standing`: on the train as it stands, whatever the turn. */
export function foesCar(ctx: TrainCtx, car: FoeCar, foe: number | null, standing = false): number | null {
  const { s } = ctx;
  const cars = coupledFlatcars(ctx);
  if (car === "mine") return cars.find((n) => s.boarders[at(n)] === foe) ?? null;
  const card = cardNamed(ctx, car, (standing ? null : s.turn.lineup) ?? cars.map((f) => s.cars[at(f)]!));
  return cars.find((f) => s.cars[at(f)] === card) ?? null;
}

/** The card a name means among the coupled ones, front to back. */
function cardNamed(ctx: TrainCtx, car: Exclude<FoeCar, "mine">, cards: readonly number[]): number | undefined {
  switch (car) {
    case "front":
      return cards[0];
    case "rear":
      return cards.at(-1);
    case "third":
      return cards[2];
    case "middle":
      return cards[Math.floor((cards.length - 1) / 2)];
    case "newest":
      return ctx.s.order.filter((c) => cards.includes(c)).at(-1);
    case "hardest": {
      // The front one of those tied, so the front car when none dealt any.
      const dealt = (card: number): number => ctx.s.lastRun[String(card)] ?? 0;
      return cards.reduce<number | undefined>((best, card) => (best === undefined || dealt(card) > dealt(best) ? card : best), undefined);
    }
    case "blue":
    case "white":
    case "yellow":
      return cards.find((card) => dataOfCard(ctx, card)?.data.paint === PAINTED[car]);
  }
}

/** The flatcar a foe climbs onto: the one it names, or with none there, or another boarder on it, the nearest coupled one with none (the one nearer the locomotive on a tie); with none at all, it waits aboard. */
export function boardsAt(ctx: TrainCtx, car: FoeCar, foe: number | null): number | null {
  const cars = coupledFlatcars(ctx);
  if (cars.length === 0) return null;
  const named = car === "third" ? 2 : Math.max(0, cars.indexOf(foesCar(ctx, car, foe, true) ?? 0));
  const free = (i: number): boolean => {
    const on = ctx.s.boarders[at(cars[i]!)];
    return on === undefined || on === foe;
  };
  const from = Math.min(named, cars.length - 1);
  for (let d = 0; d < cars.length; d++) {
    if (from - d >= 0 && free(from - d)) return cars[from - d]!;
    if (from + d < cars.length && free(from + d)) return cars[from + d]!;
  }
  return null;
}
