// The train in the run: `run.mech.train` (types.ts `TrainRun`), its acts between fights, and the train's acts at the
// chart's stops and in its row scenes (content/map.ts; core `StopDoes` mech and `RowScene.does`).
//
// - `trainRunInit`: `startFlatcars` flatcars, the back car home, no Berth (a Berth fitting the run already holds, as a
//   run that starts with relics does, is listed with no card).
// - `trainRunClose` (the module's `run.close`): the flatcars carried as they were; the back car home once the case that
//   closes is the Hangman Express's (`CaseData.bringsBackCar`; promise 23); a Berth fitting gained since (the run's
//   relics) is listed with no card. Under fork F6's `run` and `flatcar` arms, the cards the hook still held as the
//   engine fell are lost for the run (core `loseForRun`, once the fight has closed; LN360), and under `flatcar` a
//   flatcar goes with each.
// - `fightFlatcars`: the flatcars a fight starts with: the run's, less one while the back car is taken (under
//   `backCar: "short"`), and what the fittings add or take (`moreCars`, `boxcars`).
// - `trainCarried` (the module's `run.carried`): "train: 5 flatcars", "train: 4 flatcars, the back car taken": the
//   flatcars a fight starts with, before the fittings; in a fight, the flatcars the train has in it; then each Berth's
//   card, "; Berth 2: Steam Hammer".
// - `pickUp` (promise 22): one more flatcar, to `cap`; at the cap, `pickUpAtCap` scrip instead.
// - `takeBackCar` (promise 23): the scene The Back Car takes it, under `backCar: "short"`.
// - `offerPrice` (promise 24): The Offer pays the shop's price for the card's rarity (`economy.cardPrice`); a starter
//   is priced as a common, the shop's cheapest. `takeOffer`: the card left on the siding is gone for the run (core
//   `dropFromRun`, logged `cardRemoved` as the Fence's removal is; LN360) and its price is paid (logged `gold`); a junk
//   card, one its definition keeps, or one the shop's removal would not take (the deck's last attack) is not offered
//   (`offerable`).
// - `trainHub` (the module's `hub`), by where it is listed (core `HubAt`):
//   - on the board or a reward screen, the Berths: while a Berth fitting has no card, one offer for each card of the
//     deck that is not junk, "Berth on flatcar 2: Steam Hammer", best first by rarity then name; nothing once each
//     Berth has its card. A Berth's card that has left the deck (removed, sold, lost) leaves the Berth with no card;
//   - at a Pick-up stop (`TRAIN_ACTS.pickUp`), its one act, forced, so the stop takes it as it is entered: the riders
//     climb aboard with a flatcar, or at the cap pay their scrip;
//   - at The Offer (`TRAIN_ACTS.offer`), one offer for each card the siding takes, one of each name and tier, each with
//     its price; the player may leave them all and travel on;
//   - on the board while Buck holds out his cards (`TrainRun.gift`), those three and leaving them, each an act the game
//     gives (core `HubOffer.forced`), so the board waits for the answer and nothing else is offered beside it;
//   - in a row scene, its act: at The First Switch Buck climbs aboard (`TRAIN_ACTS.buck`: a Pick-up, and his three cards
//     held out); at The Back Car the back car is taken.
//   `apply` takes each payload: `berth_<n>:<uid>`, `pick-up`, `offer:<uid>`, `buck`, `buck:<card key>`, `buck:pass`,
//   `back-car`. `says` is what a Pick-up stop or The Offer holds, as the chart says it before the stop is chosen.
//
// Buck comes before the first fight, and the card taken is in that fight's first hand (`TrainRun.brought`; index.ts
// `init`), so the first thing a run lays is a carriage worth keeping. His three are commons, each of them a carriage that
// does its work with no other card beside it: one that hits, one that grows or goes off, one that feeds or guards, each by
// the run's seed. None is a card that waits for a partner: a Coal Shovel with nothing to spend its Heat, or a Steam Hammer
// with none to spend, is an empty carriage in a deck of Headbutts and Braces. Leaving them pays nothing.

