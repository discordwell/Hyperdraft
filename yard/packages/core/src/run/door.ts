// Who stands at the office door of a morning with one thing under his coat (content `Door`): a card for the deck you have,
// a relic, a night's work on a card, somebody for tonight. He names one price, half as much again as the shop's, and is
// gone when the day is. He costs no day and waits for no answer, which is what makes money worth having on the days the
// desk is the better place to go. Nobody comes on a morning a caller does (run/callers.ts).

import type { CallerGift, DoorDef } from "../content.ts";
import type { Game, Sim } from "../rules.ts";
import type { HubActs, HubOffer } from "../mechanic.ts";
import type { RelicId } from "../ids.ts";
import type { RunState } from "../state.ts";
import { rngKeys } from "../rng-keys.ts";
import { drawFrom, drawWeighted, rollBelow } from "../rng.ts";
import { mulBps } from "../math.ts";
import { deckCards, relicDef } from "../engine/lookup.ts";
import { favorsOf, rackOf } from "../engine/favors.ts";
import { GOLD_A_HEALTH, callerNow, callersHub, give, giftWords, giftWorth } from "./callers.ts";
import { removable, removalPrice } from "./fence.ts";
import { askFor, askOffers } from "./informant.ts";
import { lastOpenDay } from "./leads.ts";
import { upgradable } from "./off-duty.ts";
import { gainGold, nearestRarity, openGifts, relicPool, relicWeight, rewardCards, rollRarity } from "./rewards.ts";
import { sumSaid, wordsOf } from "../text/words.ts";

/** About what a relic does for a run, beside a common card's 48 (run/callers.ts giftWorth): a test player's reckoning. */
const RELIC = { common: 100, uncommon: 140, rare: 170 } as const;
const relicGold = (game: Game, relic: RelicId): number => RELIC[relicDef(game.content, relic).rarity as keyof typeof RELIC];
/** The same in health, where one is to be had in the middle of a fight. */
export const relicInHealth = (game: Game, relic: RelicId): number => Math.round(relicGold(game, relic) / GOLD_A_HEALTH);

/** What he has and what he wants for it. */
type Offer = { readonly gift: CallerGift; readonly price: number };

/** The rolls of a morning's stream: which kind of deck, a card's rarity, the card, the relic. */
const ROLL = { kind: 0, rarity: 1, card: 2, relic: 3 } as const;

/**
 * A card for the deck as it is: of the kind of deck (content `Door.kinds`) most of its own cards are of, not one it holds,
 * at an elite's odds and upgraded.
 */
function cardFor(game: Game, run: RunState): Offer | null {
  const { door, economy } = { door: game.content.door!, economy: game.content.economy };
  const key = rngKeys.door(run.act, run.day);
  const held = deckCards(run).map((c) => c.card);
  const own = held.filter((c) => !game.content.starterDeck.includes(c));
  const kinds = door.kinds.map((cards, i) => ({ i, cards, n: own.filter((c) => cards.includes(c)).length }));
  const most = Math.max(...kinds.map((k) => k.n));
  const kind = drawFrom(run.seed, key, ROLL.kind, kinds.filter((k) => k.n === most), (k) => String(k.i));
  const pool = rewardCards(game).filter((c) => kind?.cards.includes(c.id) === true && !held.includes(c.id));
  if (pool.length === 0) return null;
  const card = drawFrom(run.seed, key, ROLL.card, nearestRarity(pool, rollRarity(economy.offerOdds.elite, 0, rollBelow(run.seed, key, ROLL.rarity, 10000))), (c) => c.id)!;
  return { gift: { card: card.id, up: true }, price: economy.cardPrice[card.rarity] };
}

function relicFor(game: Game, run: RunState): Offer | null {
  const relic = drawWeighted(run.seed, rngKeys.door(run.act, run.day), ROLL.relic, relicPool(game, run, ["common", "uncommon", "rare"]), (r) => r, (r) => relicWeight(game, run, r));
  if (relic === undefined) return null;
  const rarity = relicDef(game.content, relic).rarity as "common" | "uncommon" | "rare";
  return { gift: { relic, worth: relicGold(game, relic) }, price: game.content.economy.relicPrice[rarity] };
}

/** Whether what he has is any use this morning: nobody sells a night's work on a deck with nothing left to better. */
function useful(game: Game, run: RunState, g: CallerGift): boolean {
  if ("work" in g) return g.work === "upgrade" ? upgradable(game, run).length > 0 : g.work !== "remove" || removable(game, run).length > 0;
  if ("betters" in g) return upgradable(game, run).some((c) => g.betters.includes(c.card));
  if ("favors" in g) return favorsOf(run).length < rackOf(game) && !g.favors.every((f) => favorsOf(run).includes(f));
  if ("heal" in g) return run.hp * 5 <= run.maxHp * 3;
  if ("waits" in g) return run.leads.some((l) => lastOpenDay(game, run, l.lastDay + g.waits) > l.lastDay);
  return true;
}

