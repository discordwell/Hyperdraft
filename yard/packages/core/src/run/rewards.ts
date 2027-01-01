// Closing a case and its rewards (rules 96, 100-102, 123-125). Unit: run layer (U5).

import type { Action } from "../actions.ts";
import type { ByRarity, CardDef, CaseTier, Content, EndingSays, EndingSlot, Gold, Line, PassPay, PayWay, PlayableCardDef, PrizeThing, RelicDef, RelicRarity, StopDoes } from "../content.ts";
import type { CardId, CaseId, RelicId, Seed } from "../ids.ts";
import type { Effect } from "../ops.ts";
import type { EncSim, Game, Sim } from "../rules.ts";
import type { CardInstance, CardOffer, GameState, RewardChoice, RewardOffer, RewardRoll, RunState, ThingOffer } from "../state.ts";
import { cardsTaken } from "../state.ts";
import type { EncounterKey, RngKey } from "../rng-keys.ts";
import { rngKeys } from "../rng-keys.ts";
import { drawFrom, drawWeighted, rollBelow, rollIndex, shuffled } from "../rng.ts";
import { cardDef, caseDef, createCard, deckCards, dropFromRun, gainPlace, relicDef } from "../engine/lookup.ts";
import { healPlayer } from "../engine/damage.ts";
import { drive, evalAmount, evalCondition, runEffect } from "../engine/interpreter.ts";
import { activeTriggers, fireHook } from "../engine/triggers.ts";
import { pushTrigger } from "../engine/interpreter.ts";
import { loseKept } from "../engine/taken.ts";
import type { OfferSlot } from "./economy.ts";
import { changedBy, economyMods, economyValue, goldBounds, offerSlots, paidGold, wayGold } from "./economy.ts";
import { clamp, idiv } from "../math.ts";
import type { Bps } from "../math.ts";
import { healAfterCase } from "./difficulty.ts";
import { actEnds, endDay, startDay } from "./days.ts";
import { addFollowUps, dropClosedLeads, joinsTake, leadsToCome, shiftOpenLeads, tierGold } from "./leads.ts";
import { runCondition } from "./flags.ts";
import type { EndingPanel } from "../events.ts";
import { wordsOf } from "../text/words.ts";
import type { OfferPlace } from "../mechanic.ts";
import { applyHub, hubAtOf, hubOffers, mechEarned, mechLikelier, mechOffer, mechOfferCards, mechOfferTier, mechOfferWeight, mechOffersRelic, mechRelicSuits, settleRun } from "../mechanic.ts";
import { actKeepsKit, dealFindOf, startKit } from "./kit.ts";
import { dealRule, mayGain } from "../content.ts";
import { inPurse } from "../engine/energy.ts";
import { favorsOf, gainFavor, nextToOwe, rackOf } from "../engine/favors.ts";
import { restHealOf, topTier, workable } from "./off-duty.ts";
import { setFlag } from "./flags.ts";
import { waysOf } from "./jobs.ts";
import { lowerMostHealth, raiseMostHealth } from "./most-health.ts";
import { removable } from "./fence.ts";
import { laidOutFor } from "./informant.ts";
import { mapRulesOf, namesOff, playOpening, shopAhead, stopPay } from "./map.ts";
import { closed, keepSeen, mayOffer, strangerNames, strangersTo } from "./met.ts";
import { fightsLeft } from "./worn.ts";

export type RewardRarity = keyof ByRarity<number>;
export type RewardCard = PlayableCardDef & { readonly rarity: RewardRarity };

/** Roll counters within one offer stream: three per card (rarity, pick, upgrade). */
const ROLLS_PER_CARD = 3;
/** The defining module's own rolls on a page (mechanic.ts `OfferPlace.roll`), apart from every slot's. */
const PLACE_ROLLS = 100;
/** Which cards of an offer come made better (`RewardGrant` upgraded), apart from every slot's and the module's. */
const BETTER_ROLLS = 1000;

// ---------------------------------------------------------------------------
// Run-level changes with their events

/** Rule 98: heals up to max HP and emits `hp`. Returns the HP healed. */
export function healRun(sim: Sim, n: number): number {
  const run = sim.state.run;
  const healed = healPlayer(run, n);
  if (healed > 0) sim.log.emit({ e: "hp", unit: { unit: "player" }, delta: healed, after: run.hp, cause: "heal" });
  return healed;
}

/** Money gained, or spent (`delta` below 0). What is gained is heard by the defining module (mechanic.ts `Mechanic.earned`). */
export function gainGold(sim: Sim, delta: number, usual?: { readonly gold: number; readonly by: readonly RelicId[] }): void {
  const run = sim.state.run;
  run.gold += delta;
  sim.log.emit({ e: "gold", delta, after: run.gold, ...(usual === undefined ? {} : { usual }) });
  inPurse(sim);
  if (delta > 0) mechEarned(sim, delta);
}

/**
 * Gives a relic. A relic that changes lead lifespans (V32) changes the leads already open too, since the number is read
 * live. One that changes the days off an act gives or takes them in the act it is gained, as well as in each act after:
 * the days left are counted out as an act starts (days.ts), so Pullman Ticket bought at the Fence gave nothing in that
 * act and nothing at all in the last (the doubled pool's review, 2026-12-20).
 */
export function giveRelic(sim: Sim, relic: RelicId, how?: "drawn"): void {
  const run = sim.state.run;
  const daysOff = economyValue(sim.game, run, "offDutyPerAct");
  shiftOpenLeads(sim, () => {
    run.relics.push(relic);
    sim.log.emit({ e: "relic", relic, ...(how === undefined ? {} : { drawn: true as const }) });
  });
  run.offDutyLeft = Math.max(0, run.offDutyLeft + economyValue(sim.game, run, "offDutyPerAct") - daysOff);
  // A relic that adds max HP adds it as it is given, and heals the same, so the HP missing stays as it was.
  const more = relicDef(sim.game.content, relic).maxHp ?? 0;
  if (more > 0) {
    run.maxHp += more;
    healRun(sim, more);
  }
  // One that takes most health leaves at least 1, and health over the new most goes with it.
  if (more < 0) {
    run.maxHp = Math.max(1, run.maxHp + more);
    const over = run.hp - run.maxHp;
    if (over > 0) {
      run.hp = run.maxHp;
      sim.log.emit({ e: "hp", unit: { unit: "player" }, delta: -over, after: run.hp, cause: "damage" });
    }
  }
}

/** Takes a relic away for good, and what it gave with it: the days off, and the most health (never under 1). */
export function takeRelicAway(sim: Sim, relic: RelicId): void {
  const run = sim.state.run;
  const daysOff = economyValue(sim.game, run, "offDutyPerAct");
  shiftOpenLeads(sim, () => {
    run.relics = run.relics.filter((r) => r !== relic);
  });
  run.offDutyLeft = Math.max(0, run.offDutyLeft + economyValue(sim.game, run, "offDutyPerAct") - daysOff);
  const gave = relicDef(sim.game.content, relic).maxHp ?? 0;
  if (gave > 0) lowerMostHealth(sim, gave);
  else run.maxHp -= gave;
}

/** A fight is won and paid: each relic that wears out in such a fight has one more behind it, and the ones that are done go. */
function wearRelics(sim: Sim, tier: CaseTier): void {
  const run = sim.state.run;
  for (const relic of [...run.relics]) {
    const left = fightsLeft(sim.game, run, relic);
    if (left === null || (relicDef(sim.game.content, relic).against ?? tier) !== tier) continue;
    const { [relic]: been, ...others } = run.worn ?? {};
    run.worn = left <= 1 ? others : { ...others, [relic]: (been ?? 0) + 1 };
    if (left > 1) continue;
    takeRelicAway(sim, relic);
    sim.log.emit({ e: "relicWorn", relic });
  }
}

// ---------------------------------------------------------------------------
// Pools and rolls

/**
 * The tier a card found in a run starts at: the starter's (`Tuning.starterTier`), so no card found is weaker than the
 * same card in the starter deck. delve's starter is slate and its offers were bare, a tier below it (T5 r4 looker-rules
 * R2). The first game states no starter tier: 0.
 */
export const foundTier = (game: Game): number => game.content.tuning.starterTier ?? 0;

/**
 * The tier a card offered now arrives at (rule 125), `roll` a keyed roll in [0, 10000). Under `Economy.offerTierByAct`
 * (A4 r2, 2026-12-18; the second game's LN439, LN440, LN461): the act's tier, or one below it at the act's share, rares
 * among them, never below the found tier. Without it: the found tier, one more at `upgradedOfferByAct`'s chance, a rare
 * never.
 */
