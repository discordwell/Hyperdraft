// Which carriage a foe means (types.ts `FoeCar`), and what it is called.
//
// In your turn a name reads the train as the turn's end will find it: a card laid this turn stands there already, for it
// will have coupled by the time the foe moves. So laying a card behind your back carriage draws what is going for it.
//
// In the foes' turn a name reads the train as that turn began (`turn.lineup`): the car so named then, wherever it stands
// while it is still coupled, else none, and then a hit lands on Daisy. Read on the train as it stands, a second hit on
// "your rear car" landed on the car ahead once the first knocked the rear one loose, a car no intent had bracketed (T4 r1
// verifier, finding 7). Three are read as they stand: the carriage a foe stands on, the one it climbs onto, and one that is a
// `decoy`, which every name but the foe's own carriage means for as long as it is there.

import type { FoeCar, Paint, TrainCtx } from "../../types.ts";
import { at } from "../../types.ts";
import { reaches } from "../holds.ts";
import { dataOfCard, sideOf } from "../side.ts";
import { loadedCars } from "../who.ts";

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
  const on = loadedCars(ctx);
  const cars = Object.keys(on).map(Number);
  if (car === "mine") return cars.find((n) => s.boarders[at(n)] === foe) ?? null;
  const decoy = !ctx.port.uses("decoy") ? undefined : cars.find((f) => sideOf(ctx, on[at(f)]!)?.some((a) => a.do === "while" && a.what === "decoy"));
  if (decoy !== undefined) return decoy;
  const card = cardNamed(ctx, car, (standing ? null : s.turn.lineup) ?? cars.map((f) => on[at(f)]!));
  return cars.find((f) => on[at(f)] === card) ?? null;
}

/** The card a name means among those on the train, front to back. */
function cardNamed(ctx: TrainCtx, car: Exclude<FoeCar, "mine">, cards: readonly number[]): number | undefined {
  switch (car) {
    case "front":
      return cards[0];
    case "rear":
      return cards.at(-1);
    // The back one of a train with fewer.
    case "third":
      return cards[2] ?? cards.at(-1);
    case "middle":
      return cards[Math.floor((cards.length - 1) / 2)];
    case "newest": {
      // Laid cards couple front to back, after every one coupled before.
      const laid = [...ctx.s.laid].sort((a, b) => a.flatcar - b.flatcar).map((l) => l.card);
      return [...ctx.s.order, ...laid].filter((c) => cards.includes(c)).at(-1);
    }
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

/** The flatcar a foe climbs onto: the one it names, or with none there, or another boarder on it, or one that can't be boarded, the nearest coupled one it can (the one nearer the locomotive on a tie); with none at all, it waits aboard. */
export function boardsAt(ctx: TrainCtx, car: FoeCar, foe: number | null): number | null {
  const cars = Object.keys(loadedCars(ctx)).map(Number);
  if (cars.length === 0) return null;
  const named = Math.max(0, cars.indexOf(foesCar(ctx, car, foe, true) ?? 0));
  const free = (i: number): boolean => {
    const on = ctx.s.boarders[at(cars[i]!)];
    return (on === undefined || on === foe) && !reaches(ctx, "safe", cars[i]!);
  };
  for (let d = 0; d < cars.length; d++) {
    if (named - d >= 0 && free(named - d)) return cars[named - d]!;
    if (named + d < cars.length && free(named + d)) return cars[named + d]!;
  }
  return null;
}
