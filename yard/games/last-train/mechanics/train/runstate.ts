// The train in the run: `run.mech.train` (types.ts `TrainRun`), and its own acts between fights: the First-Class Berth's card,
// Buck's gift and the back car. What the stops of the line do to it is the road's (mechanics/road/).
//
// - `trainRunInit`: `startFlatcars` flatcars, the back car home, no card in a Berth, its money in small sums.
// - `trainRunClose` (the module's `run.close`): the flatcars carried as they were; the back car home once the case that
//   closes is the Hangman Express's (`CaseData.bringsBackCar`; promise 23). Under fork F6's `run` and `flatcar` arms, the cards the hook still held as the
//   engine fell are lost for the run (core `loseForRun`, once the fight has closed; LN360), and under `flatcar` a
//   flatcar goes with each.
// - `trainCarried` (the module's `run.carried`): how many carriages the train has, of how many, and why (carriages.ts), "train: 4
//   of 8 carriages, the Hangman has one of yours until you beat him"; then the Berth's card, "; First-Class Berth: Steam
//   Hammer on carriage 2", the riders, "; aboard: Mabel, Ezra", and what Buck's carriage does, "; Buck's carriage: a card you couple here is set alight".
// - `takeBackCar` (promise 23): the scene The Back Car takes it, under `backCar: "short"`.
// - `trainHub`, by where it is listed (core `HubAt`):
//   - on the board or a reward screen, the First-Class Berth, while it has no card, in two steps: one offer for each card
//     of the deck that is not junk, best first by rarity then name; then, for the card picked (`TrainRun.berthing`), one
//     for each carriage it may ride on, and one to pick another card. Nothing once it has its card. A card that has left
//     the deck (removed, sold, lost) leaves the Berth open again;
//   - on the board while Buck holds out his cards (`TrainRun.gift`), those three and leaving them, each an act the game
//     gives (core `HubOffer.forced`), so the board waits for the answer and nothing else is offered beside it;
//   - in a row scene, its act: at The First Switch Buck climbs aboard with his carriage (`TRAIN_ACTS.buck`), whose rule is
//     known from then on (bucks.ts), and holds out his three cards; at The Back Car the back car is taken.
//   `apply` takes each payload: `berth:<uid>`, `berth_<n>:<uid>`, `berth:another`, `buck`, `buck:<card key>`, `buck:pass`, `back-car`.
//
// Buck comes before the first fight, and the card taken is in that fight's first hand (`TrainRun.brought`; index.ts
// `init`), so the first thing a run lays is a carriage worth keeping. His three are commons, each of them a carriage that
// does its work with no other card beside it: one that hits, one that grows or goes off, one that feeds or guards, each by
// the run's seed. None is a card that waits for a partner: a Coal Shovel with nothing to spend its Heat, or a Steam Hammer
// with none to spend, is an empty carriage in a deck of Headbutts and Braces. Leaving them pays nothing.