export function offerTier(game: Game, run: RunState, rarity: RewardRarity, roll: () => number): number {
  const eco = game.content.economy;
  const byAct = actTier(game, run, roll);
  if (byAct !== null) return mechOfferTier(game, run, byAct);
  const chance = rarity === "rare" ? 0 : eco.upgradedOfferByAct[Math.min(run.act, 3) - 1]!;
  return mechOfferTier(game, run, foundTier(game) + (chance > 0 && roll() < chance ? 1 : 0));
}

/** The act's tier under `Economy.offerTierByAct`, or one below it at the act's share, never below the found tier; null without it. */
function actTier(game: Game, run: RunState, roll: () => number): number | null {
  const by = game.content.economy.offerTierByAct;
  if (by === undefined) return null;
  const act = Math.min(Math.max(run.act, 1), by.tier.length) - 1;
  const below = by.below[act]! > 0 && roll() < by.below[act]! ? 1 : 0;
  return Math.max(foundTier(game), by.tier[act]! - below);
}

/**
 * The tier of a prize stop's stated card, the `i`-th it lists (A4 r2 fixer, 2026-12-19; the second game's LN439:
 * Keld's bench offered its Drystone Wall at the starter's stone in Act 3): under `Economy.offerTierByAct` the act's tier
 * or one below, as an offer's; else, or for a roll saved with no key, the found tier.
 */
function prizeTier(game: Game, run: RunState, key: RngKey | undefined, i: number): number {
  return mechOfferTier(game, run, (key === undefined ? null : actTier(game, run, () => rollBelow(run.seed, key, i, 10000))) ?? foundTier(game));
}

/** Whether this run may offer the card or relic at all (`Content.notOffered`: what the pack or a deal keeps out). */
export const isOffered = (game: Game, id: CardId | RelicId): boolean => game.content.notOffered?.includes(id) !== true;

/** How a card is sold only at the shop: in its first shelf's last slots (CardDef `shopOnly`), or on its second shelf (`fenceOnly`). */
type SoldOnly = "shopOnly" | "fenceOnly";

/**
 * Playable cards that are common, uncommon or rare, in content order: the ones sold only at the shop in the way `only`
 * names, or with null the rest, which every other offer draws.
 */
function cardsOfRarity(game: Game, only: SoldOnly | null): RewardCard[] {
  const out: RewardCard[] = [];
  for (const def of Object.values(game.content.cards)) {
    if (def.type === "junk" || !isOffered(game, def.id)) continue;
    const sold = def.shopOnly === true ? "shopOnly" : def.fenceOnly === true ? "fenceOnly" : null;
    if (sold !== only) continue;
    const rarity = def.rarity;
    if (rarity === "common" || rarity === "uncommon" || rarity === "rare") out.push({ ...def, rarity });
  }
  return out;
}

/**
 * The reward pool: playable cards that are common, uncommon or rare, but for the cards only the shop sells. A fight's
 * reward, a prize's card and the shop's first shelf draw from it.
 */
export function rewardCards(game: Game): RewardCard[] {
  return cardsOfRarity(game, null);
}

/** The cards sold only at the shop (content `shopOnly`; ask only-skating T3-coin-shop): what its last `fence.shopOnly` slots draw. */
export function shopOnlyCards(game: Game): RewardCard[] {
  return cardsOfRarity(game, "shopOnly");
}

/** The cards only the shop sells (CardDef `fenceOnly`; LN538): its second shelf's pool (fence.ts rollFenceStock). */
export function fenceOnlyCards(game: Game): RewardCard[] {
  return cardsOfRarity(game, "fenceOnly");
}

/**
 * The cards of `from` that may stand in an offer to somebody with this deck, beside the cards already `laid` in it: a card
 * that only makes a thing (CardDef `onlyMakes`) stands where one of those spends it. Where that leaves none, all may.
 */
export function ofUse(game: Game, deck: readonly { readonly card: string }[], laid: readonly CardId[], from: readonly RewardCard[]): readonly RewardCard[] {
  if (from.every((c) => c.onlyMakes === undefined)) return from;
  const cards = game.content.cards as Readonly<Record<string, CardDef | undefined>>;
  const spends = (id: string): readonly string[] => {
    const def = cards[id];
    return def === undefined || def.type === "junk" ? [] : (def.spends ?? []);
  };
  const spent = new Set([...deck.map((c) => c.card), ...laid].flatMap((id) => spends(id)));
  const may = from.filter((c) => c.onlyMakes === undefined || spent.has(c.onlyMakes));
  return may.length > 0 ? may : from;
}

/**
 * Rule 100's gold for the fight `enc` closes: a whole number in its tier's range (content `goldRange`; LN540), each as
 * likely, drawn once on a key of its own so no other roll of the run moves; one number draws no roll. The log's `gold`
 * says what was paid. `stop`: what the map's stop pays in the tier's place. What the relics held make of it is `paidGold`'s.
 */
export function caseGold(game: Game, run: RunState, tier: CaseTier, enc: EncounterKey, times = 1, way: PayWay | null = null, stop?: Gold): number {
  if (way?.upFront === true) return 0;
  const { min, max } = way === null ? tierGold(game, run, tier, times, stop) : wayGold(run, way);
  return max === min ? min : min + rollIndex(run, rngKeys.gold(enc), max - min + 1);
}

/** The ways this case can pay (content `CaseDef.pays`, or its kind of lead's own), or undefined for a case its tier pays. */
export const waysHere = (es: EncSim): readonly PayWay[] | undefined => waysOf(es.game, es.run, caseDef(es.game.content, es.enc.caseId), es.enc.job);

const asTheCase = { source: { src: "case" as const }, target: null, subject: null, paired: false };

/** The same ways as the room stands now: one whose gold is counted (`PayWay.counts`) at what it comes to. */
export const waysNow = (es: EncSim): readonly PayWay[] | undefined => waysHere(es)?.map((w) => {
  if (w.counts === undefined) return w;
  const { min, max } = goldBounds(w.gold);
  return { ...w, gold: clamp(evalAmount(es, w.counts, asTheCase), min, max) };
});

/** The one it is paying as the room stands now, or null for a case its tier pays. */
export function wayPaid(es: EncSim): PayWay | null {
  return waysNow(es)?.find((w) => w.when.every((c) => evalCondition(es, c, asTheCase))) ?? null;
}

/** Whether a run may be offered a relic now: it does not hold it, the game offers it at all, a relic that names its acts is in one of them (RelicDef.acts), and the defining module has a use for it. */
const offerable = (game: Game, run: RunState, r: RelicDef): boolean => !run.relics.includes(r.id) && isOffered(game, r.id) && (r.acts === undefined || r.acts.includes(run.act)) && mechOffersRelic(game, run, r.id) && mayOffer(run, () => namesOff(game, run), r);

/** Relics of these rarities the player does not own that are dealt anywhere (no `RelicPlace`, or one of a fight's that says `too`), in content order. */
export function relicPool(game: Game, run: RunState, rarities: readonly RelicRarity[]): RelicId[] {
  if (dealRule(game, "favorsForRelics") !== undefined) return [];
  const pool = Object.values(game.content.relics)
    .filter((r) => rarities.includes(r.rarity) && (r.place === undefined || (r.place.at === "case" && r.place.too === true)) && offerable(game, run, r))
    .map((r) => r.id);
  return run.shown?.act === run.act ? unseen(game, pool, run.shown.relics) : pool;
}

/**
 * How likely a relic of this rarity is beside another, by the content alone (`Economy.relicOdds`, `Economy.finds`): 1 where it says
 * nothing. A boss's all count alike, so among themselves they are drawn evenly.
 */
export function relicOdds({ economy: { relicOdds: by, finds } }: Content, rarity: RelicRarity): number {
  if (rarity === "boss") return finds?.odds ?? 1;
  return by === undefined ? 1 : rarity === "fence" ? (by.fence ?? by.common) : by[rarity];
}

/** The same with what the defining module makes likelier for this run: what every draw of a relic weighs it by. */
export const relicWeight = (game: Game, run: RunState, relic: RelicId): number => relicOdds(game.content, relicDef(game.content, relic).rarity) * mechLikelier(game, run, relic);

/** The act's find while it can still be met (content `Economy.finds`), or undefined: it is the same one all act, so a run that holds it or was shown it meets no other. */
function findOf(game: Game, run: RunState): RelicId | undefined {
  if (game.content.economy.finds === undefined || dealRule(game, "favorsForRelics") !== undefined) return undefined;
  const all = Object.values(game.content.relics).filter((r) => r.found === true && isOffered(game, r.id) && (r.acts === undefined || r.acts.includes(run.act)));
  const find = drawFrom(run.seed, rngKeys.find(run.act), 0, all, (r) => r.id);
  return find !== undefined && offerable(game, run, find) && !(run.shown?.act === run.act && run.shown.relics.includes(find.id)) ? find.id : undefined;
}

