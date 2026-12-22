// The gods' offer between fights (synthesis 2.7; promises 24, 33, 47, 49): two blessings she does not hold at Act 1's
// stash, each Rest and the pump room; take any, two an act and eight a run; Walk on; moving on refuses; the session arm's
// handing back at a Rest. Unit `debt-hub`.
//
// - **Where** (`offerPlace`): Act 1's stash, the first fight's stop once it is won (its reward is the run's first
//   selection, and the offer stands beside the three parts: promise 33); every Rest; the pump room, Act 4's Rest. Never
//   at another stop, and never at the boss.
// - **What is shown** (`shownAt`): `shown` of the arm's twelve she does not hold, any god's in any act (LN632), drawn by
//   the act's map, the act and the stop, and at the pump room by the fights she has won too, since Act 4's map is one
//   road, the same in every run. The draw reads what the run's seed laid, never the seed itself, so a searching player's
//   public samples (which draw the seed again) are shown what the truth shows.
// - **Places** (`placesLeft`): two an act and eight a run (2026-12-19, LN612, the owner's number, built as given),
//   counted on the blessings she holds, by the act each was taken in, as the gods' screen draws them. A place emptied by
//   handing a blessing back can be filled again while its act lasts.
// - **The menu**: each blessing shown, not taken and with a place for it; Walk on (LN597); then, in the session arm at a
//   Rest or the pump room, each blessing still asleep that she brought there, to hand back with its debt (promise 47).
//   Walk on ends every act of the gods at that place, so a player that takes every offer it is shown walks on before it
//   would hand one back. Under `offer: "weighed"` the blessings and the hand-backs are listed best first by the weighing.
//   Moving on refuses what is left (LN594): the offer stands only at its place.
// - **`apply`**: a blessing taken opens its debt (LN262: every one costs her later). In the session arm it sleeps until
//   the debt goes; in the codex arm it works at once and costs its price at taking (core `lowerMostHealth`, the codex
//   arm's half of promise 49; the Rest's own service waits on ask T3-rest-service). Walk on ends the offer. A hand-back
//   takes the blessing and its debt away. An offer left open at another place is answered as it stood (`answerLeft`),
//   and the one she passed on the way to a fight as that fight closes (`answerPassed`, which `run.close` calls).
// - **`leave`**: the gods' offers are ones a player may leave (ask T3-hub-refuse): the run policy takes an act only where
//   `worth` is above 0 and the lookahead weighs each against leaving it. `worth(game, payload)` is given no run, so it
//   reads the worth the last menu listed for that payload, in this game (`WORTH`): the sim lists a board's acts and then
//   prices them, one board at a time. Ask T4-leave-worth-run asks core for the run.

import type { Game, HubActs, HubAt, HubOffer, MapState, MapStop, RngKey, RunState, Seed, Sim } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, caseAt, emitMech, lowerMostHealth, mapRulesOf, seed, shuffled, stopAt } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import type { Blessing, BlessingId, Debt, DebtRun, DebtTuning, Offer, OfferPlace } from "../types.ts";
import { DEBT, DEBT_EV } from "../types.ts";
import { blessingDef, blessingsOf } from "./blessings.ts";
import { said, toldAs } from "./observe.ts";
import { debtPrice, priceWords } from "./price.ts";
import { debtRunInit } from "./run.ts";
import { debtTuning } from "./tuning.ts";
import { weighBlessing, weighKeeping } from "./weigh.ts";

/** Walk on's payload; a blessing's is `take:<id>`, a hand-back's `back:<debt id>`. */
export const WALK_ON = "walk";
const TAKE = "take:";
const BACK = "back:";

/** The act whose one Rest is the pump room (2.10, LN614). */
export const PUMP_ACT = 4;

/** A run's debt state before anything is owed. */
const own = (game: Game, run: RunState, r: DebtRun | null): DebtRun => r ?? debtRunInit(game, run);

// ---- where -----------------------------------------------------------------------------------------------------------

