// Which carriage a foe means (types.ts `FoeCar`), and what it is called.
//
// In your turn a name reads the train as the turn's end will leave it: a card laid this turn stands there already, for it
// will have coupled by the time the foe moves, and a carriage that burns up as the turn ends is gone (`metCars`). So laying
// a card behind your back carriage draws what is going for it.
//
// In the foes' turn a name reads the train as that turn began (`turn.lineup`): the car so named then, wherever it stands
// while it is still coupled, else none, and then a hit lands on Daisy. Read on the train as it stands, a second hit on
// "your rear car" landed on the car ahead once the first knocked the rear one loose, a car no intent had bracketed (T4 r1
// verifier, finding 7). A foe that climbs on reads the name the same way, and takes the nearest carriage to it that still
// stands free. Two are read as they stand: the carriage a foe stands on, and one that is a `decoy`, which every name but the
// foe's own carriage means for as long as it is there.

import type { FoeCar, Paint, TrainCtx } from "../../types.ts";
import { at } from "../../types.ts";
import { goOut, reaches } from "../holds.ts";
import { dataOfCard, sideOf } from "../side.ts";
import { coupledInOrder, loadedCars } from "../who.ts";
import { besideThen } from "./beside.ts";

const PAINTED: Readonly<Partial<Record<FoeCar, Paint>>> = { blue: "azure", white: "bone", yellow: "lemon" };

/** What a carriage a foe means is called, after "on" or a verb. */
export const FOE_CAR: Readonly<Record<FoeCar, string>> = {
  rear: "your back carriage",
  front: "your front carriage",
  third: "your third carriage",
  middle: "your middle carriage",
  newest: "the carriage you coupled last",
  hardest: "the carriage that hits hardest",
  blocker: "the carriage that just gained the most Block",
  mine: "the carriage it stands on",
  beside: "the carriage at his table",
  blue: "your first blue carriage",
  white: "your first white carriage",
  yellow: "your first yellow carriage",
};

export const isFoeCar = (x: string): x is FoeCar => Object.hasOwn(FOE_CAR, x);

/**
 * The train a foe meets when it moves, card by flatcar. Regression: in your turn the carriages that were about to burn up
 * still counted, so a foe bracketed one of those and climbed onto another, and a bill said more than it took.
 */
export function metCars(ctx: TrainCtx): Readonly<Record<string, number>> {
  const on = loadedCars(ctx);
  const { alight, turn } = ctx.s;
  if (turn.counted || Object.keys(alight).length === 0) return on;
  const stay = goOut(ctx);
  return Object.fromEntries(Object.entries(on).filter(([, card]) => (alight[String(card)] ?? 2) > 1 || stay.has(card)));
}

/** The flatcar a foe means by a name now, or null for none. */
export function foesCar(ctx: TrainCtx, car: FoeCar, foe: number | null): number | null {
  const on = metCars(ctx);
  if (car === "mine") return Object.keys(on).map(Number).find((n) => ctx.s.boarders[at(n)] === foe) ?? null;
  return flatcarOn(on, cardMeant(ctx, car));
}

/** The cards a name is read among, front to back: the train's as it stands, and in the foes' turn as that turn began. */
const readAmong = (ctx: TrainCtx): readonly number[] => ctx.s.turn.lineup ?? Object.values(metCars(ctx));
const flatcarOn = (on: Readonly<Record<string, number>>, card: number | undefined): number | null => Object.keys(on).map(Number).find((f) => on[at(f)] === card) ?? null;

/** The card of the `decoy` on the train a foe meets, or none. */
const decoyOn = (ctx: TrainCtx): number | undefined => (!ctx.port.uses("decoy") ? undefined : Object.values(metCars(ctx)).find((c) => sideOf(ctx, c)?.some((a) => a.do === "while" && a.what === "decoy")));
/** Its flatcar, or null: every name but `mine` means it. */
export const decoyAt = (ctx: TrainCtx): number | null => flatcarOn(metCars(ctx), decoyOn(ctx));

/** The card a name means: a `decoy` on the train for as long as there is one. */
const cardMeant = (ctx: TrainCtx, car: Exclude<FoeCar, "mine">): number | undefined => decoyOn(ctx) ?? cardNamed(ctx, car, readAmong(ctx));

/** The card a name means among those on the train, front to back. At his table is the last place beside him, by its number, and it may be empty. */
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
      // One a foe has knocked off in its turn is still the one that was coupled last as the turn began.
      if (ctx.s.turn.newest !== null) return ctx.s.turn.newest;
      return coupledInOrder(ctx).filter((c) => cards.includes(c)).at(-1);
    }
    case "hardest": {
      // By the number over each, so that a player finds it there (works-now.ts); the front one of those tied, and so the front carriage when none hits.
      // Regression (a stranger's run, 2026-12-24): it went by the health the last whole pass had taken. A hit of 4 on a foe
      // with 1 health left counted 1, less than the 2 of the Headbutt behind it, and a carriage coupled this turn counted none.
      const all = ctx.s.turn.hits ?? ctx.port.hits({ lays: [], lever: "end" });
      const hits = (card: number): number => all[String(card)] ?? 0;
      return cards.reduce<number | undefined>((best, card) => (best === undefined || hits(card) > hits(best) ? card : best), undefined);
    }
    case "blocker": {
      // The back one of those tied, so the back car when none gained any, or when nobody kept what they did.
      const gained = (card: number): number => ctx.s.lastBlock?.[String(card)] ?? 0;
      return cards.reduce<number | undefined>((best, card) => (best === undefined || gained(card) >= gained(best) ? card : best), undefined);
    }
    case "beside":
      return metCars(ctx)[at(besideThen(ctx) ?? 0)];
    case "blue":
    case "white":
    case "yellow":
      return cards.find((card) => dataOfCard(ctx, card)?.data.paint === PAINTED[car]);
  }
}

/**
 * The flatcar a foe climbs onto: the one it names, or with none there, or another boarder on it, or one that can't be
 * boarded, the nearest coupled one it can (the one nearer the locomotive on a tie); with none at all, it waits aboard.
 * Regression: read on the train as it stood, "the carriage you coupled last" was another one once the foe before it had
 * knocked that one off, and it climbed onto a carriage that wore no brackets.
 */
export function boardsAt(ctx: TrainCtx, car: FoeCar, foe: number | null): number | null {
  const on = metCars(ctx);
  const cards = readAmong(ctx);
  const named = Math.max(0, cards.indexOf((car === "mine" ? undefined : cardMeant(ctx, car)) ?? -1));
  const free = (card: number | undefined): number | null => {
    const f = card === undefined ? null : flatcarOn(on, card);
    if (f === null || reaches(ctx, "safe", f)) return null;
    const boarder = ctx.s.boarders[at(f)];
    return boarder === undefined || boarder === foe ? f : null;
  };
  for (let d = 0; d < cards.length; d++) {
    const f = free(cards[named - d]) ?? free(cards[named + d]);
    if (f !== null) return f;
  }
  return null;
}