/** What may lie on the road, at a hard fight's table, in a stash or in a shop: the relics of these rarities, and the act's find. */
export function roadRelics(game: Game, run: RunState, rarities: readonly RelicRarity[] = ORDINARY): RelicId[] {
  const find = findOf(game, run);
  return [...relicPool(game, run, rarities), ...(find === undefined ? [] : [find])];
}

/** `pool` without the relics seen already, or all of it where that leaves too few for an offer. */
function unseen(game: Game, pool: RelicId[], seen: readonly RelicId[]): RelicId[] {
  const left = pool.filter((r) => !seen.includes(r));
  return left.length >= game.content.economy.offerSize ? left : pool;
}

/** Keeps what a relic choice, a shop or a room has just shown: those offered once (content `RelicDef.is`), and all of them in a game that offers them `fresh` (`offersRelics`). */
export function showRelics(game: Game, run: RunState, relics: readonly RelicId[], first = false): void {
  keepSeen(game, run, relics);
  if (game.content.offersRelics !== "fresh" || relics.length === 0) return;
  const was = run.shown ?? { act: run.act, relics: [], first: [] };
  run.shown = { act: run.act, relics: [...new Set([...(was.act === run.act ? was.relics : []), ...relics])], first: first ? [...relics] : was.first };
}

/** The relics a fight's own relic choice always has (content `RelicPlace` case), or a prize stop's draws one from (prize), in content order. */
function relicsOf(game: Game, run: RunState, at: { readonly case: CaseId } | "prize"): RelicId[] {
  const here = (r: RelicDef): boolean => (at === "prize" ? r.place?.at === "prize" : r.place?.at === "case" && r.place.cases.includes(at.case));
  return Object.values(game.content.relics)
    .filter((r) => here(r) && offerable(game, run, r))
    .map((r) => r.id);
}

/**
 * Rules 123-124: the rarity a roll in [0, 10000) lands on. Pity is added to the
 * rare chance and taken from the common chance, and neither goes below 0.
 */
export function rollRarity(odds: ByRarity<Bps>, pity: Bps, roll: number): RewardRarity {
  const rare = clamp(odds.rare + pity, 0, 10000 - odds.uncommon);
  if (roll < rare) return "rare";
  if (roll < rare + odds.uncommon) return "uncommon";
  return "common";
}

/** Which rarity stands in for one the pool has no card of, the nearest first: a rare's place never goes to a common while an uncommon is left. */
const INSTEAD: Readonly<Record<RewardRarity, readonly RewardRarity[]>> = { rare: ["rare", "uncommon", "common"], uncommon: ["uncommon", "common", "rare"], common: ["common", "uncommon", "rare"] };

/** The cards of the rarity rolled, or where none is left those of the nearest. */
export function nearestRarity(left: readonly RewardCard[], wanted: RewardRarity): readonly RewardCard[] {
  for (const r of INSTEAD[wanted]) {
    const of = left.filter((c) => c.rarity === r);
    if (of.length > 0) return of;
  }
  return left;
}

function rollOffer(game: Game, run: RunState, key: RngKey, slots: readonly OfferSlot[], tier: OfferPlace["tier"]): CardOffer[] {
  const eco = game.content.economy;
  const cards = rewardCards(game);
  // The defining module's weight on each card (Mechanic.offerWeight; ask T3-weights), read from the run as it stands now.
  const weigh = mechOfferWeight(game, run);
  const out: CardOffer[] = [];
  slots.forEach((slot, i) => {
    const n = ROLLS_PER_CARD * i;
    const at: OfferPlace = { place: i, of: slots.length, tier, roll: (k, below) => rollBelow(run.seed, key, PLACE_ROLLS + k, below) };
    const laid = out.map((o) => o.card);
    const pool = mechOfferCards(game, run, cards, laid);
    const weight = new Map(weigh === null ? [] : pool.map((c) => [c.id, weigh(c.id, at)] as const));
    const all = ofUse(game, deckCards(run), laid, pool.filter((c) => !laid.includes(c.id)));
    // A card that weighs 0 does not stand here, unless every one does.
    const may = all.filter((c) => weight.get(c.id) !== 0);
    const left = may.length > 0 ? may : all;
    if (left.length === 0) return;
    // The maintainer's ruling (2026-12-07, teeth-check): a power slot is one of the decks' powers, whatever its rarity,
    // else a rare.
    const power = slot === "power" ? left.filter((c) => (eco.powers ?? []).includes(c.id)) : [];
    const wanted = slot === "power" || slot === "rare" ? "rare" : rollRarity(eco.offerOdds[slot], run.rarePity, rollBelow(run.seed, key, n, 10000));
    const from = power.length > 0 ? power : nearestRarity(left, wanted);
    // A rare you left comes back only when there is no other. Regression (a player on Hard, 2026-12-24): one rare was offered four times in an evening.
    const news = eco.raresLeftLast === true && from[0]!.rarity === "rare" ? from.filter((c) => run.leftBehind?.cards.includes(c.id) !== true) : from;
    const card = (weigh === null ? drawFrom(run.seed, key, n + 1, news.length > 0 ? news : from, (c) => c.id) : drawWeighted(run.seed, key, n + 1, news.length > 0 ? news : from, (c) => c.id, (c) => (may.length > 0 ? weight.get(c.id)! : 1)))!;
    if (card.rarity === "common") run.rarePity += eco.rarePity.perCommon;
    if (card.rarity === "rare") run.rarePity = eco.rarePity.start;
    out.push({ card: card.id, tier: offerTier(game, run, card.rarity, () => rollBelow(run.seed, key, n + 2, 10000)) });
  });
  return out;
}

/**
 * Rules 123-125: different cards, each as its slot draws it (economy.ts offerSlots; V32: every card reward, the boss's
 * rares included, offers economyValue's number), with rare pity, maybe upgraded by act; the card of a slot's rarity drawn
 * by the defining module's weight where it states one (Mechanic.offerWeight). `cards`: the number that module gave the
 * fight (Mechanic.offer). Updates run.rarePity.
 */
export function rollCardOffer(game: Game, run: RunState, key: RngKey, tier: CaseTier | "rare" | "power", joins?: CaseTier, cards?: number): CardOffer[] {
  return rollOffer(game, run, key, offerSlots(game, run, tier, joins, cards), tier);
}

/**
 * Up to `count` different relics from the pool, drawn from `start` on the
 * key's stream (rng.ts drawWeighted), so an owned relic changes the draw only
 * where it would have been drawn (rule 129).
 */
export function rollRelics(game: Game, run: RunState, key: RngKey, pool: RelicId[], count: number, start: number): RelicId[] {
  const out: RelicId[] = [];
  for (let i = 0; i < count; i++) {
    // Two with the same catch are one choice fewer (RelicDef.apart).
    const catches = out.map((r) => relicDef(game.content, r).apart), others = pool.filter((r) => ((a) => a === undefined || !catches.includes(a))(relicDef(game.content, r).apart));
    const relic = drawWeighted(run.seed, key, start + i, others.length > 0 ? others : pool, (r) => r, (r) => relicWeight(game, run, r));
    if (relic === undefined) break;
    pool.splice(pool.indexOf(relic), 1);
    out.push(relic);
  }
  return out;
}

/** A place's rolls on a relic choice's stream, apart from the ordinary draws'. */
const OWN_RELIC_ROLLS = 50;
/** The roll of the one that suits, and how far after it on the same stream the roll lies that says which. */
const SUITED_RELIC_ROLL = 60;

/**
 * The relic of a choice that is there because it suits what the run holds (`Mechanic.relicSuits`): as rare as any other draw
 * from `pool`, since the first roll says the rarity and only the second which of that rarity suits. Where none of it does,
 * the first roll's own stands. So what suits chooses who comes, never how seldom (2026-12-28: a rare one that suited most
 * decks lay before a player twice as often as a common one).
 */
export function rollSuited(game: Game, run: RunState, key: RngKey, pool: readonly RelicId[], suits: (relic: RelicId) => boolean, at: number): RelicId | undefined {
  const draw = (from: readonly RelicId[], n: number): RelicId | undefined => drawWeighted(run.seed, key, n, from, (r) => r, (r) => relicWeight(game, run, r));
  const rarity = (r: RelicId): RelicRarity => relicDef(game.content, r).rarity;
  const any = draw(pool, at);
  return any === undefined ? undefined : (draw(pool.filter((r) => rarity(r) === rarity(any) && suits(r)), at + SUITED_RELIC_ROLL) ?? any);
}

/** The rarities any place but a boss draws its relics from. */
const ORDINARY: readonly RelicRarity[] = ["common", "uncommon", "rare"];

/** The relics a run was offered and left, where the game draws those last (`Economy` leftLast); none where it does not. */
const drawnLast = (game: Game, run: RunState): readonly RelicId[] => (game.content.economy.leftLast === true ? (run.leftBehind?.relics ?? []) : []);