/** The offer place a stop of this act's map is, or null: Act 1's stash once its fight is won, a Rest, or the pump room. */
function placeOf(game: Game, run: RunState, map: MapState, stop: MapStop): OfferPlace | null {
  const rules = mapRulesOf(game);
  if (rules === null || stop.kind === LAST_STOP) return null;
  const d = rules.kinds[stop.kind]?.does;
  if (d?.does === "rest" || (d?.does === "either" && d.of.includes("rest"))) return { at: Number(run.act) >= PUMP_ACT ? "pump" : "rest", stop: stop.id };
  const kase = caseAt(map, stop);
  if (run.act === game.content.acts[0].act && stop.row === 0 && kase !== null && run.closed.includes(kase)) return { at: "stash", stop: stop.id };
  return null;
}

/** Where the offer stands now, or null: Act 1's stash once its fight is won, a Rest, or the pump room. */
export function offerPlace(game: Game, run: RunState): OfferPlace | null {
  const map = run.map;
  if (map === undefined || map.act !== run.act) return null;
  const here = stopAt(map);
  return here === null ? null : placeOf(game, run, map, here);
}

/**
 * Whether the offer at a place stands on this screen: a Rest's and the pump room's on the board; the stash's beside the
 * run's first selection (its reward screen, `opening`) and on the board after it, never on another reward screen.
 */
