// The carriages that start the next fight coupled (Carry On). A fight won writes them into the run (index.ts `closes`), and
// the next one starts with them on the train (`init`), before anything of it is told or drawn.
//
// - `ridesOn`: which cards, as the fight stands: the carriages a `carriesOn` names, but for one that is alight, and those a
//   card played has promised, whatever has become of them. Only a card she keeps: no Cinder, no boxcar, nothing made for
//   this fight or lent for it.
// - `standsOn`: where. Each at the place it stood on, or, where one of them can't, all of them from the front, in their
//   order, on the places there are. A boxcar's place is none, nor is the Berth's, whose own card couples there. What finds no
//   place goes into the draw pile, as any card does.
// - `rideOver`: they stand there as a fight starts. None activates as it does: the first pass comes to them.

import type { CardUid, EncSim, Game, RunState } from "../../../../packages/core/src/index.ts";
import type { Lay, TrainCtx, TrainRun, TrainState, Who } from "../types.ts";
import { at } from "../types.ts";
import { boltedHolds, boltedOf } from "./bolted.ts";
import { fightFlatcars } from "./carriages.ts";
import { caseDataOf } from "./data.ts";
import { held } from "./holds.ts";
import { ctxOf } from "./port.ts";
import { berthCards } from "./runstate.ts";
import { trainTuning } from "./tuning.ts";
import { carriages, flatcarOf } from "./who.ts";

/** The cards that stay with a carriage that carries on, of those `who` names from it. What is gone with the fight (a dead carriage, a copy) counts as none, so "the one ahead" is the next one she keeps; one that is alight stays with nobody. */
export function staysWith(ctx: TrainCtx, who: Who, from: { readonly flatcar: number; readonly card: number }): readonly number[] {
  const { s, port } = ctx;
  const cars = Object.fromEntries(Object.entries(s.cars).filter(([, uid]) => port.hers(uid)));
  return carriages({ ...ctx, s: { ...s, cars } }, who, from).map((f) => cars[at(f)]!).filter((uid) => s.alight[String(uid)] === undefined);
}

/** The cards that would start the next fight coupled were this one won now, front first, each with the place it stands on, or stood on as it was promised. */
export function ridesOn(es: EncSim, s: TrainState): readonly Lay[] {
  const ctx = ctxOf(es, s);
  const out = new Map<number, number>();
  for (const { rule, flatcar, card } of held(ctx, "carriesOn")) {
    if (flatcar === null || card === null) continue;
    for (const uid of [...(s.alight[String(card)] === undefined ? [card] : []), ...staysWith(ctx, rule.who, { flatcar, card })]) out.set(uid, flatcarOf(ctx, uid)!);
  }
  for (const l of s.fight.carried ?? []) out.set(l.card, flatcarOf(ctx, l.card) ?? l.flatcar);
  return [...out].flatMap(([card, flatcar]) => (ctx.port.hers(card) ? [{ card, flatcar }] : [])).sort((a, b) => a.flatcar - b.flatcar);
}

/** Where the cards that ride over stand in a fight of this train, `flatcars` of it with its last `boxcars` taken; those that find no place are not among them. */
export function standsOn(run: RunState, r: TrainRun, carried: readonly Lay[], flatcars: number, boxcars: number): readonly Lay[] {
  const berths = berthCards(run, r);
  const cards = carried.filter((l) => run.deck[l.card as CardUid] !== undefined && !berths.some((b) => b.card === l.card));
  const free = Array.from({ length: Math.max(0, flatcars - boxcars) }, (_, i) => i + 1).filter((f) => !berths.some((b) => b.flatcar === f));
  const theirs = new Set(cards.map((l) => l.flatcar));
  if (theirs.size === cards.length && cards.every((l) => free.includes(l.flatcar))) return cards;
  return cards.slice(0, free.length).map(({ card }, i) => ({ card, flatcar: free[i]! }));
}

/** A card that starts the next fight coupled, and whether it finds a place on the train as the run stands. */
export type Rides = Lay & { readonly stands: boolean };
function placed(game: Game, run: RunState, r: TrainRun, carried: readonly Lay[]): readonly Rides[] {
  if (carried.length === 0) return [];
  const bolted = boltedOf(game, run);
  const stand = standsOn(run, r, carried, fightFlatcars(trainTuning(game), r, bolted), boltedHolds(bolted, "boxcars", 0));
  const berths = berthCards(run, r).map((b) => b.card);
  return carried.map((l) => ({ ...l, stands: berths.includes(l.card) || stand.some((x) => x.card === l.card) }));
}

/** The cards that would start the next fight coupled were this one won now: what the page says of them before it is. */
export function ridesNext(es: EncSim, s: TrainState, r: TrainRun): readonly Rides[] {
  const home = caseDataOf(es.game, es.enc.caseId)?.bringsBackCar === true;
  return placed(es.game, es.run, home ? { ...r, backCar: "home" } : r, ridesOn(es, s));
}

/** The cards that start the next fight coupled, between fights: what the last one kept, of the cards she still has. */
export const ridesWith = (game: Game, run: RunState, r: TrainRun): readonly Rides[] => placed(game, run, r, (r.carried ?? []).filter((l) => run.deck[l.card as CardUid] !== undefined));

/** What rode over from the last fight stands on the train as this one starts. The cards leave the draw pile before the first draw (turn.ts `turnStarts`). */
export function rideOver(es: EncSim, s: TrainState, r: TrainRun, boxcars: number): void {
  const t = trainTuning(es.game);
  const here = (r.carried ?? []).filter((l) => es.enc.piles.unseen.includes(l.card as CardUid));
  for (const { card, flatcar } of standsOn(es.run, r, here, s.flatcars, boxcars)) {
    s.cars[at(flatcar)] = card;
    s.order.push(card);
    if (t.carHit === "hold") s.holds[at(flatcar)] = t.hold;
  }
}