/** What this one has under his coat this morning, or null where he has nothing for you. */
function offerOf(game: Game, run: RunState, d: DoorDef): Offer | null {
  const { sells } = d;
  const stiff = (shop: number): number => mulBps(shop, d.asks ?? game.content.door!.asks);
  if ("suits" in sells) {
    const o = sells.suits === "card" ? cardFor(game, run) : relicFor(game, run);
    return o === null ? null : { ...o, price: stiff(o.price) };
  }
  return useful(game, run, sells) ? { gift: sells, price: d.price === "shop" ? stiff(removalPrice(game, run)) : d.price } : null;
}

/** A board day starts: yesterday's man is gone, and somebody who has not been this act has come up the stairs, unless a caller has. */
export function doorOpens(sim: Sim): void {
  const { game, state } = sim;
  const run = state.run;
  const door = game.content.door;
  if (door === undefined) return;
  const came = run.door?.act === run.act ? run.door.came : [];
  const fresh = door.list.filter((d) => !came.includes(d.id) && (d.acts === undefined || d.acts.includes(run.act)));
  const offers = run.day < 2 || callerNow(game, run) !== null ? [] : fresh.flatMap((d) => {
    const o = offerOf(game, run, d);
    return o === null ? [] : [{ id: d.id, ...o }];
  });
  const now = drawFrom(run.seed, rngKeys.doorOrder(run.act), 0, offers, (o) => o.id);
  run.door = { act: run.act, came: now === undefined ? came : [...came, now.id], ...(now === undefined ? {} : { now }) };
}

/** Who is at the door with something still to sell, or null. */
export function atDoor(game: Game, run: RunState): { readonly who: DoorDef; readonly gift: CallerGift; readonly price: number } | null {
  const now = run.door?.now;
  const who = game.content.door?.list.find((d) => d.id === now?.id);
  return now === undefined || now.sold === true || who === undefined ? null : { who, gift: now.gift, price: now.price };
}

export const doorAct = (d: DoorDef): string => `door:${d.id}`;
/** What his gift is drawn by, where it is drawn (callers.ts `whoOwes`). */
export const doorId = (run: Pick<RunState, "act">, d: DoorDef): string => `door/a${run.act}/${d.id}`;

/** The common card a case pays anyway (run/callers.ts giftWorth). */
const A_CASE_PAYS = 48;

/**
 * About what buying is worth to a test player: he pays for what does more for the deck than the card tonight's case will
 * bring him, whatever the price, since money still in the pocket when the act closes has done nothing.
 */
const worthBuying = (game: Game, run: RunState, gift: CallerGift): number => giftWorth(game, run, gift) - A_CASE_PAYS;

/** What the door sells this morning, as an act: none where nobody stands there or there is not the money. */
function doorOffers(game: Game, run: RunState): readonly HubOffer[] {
  const o = atDoor(game, run);
  if (o === null || run.gold < o.price) return [];
  return [{ payload: doorAct(o.who), name: `Buy from ${o.who.name}`, price: sumSaid(wordsOf(game), o.price), gives: giftWords(game, run, o.gift, doorId(run, o.who)), leave: { worth: worthBuying(game, run, o.gift) } }];
}

/** Whoever comes to the office of a morning: a caller, who is answered before anything else, or somebody at the door, who is not; and whom he can ask for a kind of card (run/informant.ts). */
export const officeHub: HubActs = {
  menu: (game, run, r, at) => {
    const called = callersHub.menu(game, run, r, at);
    return called.length > 0 || (at !== undefined && at.screen !== "board") ? called : [...doorOffers(game, run), ...askOffers(game, run)];
  },
  apply: (sim, r, payload) => {
    const run = sim.state.run;
    if (askFor(sim, payload)) return r;
    const o = atDoor(sim.game, run);
    if (o === null || payload !== doorAct(o.who)) return callersHub.apply(sim, r, payload);
    if (run.gold < o.price) throw new Error(`${payload} costs ${o.price}, and there is ${run.gold}`);
    gainGold(sim, -o.price);
    run.door = { ...run.door!, now: { ...run.door!.now!, sold: true } };
    const later = give(sim, doorId(run, o.who), o.gift);
    if (later.length > 0) openGifts(sim, later);
    return r;
  },
};
