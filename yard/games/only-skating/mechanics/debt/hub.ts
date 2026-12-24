// The gods' offer between fights (synthesis 2.7; promises 24, 33): two blessings she does not hold at each act's stash, each
// Rest and the pump room; take any, two an act and eight a run; Walk on; moving on refuses. Unit `debt-hub`.
//
// - **Where** (`offerPlace`): an act's stash, on the map after its first fight is won, and in Act 1 after its second, so that
//   the run's first map asks one thing of her (promise 33); every Rest; the pump room, Act 4's Rest. Never at another stop,
//   and never at the boss.
// - **What is shown** (`shownAt`): `shown` of the twelve she does not hold, any god's in any act (LN632) and each from the
//   first act it is shown in (`BlessingDef.from`), drawn by
//   the act's map, the act and the stop, and at the pump room by the fights she has won too, since Act 4's map is one
//   road, the same in every run; there, where they take health (`healthFor`), none that gives health. The draw reads what the run's seed laid, never the seed itself, so a searching player's
//   public samples (which draw the seed again) are shown what the truth shows.
// - **Places** (`placesLeft`): two an act and eight a run (2026-12-19, LN612, the owner's number, built as given),
//   counted on the blessings she holds, by the act each was taken in, as the gods' screen draws them.
// - **The menu**: each blessing shown, not taken and with a place for it, then Walk on (LN597). Under `offer: "weighed"` the
//   blessings are listed best first by the weighing. Moving on refuses what is left (LN594): the offer stands only at its
//   place.
// - **`apply`**: a blessing taken works at once and is hers for good, and opens its debt (LN262: every one costs her later);
//   at the pump room, with no later left, it is paid in health there and then.
//   Walk on ends the offer. An offer left open at another place is answered as it stood (`answerLeft`), and the one she
//   passed on the way to a fight as that fight closes (`answerPassed`, which `run.close` calls).
// - **`leave`**: the gods' offers are ones a player may leave (ask T3-hub-refuse): the run policy takes an act only where
//   `worth` is above 0 and the lookahead weighs each against leaving it. `worth(game, payload)` is given no run, so it
//   reads the worth the last menu listed for that payload, in this game (`WORTH`): the sim lists a board's acts and then
//   prices them, one board at a time. Ask T4-leave-worth-run asks core for the run.

import type { Game, HubActs, HubAt, HubOffer, MapState, MapStop, RngKey, RunState, Seed, Sim } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, caseAt, emitMech, mapRulesOf, raiseMostHealth, seed, shuffled, stopAt } from "../../../../packages/core/src/index.ts";
import { FIRST_OFFER_SCENE } from "../../content/keys.ts";
import type { Blessing, BlessingId, Debt, DebtRun, Offer, OfferPlace } from "../types.ts";
import { DEBT, DEBT_EV } from "../types.ts";
import { godsMayShow } from "../line/boards.ts";
import { blessingDef, blessingNumbers, blessingsOf } from "./blessings.ts";
import { PUMP_ACT, giftPrice, giftWords, healthFor } from "./price.ts";
import { debtRunInit } from "./run.ts";
import { debtTuning } from "./tuning.ts";
import { weighBlessing } from "./weigh.ts";

/** Walk on's payload; a blessing's is `take:<id>`. */
export const WALK_ON = "walk";
const TAKE = "take:";

/** A run's debt state before anything is owed. */
const own = (game: Game, run: RunState, r: DebtRun | null): DebtRun => r ?? debtRunInit(game, run);

// ---- where -----------------------------------------------------------------------------------------------------------

/** How many fights of an act are won when the gods come with its first offer. */
const wonFirst = (act: number): number => (act === 1 ? 2 : 1);

/**
 * The offer place a stop of this act's map is, or null: an act's stash (the fight that is its `wonFirst`), a Rest, or the pump room.
 * Every act's, since 2026-12-23: a fresh player out to take every gift walked past the Rests of Act 2, was offered none in
 * it and kept looking for Velvet.
 */
