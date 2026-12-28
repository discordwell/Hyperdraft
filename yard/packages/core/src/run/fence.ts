// The Fence (rules 126-127). Unit: run layer (U5).

import type { Action } from "../actions.ts";
<<<<<<< 68e2b1a1b47a18de39f13f41a6a6376c3b716865
import type { ByRarity, CardDef, FenceDef, RelicRarity } from "../content.ts";
=======
import type { ByRarity, CardDef, Content, FenceDef, RelicRarity } from "../content.ts";
>>>>>>> origin/yard-trunk
import type { CardFaceView, FenceCardView, FenceView } from "../observe.ts";
import type { Game, Sim } from "../rules.ts";
import type { CardOffer, FenceCard, FenceStock, GameState, RunState } from "../state.ts";
import type { RngKey } from "../rng-keys.ts";
import { rngKeys } from "../rng-keys.ts";
import { drawWeighted, rollBelow } from "../rng.ts";
import { cardDef, cardOf, createCard, deckCards, dropFromRun, gainPlace, relicDef } from "../engine/lookup.ts";
import { applyHub, AT_FENCE, hubOffers, mechLikelier, mechOfferCards, mechOfferTier, mechRelicSuits, settleRun } from "../mechanic.ts";
import type { Bps } from "../math.ts";
import { idiv, mulBps } from "../math.ts";
import { endDay } from "./days.ts";
import { economyValue } from "./economy.ts";
import { onMap } from "./map.ts";
import { spendOffDuty, topTier } from "./off-duty.ts";
import type { RewardCard, RewardRarity } from "./rewards.ts";
<<<<<<< 68e2b1a1b47a18de39f13f41a6a6376c3b716865
import { fenceOnlyCards, foundTier, gainGold, giveRelic, nearestRarity, ofUse, offerTier, relicPool, relicWeight, rewardCards, rollRarity, shopOnlyCards, showRelics } from "./rewards.ts";
=======
import { fenceOnlyCards, foundTier, gainGold, giveRelic, nearestRarity, ofUse, offerTier, relicPool, relicWeight, rewardCards, roadRelics, rollRarity, shopOnlyCards, showRelics } from "./rewards.ts";
>>>>>>> origin/yard-trunk

// Roll counters within the visit's stream: two per card (rarity, pick), then
// the half-price picks, then the relics. A pick is a draw (rng.ts drawWeighted):
// each candidate's own roll at that counter.
const HALF_PRICE_ROLLS = 100;
const RELIC_ROLLS = 200;
/** The boss relic under the counter (content `FenceDef.counter`). */
const COUNTER_ROLL = 290;
/** The fence's card tiers' rolls (A4 r2: `Economy.offerTierByAct`), apart from the rarities', prices' and relics'. */
const TIER_ROLLS = 300;

