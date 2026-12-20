// The Fence (rules 126-127). Unit: run layer (U5).

import type { Action } from "../actions.ts";
import type { CardDef } from "../content.ts";
import type { Game, Sim } from "../rules.ts";
import type { FenceStock, GameState, RunState } from "../state.ts";
import { rngKeys } from "../rng-keys.ts";
import { drawFrom, rollBelow } from "../rng.ts";
import { cardDef, cardOf, createCard, deckCards, gainPlace, relicDef } from "../engine/lookup.ts";
import { AT_FENCE, applyHub, hubOffers } from "../mechanic.ts";
import { idiv } from "../math.ts";
import { endDay } from "./days.ts";
import { onMap } from "./map.ts";
import { spendOffDuty } from "./off-duty.ts";
import { foundTier, gainGold, giveRelic, relicPool, rewardCards, rollRarity, shopOnlyCards } from "./rewards.ts";

// Roll counters within the visit's stream: two per card (rarity, pick), then
// the half-price picks, then the relics. A pick is a draw (rng.ts drawFrom):
// each candidate's own roll at that counter.
const HALF_PRICE_ROLLS = 100;
const RELIC_ROLLS = 200;

/** Rule 127. Fence-only relics are priced as common ones. */
function relicPrice(game: Game, rarity: "common" | "uncommon" | "rare" | "fence"): number {
  return game.content.economy.relicPrice[rarity === "fence" ? "common" : rarity];
}

/** Rule 127: 75 plus 25 for each removal already bought this run. */
export function removalPrice(game: Game, run: RunState): number {
  const removal = game.content.economy.removal;
  return removal.base + removal.step * run.removals;
}

/**
 * New stock, rolled with rngKeys.fence(act, visit): 6 different cards (one at
 * half price), 3 relics, one removal. Card rarities follow a normal case's
 * offer odds (rule 123) without pity, or the odds `fence.odds` names; relics are
 * any non-boss relic not owned. The last `fence.shopOnly` cards are drawn from
 * the cards sold only here (content `shopOnly`; ask only-skating T3-coin-shop),
 * the rest from the reward pool, which never holds them.
 */
export function rollFenceStock(game: Game, run: RunState): FenceStock {
  const eco = game.content.economy;
  const key = rngKeys.fence(run.act, run.fenceVisits);
  const odds = eco.offerOdds[eco.fence.odds ?? "normal"];
  const fromReward = eco.fence.cards - (eco.fence.shopOnly ?? 0);
  if (fromReward < 0 || fromReward > eco.fence.cards) throw new Error(`fence.shopOnly is ${eco.fence.shopOnly}: from 0 to the stock's ${eco.fence.cards} cards`);
  const pools = { reward: rewardCards(game), shopOnly: shopOnlyCards(game) };
  const cards: FenceStock["cards"] = [];
  for (let i = 0; i < eco.fence.cards; i++) {
    // A slot whose pool is spent stays empty, so a shop-only slot never sells a reward card and the stock never
    // grows past `cards`.
    const left = pools[i < fromReward ? "reward" : "shopOnly"].filter((c) => !cards.some((s) => s.offer.card === c.id));
    if (left.length === 0) continue;
    const rarity = rollRarity(odds, 0, rollBelow(run.seed, key, 2 * i, 10000));
    const ofRarity = left.filter((c) => c.rarity === rarity);
    const from = ofRarity.length > 0 ? ofRarity : left;
    const card = drawFrom(run.seed, key, 2 * i + 1, from, (c) => c.id)!;
    cards.push({ offer: { card: card.id, tier: foundTier(game) }, price: eco.cardPrice[card.rarity], sold: false });
  }
  const full = cards.map((_, i) => i);
  for (let h = 0; h < eco.fence.halfPrice && full.length > 0; h++) {
    const [at] = full.splice(rollBelow(run.seed, key, HALF_PRICE_ROLLS + h, full.length), 1);
    const slot = cards[at!]!;
    cards[at!] = { ...slot, price: idiv(slot.price, 2) };
  }
  const relics: FenceStock["relics"] = [];
  const relicChoices = relicPool(game, run, ["common", "uncommon", "rare", "fence"]);
  for (let j = 0; j < eco.fence.relics; j++) {
    // Rule 129: an owned relic changes the stock only where it would have been drawn.
    const relic = drawFrom(run.seed, key, RELIC_ROLLS + j, relicChoices, (r) => r);
    if (relic === undefined) break;
    relicChoices.splice(relicChoices.indexOf(relic), 1);
    const rarity = relicDef(game.content, relic).rarity;
    if (rarity === "boss") throw new Error(`boss relic ${relic} in the Fence pool`);
    relics.push({ relic, price: relicPrice(game, rarity), sold: false });
  }
  return { cards, relics, removalPrice: removalPrice(game, run), removalUsed: false };
}