function placeOf(game: Game, run: RunState, map: MapState, stop: MapStop): OfferPlace | null {
  const rules = mapRulesOf(game);
  if (rules === null || stop.kind === LAST_STOP) return null;
  const d = rules.kinds[stop.kind]?.does;
  if (d?.does === "rest" || (d?.does === "either" && d.of.includes("rest"))) return { at: Number(run.act) >= PUMP_ACT ? "pump" : "rest", stop: stop.id };
  if (Number(run.act) >= PUMP_ACT) return null;
  const won = map.taken.filter((id) => {
    const kase = caseAt(map, map.stops.find((x) => x.id === id)!);
    return kase !== null && run.closed.includes(kase);
  });
  return won[wonFirst(Number(run.act)) - 1] === stop.id ? { at: "stash", stop: stop.id } : null;
}

/** Where the offer stands now, or null (`placeOf`). */
export function offerPlace(game: Game, run: RunState): OfferPlace | null {
  const map = run.map;
  if (map === undefined || map.act !== run.act) return null;
  const here = stopAt(map);
  return here === null ? null : placeOf(game, run, map, here);
}

/** Whether the offer at a place stands on this screen: a Rest's and the pump room's on their own, the stash's on the map alone. */
export function standsOn(place: OfferPlace, at: HubAt | undefined): boolean {
  return place.at !== "stash" || at === undefined || at.screen === "board";
}

// ---- what is shown ---------------------------------------------------------------------------------------------------------

/** The gods' stream at a place, by the act and the stop (rule 129: a stream of its own). It stays `gods/...` (ask T7-story-ids: renaming it moves every seed). */
const godsKey = (run: RunState, place: OfferPlace): RngKey => `gods/a${run.act}/${place.stop}` as RngKey;

/** The seed the gods draw by at a place: a hash of the act's map, every stop's place, kind and fight, as the run's seed laid them; at the pump room, of the fights won on the way there too. */
function godsSeed(map: MapState, run: RunState, place: OfferPlace): Seed {
  let h = 0x811c9dc5;
  const read = (text: string): void => {
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  };
  for (const s of map.stops) read(`${s.id}:${s.kind}:${s.case ?? ""};`);
  if (place.at === "pump") for (const won of run.closed) read(`${won};`);
  return seed(h);
}

/** The blessings shown at a place: drawn by the act's map from those of the act she does not hold, `shown` of them; never health for health. */
export function shownAt(game: Game, run: RunState, r: DebtRun, place: OfferPlace): readonly BlessingId[] {
  if (run.map === undefined) throw new Error("debt/hub.ts: the gods offer nothing off the map");
  const t = debtTuning(game);
  const held = new Set(r.blessings.map((b) => b.id));
  const forHealth = healthFor(t, Number(run.act), r.blessings) !== null;
  const from = new Map(blessingsOf(t).filter((b) => !(forHealth && blessingNumbers(b.id, t)["maxHp"] !== undefined)).map((b) => [b.id, b.from]));
  return shuffled(godsSeed(run.map, run, place), godsKey(run, place), [...from.keys()])
    .filter((id) => from.get(id)! <= Number(run.act) && !held.has(id) && godsMayShow(game, id))
    .slice(0, t.shown);
}

/** The places she has left now: two an act less the blessings she holds from this act, and eight a run less all she holds. */
export function placesLeft(game: Game, run: RunState, r: DebtRun): number {
  const t = debtTuning(game);
  const thisAct = r.blessings.filter((b) => b.act === Number(run.act)).length;
  return Math.max(0, Math.min(t.perAct - thisAct, t.perRun - r.blessings.length));
}

const samePlace = (a: OfferPlace, b: OfferPlace): boolean => a.at === b.at && a.stop === b.stop;

/** The offer under way at a place: the one the run holds there, or a fresh one. */
function offerAt(game: Game, run: RunState, r: DebtRun, place: OfferPlace): Offer {
  if (r.offer !== null && samePlace(r.offer.place, place)) return r.offer;
  return { place, shown: shownAt(game, run, r, place), taken: [], ended: false };
}

/**
 * An offer's answer as the measures keep it (LN322, LN323: refusals by act and place), with the stop it stood at, so each
 * place is answered once. `stop` is not in the contract's record yet (asked of the integrator); it is carried as data.
 */
export type Answer = DebtRun["offers"][number];