/** `count` different relics to be chosen from, drawn as `rollRelics` draws them; those the game draws last stand in only where the rest are too few. */
export function rollOffered(game: Game, run: RunState, key: RngKey, pool: readonly RelicId[], count: number, start: number): RelicId[] {
  const last = drawnLast(game, run);
  const first = rollRelics(game, run, key, pool.filter((r) => !last.includes(r)), count, start);
  return [...first, ...rollRelics(game, run, key, pool.filter((r) => last.includes(r)), count - first.length, start + first.length)];
}

/**
 * `count` relics of a choice: the place's own first (`own`, `ownCount` of them), then one that suits what the run holds
 * unless one of those does (`suits`, null where the game looks for none; never one the game draws last), then the
 * ordinary `pool`'s.
 */
function rollWithOwn(game: Game, run: RunState, key: RngKey, own: RelicId[], ownCount: number, pool: readonly RelicId[], count: number, suits: ((relic: RelicId) => boolean) | null = null): RelicId[] {
  const out = rollOffered(game, run, key, own, Math.min(ownCount, count), OWN_RELIC_ROLLS);
  const rest = (): RelicId[] => pool.filter((r) => !out.includes(r));
  if (suits !== null && out.length < count && !out.some(suits)) {
    const last = drawnLast(game, run);
    const suited = rollSuited(game, run, key, rest().filter((r) => !last.includes(r)), suits, SUITED_RELIC_ROLL);
    if (suited !== undefined) out.push(suited);
  }
  return [...out, ...rollOffered(game, run, key, rest(), count - out.length, 0)];
}

// ---------------------------------------------------------------------------
// Closing a case

/**
 * The case's own closing effect. Rule 39 stops effects once the case has
 * closed, and this effect belongs to the closing itself, so it runs with the
 * outcome cleared and the outcome is put back after.
 */
function runCloseEffect(es: EncSim, effect: Effect): void {
  if (effect.length === 0) return;
  const outcome = es.enc.outcome;
  es.enc.outcome = null;
  runEffect(es, effect, { source: { src: "case" }, target: null, subject: null, paired: false }, null);
  es.enc.outcome = outcome;
}

export function isLastAct(game: Game, run: RunState): boolean {
  const acts = game.content.acts;
  return acts[acts.length - 1]!.act === run.act;
}

/**
 * V32: a relic that sets the heal after a case to 0 says "You heal no HP when
 * you close a case", so nothing heals while a case closes: not rule 96's
 * heal, nor a `caseClosed` trigger's (The Float). Rule 186's heal between
 * acts is not a heal on closing a case, so such a relic does not stop it.
 */
function healsOnClose(game: Game, run: RunState): boolean {
  return !economyMods(game, run, "healAfterCase").some((m) => m.set === 0);
}

/**
 * V27: `caseClosed` triggers, after the heal and before the gold. Like the
 * onClose effect, they belong to the closing, so they run with the outcome
 * cleared and it is put back after. Without heals on closing they run
 * without their `heal` operations, in fireHook's order (a caseClosed effect
 * holds only `heal` and `reward`, OPS_ALLOWED_IN.run).
 */
function fireCaseClosed(es: EncSim, heals: boolean): void {
  const outcome = es.enc.outcome;
  es.enc.outcome = null;
  if (heals) fireHook(es, { on: "caseClosed" });
  else {
    const firing = activeTriggers(es).filter(({ trigger }) => trigger.on === "caseClosed");
    // Pushed in reverse so the first runs first, as fireHook pushes them.
    for (const { trigger, source } of firing.reverse()) {
      const effect = trigger.effect.filter((op) => op.op !== "heal");
      if (effect.length > 0) pushTrigger(es, effect, { source, target: null, subject: null, paired: false }, { when: trigger.when, by: source, on: trigger.on });
    }
  }
  drive(es);
  es.enc.outcome = outcome;
}

/** Whether winning this fight wins the run: the last act's boss, which pays nothing (rule 102). */
const winsRun = (es: EncSim): boolean => caseDef(es.game.content, es.enc.caseId).tier === "boss" && isLastAct(es.game, es.run);

/**
 * How many cards the fight's own card reward would show were it won as it stands, 0 where it gives none: what
 * `closeCase` below then rolls, so a page can show it while the fight is on.
 */
export function fightOffer(es: EncSim): number {
  if (dealRule(es.game, "casePays") !== undefined || winsRun(es) || es.enc.unpaid === true || es.enc.soured || wayPaid(es)?.card === false) return 0;
  return offerSlots(es.game, es.run, caseDef(es.game.content, es.enc.caseId).tier, undefined, mechOffer(es)).length;
}

/**
 * Rule 96, called by encounter.finishEncounter on victory, while the encounter
 * is still on screen: the case's onClose effect; heal; caseClosed triggers
 * (V27); gold; an elite's relic;
 * bonus grants from `reward` operations; run.closed; then the reward screen
 * with the card choice (and, after the boss of any act but the last, rule 101's
 * boss relic choice and rare card choice), each choice rolled as it comes
 * up. After such a boss's last choice the act ends (rule 186, in
 * days.endDay, where the heal between acts is). The last act's boss wins the
 * run at once and pays nothing (rule 102).
 */