<<<<<<< 68e2b1a1b47a18de39f13f41a6a6376c3b716865
/** Rule 127. Fence-only relics are priced as common ones, and a boss's that lies here (`RelicDef.early`) as a rare one. */
function relicPrice(game: Game, rarity: RelicRarity): number {
  return game.content.economy.relicPrice[rarity === "fence" ? "common" : rarity === "boss" ? "rare" : rarity];
=======
/** Rule 127. Fence-only relics are priced as common ones; the act's find has a price of its own (content `Economy.finds`). */
export function relicPrice({ economy }: Content, rarity: RelicRarity): number {
  if (rarity !== "boss") return economy.relicPrice[rarity === "fence" ? "common" : rarity];
  if (economy.finds?.price === undefined) throw new Error("a boss's relic on the shelf of a shop that has no price for one");
  return economy.finds.price;
>>>>>>> origin/yard-trunk
}

/** Rule 127: 75 plus 25 for each removal already bought this run. */
export function removalPrice(game: Game, run: RunState): number {
  const removal = game.content.economy.removal;
  return removal.base + removal.step * run.removals;
}

/**
 * Up to `count` different cards on `key`'s stream, two rolls each (rarity, pick): slot `i` draws from `poolAt(i)`, its
 * rarity at `odds` (rule 123) without pity, the nearest rarity where none of that one is left. A slot whose pool is spent stays
 * empty, so a slot of the shop's own cards never sells a reward card, and its rolls are its own whether or not an
 * earlier slot was filled.
 */
function shelfCards(game: Game, run: RunState, key: RngKey, poolAt: (slot: number) => readonly RewardCard[], odds: ByRarity<Bps>, count: number, price: (c: RewardCard) => number, fixed: (slot: number) => boolean = () => false): FenceCard[] {
  const eco = game.content.economy;
  const cards: FenceCard[] = [];
  for (let i = 0; i < count; i++) {
    const laid = cards.map((s) => s.offer.card);
    const left = ofUse(game, deckCards(run), laid, poolAt(i).filter((c) => !laid.includes(c.id)));
    if (left.length === 0) continue;
    const rarity = rollRarity(odds, 0, rollBelow(run.seed, key, 2 * i, 10000));
    const card = drawWeighted(run.seed, key, 2 * i + 1, nearestRarity(left, rarity), (c) => c.id, (c) => mechLikelier(game, run, c.id))!;
    // A4 r2 (2026-12-18; the second game's LN439, LN440): under `offerTierByAct` the fence's cards arrive at the act's
    // tier as a reward's do; without it, at the found tier as before (no fence card was ever offered upgraded). A second
    // shelf's cards follow the same rule on their own stream.
    const tier = eco.offerTierByAct === undefined ? mechOfferTier(game, run, foundTier(game)) : offerTier(game, run, card.rarity, () => rollBelow(run.seed, key, TIER_ROLLS + i, 10000));
    const up = fixed(i) && tier < topTier(game);
    cards.push({ offer: { card: card.id, tier: up ? tier + 1 : tier }, price: price(card) + (up ? mulBps(price(card), eco.fence.fixedMarkup ?? 0) : 0), sold: false });
  }
  return cards;
}

/** A second-shelf card's price (content `SecondShelf.price`): its own table, the first shelf's with the markup, or the first shelf's. */
export function secondShelfPrice(game: Game, card: RewardCard): number {
  const eco = game.content.economy;
  const price = eco.fence.secondShelf?.price;
  if (price?.byRarity !== undefined) return price.byRarity[card.rarity];
  const base = eco.cardPrice[card.rarity];
  return price?.markup === undefined ? base : base + mulBps(base, price.markup);
}

/** What a slot of the first shelf holds: a card a fight could offer, one a tier up, or one sold only here. */
export type ShelfPart = "offered" | "fixed" | "shopOnly";

/**
 * A first shelf's card as a trade shelf holds it: at the found tier, as it stands until a card is given for it, and with
 * no price. The view reads it so too, for a save written while the shelf was sold for money.
 */
export function asTraded(game: Game, c: FenceCard): FenceCard {
  return { offer: { card: c.offer.card, tier: foundTier(game) }, price: 0, sold: c.sold };
}

/** What each slot of the first shelf holds, the offered first, then the fixed, then the shop's own: the stock's and the page's. */
export function shelfParts(fence: Pick<FenceDef, "cards" | "fixed" | "shopOnly">): (slot: number) => ShelfPart {
  const own = fence.shopOnly ?? 0;
  const fixed = fence.fixed ?? 0;
  if (own < 0 || fixed < 0 || own + fixed > fence.cards) throw new Error(`a fence of ${fence.cards} cards has no room for ${own} shopOnly and ${fixed} fixed`);
  return (slot) => (slot >= fence.cards - own ? "shopOnly" : slot >= fence.cards - own - fixed ? "fixed" : "offered");
}

/**
 * New stock, rolled with rngKeys.fence(act, visit): 6 different cards (one at
 * half price), 3 relics (one of them a common at `fence.cheapRelic`, where the game names a price), one removal. Card rarities follow a normal case's
 * offer odds (rule 123) without pity, or the odds `fence.odds` names; relics are
 * any non-boss relic not owned. The last `fence.shopOnly` cards are drawn from
 * the cards sold only here (content `shopOnly`; ask only-skating T3-coin-shop),
 * the rest from the reward pool, which never holds them; the last `fence.fixed`
 * of the reward cards come a tier up, and the first `fence.attacks` are attacks.
 * Where the game gives the Fence a second shelf (LN538), its cards are the
 * Fence's own (content `fenceOnly`), drawn at a normal case's odds on
 * rngKeys.fenceSecond(act, visit), so the first shelf, the half price and the
 * relics fall as they would without it. Where the shop sells trays (content
 * `FenceDef.trays`), the first shelf's cards lie on them, none of them sold alone.
 */
export function rollFenceStock(game: Game, run: RunState): FenceStock {
  const eco = game.content.economy;
  const key = rngKeys.fence(run.act, run.fenceVisits);
  const part = shelfParts(eco.fence);
  const attacks = eco.fence.attacks ?? 0;
  if (attacks < 0 || attacks > eco.fence.cards || (attacks > 0 && part(attacks - 1) !== "offered")) throw new Error(`fence.attacks is ${attacks}: from 0 to the stock's plain reward cards`);
  const reward = mechOfferCards(game, run, rewardCards(game));
  const pools = { attack: reward.filter((c) => c.type === "attack"), reward, shopOnly: mechOfferCards(game, run, shopOnlyCards(game)) };
  // So many hundredths off everything here (`Economy` "fenceLess"), the removal with it.
  const less = economyValue(game, run, "fenceLess");
  const off = (price: number): number => price - idiv(price * Math.min(100, less), 100);
  const firstShelf = (poolAt: (i: number, pool: readonly RewardCard[]) => readonly RewardCard[], count: number): FenceCard[] =>
    shelfCards(game, run, key, (i) => poolAt(i, pools[i < attacks ? "attack" : part(i) === "shopOnly" ? "shopOnly" : "reward"]), eco.offerOdds[eco.fence.odds ?? "normal"], count, (c) => off(eco.cardPrice[c.rarity]), (i) => part(i) === "fixed");
  const halved = <S extends { readonly price: number }>(slots: readonly S[]): (S & { readonly full?: number })[] => {
    const out: (S & { readonly full?: number })[] = [...slots];
    const full = out.map((_, i) => i);
    for (let h = 0; h < eco.fence.halfPrice && full.length > 0; h++) {
      const [at] = full.splice(rollBelow(run.seed, key, HALF_PRICE_ROLLS + h, full.length), 1);
      const slot = out[at!]!;
      out[at!] = { ...slot, price: idiv(slot.price, 2), full: slot.price };
    }
    return out;
  };
  const relics: FenceStock["relics"] = [];
  // A shop that always has some of its own (content `Fence.ownRelics`) draws those first and none of them after.
  const always = eco.fence.ownRelics ?? 0;
  const ownChoices = always > 0 ? relicPool(game, run, ["fence"]) : [];
  const onShelf: readonly RelicRarity[] = always > 0 ? ["common", "uncommon", "rare"] : ["common", "uncommon", "rare", "fence"];
  const anyRelic = eco.finds?.price === undefined ? relicPool(game, run, onShelf) : roadRelics(game, run, onShelf);
  const suits = mechRelicSuits(game, run);
  for (let j = 0; j < eco.fence.relics + economyValue(game, run, "fenceRelics"); j++) {
    const relicChoices = j < always && ownChoices.length > 0 ? ownChoices : anyRelic;
    // The cheap one (content `Fence.cheapRelic`), while a common is left to sell.
    const cheap = eco.fence.cheapRelic !== undefined && j === always ? anyRelic.filter((r) => relicDef(game.content, r).rarity === "common") : [];
    const from = cheap.length > 0 ? cheap : relicChoices;
    // The first of the ordinary ones is drawn from those that suit what the run holds, where the game says which do.
    const suited = suits !== null && relicChoices === anyRelic && !relics.some((r) => suits(r.relic)) ? from.filter(suits) : [];
    // Rule 129: an owned relic changes the stock only where it would have been drawn.
    const relic = drawWeighted(run.seed, key, RELIC_ROLLS + j, suited.length > 0 ? suited : from, (r) => r, (r) => relicWeight(game, run, r));
    if (relic === undefined) break;
    relicChoices.splice(relicChoices.indexOf(relic), 1);
<<<<<<< 68e2b1a1b47a18de39f13f41a6a6376c3b716865
    const rarity = relicDef(game.content, relic).rarity;
    relics.push({ relic, price: off(cheap.length > 0 ? eco.fence.cheapRelic! : relicPrice(game, rarity)), sold: false });
=======
    relics.push({ relic, price: off(cheap.length > 0 ? eco.fence.cheapRelic! : relicPrice(game.content, relicDef(game.content, relic).rarity)), sold: false });
>>>>>>> origin/yard-trunk
  }
  // Under the counter, a boss relic, after the others so the shelf's own rolls stand.
  const under = eco.fence.counter === undefined ? undefined : drawWeighted(run.seed, key, COUNTER_ROLL, relicPool(game, run, ["boss"]).filter((r) => !relics.some((s) => s.relic === r)), (r) => r, (r) => relicWeight(game, run, r));
  if (under !== undefined) relics.push({ relic: under, price: eco.fence.counter!, sold: false });
  const second = eco.fence.secondShelf;
  const own = mechOfferCards(game, run, fenceOnlyCards(game));
  const secondShelf = second === undefined ? null : shelfCards(game, run, rngKeys.fenceSecond(run.act, run.fenceVisits), () => own, eco.offerOdds.normal, second.cards, (c) => off(secondShelfPrice(game, c)));
  // A shop that takes no card out (content `FenceDef.removal`) opens with its removal spent, so no reader offers it.
  const removal = { removalPrice: off(removalPrice(game, run)), removalUsed: eco.fence.removal === "none" };
  const trays = eco.fence.trays;
  const { sure } = eco.fence;
  const surely = (pool: readonly RewardCard[]): readonly RewardCard[] => { const those = sure === undefined || run.act < sure.from ? [] : pool.filter((c) => sure.cards.includes(c.id)); return those.length > 0 ? those : pool; };
  const alone = (): FenceCard[] => firstShelf((i, pool) => (i === 0 ? surely(pool) : pool), eco.fence.cards).map((c) => (eco.fence.trade === undefined ? c : asTraded(game, c)));
  if (trays === undefined) return { cards: halved(alone()), ...(secondShelf === null ? {} : { secondShelf }), relics, ...removal };
  // One of the first shelf's beside each relic, then beside each of the shop's own, never one of that card's kind.
  const hers = secondShelf ?? [];
  const beside = firstShelf((i, pool) => {
    const lead = hers[i - relics.length]?.offer.card;
    const kind = lead === undefined ? undefined : trays.kinds[lead];
    return kind === undefined ? pool : pool.filter((c) => trays.kinds[c.id] !== kind);
  }, Math.min(eco.fence.cards, relics.length + hers.length));
  const laid = halved([...relics, ...hers].map((lead, i) => (beside[i] === undefined ? lead : { ...lead, price: Math.max(lead.price, beside[i].price), with: beside[i].offer })));
  return { cards: [], secondShelf: laid.filter((t) => "offer" in t), relics: laid.filter((t) => "relic" in t), ...removal };
}

/** What a price on the shelf is now: less by so many hundredths (`Economy` "fenceFirst") for as long as nothing was bought on this visit. */
export function askedNow(game: Game, run: RunState, stock: FenceStock, price: number): number {
  const less = economyValue(game, run, "fenceFirst");
  if (less <= 0 || stock.removalUsed !== (game.content.economy.fence.removal === "none") || [...cardsForSale(stock).map((c) => c.slot), ...stock.relics].some((s) => s.sold)) return price;
  return price - idiv(price * Math.min(100, less), 100);
}

/** Spends an off-duty action and shows the Fence. */
export function openFence(sim: Sim): void {
  const run = sim.state.run;
  spendOffDuty(run);
  run.fenceVisits += 1;
  const stock = rollFenceStock(sim.game, run);
  showRelics(sim.game, run, stock.relics.map((r) => r.relic));
  sim.state.screen = { screen: "fence", stock };
}

/** Rule 135: a Junk card that never leaves cannot be removed. */
/**
 * Rule 126: any card but Junk that never leaves, and never your last Attack card, so every deck can still hurt an
 * enemy a Defeat step names (ruling 11, 2026-12-04: "no beat that only a kill can pass for a deck that may hold no
 * Attack"); never the last copy of a card its def keeps (content `kept`); and never a basic card (content `basic`).
 */
export function removable(game: Game, run: RunState) {
  // In a fight the run's cards also hold what is gone as it ends: the copies made for it, and a card already lost for good. None of them is the Attack she keeps.
  const deck = deckCards(run).filter((c) => c.lifetime !== "encounter");
  const may = removableAt(game, deck);
  return deck.filter((_, i) => may[i]);
}

/**
 * Rules 126 and 135 on a deck given by its cards' ids, one entry a copy: whether the Fence's removal may take each. The
 * one rule the Fence's actions and a player's price of a Fence visit read (last-train T5 r2: the run policy priced
 * removing Hard's Ear Tag, a Junk that never leaves, at every Fence, and so took the Fence over every rest). A card the
 * game lacks is not removable: a player's price reads decks recorded on another game (T5 r3, late note LN395: a
 * newcomer's deck from the first game, priced on the scaffold, threw on its Cold Feet).
 */
export function removableAt(game: Game, deck: readonly { readonly card: string }[]): boolean[] {
  if (game.content.economy.deck === "stays") return deck.map(() => false);
  const cards = game.content.cards as Readonly<Record<string, CardDef | undefined>>;
  const defs = deck.map((c) => cards[c.card]);
  const attacks = defs.filter((d) => d?.type === "attack").length;
  const copies = (id: string) => defs.filter((d) => d?.id === id).length;
  return defs.map((def) => {
    if (def === undefined) return false;
    if (def.type === "junk") return def.leaves !== "never";
    // A basic card is the setting's to add and remove, free (content `basic`; ask T3-settings).
    if (def.basic === true) return false;
    if (def.kept === "every" || (def.kept === true && copies(def.id) <= 1)) return false;
    return def.type !== "attack" || attacks > 1;
  });
}

/** The cards of the deck the removal keeps by their defs (content `kept`), each named once, in deck order. */
export function keptNames(game: Game, run: RunState): string[] {
  const out: string[] = [];
  for (const c of deckCards(run)) {
    const def = cardDef(game.content, c.card);
    if (def.type !== "junk" && def.kept === true && !out.includes(def.name)) out.push(def.name);
  }
  return out;
}

/** What a card of the deck is worth on a trade shelf: the rarity it pays for, and the money on top. */
export type TradeWorth = { readonly rarity: RewardRarity; readonly gold: number };

/**
 * What a card of the deck pays for on a trade shelf (content `FenceDef.trade`): a card of its own rarity, or, for a
 * starting card, a common with money on top. Null for a card that pays for nothing (a Junk, a card of no rarity) and
 * where the shop does not trade. The one rule the actions, the pages and the players read.
 */
export function tradeWorth(game: Game, card: string): TradeWorth | null {
  const trade = game.content.economy.fence.trade;
  const def = (game.content.cards as Readonly<Record<string, CardDef | undefined>>)[card];
  if (trade === undefined || def === undefined || def.type === "junk" || def.rarity === "special") return null;
  return def.rarity === "starter" ? { rarity: "common", gold: trade.starter } : { rarity: def.rarity, gold: 0 };
}

/** Every trade the deck and the gold can make now: a card the shop may take (`removable`) for another, unsold, that it pays for. */
function trades(game: Game, run: RunState, stock: FenceStock): Extract<Action, { t: "tradeCard" }>[] {
  if (game.content.economy.fence.trade === undefined) return [];
  const shelf = stock.cards.filter((c) => !c.sold).map((c) => ({ card: c.offer.card, rarity: cardDef(game.content, c.offer.card).rarity }));
  return removable(game, run).flatMap((give) => {
    const worth = tradeWorth(game, give.card);
    if (worth === null || worth.gold > run.gold) return [];
    return shelf.filter((c) => c.rarity === worth.rarity && c.card !== give.card).map((c) => ({ t: "tradeCard" as const, give: give.uid, card: c.card }));
  });
}

/** Which shelf of the Fence a card is on: the first, every game's; the second, a game's own cards (LN538). */
export type Shelf = "first" | "second";

/** A card on sale at the Fence: its shelf, its place on that shelf, and its slot as the stock or the view holds it. */
export type OnSale<S> = { readonly shelf: Shelf; readonly index: number; readonly slot: S };

/**
 * Every card on sale in a Fence's stock or in its view, both shelves in one row, the first's then the second's (content
 * `Fence.secondShelf`, LN538): the row a buy's place counts in. Every reader of the Fence's cards reads them here, so no
 * reader skips a shelf.
 */
export function cardsForSale(fence: FenceStock): OnSale<FenceCard>[];
export function cardsForSale(fence: FenceView): OnSale<FenceCardView>[];
export function cardsForSale<S>(fence: { readonly cards: readonly S[]; readonly secondShelf?: readonly S[] }): OnSale<S>[] {
  const second = (fence.secondShelf ?? []).map((slot, index) => ({ shelf: "second" as const, index, slot }));
  return [...fence.cards.map((slot, index) => ({ shelf: "first" as const, index, slot })), ...second];
}

/** The cards that come with another thing on its tray (content `FenceDef.trays`), sold or not: none is among `cardsForSale`. */
export function cardsBeside(fence: FenceStock): CardOffer[];
export function cardsBeside(fence: FenceView): CardFaceView[];
export function cardsBeside<C>(fence: { readonly secondShelf?: readonly { readonly with?: C }[]; readonly relics: readonly { readonly with?: C }[] }): C[] {
  return [...(fence.secondShelf ?? []), ...fence.relics].flatMap((s) => (s.with === undefined ? [] : [s.with]));
}

/** The cards of the stock that money buys: all of them, or the second shelf's alone where the first is traded for. */
function cardsForMoney(game: Game, stock: FenceStock): OnSale<FenceCard>[] {
  const all = cardsForSale(stock);
  return game.content.economy.fence.trade === undefined ? all : all.filter((c) => c.shelf === "second");
}

/**
 * The trades the deck can make, affordable unsold items, removable cards (not `never` Junk, not a card its def keeps) while the removal is unused, and
 * leaveFence; then the acts of the modules that are listed at the Fence (mechanic.ts `HubActs.atFence`), none ending it.
 */
export function fenceActions(game: Game, state: GameState): Action[] {
  const screen = state.screen;
  if (screen.screen !== "fence") return [];
  const run = state.run;
  const out: Action[] = [];
  out.push(...trades(game, run, screen.stock));
  for (const { slot } of cardsForMoney(game, screen.stock)) if (!slot.sold && askedNow(game, run, screen.stock, slot.price) <= run.gold) out.push({ t: "buyCard", card: slot.offer.card });
  for (const r of screen.stock.relics) if (!r.sold && askedNow(game, run, screen.stock, r.price) <= run.gold) out.push({ t: "buyRelic", relic: r.relic });
  if (!screen.stock.removalUsed && askedNow(game, run, screen.stock, screen.stock.removalPrice) <= run.gold) {
    for (const c of removable(game, run)) out.push({ t: "removeCard", card: c.uid });
  }
  out.push({ t: "leaveFence" });
  for (const h of hubOffers(game, run, AT_FENCE)) out.push(h.action);
  return out;
}

/**
 * A buy or a removal that leaves nothing at the Fence to pay for leaves it, as leaving does (asks delve
 * A1-fence-one-choice, G2-fence-one-way, G2-fence-buy; WORDS.md rule 8, a page with one choice): on a map, whose stops
 * go straight on, and on the lead board where the content says so (`oneWay`). The step's log says what was bought or
 * taken out, for the page it comes to. Elsewhere (the first game's), and where the content keeps the shop open
 * (`FenceDef.stays`), the Fence stays open with its one way out. A module's act listed at the Fence is something to do
 * there, so the Fence stays while one is listed, and leaves once the last is taken.
 */
function leaveIfOneWay(sim: Sim): void {
  const { game, state } = sim;
  if (game.content.economy.fence.stays === "open") return;
  if (!onMap(game) && game.content.oneWay !== "on") return;
  const left = fenceActions(game, state);
  if (left.length === 1 && left[0]!.t === "leaveFence") endDay(sim);
}

/** Trades, buys, removes (rule 127 price, run.removals + 1), takes a module's act (mechanic.ts `applyHub`) or leaves (the day ends). */
export function fenceAction(sim: Sim, action: Action): void {
  const { game, state } = sim;
  const screen = state.screen;
  if (screen.screen !== "fence") throw new Error(`not at the Fence (${screen.screen})`);
  const run = state.run;
  const stock = screen.stock;
  const pay = (price: number) => {
    if (price > run.gold) throw new Error(`cannot afford ${price} gold`);
    gainGold(sim, -price);
  };
  // The card beside what he bought comes with it (content `FenceDef.trays`).
  const bring = (slot: { readonly with?: CardOffer }, at: number) => {
    if (slot.with === undefined) return;
    const uid = createCard(run, slot.with.card, slot.with.tier, "run", gainPlace(state, at));
    sim.log.emit({ e: "cardGained", card: uid, def: slot.with.card, tier: slot.with.tier, lifetime: "run" });
  };
  switch (action.t) {
    case "tradeCard": {
      const at = stock.cards.findIndex((c) => !c.sold && c.offer.card === action.card);
      const slot = stock.cards[at];
      if (slot === undefined || !trades(game, run, stock).some((t) => t.give === action.give && t.card === action.card)) throw new Error(`card ${action.give} does not pay for ${action.card}`);
      const given = cardOf(run, action.give);
      const { gold } = tradeWorth(game, given.card)!;
      if (gold > 0) pay(gold);
      slot.sold = true;
      const { tier } = given;
      dropFromRun(sim, given.uid);
      const uid = createCard(run, slot.offer.card, tier, "run", gainPlace(state, at));
      sim.log.emit({ e: "cardGained", card: uid, def: slot.offer.card, tier, lifetime: "run" });
      settleRun(sim, "card");
      return leaveIfOneWay(sim);
    }
    case "buyCard": {
      // Both shelves in one row of slots, the second's after the first's: no card is on both (CardDef `fenceOnly`).
      const shelves = cardsForSale(stock);
      const at = shelves.findIndex((c) => !c.slot.sold && c.slot.offer.card === action.card);
      const slot = shelves[at]?.slot;
      if (slot === undefined || (shelves[at]!.shelf === "first" && game.content.economy.fence.trade !== undefined)) throw new Error(`card ${action.card} is not for sale`);
      pay(askedNow(game, run, stock, slot.price));
      slot.sold = true;
      const uid = createCard(run, slot.offer.card, slot.offer.tier, "run", gainPlace(state, at));
      sim.log.emit({ e: "cardGained", card: uid, def: slot.offer.card, tier: slot.offer.tier, lifetime: "run" });
      bring(slot, at);
      settleRun(sim, "card");
      return leaveIfOneWay(sim);
    }
    case "buyRelic": {
      const at = stock.relics.findIndex((r) => !r.sold && r.relic === action.relic);
      const slot = stock.relics[at];
      if (slot === undefined) throw new Error(`relic ${action.relic} is not for sale`);
      pay(askedNow(game, run, stock, slot.price));
      slot.sold = true;
      giveRelic(sim, slot.relic);
      if (slot.with !== undefined) {
        bring(slot, cardsForSale(stock).length + at);
        settleRun(sim, "card");
      }
      return leaveIfOneWay(sim);
    }
    case "removeCard": {
      if (stock.removalUsed) throw new Error("the removal is already used");
      const card = cardOf(run, action.card);
      if (!removable(game, run).includes(card)) throw new Error(`card ${action.card} cannot be removed`);
      pay(askedNow(game, run, stock, stock.removalPrice));
      dropFromRun(sim, card.uid);
      run.removals += 1;
      stock.removalUsed = true;
      settleRun(sim, "card");
      return leaveIfOneWay(sim);
    }
    case "mech":
      applyHub(sim, action.id, action.payload);
      return leaveIfOneWay(sim);
    case "leaveFence":
      return endDay(sim);
    default:
      throw new Error(`not a Fence action: ${action.t}`);
  }
}