import type { CardId, CardUid, EncSim, Game, HubActs, HubAt, HubOffer, Rarity, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { cardDef, cardLabel, createCard, deckCards, dropFromRun, emitMech, foundTier, gainPlace, loseForRun, moneyWord, removableAt, rngKeys, rollBelow, tierMark, wordsOf } from "../../../../packages/core/src/index.ts";
import type { Bolted, TrainRun, TrainState, TrainTuning } from "../types.ts";
import { TRAIN } from "../types.ts";
import type { CardKey, FittingKey } from "../../content/keys.ts";
import { BERTHS, card } from "../../content/keys.ts";
import { boltedHolds } from "./bolted.ts";
import { caseDataOf } from "./data.ts";
import { trainTuning } from "./tuning.ts";
import { berthOffer, offerOffer, offerSays, pickUpOffer, pickUpSays } from "./offers.ts";
import { trainTell } from "./tells.ts";
import { cardWords } from "./words.ts";

/** The train's acts at the chart's stops and in its row scenes, by name (content/map.ts; core `StopDoes` mech, `RowScene.does`). */
export const TRAIN_ACTS = { pickUp: "pick-up", offer: "offer", backCar: "back-car", buck: "buck" } as const;

/** The commons Buck may hold out at the first switch, one from each row: what hits, what grows or goes off, what feeds or guards. */
export const BUCKS_CARDS: readonly (readonly CardKey[])[] = [["trip_hammer", "rivet_gun"], ["cowhand", "powder_car"], ["mail_car", "hot_box", "cowcatcher"]];

/** The Berth fittings in flatcar order. */
const BERTH_KEYS = (Object.keys(BERTHS) as FittingKey[]).sort((a, b) => BERTHS[a]! - BERTHS[b]!);

/** The Berths the run holds, each with the card it had where that card is still in the deck. */
function berthsHeld(run: RunState, had: Readonly<Record<string, number | null>>): Record<string, number | null> {
  const out: Record<string, number | null> = {};
  for (const key of BERTH_KEYS) {
    if (!run.relics.includes(key as never)) continue;
    const uid = had[key] ?? null;
    out[key] = uid !== null && run.deck[uid as CardUid] !== undefined ? uid : null;
  }
  return out;
}

/** A Berth's card and flatcar, for each Berth the run holds that has a card in the deck, in flatcar order. */
export function berthCards(run: RunState, r: TrainRun | null): readonly { readonly card: number; readonly flatcar: number }[] {
  if (r === null) return [];
  const held = berthsHeld(run, r.berths);
  return BERTH_KEYS.flatMap((key) => {
    const card = held[key];
    return card === undefined || card === null ? [] : [{ card, flatcar: BERTHS[key]! }];
  });
}

export function trainRunInit(game: Game, run: RunState): TrainRun {
  return { flatcars: trainTuning(game).startFlatcars, backCar: "home", berths: berthsHeld(run, {}) };
}

export function trainRunClose(es: EncSim, s: TrainState | null, r: TrainRun): TrainRun {
  const t = trainTuning(es.game);
  const won = es.enc.outcome === "victory";
  let flatcars = r.flatcars;
  if (won && s !== null && t.hook !== "fight") {
    for (const uid of s.hook) {
      if (es.run.deck[uid as CardUid] === undefined) continue;
      loseForRun(es, uid as CardUid);
      if (t.hook === "flatcar") flatcars = Math.max(1, flatcars - 1);
    }
  }
  const home = won && caseDataOf(es.game, es.enc.caseId)?.bringsBackCar === true;
  // The card Buck brought was for this fight's first hand (index.ts `init`).
  const { brought: _brought, ...kept } = r;
  return { ...kept, flatcars, backCar: home ? "home" : r.backCar, berths: berthsHeld(es.run, r.berths), ...(r.owed === undefined ? {} : { owed: lessOwed(r.owed) }) };
}

/** What the run still owes, or is owed, after one fight more. */
const lessOwed = (owed: Readonly<Record<string, number>>): Record<string, number> => Object.fromEntries(Object.entries(owed).flatMap(([key, fights]) => (fights > 1 ? [[key, fights - 1]] : [])));

/** A Pick-up taken (promise 22): a flatcar, or at the cap its riders' scrip, told either way. */
function pickUpNow(sim: Sim, t: TrainTuning, r: TrainRun): TrainRun {
  const p = pickUp(t, r);
  const run = sim.state.run;
  if (p.scrip > 0) {
    run.gold += p.scrip;
    sim.log.emit({ e: "gold", delta: p.scrip, after: run.gold });
  }
  emitMech(sim, TRAIN, "pickUp", p.r.flatcars, () => trainTell({ by: TRAIN, ev: "pickUp", n: p.scrip > 0 ? 0 : p.r.flatcars }, wordsOf(sim.game)) ?? "");
  return p.r;
}

/** Whether the train runs a flatcar short now: the back car taken, under `backCar: "short"`. */
const short = (t: TrainTuning, r: TrainRun): boolean => r.backCar === "taken" && t.backCar === "short";

export function fightFlatcars(t: TrainTuning, r: TrainRun, bolted: readonly Bolted[]): number {
  return Math.max(1, r.flatcars - (short(t, r) ? 1 : 0) + boltedHolds(bolted, "moreCars", 0) + boltedHolds(bolted, "boxcars", 0));
}

export function trainCarried(game: Game, r: TrainRun | null, fight: TrainState | null = null, run: RunState | null = null): string | null {
  if (r === null) return null;
  const taken = short(trainTuning(game), r);
  // In a fight, the train it has: Long Siding's flatcars and the hook's take counted (T5 r1 finding 13: "train: 3
  // flatcars" stood beside Long Siding's five).
  const n = fight?.flatcars ?? r.flatcars - (taken ? 1 : 0);
  // Each Berth's card, by name, once chosen (T5 r1 finding 13: it was named nowhere after the choice).
  const berths = run === null ? [] : berthCards(run, r).map((b) => `Berth ${b.flatcar}: ${berthLabel(game, run, b.card as CardUid)}`);
  return `train: ${n} carriage${n === 1 ? "" : "s"}${taken ? ", the back carriage taken" : ""}${berths.length === 0 ? "" : `; ${berths.join(", ")}`}`;
}

/** A Berth's card as the screens name it, at its tier. */
function berthLabel(game: Game, run: RunState, uid: CardUid): string {
  const c = run.deck[uid]!;
  const def = cardDef(game.content, c.card);
  return cardLabel({ name: def.name, tierMark: tierMark(game, def, c.tier) });
}

export function pickUp(t: TrainTuning, r: TrainRun): { readonly r: TrainRun; readonly scrip: number } {
  return r.flatcars < t.cap ? { r: { ...r, flatcars: r.flatcars + 1 }, scrip: 0 } : { r, scrip: t.pickUpAtCap };
}

export function takeBackCar(t: TrainTuning, r: TrainRun): TrainRun {
  return t.backCar === "short" ? { ...r, backCar: "taken" } : r;
}

export function offerPrice(game: Game, card: CardId): number {
  const def = cardDef(game.content, card);
  const prices = game.content.economy.cardPrice;
  switch (def.rarity) {
    case "common":
    case "uncommon":
    case "rare":
      return prices[def.rarity];
    case "starter":
      return prices.common;
    case "special":
      return 0;
  }
}

/**
 * Whether The Offer may take this card: one of the run's deck that is not junk, that its definition does not keep, and
 * that the shop's removal would take (core `removableAt`, rule 135: never the deck's last attack). A1 fixer (verifier
 * finding 4): on a deck of one Headbutt and four Braces The Offer bought the Headbutt the removal refuses, and left a
 * deck with no attack.
 */
export function offerable(game: Game, run: RunState, uid: CardUid): boolean {
  const c = run.deck[uid];
  if (c === undefined) return false;
  const def = cardDef(game.content, c.card);
  if (def.type === "junk" || def.kept === true) return false;
  const deck = deckCards(run);
  return removableAt(game, deck)[deck.findIndex((d) => d.uid === uid)] === true;
}

/** The Offer taken: the card is gone for the run and its price paid in the run's money. Returns the price. */
export function takeOffer(sim: Sim, uid: CardUid): number {
  const run = sim.state.run;
  if (!offerable(sim.game, run, uid)) throw new Error(`The Offer takes no card ${uid}: it is not a card of the deck the siding takes`);
  const price = offerPrice(sim.game, run.deck[uid]!.card);
  dropFromRun(sim, uid);
  if (price > 0) {
    run.gold += price;
    sim.log.emit({ e: "gold", delta: price, after: run.gold });
  }
  return price;
}

/** Best first: rare, uncommon, common, starter. */
const RANK: Readonly<Record<Rarity, number>> = { rare: 0, uncommon: 1, common: 2, starter: 3, special: 4 };

/** A Berth payload: its fitting and the card, "berth_2:14". */
const berthPayload = /^(berth_[0-9]+):([1-9][0-9]*)$/;

/** The first Berth the run holds with no card, or null. */
function openBerth(run: RunState, r: TrainRun | null): FittingKey | null {
  const held = berthsHeld(run, r?.berths ?? {});
  return BERTH_KEYS.find((key) => held[key] === null) ?? null;
}

/** Whether a Berth may take this card: a card of the deck that is not junk and no Berth holds. */
function berthable(game: Game, run: RunState, r: TrainRun | null, uid: CardUid): boolean {
  const c = run.deck[uid];
  if (c === undefined || cardDef(game.content, c.card).type === "junk") return false;
  return !Object.values(berthsHeld(run, r?.berths ?? {})).includes(uid);
}

/** The cards a Berth may take now, one of each name and tier, best first. */
function berthChoices(game: Game, run: RunState, r: TrainRun | null): readonly { readonly uid: CardUid; readonly label: string }[] {
  const seen = new Set<string>();
  const out: { uid: CardUid; label: string; rank: number }[] = [];
  for (const c of deckCards(run)) {
    if (!berthable(game, run, r, c.uid)) continue;
    const def = cardDef(game.content, c.card);
    const label = cardLabel({ name: def.name, tierMark: tierMark(game, def, c.tier) });
    if (seen.has(label)) continue;
    seen.add(label);
    out.push({ uid: c.uid, label, rank: RANK[def.rarity] });
  }
  return out.sort((a, b) => a.rank - b.rank || a.label.localeCompare(b.label) || a.uid - b.uid);
}

/** The cards The Offer takes now, one of each name and tier, best first, each with its label and price. */
function offerChoices(game: Game, run: RunState): readonly { readonly uid: CardUid; readonly label: string; readonly price: number }[] {
  const seen = new Set<string>();
  const out: { uid: CardUid; label: string; price: number; rank: number }[] = [];
  for (const c of deckCards(run)) {
    if (!offerable(game, run, c.uid)) continue;
    const def = cardDef(game.content, c.card);
    const label = cardLabel({ name: def.name, tierMark: tierMark(game, def, c.tier) });
    if (seen.has(label)) continue;
    seen.add(label);
    out.push({ uid: c.uid, label, price: offerPrice(game, c.card), rank: RANK[def.rarity] });
  }
  return out.sort((a, b) => a.rank - b.rank || a.label.localeCompare(b.label) || a.uid - b.uid);
}

/** The Berths' offers: while a Berth has no card, each card it may take, on its flatcar. */
function berthOffers(game: Game, run: RunState, r: TrainRun | null): readonly HubOffer[] {
  const key = openBerth(run, r);
  if (key === null) return [];
  return berthChoices(game, run, r).map((c) => ({ payload: `${key}:${c.uid}`, ...berthOffer(BERTHS[key]!, c.label) }));
}

/** Buck's three cards this run, one from each row of `BUCKS_CARDS`. */
const bucksThree = (run: RunState): CardKey[] => BUCKS_CARDS.map((row, i) => row[rollBelow(run.seed, rngKeys.event(run.act, "a1-switch", TRAIN_ACTS.buck), i, row.length)]!);

/** Leaving Buck's cards by the switch. */
const LEFT = "pass";
/** Buck's payload: the card taken, "buck:coal_shovel", or `LEFT`. */
const buckPayload = /^buck:([a-z_]+)$/;

/** What Buck holds out: each of his cards with its words, then leaving them. */
function buckOffers(game: Game, gift: readonly string[]): readonly HubOffer[] {
  const tier = foundTier(game);
  const cards = gift.map((key): HubOffer => {
    const def = cardDef(game.content, card(key as CardKey));
    const words = cardWords(game, def, tier);
    return { payload: `${TRAIN_ACTS.buck}:${key}`, name: `Take ${cardLabel({ name: def.name, tierMark: tierMark(game, def, tier) })}`, price: "free", ...(words === null ? {} : { gives: words }), forced: true };
  });
  return [...cards, { payload: `${TRAIN_ACTS.buck}:${LEFT}`, name: "Leave it by the switch", price: "free", forced: true }];
}

/** Buck's cards answered: the one taken joins the deck and will be in the next fight's first hand, and none is held out any more. */
function answerBuck(sim: Sim, r: TrainRun, key: string): TrainRun {
  const { gift = [], ...rest } = r;
  if (key === LEFT) return rest;
  if (!gift.includes(key)) throw new Error(`Buck holds out no ${key}`);
  const def = card(key as CardKey);
  const tier = foundTier(sim.game);
  const uid = createCard(sim.state.run, def, tier, "run", gainPlace(sim.state));
  sim.log.emit({ e: "cardGained", card: uid, def, tier, lifetime: "run" });
  return { ...rest, brought: uid };
}

/** Whether a Pick-up now would find the train at its cap. */
const atCap = (game: Game, run: RunState, r: TrainRun | null): boolean => (r ?? trainRunInit(game, run)).flatcars >= trainTuning(game).cap;

/** An Offer payload: the card left on the siding, "offer:14". */
const offerPayload = /^offer:([1-9][0-9]*)$/;

/** What the train lists at a stop of its act: a Pick-up's one act, forced; The Offer's cards, each with its price. */
function stopOffers(game: Game, run: RunState, r: TrainRun | null, act: string): readonly HubOffer[] {
  const money = moneyWord(wordsOf(game));
  if (act === TRAIN_ACTS.pickUp) return [{ payload: TRAIN_ACTS.pickUp, ...pickUpOffer(atCap(game, run, r), trainTuning(game).pickUpAtCap, money), forced: true }];
  if (act === TRAIN_ACTS.offer) return offerChoices(game, run).map((c) => ({ payload: `offer:${c.uid}`, ...offerOffer(c.label, c.price, money) }));
  return [];
}

/**
 * What an offer is worth to the sim's players (core `HubActs.leave`), in health a fight, as a relic's worth is priced:
 * a Berth's card is taken (1), as it was while the train's offers were all to be taken; a Pick-up's flatcar is room for
 * one more car, about a car's fires a fight (`PICK_UP_WORTH`), which the route planner weighs a Pick-up stop by (the stop
 * takes it whatever it is worth); The Offer's card, a card of the deck traded for scrip, is left to the lookahead's
 * rollouts (0), so the cheap policy leaves it; Buck's cards are taken (1) and leaving them is worth nothing.
 */
function offerWorth(_game: Game, payload: string): number {
  if (payload.startsWith("berth_")) return 1;
  if (buckPayload.test(payload)) return payload === `${TRAIN_ACTS.buck}:${LEFT}` ? 0 : 1;
  return payload === TRAIN_ACTS.pickUp ? PICK_UP_WORTH : 0;
}

/** A flatcar's worth a fight to the route planner, in health: a car's two or three fires a fight, some of them landing before a foe's hit would. */
const PICK_UP_WORTH = 2;

export const trainHub: HubActs<TrainRun> = {
  menu: (game, run, r, at?: HubAt): readonly HubOffer[] => {
    if (at?.screen === "stop") return stopOffers(game, run, r, at.act);
    if (r?.gift !== undefined && (at === undefined || at.screen === "board")) return buckOffers(game, r.gift);
    return berthOffers(game, run, r);
  },
  apply: (sim, r, payload) => {
    const run = sim.state.run;
    const t = trainTuning(sim.game);
    const base = r ?? trainRunInit(sim.game, run);
    if (payload === TRAIN_ACTS.pickUp) return pickUpNow(sim, t, base);
    if (payload === TRAIN_ACTS.backCar) return takeBackCar(t, base);
    if (payload === TRAIN_ACTS.buck) return { ...pickUpNow(sim, t, base), gift: bucksThree(run) };
    const buck = buckPayload.exec(payload);
    if (buck !== null && base.gift !== undefined) return answerBuck(sim, base, buck[1]!);
    const offer = offerPayload.exec(payload);
    if (offer !== null) {
      takeOffer(sim, Number(offer[1]) as CardUid);
      return { ...base, berths: berthsHeld(run, base.berths) };
    }
    const m = berthPayload.exec(payload);
    const key = m?.[1] as FittingKey | undefined;
    const uid = Number(m?.[2]) as CardUid;
    if (key === undefined || openBerth(run, r) !== key || !berthable(sim.game, run, r, uid)) throw new Error(`the train takes no act ${JSON.stringify(payload)} now`);
    return { ...base, berths: { ...berthsHeld(run, base.berths), [key]: uid } };
  },
  leave: { worth: offerWorth },
  says: (game, run, r, act) => {
    if (act === TRAIN_ACTS.pickUp) return pickUpSays(atCap(game, run, r), trainTuning(game).pickUpAtCap, moneyWord(wordsOf(game)));
    if (act === TRAIN_ACTS.offer) return offerSays(moneyWord(wordsOf(game)));
    return "";
  },
};
