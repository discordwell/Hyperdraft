// The gods' offer, the debt's act between fights (unit debt-hub; 2.5, 11.2 `hub`; promises 13, 25, 29; LN317 to LN327).
// Listed only while the run stands at Act 1's stash (its first fight won, with the opening's pick) or at a Rest (core
// `run.map.at`), and only until that offer is ended. The gifts shown are drawn by the run's seed, one at the stash and
// two at a Rest (2.5): the five in an order the act's map, the act and the stop give, less those she holds, so every arm
// of fork offer is shown the same gifts. The draw reads the map, which the run's seed laid and every player sees, and
// not the seed itself: a searching player's public sample draws the seed again (core engine/public-sample.ts), and an
// offer drawn from it showed other gifts there, so the lookahead's rollouts were refused the gift the menu listed.
//
// `menu`: each gift shown and not taken, `{ name: "Speed", price: "a debt", gives: "1 more energy on a turn your line
// came through." }`, and Walk on (price "nothing owed"), in the order `debt.offer` gives: `weighed`, the gifts the
// weighing takes (weigh.ts, best first), then Walk on, then the rest; `always`, every gift before Walk on; `never`,
// Walk on first. `unasked` (LN318's example) lists the first gift shown alone, with no Walk on, as an act the game gives
// (core `HubOffer.forced`): the board offers nothing else until she has it, so a person cannot walk past it as a harness
// player never does (the T4 verifier's finding 19). The gods give it, and what she decides is how to meet its debt.
//
// `apply`: a gift adds itself and its debt and leaves the menu; Walk on ends the offer, and so does the last gift
// shown. Nothing else of the run changes: no health, coin or card (promise 13). An offer ended or left is kept in
// `offers` for the measures (LN322: the share refused, by act).

import type { Game, HubActs, HubAt, HubOffer, MapState, RngKey, RunState, Seed } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, caseAt, mapRulesOf, seed, shuffled, stopAt } from "../../../../packages/core/src/index.ts";
import { giftSizes } from "../state.ts";
import type { DebtFrom, DebtRun, Gift, Offer, OfferPlace } from "../types.ts";
import { GIFTS } from "../types.ts";
import { debtRunInit } from "./run.ts";
import { debtTuning } from "./tuning.ts";
import { weighedTakes } from "./weigh.ts";

/** Walk on's payload; a gift's is `take:<gift>`. */
export const WALK_ON = "walk";
const TAKE = "take:";

/** A gift's name, the story's word (2.5). */
export const GIFT_NAME: Readonly<Record<Gift, string>> = { speed: "Speed", air: "Air", grip: "Grip", nerve: "Nerve", luck: "Luck" };

/** What a gift gives, in a sentence, at the sizes this game plays (fork gift-size). */
export function giftGives(game: Game, gift: Gift): string {
  const z = giftSizes(game);
  switch (gift) {
    case "speed":
      return `${z.speed.energy} more energy ${z.speed.everyTurn ? "every turn" : "on a turn your line came through"}.`;
    case "air":
      return z.air.lands > 0 ? `A riding line's spin does not unwind, and a line that has ridden lands for ${share(z.air.lands)} more.` : "A riding line's spin does not unwind.";
    case "grip":
      return z.grip.pass < 1 ? `Every new line starts with ${z.grip.hold} Hold, and a hit that spends a Hold is ${share(1 - z.grip.pass)} less.` : `Every new line starts with ${z.grip.hold} Hold.`;
    case "nerve":
      return `${z.nerve.block} Block at the start of each turn.`;
    case "luck":
      return `${z.luck.cards} more ${z.luck.cards === 1 ? "card" : "cards"} each turn.`;
  }
}

/** A share in words: "a quarter", "a third", "a half", else a per cent. */
function share(x: number): string {
  const named: readonly [number, string][] = [
    [1 / 4, "a quarter"],
    [1 / 3, "a third"],
    [1 / 2, "a half"],
  ];
  return named.find(([v]) => Math.abs(v - x) < 1e-9)?.[1] ?? `${Math.round(x * 100)} per cent`;
}

/** Where the offer stands now, or null: Act 1's stash after the first fight, or the Rest the run stands at. */
export function offerPlace(game: Game, run: RunState): OfferPlace | null {
  const map = run.map;
  const rules = mapRulesOf(game);
  if (map === undefined || rules === null || map.act !== run.act) return null;
  const here = stopAt(map);
  if (here === null || here.kind === LAST_STOP) return null;
  const d = rules.kinds[here.kind]?.does;
  if (d?.does === "rest" || (d?.does === "either" && d.of.includes("rest"))) return { at: "rest", stop: here.id };
  const kase = caseAt(map, here);
  if (run.act === game.content.acts[0].act && here.row === 0 && kase !== null && run.closed.includes(kase)) return { at: "stash", stop: here.id };
  return null;
}

/** The gifts she holds: owed with their debts, and let off. */
const held = (r: DebtRun): Set<Gift> => new Set([...r.owed.flatMap((d) => (d.gift === null ? [] : [d.gift])), ...r.free]);

/** The gods' order of the five at a place, by the act and the stop (rule 129: a stream of its own). */
const godsKey = (run: RunState, place: OfferPlace): RngKey => `gods/a${run.act}/${place.stop}` as RngKey;