export function closeCase(es: EncSim): void {
  const { game, run, enc } = es;
  const def = caseDef(game.content, enc.caseId);
  const soured = enc.soured;
  // Rule 101: a boss pays a boss relic too. The last act's never comes to it: it wins the run and pays nothing (rule 102).
  const bossWithExtras = def.tier === "boss";
  es.log.open("reward", def.name);
  const way = wayPaid(es);
  loseKept(es);
  runCloseEffect(es, def.onClose);
  if (def.told !== undefined) es.log.emit({ e: "told", case: def.id, says: def.told });
  // Rule 102 (run-whole.md R9, 2026-12-06): closing the last act's boss case wins the run and pays nothing. A card, gold
  // and a heal after the last fight buy nothing; the ending plays at once.
  if (winsRun(es)) {
    closed(game, run, def.id);
    es.log.close();
    // One that leads on to another: he says first whether he goes (days.ts `boardAction`).
    if (enc.onward === "asked") {
      run.onward = def.leadsOn!;
      es.state.screen = { screen: "board" };
      return;
    }
    winRun(es);
    return;
  }
  if (enc.lostDay !== undefined) healRun(es, enc.lostDay.heals);
  const tonight = enc.tonight === true ? { tonight: true as const } : {};
  if (enc.unpaid === true) {
    wearRelics(es, def.tier);
    closed(game, run, def.id);
    es.log.close();
    const nothing = { screen: "reward" as const, queue: [], later: [], followUps: def.followUps, bossClosed: false, ...tonight };
    es.state.screen = nothing;
    nextChoice(es, nothing);
    // The day he slept through: it brings what a day brings, and goes; never the act's last case's own day.
    if (enc.lostDay !== undefined && onBoard(es.state) && run.day < game.content.economy.daysPerAct) endDay(es);
    return;
  }
  const heals = healsOnClose(game, run);
  healRun(es, healAfterCase(game, run));
  fireCaseClosed(es, heals);
  // Rules 190, 191: the case's find goes into the kit, or a refused find's 15 gold comes before the case's own; what a full
  // kit leaves behind for an elite's is the first thing chosen.
  const ofKit = dealFindOf(es, def, gainGold);
  const stop = stopPay(game, run);
  const usual = caseGold(game, run, def.tier, enc.key, (def.goldTimes ?? 1) * (enc.coinTimes ?? 1), way, stop?.gold);
  const paid = paidGold(game, run, usual);
  gainGold(es, paid, paid === usual ? undefined : { gold: usual, by: changedBy(game, run, "goldTimes") });
  wearRelics(es, def.tier);
  // Rule 43: a `reward` operation paid its gold at once; its cards and relics are given here.
  const bonus: RewardRoll[] = [];
  // Rule 100 (the one tuning's dial, 2026-12-08, BRIEF 5.19, the owner: "consistent double card rewards for elites ... We
  // can have a strong reward or maybe a larger pool of cards but having two makes elites really good"): an elite's own
  // card reward joins its take, one choice of five (a power, a rare and 3 at elite odds) where there were two screens.
  // Replayed on the expert's 51 elites, the cards an elite gives fall from +2.6 HP a fight to about +2.25, a power still
  // on offer at every elite (notes/one-tuning-design.md 3.5). Soured, it pays no card of its own, and the take is alone.
  let joined = false;
  const noCards = dealRule(game, "casePays");
  const owed = dealRule(game, "favorsForRelics");
  const cards = mechOffer(es);
  // What the way it closed gives beside its gold and its card comes with what the fight itself promised.
  const grants = [...enc.bonusRewards, ...(way?.gives ?? [])];
  const upgraded = grants.reduce((n, g) => n + (g.grant === "upgraded" ? g.n : 0), 0);
  const counted = { ...(cards === undefined ? {} : { cards }), ...(upgraded === 0 ? {} : { upgraded }) };
  grants.forEach((grant, i) => {
    const key = rngKeys.bonus(enc.key, i + 1);
    // Rule 100's take (teeth): an elite case's own rares (or a power first), named on screen as the elite's take.
    const take = def.tier === "elite" && grant.grant === "card" && (grant.tier === "rare" || grant.tier === "power");
    const joins = take && !joined && joinsTake(def, soured);
    if (joins) joined = true;
    // A deal that pays no cards pays gold for one a lead promised.
    if (grant.grant === "card" && noCards !== undefined) gainGold(es, noCards.gold);
    else if (grant.grant === "card") bonus.push({ choice: "card", key, tier: grant.tier, ...(grant.beside === true ? { beside: true as const } : {}), ...(take ? { take: true as const } : {}), ...(joins ? { joins: def.tier, ...counted } : {}) });
    if (owed !== undefined && (grant.grant === "relic" || grant.grant === "namedRelic" || grant.grant === "relicOf")) {
      bonus.push(...owedRolls(es, 1));
      return;
    }
    if (grant.grant === "relic" && grant.tier !== "boss") {
      for (const relic of rollRelics(game, run, key, grant.tier === "common" ? relicPool(game, run, ["common"]) : roadRelics(game, run), 1, 0)) giveRelic(es, relic, "drawn");
    }
    if (grant.grant === "relic" && grant.tier === "boss") bonus.push({ choice: "bossRelic", key });
    if (grant.grant === "namedRelic" && !run.relics.includes(grant.relic)) giveRelic(es, grant.relic);
    if (grant.grant === "relicOf") bonus.push({ choice: "relicOf", relics: grant.relics });
    if (grant.grant === "oneOf") bonus.push({ choice: "thing", key, shows: grant.of.length, of: grant.of });
    if (grant.grant === "nextLead") bonus.push({ choice: "nextLead", key, from: grant.from });
    if (grant.grant === "maxHp") raiseMostHealth(es, grant.amount);
    if (grant.grant === "piece") bonus.push(...dealFindOf(es, { id: def.id, tier: def.tier, find: grant.find }, gainGold));
    if (grant.grant === "deck") bonus.push({ choice: "deck", does: grant.does, n: grant.n, ...(grant.held === true ? { of: enc.piles.hand.map((h) => h.uid) } : grant.of !== undefined ? { of: grant.of } : {}) });
    if (grant.grant === "favor") bonus.push({ choice: "favor", favor: grant.favor });
    if (grant.grant === "exhibit") setFlag(es, grant.flag);
    if (grant.grant === "rest") healRun(es, restHealOf(game, run));
  });
  if (way?.relic === true && owed !== undefined) bonus.push(...owedRolls(es, 1));
  if (way?.relic === true) for (const relic of rollRelics(game, run, rngKeys.bonus(enc.key, 0), relicPool(game, run, ["common"]), 1, 0)) giveRelic(es, relic, "drawn");
  if (way?.owes !== undefined) bonus.push({ choice: "favor", favor: way.owes });
  const more = (of: "relics" | "picks"): number => grants.reduce((n, g) => n + (g.grant === "more" && g.of === of ? g.n : 0), 0);
  const firstWon = run.closed.length === 0;
  closed(game, run, def.id);
  const choices: RewardRoll[] = [...ofKit];
  // Rules 96, 100 (ruling 23, 2026-12-04: "An elite's relic is a choice of two"): the relic before the card, drawn on the
  // stream rule 100 drew one from, so the first option is the relic it drew.
  // A deal that has favors for relics pays them after its card, by the tier.
  if (def.tier === "elite" && enc.noRelic !== true && owed === undefined) choices.push({ choice: "eliteRelic", key: rngKeys.relic(enc.key), of: def.id, ...(more("relics") > 0 ? { more: more("relics") } : {}) });
  // Rule 101: the boss relic; the heal after a boss is rule 186's, between the acts (days.endDay).
  if (bossWithExtras && owed === undefined) {
    const roll: RewardRoll = { choice: "bossRelic", key: rngKeys.bossRelics(run.act), of: def.id };
    if (run.map !== undefined && mapRulesOf(game)?.finishes === true && !isLastAct(game, run)) run.opens = roll;
    else choices.push(roll);
  }
  // A deal that pays no cards: an ordinary case's is a relic of two, and an elite's or a boss's is its own relic alone.
  if (noCards !== undefined) {
    if (def.tier === "normal" && !soured && way?.card !== false) choices.push({ choice: "eliteRelic", key: rngKeys.relic(enc.key) });
  } else if (!soured && !joined && way?.card !== false) choices.push({ choice: "card", key: rngKeys.offer(enc.key), tier: stop?.card ?? def.tier, ...counted, ...(more("picks") > 0 ? { picks: 1 + more("picks") } : {}) });
  choices.push(...bonus);
  if (owed !== undefined && !soured) choices.push(...owedRolls(es, owed[def.tier]));
  // The end of a side road gives what the road holds, last of all.
  const held = run.map?.stops.find((s) => s.id === run.map!.at)?.holds;
  if (held !== undefined && !run.relics.includes(held)) choices.push({ choice: "roadRelic", relic: held });
  // The run's own first choice, where the game gives it after the first fight (content `FirstChoice` at "firstFight").
  if (firstWon && game.content.firstChoice?.at === "firstFight") choices.push(...openingRolls(game));
  es.log.close();
  const screen = { screen: "reward" as const, queue: [], later: choices, followUps: def.followUps, bossClosed: def.tier === "boss", ...tonight };
  es.state.screen = screen;
  nextChoice(es, screen);
}

type RewardScreen = Extract<GameState["screen"], { screen: "reward" }>;

/** The run's own first choice as rolls: its cards, then its relics, each a choice where the content lists any. */
export function openingRolls(game: Game): RewardRoll[] {
  const rs = game.content.firstChoice;
  if (rs === undefined) return [];
  return [...((rs.cards ?? []).length > 0 ? [{ choice: "opening", of: "cards" } as const] : []), ...((rs.relics ?? []).length > 0 ? [{ choice: "opening", of: "relics" } as const] : [])];
}

/** The run opens on its first choice (content `FirstChoice` at "start"); once it is made, day 1 starts (finishRewards). */
export function openFirstChoice(sim: Sim): void {
  const screen = { screen: "reward" as const, queue: [], later: openingRolls(sim.game), followUps: [], bossClosed: false, opening: true as const };
  sim.state.screen = screen;
  nextChoice(sim, screen);
}

/** `n` people who owe you one from here on, as rolls of a reward (content `DealRules` favorsForRelics). */
export function owedRolls(sim: Sim, n: number): RewardRoll[] {
  return Array.from({ length: n }, () => nextToOwe(sim)).flatMap((favor) => (favor === undefined ? [] : [{ choice: "favor", favor } as const]));
}

/** What a run under a deal starts with: relics drawn from the ordinary ones (content `DealRules` startRelics), or people who owe you one (favorsForRelics). */
export function drawStartRelics(sim: Sim): void {
  const { game, state } = sim;
  for (const roll of owedRolls(sim, dealRule(game, "favorsForRelics")?.start ?? 0)) if (roll.choice === "favor") gainFavor(sim, roll.favor);
  for (const relic of rollRelics(game, state.run, rngKeys.dealGives("relics", 0), relicPool(game, state.run, ["common", "uncommon"]), dealRule(game, "startRelics") ?? 0, 0)) giveRelic(sim, relic, "drawn");
}

/** A run under a deal that starts late drafts its deck first (content `DealRules` opens): the card pages, the relics, the boss relics; then day 1 of its act. */
export function openDraft(sim: Sim): void {
  const { game, state } = sim;
  const act = game.content.acts.find((a) => a.act === state.run.act)!;
  if (actKeepsKit(game, state.run)) startKit(sim, act);
  const pages = dealRule(game, "opens")!.cards.pages;
  const later: RewardRoll[] = [...Array.from({ length: pages }, (_, page) => ({ choice: "draft", of: "cards", page }) as const), { choice: "draft", of: "relics", page: 0 }, { choice: "draft", of: "bossRelics", page: 0 }];
  const screen = { screen: "reward" as const, queue: [], later, followUps: [], bossClosed: false, opening: true as const };
  state.screen = screen;
  nextChoice(sim, screen);
}