/** Spends an off-duty action and shows the Fence. */
export function openFence(sim: Sim): void {
  const run = sim.state.run;
  spendOffDuty(run);
  run.fenceVisits += 1;
  sim.state.screen = { screen: "fence", stock: rollFenceStock(sim.game, run) };
}

/** Rule 135: a Junk card that never leaves cannot be removed. */
/**
 * Rule 126: any card but Junk that never leaves, and never your last Attack card, so every deck can still hurt an
 * enemy a Defeat step names (ruling 11, 2026-12-04: "no beat that only a kill can pass for a deck that may hold no
 * Attack"); never the last copy of a card its def keeps (content `kept`); and never a basic card (content `basic`).
 */
function removable(game: Game, run: RunState) {
  const deck = deckCards(run);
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
  const cards = game.content.cards as Readonly<Record<string, CardDef | undefined>>;
  const defs = deck.map((c) => cards[c.card]);
  const attacks = defs.filter((d) => d?.type === "attack").length;
  const copies = (id: string) => defs.filter((d) => d?.id === id).length;
  return defs.map((def) => {
    if (def === undefined) return false;
    if (def.type === "junk") return def.leaves !== "never";
    // A basic card is the setting's to add and remove, free (content `basic`; ask T3-settings).
    if (def.basic === true) return false;
    if (def.kept === true && copies(def.id) <= 1) return false;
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

/**
 * Affordable unsold items, removable cards (not `never` Junk, not a card its def keeps) while the removal is unused, and
 * leaveFence; then the acts of the modules that are listed at the Fence (mechanic.ts `HubActs.atFence`), none ending it.
 */
export function fenceActions(game: Game, state: GameState): Action[] {
  const screen = state.screen;
  if (screen.screen !== "fence") return [];
  const run = state.run;
  const out: Action[] = [];
  for (const c of screen.stock.cards) if (!c.sold && c.price <= run.gold) out.push({ t: "buyCard", card: c.offer.card });
  for (const r of screen.stock.relics) if (!r.sold && r.price <= run.gold) out.push({ t: "buyRelic", relic: r.relic });
  if (!screen.stock.removalUsed && screen.stock.removalPrice <= run.gold) {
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
 * taken out, for the page it comes to. Elsewhere (the first game's) the Fence stays open with its one way out. A module's
 * act listed at the Fence is something to do there, so the Fence stays while one is listed, and leaves once the last is taken.
 */
function leaveIfOneWay(sim: Sim): void {
  const { game, state } = sim;
  if (!onMap(game) && game.content.oneWay !== "on") return;
  const left = fenceActions(game, state);
  if (left.length === 1 && left[0]!.t === "leaveFence") endDay(sim);
}

/** Buys, removes (rule 127 price, run.removals + 1), takes a module's act (mechanic.ts `applyHub`) or leaves (the day ends). */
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
  switch (action.t) {
    case "buyCard": {
      const at = stock.cards.findIndex((c) => !c.sold && c.offer.card === action.card);
      const slot = stock.cards[at];
      if (slot === undefined) throw new Error(`card ${action.card} is not for sale`);
      pay(slot.price);
      slot.sold = true;
      const uid = createCard(run, slot.offer.card, slot.offer.tier, "run", gainPlace(state, at));
      sim.log.emit({ e: "cardGained", card: uid, def: slot.offer.card, tier: slot.offer.tier, lifetime: "run" });
      return leaveIfOneWay(sim);
    }
    case "buyRelic": {
      const slot = stock.relics.find((r) => !r.sold && r.relic === action.relic);
      if (slot === undefined) throw new Error(`relic ${action.relic} is not for sale`);
      pay(slot.price);
      slot.sold = true;
      giveRelic(sim, slot.relic);
      return leaveIfOneWay(sim);
    }
    case "removeCard": {
      if (stock.removalUsed) throw new Error("the removal is already used");
      const card = cardOf(run, action.card);
      if (!removable(game, run).includes(card)) throw new Error(`card ${action.card} cannot be removed`);
      pay(stock.removalPrice);
      delete run.deck[card.uid];
      run.removals += 1;
      stock.removalUsed = true;
      sim.log.emit({ e: "cardRemoved", card: card.uid });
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