/** The seed the gods draw by in an act: a hash of its map, every stop's place, kind and fight, as the run's seed laid them. */
function godsSeed(map: MapState): Seed {
  let h = 0x811c9dc5;
  for (const s of map.stops) {
    const text = `${s.id}:${s.kind}:${s.case ?? ""};`;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  }
  return seed(h);
}

/** The gifts shown at a place: drawn by the act's map from those she does not hold, `DebtTuning.shown` of them. */
export function shownAt(game: Game, run: RunState, r: DebtRun, place: OfferPlace): readonly Gift[] {
  if (run.map === undefined) throw new Error("the gods offer nothing off the map");
  const mine = held(r);
  return shuffled(godsSeed(run.map), godsKey(run, place), GIFTS)
    .filter((g) => !mine.has(g))
    .slice(0, debtTuning(game).shown[place.at]);
}

const samePlace = (a: OfferPlace, b: OfferPlace): boolean => a.at === b.at && a.stop === b.stop;

/** The offer under way at a place: the one the run holds there, or a fresh one (under `unasked`, the first gift shown alone). */
function offerAt(game: Game, run: RunState, r: DebtRun, place: OfferPlace): Offer {
  if (r.offer !== null && samePlace(r.offer.place, place)) return r.offer;
  const shown = shownAt(game, run, r, place);
  return { place, shown: debtTuning(game).offer === "unasked" ? shown.slice(0, 1) : shown, taken: [], ended: false };
}

/** The offer's answer as the measures keep it (LN322): the act, the gifts shown, and those taken. */
export const answered = (act: number, o: Offer): DebtRun["offers"][number] => ({ act, shown: o.shown.length, taken: o.taken.length });

/**
 * What a debt costs, said on the offer beside what the gift gives (promise 25; T5 finding 10: "Luck (a debt): 1 more
 * card each turn" named no cost, and a first-timer met Winded and the Bailiff as their first word of it).
 */
export function debtCost(game: Game): string {
  return debtTuning(game).breath === "winded"
    ? "The debt: its Bailiff comes for it at the boss, or after a bail, and while you owe, a turn they hurt you leaves you Winded, a card short."
    : "The debt: its Bailiff comes for it at the boss, at a hard fight, or after a bail, and while he stands you are Winded, a card short.";
}

function giftOffer(game: Game, g: Gift, forced = false): HubOffer {
  return { payload: `${TAKE}${g}`, name: GIFT_NAME[g], price: "a debt", gives: `${giftGives(game, g)} ${debtCost(game)}`, ...(forced ? { forced: true as const } : {}) };
}

const WALK: HubOffer = { payload: WALK_ON, name: "Walk on", price: "nothing owed" };

/** The listed acts, in the order `debt.offer` gives. */
function menuOf(game: Game, run: RunState, r: DebtRun, o: Offer): HubOffer[] {
  if (o.ended) return [];
  const left = o.shown.filter((g) => !o.taken.includes(g));
  if (left.length === 0) return [];
  const gifts = (gs: readonly Gift[]) => gs.map((g) => giftOffer(game, g));
  switch (debtTuning(game).offer) {
    case "unasked":
      return left.map((g) => giftOffer(game, g, true));
    case "always":
      return [...gifts(left), WALK];
    case "never":
      return [WALK, ...gifts(left)];
    case "weighed": {
      const takes = weighedTakes(game, run, r, left);
      return [...gifts(takes), WALK, ...gifts(left.filter((g) => !takes.includes(g)))];
    }
  }
}

/**
 * Whether the offer at a place stands on this screen: a Rest's on its board; the stash's beside the stash's parts (the
 * run's opening choice) and on the board after it, never on the first fight's card screen before it (T5 finding 15).
 */
export function standsOn(place: OfferPlace, at: HubAt | undefined): boolean {
  return place.at !== "stash" || at === undefined || at.screen === "board" || at.opening;
}

export const debtHub: HubActs<DebtRun> = {
  menu: (game, run, r, at) => {
    const place = offerPlace(game, run);
    if (place === null || !standsOn(place, at)) return [];
    const own = r ?? debtRunInit(game, run);
    return menuOf(game, run, own, offerAt(game, run, own, place));
  },
  apply: (sim, r, payload) => {
    const { game } = sim;
    const run = sim.state.run;
    const place = offerPlace(game, run);
    if (place === null) throw new Error(`the gods offer nothing here (${payload})`);
    const own = r ?? debtRunInit(game, run);
    const o = offerAt(game, run, own, place);
    if (!menuOf(game, run, own, o).some((x) => x.payload === payload)) throw new Error(`the gods' offer lists no ${payload}`);
    // An offer left open at another place is answered as it stood.
    const offers = own.offer !== null && own.offer !== o && !own.offer.ended ? [...own.offers, answered(run.act, own.offer)] : [...own.offers];
    if (payload === WALK_ON) {
      const ended: Offer = { ...o, ended: true };
      return { ...own, offer: ended, offers: [...offers, answered(run.act, ended)] };
    }
    const gift = payload.slice(TAKE.length) as Gift;
    const from: DebtFrom = debtTuning(game).offer === "unasked" ? "unasked" : place.at;
    const taken = [...o.taken, gift];
    const done = o.shown.every((g) => taken.includes(g));
    const next: Offer = { ...o, taken, ended: done };
    return {
      ...own,
      owed: [...own.owed, { id: own.nextId, gift, from }],
      nextId: own.nextId + 1,
      offer: next,
      offers: done ? [...offers, answered(run.act, next)] : offers,
    };
  },
};