function record(r: DebtRun, a: Answer): DebtRun {
  return { ...r, offers: [...r.offers, a] };
}

const answered = (act: number, o: Offer): Answer => ({ act, at: o.place.at, stop: o.place.stop, shown: o.shown.length, taken: o.taken.length });

/** Whether the place has been answered in this act. */
const isAnswered = (r: DebtRun, act: number, place: OfferPlace): boolean => r.offers.some((o) => o.act === act && o.at === place.at && (o as Partial<Answer>).stop === place.stop);

/** The run's debt state with an offer left open answered as it stood: moving on refuses what was not taken (LN594). */
export function answerLeft(r: DebtRun, act: number): DebtRun {
  if (r.offer === null) return r;
  const o = r.offer;
  const rest: DebtRun = { ...r, offer: null };
  return o.ended || isAnswered(r, act, o.place) ? rest : record(rest, answered(act, o));
}

/**
 * The run's debt state as a fight closes, with every offer she passed since her last fight answered once (LN322,
 * LN594): as it stood where she took an act there, or with nothing taken where she moved on without one (an act's stash
 * and a Rest after it both lie between two fights). `run.close` calls it, so a refusal by moving on
 * is counted as Walk on is.
 */
export function answerPassed(game: Game, run: RunState, r: DebtRun): DebtRun {
  const map = run.map;
  const act = Number(run.act);
  const rules = mapRulesOf(game);
  if (map === undefined || map.act !== run.act || rules === null) return answerLeft(r, act);
  const byId = new Map(map.stops.map((s) => [s.id, s]));
  const passed: OfferPlace[] = [];
  for (let i = map.taken.length - 2; i >= 0; i--) {
    const stop = byId.get(map.taken[i]!);
    if (stop === undefined) break;
    const place = placeOf(game, run, map, stop);
    if (place !== null) passed.unshift(place);
    if (rules.kinds[stop.kind]?.does.does === "fight") break;
  }
  let out = r;
  for (const place of passed) {
    if (isAnswered(out, act, place)) continue;
    if (out.offer !== null && samePlace(out.offer.place, place)) {
      out = answerLeft(out, act);
      continue;
    }
    const shown = placesLeft(game, run, out) > 0 ? shownAt(game, run, out, place).length : 0;
    if (shown > 0) out = record(out, { act, at: place.at, stop: place.stop, shown, taken: 0 });
  }
  return answerLeft(out, act);
}

// ---- the menu --------------------------------------------------------------------------------------------------------------

/** What a blessing costs as the offer says it: a debt to its god, with the feat that pays it and who comes until then, or health now (price.ts). */
const priceOf = (game: Game, run: RunState, r: DebtRun, id: BlessingId): string => giftWords(giftPrice(game, blessingDef(id).god, Number(run.act), r.blessings, r.seen));

/** One listed act with what the run policy reads of it (`leave.worth`), in health a fight. */
type Listed = { readonly offer: HubOffer; readonly worth: number };

function menuOf(game: Game, run: RunState, r: DebtRun, o: Offer): Listed[] {
  if (o.ended) return [];
  const t = debtTuning(game);
  const held = new Set(r.blessings.map((b) => b.id));
  const canPay = run.hp > (healthFor(t, Number(run.act), r.blessings) ?? 0);
  const left = canPay && placesLeft(game, run, r) > 0 ? o.shown.filter((id) => !o.taken.includes(id) && !held.has(id)) : [];
  if (left.length === 0) return [];
  const worth = (id: BlessingId): number => (t.offer === "always" ? 1 : t.offer === "never" ? -1 : weighBlessing(game, run, r, id) - t.weigh.margin);
  const takes = left.map((id, i) => {
    const def = blessingDef(id, t);
    return { offer: { payload: `${TAKE}${id}`, name: def.name, price: priceOf(game, run, r, id), gives: def.says }, worth: worth(id), i };
  });
  if (t.offer === "weighed") takes.sort((a, b) => b.worth - a.worth || a.i - b.i);
  // T5 r7 finding 13: "nothing owed" only while she owes nothing; with an older debt unpaid, walking on adds none.
  const walk: Listed = { offer: { payload: WALK_ON, name: "Walk on", price: o.taken.length > 0 ? "take no more" : r.owed.length > 0 ? "no new debt" : "nothing owed" }, worth: 0 };
  return [...takes.map(({ offer, worth: w }) => ({ offer, worth: w })), walk];
}