/** A page of cards to draft: one of the decks' powers to build on, a rare, a third at an elite's odds, the rest at an ordinary case's. */
function draftSlots(shows: number): OfferSlot[] {
  const better = 2 + idiv(shows, 3);
  return Array.from({ length: shows }, (_, i) => (i === 0 ? "power" : i === 1 ? "rare" : i < better ? "elite" : "normal"));
}

/** One page of that draft, rolled as it comes up. */
function draftPage(game: Game, run: RunState, roll: Extract<RewardRoll, { choice: "draft" }>): RewardChoice {
  const { shows, picks } = dealRule(game, "opens")![roll.of];
  const key = rngKeys.dealGives(roll.of, roll.page);
  if (roll.of === "cards") return { choice: "card", options: rollOffer(game, run, key, draftSlots(shows), "elite"), picks, draft: true };
  return { choice: roll.of === "relics" ? "eliteRelic" : "bossRelic", options: rollRelics(game, run, key, relicPool(game, run, roll.of === "relics" ? ORDINARY : ["boss"]), shows, 0), picks, draft: true };
}

/** The run's first choice, as its data lists it: the cards at the starter's tier, or the relics the run does not hold. */
function openingChoice(game: Game, run: RunState, of: "cards" | "relics"): RewardChoice {
  const rs = game.content.firstChoice;
  if (of === "cards") {
    const listed = rs?.cards ?? [];
    for (const c of listed) if (game.content.cards[c] === undefined) throw new Error(`firstChoice offers ${c}, which is not a card of the content`);
    const open = listed.filter((c) => isOffered(game, c));
    const cards = rs?.draw === undefined ? open : drawnOf(run, open, rs.draw, rngKeys.firstChoice());
    const tier = foundTier(game);
    const options = cards.map((card): RewardOffer => {
      const partner = partnerOf(game, run, card);
      return partner === null ? { card, tier } : { card, tier, partner: { card: partner, tier } };
    });
    return { choice: "card", options, opening: true };
  }
  const relics = rs?.relics ?? [];
  for (const r of relics) if (game.content.relics[r] === undefined) throw new Error(`firstChoice offers ${r}, which is not a relic of the content`);
  const held = relics.filter((r) => !run.relics.includes(r) && isOffered(game, r) && mayOffer(run, () => namesOff(game, run), relicDef(game.content, r)));
  if (rs?.drawRelics === undefined) return { choice: "prizeRelic", options: held, opening: true };
  const pool = unseen(game, held, run.deal?.relics ?? []);
  // The sure one on a roll of its own, so which it is says nothing of what comes beside it.
  const sure = drawnOf(run, pool.filter((r) => rs.sureRelics?.includes(r)), 1, rngKeys.firstChoiceRelics(), 1);
  const rest = drawnOf(run, pool.filter((r) => !sure.includes(r)), rs.drawRelics - sure.length, rngKeys.firstChoiceRelics());
  return { choice: "prizeRelic", options: pool.filter((r) => sure.includes(r) || rest.includes(r)), opening: true };
}

/** The partner a card of the first choice comes with (content `FirstChoice.partners`), drawn on the card's own stream, or null where it names none. */
function partnerOf(game: Game, run: RunState, card: CardId): CardId | null {
  const partners = (game.content.firstChoice?.partners?.[card] ?? []).filter((p) => isOffered(game, p.card));
  for (const p of partners) if (game.content.cards[p.card] === undefined) throw new Error(`firstChoice offers ${p.card} with ${card}, which is not a card of the content`);
  return drawFrom(run.seed, rngKeys.firstChoicePartner(card), 0, partners, (p) => p.card)?.card ?? null;
}

/** `n` of `listed` by the run's key on `stream`, each the lowest item roll of what is left (rule 129; `roll`: which of its rolls), in their listed order. */
function drawnOf<T extends string>(run: RunState, listed: readonly T[], n: number, stream: RngKey, roll = 0): T[] {
  const left = [...listed];
  const drawn = new Set<T>();
  for (let i = 0; i < n && left.length > 0; i++) {
    const pick = drawFrom(run.seed, stream, roll, left, (c) => c)!;
    drawn.add(pick);
    left.splice(left.indexOf(pick), 1);
  }
  return listed.filter((c) => drawn.has(c));
}

/** Whether a prize stop of this game ever gives this: a card where it offers any, and work on the deck where a deck changes (`Economy.deck`). */
export const everGiven = (game: Game, t: PrizeThing): boolean => (t.gives === "card" ? rewardCards(game).length > 0 : t.gives !== "deck" || t.does === "upgrade" || game.content.economy.deck !== "stays");

/** What a prize stop holds: `shows` different things of its list, none that would do nothing for the deck or could be spent nowhere, its card dealt. */
function rollThings(game: Game, run: RunState, roll: Extract<RewardRoll, { choice: "thing" }>): ThingOffer[] {
  const useful = roll.of.filter((t) => everGiven(game, t) && (t.gives === "deck" ? workable(game, run, t.does).length > 0 : t.gives !== "gold" || shopAhead(game, run)));
  const name = (t: PrizeThing): string => (t.gives === "deck" ? t.does : t.gives);
  return drawnOf(run, useful.map(name), roll.shows, roll.key).flatMap((n): ThingOffer[] => {
    const thing = useful.find((t) => name(t) === n)!;
    if (thing.gives === "relic") return rollRelics(game, run, roll.key, relicPool(game, run, ["common"]), 1, 0).map((relic) => ({ gives: "relic", relic }));
    if (thing.gives !== "card") return [thing];
    return rollOffer(game, run, roll.key, [thing.rarity], "rare").map((card) => ({ gives: "card", card }));
  });
}

/** The offer with `n` of its cards one tier better (`RewardGrant` upgraded), drawn from those that still can be. */
function madeBetter(game: Game, run: RunState, key: RngKey, offer: CardOffer[], n: number): CardOffer[] {
  let out = offer;
  for (let i = 0; i < n; i++) {
    const open = out.filter((o) => o.tier < topTier(game));
    const one = drawFrom(run.seed, key, BETTER_ROLLS + i, open, (o) => o.card);
    if (one === undefined) break;
    out = out.map((o) => (o === one ? { ...o, tier: o.tier + 1 } : o));
  }
  return out;
}

/** The cards a run that is carved starts with (`Content.carves`): different cards of the reward pool, by the seed. */
export const cardsToCarve = (game: Game, at: Seed): readonly CardId[] => shuffled(at, rngKeys.firstDeck(), rewardCards(game).map((c) => c.id)).slice(0, game.content.carves?.starts ?? 0);

/** Cards of the run's own to choose between, no two of one name and none that may not leave the deck. */
function ownShown(game: Game, run: RunState, key: RngKey, n: number): CardInstance[] {
  const may = removable(game, run);
  return shuffled(run.seed, key, may.filter((c, i) => may.findIndex((x) => x.card === c.card) === i)).slice(0, n);
}

/** Rolls a choice as it comes up (rules 123-125, 101). */
function rollChoice(game: Game, run: RunState, roll: Exclude<RewardRoll, { choice: "deck" | "favor" | "leavePiece" }>): RewardChoice {
  if (roll.choice === "draft") return draftPage(game, run, roll);
  if (roll.choice === "opening") return openingChoice(game, run, roll.of);
  if (roll.choice === "prizeCards") return { choice: "card", options: roll.cards.filter((c) => isOffered(game, cardDef(game.content, c).id) && mayGain(game, run, c)).map((c, i) => ({ card: cardDef(game.content, c).id, tier: roll.tier ?? prizeTier(game, run, roll.key, i) })) };
  const whole = (): { readonly all?: true; readonly any?: number } => (dealRule(game, "cardsWhole") === true || economyValue(game, run, "wholeOffer") > 0 ? { all: true } : economyValue(game, run, "anyOffered") > 0 ? { any: 0 } : {});
  if (roll.choice === "asked") return { choice: "card", options: laidOutFor(game, run, roll.word, roll.nth), asked: roll.word, ...whole() };
  if (roll.choice === "card" && game.content.carves !== undefined) {
    const own = ownShown(game, run, roll.key, game.content.carves.shows);
    return { choice: "card", options: own.length < 2 ? [] : own.map(({ card, tier }) => ({ card, tier })), own: own.map((c) => c.uid), ...(roll.take === true ? { take: true as const } : {}) };
  }
  if (roll.choice === "card") {
    const options = madeBetter(game, run, roll.key, rollCardOffer(game, run, roll.key, roll.tier, roll.joins, roll.cards), roll.upgraded ?? 0);
    const more = whole();
    return { choice: "card", options, ...(roll.take === true ? { take: true as const } : {}), ...(roll.beside === true ? { beside: true as const } : {}), ...more, ...(roll.picks === undefined || "all" in more || "any" in more ? {} : { picks: roll.picks }) };
  }
  if (roll.choice === "thing") return { choice: "thing", options: rollThings(game, run, roll) };
  if (roll.choice === "nextLead") return { choice: "thing", options: leadsToCome(game, run, roll.key, roll.from).map((lead) => ({ gives: "lead", lead })) };
  if (roll.choice === "roadRelic") return { choice: "prizeRelic", options: [roll.relic] };
  if (roll.choice === "relicOf") return { choice: "eliteRelic", options: roll.relics.filter((r) => !run.relics.includes(r)) };
  if (roll.choice === "prizeRelic" && roll.from !== undefined) return { choice: "prizeRelic", options: rollOffered(game, run, roll.key, roll.from.filter((r) => offerable(game, run, relicDef(game.content, r))), roll.count, 0) };
  // A table laid after an ordinary fight (`DealRules` noCards) names no fight, and the act's find never lies there.
  const dealt = roll.choice === "bossRelic" ? relicPool(game, run, ["boss"]) : roll.choice === "eliteRelic" && roll.of === undefined ? relicPool(game, run, ORDINARY) : roadRelics(game, run);
  // One of a stash's comes from its own list; a fight's own is always there.
  if (roll.choice === "prizeRelic" && roll.of !== undefined) return { choice: "prizeRelic", options: roll.of.filter((r) => !run.relics.includes(r)) };
  if (roll.choice === "prizeRelic") return { choice: "prizeRelic", options: rollWithOwn(game, run, roll.key, relicsOf(game, run, "prize"), 1, dealt, roll.count) };
  const own = roll.of === undefined ? [] : relicsOf(game, run, { case: roll.of });
  const count = roll.choice === "eliteRelic" ? game.content.economy.eliteRelicOffer + (roll.more ?? 0) : game.content.economy.offerSize;
  return { choice: roll.choice, options: rollWithOwn(game, run, roll.key, own, own.length, dealt, count, mechRelicSuits(game, run)) };
}