export function standsOn(place: OfferPlace, at: HubAt | undefined): boolean {
  return place.at !== "stash" || at === undefined || at.screen === "board" || at.opening;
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

/** The blessings shown at a place: drawn by the act's map from the arm's twelve she does not hold, `shown` of them. */
export function shownAt(game: Game, run: RunState, r: DebtRun, place: OfferPlace): readonly BlessingId[] {
  if (run.map === undefined) throw new Error("debt/hub.ts: the gods offer nothing off the map");
  const t = debtTuning(game);
  const held = new Set(r.blessings.map((b) => b.id));
  const ids = blessingsOf(t.bargain, t).map((b) => b.id);
  return shuffled(godsSeed(run.map, run, place), godsKey(run, place), ids)
    .filter((id) => !held.has(id))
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
 * LN594): as it stood where she took an act there, or with nothing taken where she moved on without one (Act 1's stash
 * and a Rest after it both lie between its first fight and the next). `run.close` calls it, so a refusal by moving on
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

/** What a blessing costs as the offer says it: a debt to its god, with the feat that pays it and who comes until then (price.ts); in the codex arm its price at taking. */
function priceOf(game: Game, run: RunState, r: DebtRun, id: BlessingId): string {
  const t = debtTuning(game);
  const { god } = blessingDef(t.bargain, id, t);
  if (t.bargain === "codex") return `a debt to ${gods[god].name}, ${t.codex.priceHp} health and ${t.codex.priceMaxHp} most health`;
  return priceWords(game, debtPrice(game, god, Number(run.act), r.blessings.length, r.seen));
}

/** What it gives, in its words; in the session arm, once its debt is paid (promise 43). */
function givesOf(t: DebtTuning, id: BlessingId): string {
  const says = blessingDef(t.bargain, id, t).says;
  return t.bargain === "codex" ? says : `${says} It wakes when the debt is paid.`;
}

/** One listed act with what the run policy reads of it (`leave.worth`), in health a fight. */
type Listed = { readonly offer: HubOffer; readonly worth: number };

/** The hand-backs a place lists (session arm, at a Rest or the pump room): each blessing still asleep she brought there. */
function backsAt(t: DebtTuning, r: DebtRun, o: Offer): Blessing[] {
  if (t.bargain !== "session" || o.place.at === "stash") return [];
  return r.blessings.filter((b) => !b.awake && !o.taken.includes(b.id) && r.owed.some((d) => d.id === b.debt));
}

function menuOf(game: Game, run: RunState, r: DebtRun, o: Offer): Listed[] {
  if (o.ended) return [];
  const t = debtTuning(game);
  const held = new Set(r.blessings.map((b) => b.id));
  const left = placesLeft(game, run, r) > 0 ? o.shown.filter((id) => !o.taken.includes(id) && !held.has(id)) : [];
  const backs = backsAt(t, r, o);
  if (left.length === 0 && backs.length === 0) return [];
  const margin = t.weigh.margin;
  const takeWorth = (id: BlessingId): number => (t.offer === "always" ? 1 : t.offer === "never" ? -1 : weighBlessing(game, run, r, id) - margin);
  const backWorth = (b: Blessing): number => (t.offer === "weighed" ? -weighKeeping(game, run, r, b.debt) - margin : -1);
  const best = <T,>(xs: readonly T[], worth: (x: T) => number): { x: T; w: number }[] => {
    const ws = xs.map((x, i) => ({ x, w: worth(x), i }));
    return t.offer === "weighed" ? ws.sort((a, b) => b.w - a.w || a.i - b.i) : ws;
  };
  const takes: Listed[] = best(left, takeWorth).map(({ x, w }) => ({ offer: { payload: `${TAKE}${x}`, name: blessingDef(t.bargain, x, t).name, price: priceOf(game, run, r, x), gives: givesOf(t, x) }, worth: w }));
  // T5 r7 finding 13: "nothing owed" only while she owes nothing; with an older debt unpaid, walking on adds none.
  const walk: Listed = { offer: { payload: WALK_ON, name: "Walk on", price: o.taken.length > 0 ? "take no more" : r.owed.length > 0 ? "no new debt" : "nothing owed" }, worth: 0 };
  const handBacks: Listed[] = best(backs, backWorth).map(({ x, w }) => {
    const def = blessingDef(t.bargain, x.id, t);
    return { offer: { payload: `${BACK}${x.debt}`, name: `Hand back ${def.name}`, price: `you lose ${def.name}`, gives: `The debt to ${gods[def.god].name} goes with it.` }, worth: w };
  });
  return [...takes, walk, ...handBacks];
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

/** Takes a blessing: its debt opened, and in the codex arm its price paid. */
function take(sim: Sim, r: DebtRun, o: Offer, id: BlessingId): DebtRun {
  const t = debtTuning(sim.game);
  const run = sim.state.run;
  const def = blessingDef(t.bargain, id, t);
  const debtId = r.nextId;
  const codex = t.bargain === "codex";
  const blessing: Blessing = { id, god: def.god, act: Number(run.act), debt: debtId, awake: codex };
  const debt: Debt = { id: debtId, god: def.god, blessing: id, act: Number(run.act), from: o.place.at };
  const receipts = [...r.receipts];
  if (codex) {
    // Promise 49's built half: 6 health and 6 most health at taking, leaving her at least 1 health.
    const hp = Math.max(0, Math.min(t.codex.priceHp, run.hp - 1));
    if (hp > 0) {
      run.hp -= hp;
      sim.log.emit({ e: "hp", unit: { unit: "player" }, delta: -hp, after: run.hp, cause: "bleeding" });
    }
    const most = lowerMostHealth(sim, t.codex.priceMaxHp);
    receipts.push({ id: `price-${debtId}`, what: "price", debt: debtId, n: hp + most });
    emitMech(sim, DEBT, DEBT_EV.cut, most, () => `${def.name} costs you ${hp} health and ${most} most health.`);
  }
  const owed = r.owed.length + 1;
  emitMech(sim, DEBT, DEBT_EV.taken, owed, () => toldAs(said(`taken/${def.god}`)));
  return { ...r, blessings: [...r.blessings, blessing], owed: [...r.owed, debt], nextId: debtId + 1, offer: { ...o, taken: [...o.taken, id] }, receipts };
}

/** Hands a blessing still asleep back with its debt (session; promise 47). */
function handBack(sim: Sim, r: DebtRun, o: Offer, debtId: number): DebtRun {
  emitMech(sim, DEBT, DEBT_EV.handedBack, debtId);
  return {
    ...r,
    blessings: r.blessings.filter((b) => b.debt !== debtId),
    owed: r.owed.filter((d) => d.id !== debtId),
    offer: o,
    receipts: [...r.receipts, { id: `back-${debtId}`, what: "handedBack", debt: debtId, n: 0 }],
  };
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
      emitMech(sim, DEBT, DEBT_EV.refused, 1, () => toldAs(said(`refused/act-${run.act}`)));
      return record({ ...mine, offer: ended }, answered(Number(run.act), ended));
    }
    if (payload.startsWith(TAKE)) return take(sim, mine, o, payload.slice(TAKE.length) as BlessingId);
    return handBack(sim, mine, o, Number(payload.slice(BACK.length)));
  },
  leave: {
    worth: (game, payload) => WORTH.get(game)?.get(payload) ?? 0,
  },
};