/** The worth each payload of the last menu listed, by game (`leave.worth`; ask T4-leave-worth-run). */
const WORTH = new WeakMap<Game, ReadonlyMap<string, number>>();

/** The acts listed now, best first. */
function listed(game: Game, run: RunState, r: DebtRun | null, at?: HubAt): Listed[] {
  const place = offerPlace(game, run);
  if (place === null || !standsOn(place, at)) return [];
  const mine = own(game, run, r);
  return menuOf(game, run, mine, offerAt(game, run, mine, place));
}

// ---- apply ------------------------------------------------------------------------------------------------------------------

/** Takes a blessing: hers and working from now, its debt opened or its health paid. Regrowth's most health comes with it. */
function take(sim: Sim, r: DebtRun, o: Offer, id: BlessingId): DebtRun {
  const t = debtTuning(sim.game);
  const { run } = sim.state;
  const act = Number(run.act);
  const { god } = blessingDef(id, t);
  const offer: Offer = { ...o, taken: [...o.taken, id] };
  const hp = healthFor(t, act, r.blessings);
  if (hp !== null) {
    run.hp -= hp;
    sim.log.emit({ e: "hp", unit: { unit: "player" }, delta: -hp, after: run.hp, cause: "bleeding" });
    emitMech(sim, DEBT, DEBT_EV.taken, 0);
    return { ...r, blessings: [...r.blessings, { id, god, act, debt: 0 }], offer };
  }
  const blessing: Blessing = { id, god, act, debt: r.nextId };
  const debt: Debt = { id: r.nextId, god, blessing: id, act, from: o.place.at };
  if (id === "regrowth") raiseMostHealth(sim, t.blessings.regrowth?.["maxHp"] ?? 0);
  emitMech(sim, DEBT, DEBT_EV.taken, r.owed.length + 1);
  return { ...r, blessings: [...r.blessings, blessing], owed: [...r.owed, debt], nextId: r.nextId + 1, offer };
}

export const debtHub: HubActs<DebtRun> = {
  menu: (game, run, r, at) => {
    const xs = listed(game, run, r, at);
    if (xs.length > 0) WORTH.set(game, new Map(xs.map((x) => [x.offer.payload, x.worth])));
    return xs.map((x) => x.offer);
  },
  apply: (sim, r, payload) => {
    const { game } = sim;
    const run = sim.state.run;
    const place = offerPlace(game, run);
    if (place === null) throw new Error(`the gods offer nothing here (${payload})`);
    if (!listed(game, run, r).some((x) => x.offer.payload === payload)) throw new Error(`the gods' offer lists no ${payload}`);
    // An offer left open at another place was refused by moving on.
    const before = own(game, run, r);
    const mine = before.offer !== null && !samePlace(before.offer.place, place) ? answerLeft(before, Number(run.act)) : before;
    const o = offerAt(game, run, mine, place);
    if (payload === WALK_ON) {
      const ended: Offer = { ...o, ended: true };
      emitMech(sim, DEBT, DEBT_EV.refused, 1);
      return record({ ...mine, offer: ended }, answered(Number(run.act), ended));
    }
    return take(sim, mine, o, payload.slice(TAKE.length) as BlessingId);
  },
  opens: (game, run, r) => {
    const place = offerPlace(game, run);
    if (place === null || Number(run.act) !== 1 || listed(game, run, r).length === 0) return [];
    // A Rest's offer opens as she comes to it, a stash's on the map, the day after its fight.
    const map = run.map!;
    const opensNow = run.day === stopAt(map)!.row + (place.at === "stash" ? 2 : 1);
    const first = map.taken.slice(0, -1).every((id) => placeOf(game, run, map, map.stops.find((s) => s.id === id)!) === null);
    return opensNow && first ? [FIRST_OFFER_SCENE] : [];
  },
  leave: {
    worth: (game, payload) => WORTH.get(game)?.get(payload) ?? 0,
  },
};