/**
 * Opens the next choice that offers anything; with none left, the rewards are done (rule 96's last part). Work on the
 * deck, a favor past the rack's room and a piece past the kit's are done on the study screen, which comes back here.
 */
export function nextChoice(sim: Sim, screen: RewardScreen): void {
  while (screen.queue.length === 0 && screen.later.length > 0) {
    const [roll, ...rest] = screen.later;
    screen.later = rest;
    if (roll!.choice === "favor") {
      gainFavor(sim, roll!.favor);
      if (favorsOf(sim.state.run).length <= rackOf(sim.game)) continue;
      sim.state.screen = { screen: "study", left: 1, does: "letGo", then: screen };
      return;
    }
    if (roll!.choice === "leavePiece") {
      sim.state.screen = { screen: "study", left: 1, does: "leavePiece", piece: roll!.piece, then: screen };
      return;
    }
    if (roll!.choice === "deck") {
      if (workable(sim.game, sim.state.run, roll!.does, roll!).length === 0) continue;
      sim.state.screen = { screen: "study", left: roll!.n, does: roll!.does, ...(roll!.of === undefined ? {} : { of: roll!.of }), ...(roll!.costs === undefined ? {} : { costs: roll!.costs }), then: screen };
      return;
    }
    const choice = rollChoice(sim.game, sim.state.run, roll!);
    if (choice.options.length === 0) continue;
    if (choice.choice !== "card" && choice.choice !== "thing") showRelics(sim.game, sim.state.run, choice.options, roll!.choice === "opening");
    screen.queue = [choice];
    // Its scene, before the first of its two lists.
    if (roll!.choice === "opening" && (roll!.of === "cards" || (sim.game.content.firstChoice?.cards ?? []).length === 0)) playOpening(sim);
  }
  if (screen.queue.length === 0) finishRewards(sim);
}

/**
 * A prize stop of a map (content `StopDoes` prize): no fight. Its gold at once, then the reward screen with its relics
 * (one taken, or the choice left) and its card (`PrizeCard`: an offer rolled as it comes up, or the stated cards), each
 * of which may be skipped; with nothing to choose, the day ends.
 */
export function openPrize(sim: Sim, prize: Extract<StopDoes, { does: "prize" }>, stop: string): void {
  const run = sim.state.run;
  if ((prize.gold ?? 0) > 0) gainGold(sim, prize.gold!);
  const later: RewardRoll[] = [];
  if ((prize.relics ?? 0) > 0) later.push({ choice: "prizeRelic", key: rngKeys.prize(run.act, stop, "relics"), count: prize.relics!, ...(prize.relicsOf === undefined ? {} : { from: prize.relicsOf }) });
  if (prize.oneOf !== undefined) later.push({ choice: "thing", key: rngKeys.prize(run.act, stop, "thing"), ...prize.oneOf });
  if (prize.card !== undefined) later.push({ choice: "card", key: rngKeys.prize(run.act, stop, "card"), tier: prize.card });
  if (prize.cards !== undefined) later.push({ choice: "prizeCards", cards: prize.cards, key: rngKeys.prize(run.act, stop, "cards") });
  const screen = { screen: "reward" as const, queue: [], later, followUps: [], bossClosed: false };
  sim.state.screen = screen;
  nextChoice(sim, screen);
}

/** What somebody gives you at the office, to be chosen one after another; then the same morning goes on. */
export function openGifts(sim: Sim, later: readonly RewardRoll[]): void {
  const screen = { screen: "reward" as const, queue: [], later, followUps: [], bossClosed: false, stays: true as const };
  sim.state.screen = screen;
  nextChoice(sim, screen);
}

const onBoard = (s: GameState): boolean => s.screen.screen === "board";

/** Rule 96's last part: follow-ups join; then the day ends, or the last act's boss wins the run (rule 102). */
function finishRewards(sim: Sim): void {
  const screen = sim.state.screen;
  if (screen.screen !== "reward") throw new Error(`not on the reward screen (${screen.screen})`);
  // The run's first choice made: day 1 starts, as a run with none starts in newRun.
  if (screen.opening === true) return startDay(sim);
  if (screen.stays === true || screen.tonight === true) {
    sim.state.screen = { screen: "board" };
    // A fight that took no day still closes a lead to it.
    addFollowUps(sim, screen.followUps);
    dropClosedLeads(sim);
    actEnds(sim);
    return;
  }
  // A run on a map has no board of leads for a follow-up to join (run/map.ts).
  if (sim.state.run.map === undefined) {
    addFollowUps(sim, screen.followUps);
    dropClosedLeads(sim);
  }
  if (screen.bossClosed && isLastAct(sim.game, sim.state.run)) return winRun(sim);
  if (screen.bossClosed && sim.state.run.map !== undefined && mapRulesOf(sim.game)?.finishes === true) {
    sim.state.screen = { screen: "board" };
    actEnds(sim);
    return;
  }
  endDay(sim);
}

/** Rule 102: the run is won; the last act's ending shows its pictures (run-whole.md R9). */
export function winRun(sim: Sim): void {
  sim.state.screen = { screen: "over", result: "won" };
  const panels = endingPanels(sim.game, sim.state.run);
  if (panels.length > 0) sim.log.emit({ e: "ending", panels });
  sim.log.emit({ e: "runEnded", result: "won" });
}

/** The last act's ending as the run's flags choose it (ActDef.ending): panelsOf over its slots. */
export function endingPanels(game: Game, run: RunState): EndingPanel[] {
  const acts = game.content.acts;
  return panelsOf(game, run, acts[acts.length - 1]!.ending ?? []);
}

/**
 * A cutscene's pictures as the run's flags choose them (rule 105): each slot's first choice whose conditions all hold,
 * with its lines named as the screen names them (narration marked: a line that says it is, and the hero's unless the
 * content marks its narration, Content.narration). Rule 186's closings and openings, and the ending.
 */
export function panelsOf(game: Game, run: RunState, slots: readonly EndingSlot[]): EndingPanel[] {
  const strangers = strangerNames(strangersTo(game.content, run));
  return slots.flatMap((slot) => {
    const pick = slot.find((c) => c.when.every((cond) => runCondition(game, run, cond)));
    if (pick === undefined) return [];
    // A line is narration where it says so, or, unless the content marks its narration, where it is the hero's.
    const narrated = (l: Line): boolean => l.narrated === true || (l.who.by === "augie" && game.content.narration !== "marked");
    const named = (l: Line) => {
      const { who, says } = l;
      const name = who.by === "augie" ? wordsOf(game).hero : who.by === "person" ? (strangers[who.person] ?? game.content.people[who.person]?.name ?? who.person) : (who.cast ?? game.content.enemies[who.enemy]?.name ?? who.enemy);
      return narrated(l) ? { name, says, narrated: true as const } : { name, says };
    };
    return [{ panel: pick.panel, lines: endingLines(pick.says).map(named) }];
  });
}