import type { CardUid, EncSim, Game, HeldThing, HubActs, HubAt, HubOffer, Rarity, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { cardDef, cardLabel, createCard, deckCards, foundTier, gainPlace, loseForRun, rngKeys, rollBelow, rowScenes, tierMark } from "../../../../packages/core/src/index.ts";
import type { TrainRun, TrainState, TrainTuning } from "../types.ts";
import type { CardKey } from "../../content/keys.ts";
import { BERTH, BERTH_CARRIAGES, card, fitting } from "../../content/keys.ts";
import { FITTINGS } from "../../content/fittings.ts";
import { RIDERS, isRider } from "../../content/riders.ts";
import { boltedOf } from "./bolted.ts";
import { bucksAsk, bucksRider } from "./bucks.ts";
import { countParts, fightFlatcars, trainCount } from "./carriages.ts";
import { caseDataOf } from "./data.ts";
import { trainTuning } from "./tuning.ts";
import { anotherOffer, berthOffer, boardOffer } from "./offers.ts";
import { addCarriages } from "../road/state.ts";
import { bucksSaid, riderWords, whoseSaid } from "../road/terms.ts";
import { AS_IT_IS, joins, weighed } from "../road/worth.ts";
import { cardWords } from "./words.ts";
import { berthWorth } from "./worth.ts";

/** The train's acts in the chart's row scenes, by name (content/map.ts; core `RowScene.does`). */
export const TRAIN_ACTS = { backCar: "back-car", buck: "buck" } as const;

/** The commons Buck may hold out at the first switch, one from each row: what hits, what grows or goes off, what answers the
 *  foes' next move. Each does something by itself in a bare deck, laid or played, and none makes the first fight cost somebody
 *  new half as much again as the middle one (players/picks.ts). Mail Car and Hot Box were worse there than no card
 *  (2026-12-23), and so was Graze (2026-12-24): coupled it waits for the third card of a turn, which three energy hardly pays
 *  for, and Buck says to couple it on and see what it does. The Cowcatcher only blocks, so the first fight went on longer
 *  with it than without a card (2026-12-24): each of these deals damage. */
export const BUCKS_CARDS: readonly (readonly CardKey[])[] = [["trip_hammer", "rivet_gun"], ["cowhand", "powder_car"], ["bull_bar", "moving_violation"]];

/** Where the Berth's card rides, as the run's state and the payloads name it: "berth_2" is carriage 2. */
const ON = "berth_";
const berthOn = (flatcar: number): string => `${ON}${flatcar}`;

/** The cards that ride in the First-Class Berth, by carriage, while the run has the fitting and the card is in its deck. */
export function berthsHeld(run: RunState, had: Readonly<Record<string, number>>): Record<string, number> {
  if (!run.relics.includes(fitting(BERTH))) return {};
  return Object.fromEntries(Object.entries(had).filter(([, uid]) => run.deck[uid as CardUid] !== undefined));
}

/** The Berth's card and its carriage, front first. */
export function berthCards(run: RunState, r: TrainRun | null): readonly { readonly card: number; readonly flatcar: number }[] {
  return Object.entries(r === null ? {} : berthsHeld(run, r.berths))
    .map(([on, uid]) => ({ card: uid, flatcar: Number(on.slice(ON.length)) }))
    .sort((a, b) => a.flatcar - b.flatcar);
}

export function trainRunInit(game: Game, run: RunState): TrainRun {
  return { flatcars: trainTuning(game).startFlatcars, backCar: "home", berths: berthsHeld(run, {}), byFive: true };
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
  return { ...kept, flatcars, backCar: home ? "home" : r.backCar, berths: berthsHeld(es.run, r.berths) };
}

export function trainCarried(game: Game, r: TrainRun | null, run: RunState): string | null {
  if (r === null) return null;
  // The Berth's card, by name, once chosen (T5 r1 finding 13: it was named nowhere after the choice).
  const berths = berthCards(run, r).map((b) => `${FITTINGS[BERTH].name}: ${berthLabel(game, run, b.card as CardUid)} on carriage ${b.flatcar}`);
  const riders = (r.riders ?? []).flatMap((k) => (isRider(k) ? [RIDERS[k].name] : []));
  const bucks = bucksSaid(game, r);
  return [`train: ${countParts(trainCount(game, run, r)).join(", ")}`, ...(berths.length === 0 ? [] : [berths.join(", ")]), ...(riders.length === 0 ? [] : [`aboard: ${riders.join(", ")}`]), ...(bucks === null ? [] : [whoseSaid(bucks.name, bucks.says).replace(/\.$/, "")])].join("; ");
}

/** Who rides along, with what each does, and then what Buck's carriage does. */
export const ridersAboard = (game: Game, r: TrainRun | null): readonly HeldThing[] => {
  const bucks = bucksSaid(game, r);
  return [...(r?.riders ?? []).filter(isRider).map((k) => ({ name: RIDERS[k].name, says: riderWords(game, k) })), ...(bucks === null ? [] : [{ name: bucks.name, says: bucks.says }])];
};

/** The Berth's card as the screens name it, at its tier. */
function berthLabel(game: Game, run: RunState, uid: CardUid): string {
  const c = run.deck[uid]!;
  const def = cardDef(game.content, c.card);
  return cardLabel({ name: def.name, tierMark: tierMark(game, def, c.tier) });
}

function takeBackCar(t: TrainTuning, r: TrainRun): TrainRun {
  return t.backCar === "short" ? { ...r, backCar: "taken" } : r;
}

/** The row of the act's chart where the Hangman takes her back carriage, while that is still ahead of her: null on a run that ends its act with another boss, and once he has it. */
export function backCarGoesAt(game: Game, run: RunState, r: TrainRun | null): number | null {
  if (r === null || r.backCar === "taken" || trainTuning(game).backCar === "none") return null;
  for (const row of new Set((run.map?.stops ?? []).map((s) => s.row)))
    if (row >= run.day && rowScenes(game, { ...run, day: row + 1 }).some((s) => s.does?.payload === TRAIN_ACTS.backCar)) return row;
  return null;
}

/** The run's train as she would come with it to a row ahead: without what the Hangman takes on the way there. */
export function asSheComes(game: Game, run: RunState, r: TrainRun, row: number): TrainRun {
  const at = backCarGoesAt(game, run, r);
  return at !== null && at <= row ? takeBackCar(trainTuning(game), r) : r;
}

/** Best first: rare, uncommon, common, starter. */
const RANK: Readonly<Record<Rarity, number>> = { rare: 0, uncommon: 1, common: 2, starter: 3, special: 4 };

/** The Berth's payloads: a card picked, "berth:14"; its carriage, "berth_2:14"; and another card in its place. */
const berthPick = /^berth:([1-9][0-9]*)$/;
const berthPayload = /^berth_([1-9]):([1-9][0-9]*)$/;
const BERTH_ANOTHER = "berth:another";

/** Whether the Berth waits for a card. */
const berthOpen = (run: RunState, r: TrainRun | null): boolean => run.relics.includes(fitting(BERTH)) && Object.keys(berthsHeld(run, r?.berths ?? {})).length === 0;

/** Whether the Berth may take this card: one of the deck that is not junk. */
const berthable = (game: Game, run: RunState, uid: CardUid): boolean => run.deck[uid] !== undefined && cardDef(game.content, run.deck[uid]!.card).type !== "junk";

/** The cards the Berth may take, one of each name and tier, best first. */
function berthChoices(game: Game, run: RunState): readonly CardUid[] {
  const seen = new Set<string>();
  const out: { uid: CardUid; label: string; rank: number }[] = [];
  for (const { uid, card: id } of deckCards(run)) {
    const label = berthLabel(game, run, uid);
    if (!berthable(game, run, uid) || seen.has(label)) continue;
    seen.add(label);
    out.push({ uid, label, rank: RANK[cardDef(game.content, id).rarity] });
  }
  return out.sort((a, b) => a.rank - b.rank || a.label.localeCompare(b.label) || a.uid - b.uid).map((c) => c.uid);
}

/** The card picked for the Berth, while it waits for its carriage. */
const berthing = (game: Game, run: RunState, r: TrainRun | null): CardUid | null => {
  const uid = r?.berthing as CardUid | undefined;
  return uid !== undefined && berthable(game, run, uid) ? uid : null;
};

/** The carriages the Berth may be, of those the run's train has. */
const berthCarriages = (game: Game, run: RunState, r: TrainRun | null): readonly number[] => {
  const has = fightFlatcars(trainTuning(game), r ?? trainRunInit(game, run), boltedOf(game, run));
  return BERTH_CARRIAGES.filter((n) => n <= has);
};

/** The Berth's offers while it waits: each card it may take, then each carriage for the one picked. */
function berthOffers(game: Game, run: RunState, r: TrainRun | null): readonly HubOffer[] {
  if (!berthOpen(run, r)) return [];
  const worth = (uid: CardUid, on: number | null): number => berthWorth(cardDef(game.content, run.deck[uid]!.card), run.deck[uid]!.tier, on);
  const picked = berthing(game, run, r);
  if (picked === null) return berthChoices(game, run).map((uid) => ({ payload: `berth:${uid}`, ...boardOffer(berthLabel(game, run, uid)), ...weighed(worth(uid, null)) }));
  const label = berthLabel(game, run, picked);
  return [...berthCarriages(game, run, r).map((n) => ({ payload: `${berthOn(n)}:${picked}`, ...berthOffer(n, label), ...weighed(worth(picked, n)) })), { payload: BERTH_ANOTHER, ...anotherOffer(), ...weighed(0) }];
}

/** One of the Berth's offers taken, or null for a payload that is none of them. */
function takeBerth(game: Game, run: RunState, r: TrainRun, payload: string): TrainRun | null {
  const { berthing: _picked, ...rest } = r;
  if (!berthOpen(run, r)) return null;
  const picked = berthing(game, run, r);
  if (picked === null) {
    const uid = Number(berthPick.exec(payload)?.[1]) as CardUid;
    return berthable(game, run, uid) ? { ...rest, berthing: uid } : null;
  }
  if (payload === BERTH_ANOTHER) return rest;
  const [, n, uid] = berthPayload.exec(payload) ?? [];
  return Number(uid) === picked && berthCarriages(game, run, r).includes(Number(n)) ? { ...rest, berths: { [berthOn(Number(n))]: picked } } : null;
}

/** Buck's three cards this run, one from each row of `BUCKS_CARDS`. */
const bucksThree = (run: RunState): CardKey[] => BUCKS_CARDS.map((row, i) => row[rollBelow(run.seed, rngKeys.event(run.act, "a1-switch", TRAIN_ACTS.buck), i, row.length)]!);

/** Leaving Buck's cards by the switch. */
const LEFT = "pass";
/** Buck's payload: the card taken, "buck:coal_shovel", or `LEFT`. */
const buckPayload = /^buck:([a-z_]+)$/;

/** Buck climbs aboard: his carriage joins the train, with the rule this run is dealt for it, and he holds out his cards. */
function buckComes(sim: Sim, r: TrainRun): TrainRun {
  const { run } = sim.state;
  const more = addCarriages(sim, r, 1);
  if (!trainTuning(sim.game).gives) return more;
  const bucks = bucksRider(sim.game, run);
  if (bucks !== null) run.asked = [...(run.asked ?? []), bucksAsk(bucks)];
  return { ...more, gift: bucksThree(run), ...(bucks === null ? {} : { bucks }) };
}

/** What Buck holds out: each of his cards with its words, then leaving them. */
function buckOffers(game: Game, run: RunState, gift: readonly string[]): readonly HubOffer[] {
  const tier = foundTier(game);
  const cards = gift.map((key): HubOffer => {
    const def = cardDef(game.content, card(key as CardKey));
    const words = cardWords(game, def, tier);
    return { payload: `${TRAIN_ACTS.buck}:${key}`, name: `Take ${cardLabel({ name: def.name, tierMark: tierMark(game, def, tier) })}`, price: "free", ...(words === null ? {} : { gives: words }), forced: true, ...weighed(joins(game, run, def.id, tier)) };
  });
  return [...cards, { payload: `${TRAIN_ACTS.buck}:${LEFT}`, name: "Leave it by the switch", price: "free", forced: true, ...weighed(AS_IT_IS) }];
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

export const trainHub: HubActs<TrainRun> = {
  menu: (game, run, r, at?: HubAt): readonly HubOffer[] => {
    if (r?.gift !== undefined && (at === undefined || at.screen === "board")) return buckOffers(game, run, r.gift);
    // Fittings take the whole page to choose from, and the chart after them asks for the Berth's card.
    if (at?.screen === "reward" && at.choice !== undefined && at.choice !== "card") return [];
    return berthOffers(game, run, r);
  },
  apply: (sim, r, payload) => {
    const run = sim.state.run;
    const t = trainTuning(sim.game);
    const base = r ?? trainRunInit(sim.game, run);
    if (payload === TRAIN_ACTS.backCar) return takeBackCar(t, base);
    if (payload === TRAIN_ACTS.buck) return buckComes(sim, base);
    const buck = buckPayload.exec(payload);
    if (buck !== null && base.gift !== undefined) return answerBuck(sim, base, buck[1]!);
    const berthed = takeBerth(sim.game, run, base, payload);
    if (berthed === null) throw new Error(`the train takes no act ${JSON.stringify(payload)} now`);
    return berthed;
  },
};