/** An ending picture's lines in order, whichever form its slot wrote them in (EndingSays). */
export function endingLines(says: EndingSays): readonly Line[] {
  return says === null ? [] : "who" in says ? [says] : says;
}

/**
 * takeCard per option and skipCard, or takeRelic per elite or boss relic offered, for the head of the queue; then the
 * modules' acts between fights (mechanic.ts HubActs), which answer no choice. The reward screen follows every fight won,
 * so what a fight paid can be spent before the next fight: the day-before-the-boss fight's before the boss, and the boss's
 * before the next act's first fight, where no board comes between (T5 r1 finding F2).
 */
export function rewardActions(game: Game, state: GameState): Action[] {
  const screen = state.screen;
  if (screen.screen !== "reward") return [];
  const head = screen.queue[0];
  if (head === undefined) return [];
  const out: Action[] =
    head.choice === "card"
      ? [...head.options.map((o): Action => ({ t: "takeCard", card: o.card })), ...(head.own === undefined && head.draft !== true ? [{ t: "skipCard" } as const] : [])]
      : head.choice === "thing"
        ? head.options.map((_, at): Action => ({ t: "takeThing", at }))
        : head.options.map((relic): Action => ({ t: "takeRelic", relic }));
  if (mayLeave(head)) out.push({ t: "leaveRelic" });
  for (const h of hubOffers(game, state.run, hubAtOf(state) ?? undefined)) out.push(h.action);
  return out;
}

/**
 * Whether a choice may be left with none taken by `leaveRelic`: every choice of relics and of a stop's things, in every
 * game (a card is passed by `skipCard`). The owner, 2026-12-22, of gifts with drawbacks: "it would be nice to be able to
 * avoid taking them if we desire". Of a deal's draft only the boss relics may be left, since one of those can cost more
 * than it gives; the other pages are what the run starts with.
 */
const mayLeave = (head: RewardChoice): boolean => ("draft" in head && head.draft === true ? head.choice === "bossRelic" : head.choice !== "card");

/**
 * What passing `choice` pays as the run stands (content `Economy.passPays`): the health she gains now, none when whole,
 * and the money. The page reads it before the press and the press pays it, so the two are one number. Null where a pass
 * gains nothing: a game that pays none, a relic choice, the run's own first choice.
 */
export function passPay(game: Game, run: RunState, choice: RewardChoice): PassPay | null {
  const pays = game.content.economy.passPays;
  if (pays === undefined || choice.choice !== "card" || choice.opening === true || choice.draft === true) return null;
  const pay = { health: Math.min(pays.health, run.maxHp - run.hp), gold: pays.gold };
  return pay.health > 0 || pay.gold > 0 ? pay : null;
}

/** A card offered goes into the deck, with `left` choices still to come. */
function putIn(sim: Sim, got: CardOffer, left: number): void {
  const uid = createCard(sim.state.run, got.card, got.tier, "run", gainPlace(sim.state, left));
  sim.log.emit({ e: "cardGained", card: uid, def: got.card, tier: got.tier, lifetime: "run" });
}

/** Answers the open choice and opens the next; when none is left, follow-ups join (leads.addFollowUps) and the day ends, the act moves on, or the run is won. */
export function rewardAction(sim: Sim, action: Action): void {
  const screen = sim.state.screen;
  if (screen.screen !== "reward") throw new Error(`not on the reward screen (${screen.screen})`);
  // A module's act between fights answers no choice: the same choice stays open.
  if (action.t === "mech") return applyHub(sim, action.id, action.payload);
  const head = screen.queue[0];
  if (head === undefined) throw new Error("no reward choice is open");
  if (head.choice === "card" && action.t === "takeCard") {
    const offer = head.options.find((o) => o.card === action.card);
    if (offer === undefined) throw new Error(`card ${action.card} is not offered`);
    if (head.own !== undefined) {
      head.own.forEach((uid, i) => head.options[i] !== offer && dropFromRun(sim, uid));
      settleRun(sim, "card");
      screen.queue.shift();
      return nextChoice(sim, screen);
    }
    for (const got of (head.all === true ? head.options : [offer]).flatMap((o) => cardsTaken<CardOffer>(o))) {
      putIn(sim, got, screen.later.length);
    }
    settleRun(sim, "card");
    // Two picks: the rest are still on the table.
    const rest = head.options.filter((o) => o !== offer);
    if (head.any !== undefined && rest.length > 0) {
      screen.queue = [{ ...head, options: rest, any: head.any + 1 }];
      return;
    }
    if ((head.picks ?? 1) > 1 && rest.length > 0) {
      const { picks, ...one } = head;
      screen.queue = [{ ...one, options: rest, ...(picks! > 2 ? { picks: picks! - 1 } : {}) }];
      return;
    }
  } else if (head.choice === "thing" && action.t !== "leaveRelic") {
    const thing = action.t === "takeThing" ? head.options[action.at] : undefined;
    if (thing === undefined) throw new Error(`${action.t} does not answer a choice of things`);
    if (thing.gives === "gold") gainGold(sim, thing.n);
    if (thing.gives === "relic") giveRelic(sim, thing.relic);
    if (thing.gives === "lead") sim.state.run.nextLead = thing.lead;
    if (thing.gives === "exhibit") {
      setFlag(sim, thing.flag);
      if (thing.owes !== undefined) screen.later = [{ choice: "favor", favor: thing.owes }, ...screen.later];
    }
    // Work on the deck is done on the study screen, which comes back to the choices after this one; or, where the things
    // may be left, to the things themselves until a card is worked on (StudyScreen.back).
    if (thing.gives === "deck" && workable(sim.game, sim.state.run, thing.does).length > 0) {
      sim.state.screen = { screen: "study", left: thing.n, does: thing.does, back: true, then: screen };
      return;
    }
    if (thing.gives === "deck") screen.later = [{ choice: "deck", does: thing.does, n: thing.n }, ...screen.later];
    if (thing.gives === "card") {
      putIn(sim, thing.card, screen.later.length);
      settleRun(sim, "card");
    }
  } else if (head.choice !== "card" && head.choice !== "thing" && action.t === "takeRelic") {
    if (!head.options.includes(action.relic)) throw new Error(`relic ${action.relic} is not offered`);
    giveRelic(sim, action.relic);
    const rest = head.options.filter((r) => r !== action.relic);
    if (head.choice !== "prizeRelic" && (head.picks ?? 1) > 1 && rest.length > 0) {
      screen.queue = [{ ...head, options: rest, picks: head.picks! - 1 }];
      return;
    }
  } else if (head.choice === "card" && action.t === "skipCard" && (head.any ?? 0) > 0) {
    // He has what he wanted of them, and goes on: nothing is passed.
  } else if (head.choice === "card" && action.t === "skipCard" && head.own === undefined) {
    const pay = passPay(sim.game, sim.state.run, head);
    if (pay !== null) {
      healRun(sim, pay.health);
      if (pay.gold > 0) gainGold(sim, pay.gold);
    }
    if (head.opening !== true) {
      settleRun(sim, "pass");
      // A relic that takes a card out for one passed (`Economy` "passRemoves", for "passCosts" each): on the study screen, which comes back here.
      const [out, costs] = (["passRemoves", "passCosts"] as const).map((field) => economyValue(sim.game, sim.state.run, field)) as [number, number];
      if (out > 0) screen.later = [{ choice: "deck", does: "remove", n: out, ...(costs > 0 ? { costs } : {}) }, ...screen.later];
    }
  } else if (!(mayLeave(head) && action.t === "leaveRelic")) {
    throw new Error(`${action.t} does not answer a ${head.choice} choice`);
  }
  screen.queue.shift();
  leaveBehind(sim, head, action);
  nextChoice(sim, screen);
}

/** What was offered and left, kept while somebody of the game may sell it back (content `CallerGift` leftBehind); the relics too where the game draws those last (`Economy` leftLast). */
function leaveBehind(sim: Sim, head: RewardChoice, action: Action): void {
  const { run } = sim.state;
  const sold = (sim.game.content.callers?.list ?? []).some((c) => c.act >= run.act && c.ways.some((w) => w.gets.some((g) => "leftBehind" in g)));
  const keeps = sold || (sim.game.content.economy.leftLast === true && head.choice !== "card");
  if (!keeps || head.choice === "thing" || (head.choice === "card" && (head.all === true || head.opening === true))) return;
  const was = run.leftBehind ?? { cards: [], relics: [] };
  if (head.choice === "card") {
    const taken = action.t === "takeCard" ? action.card : null;
    run.leftBehind = { ...was, cards: [...was.cards, ...head.options.flatMap((o) => (o.card === taken ? [] : [o.card]))] };
  } else {
    const taken = action.t === "takeRelic" ? action.relic : null;
    run.leftBehind = { ...was, relics: [...was.relics, ...head.options.filter((r) => r !== taken)] };
  }
}
