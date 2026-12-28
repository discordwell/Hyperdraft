// V32: run numbers that relics change. Content stays immutable: the run layer
// reads each number through here, as the content's number plus the deltas of
// the relics owned, a `set` replacing it, never below 0. Only relics count,
// since Habits are in play only during an encounter. Then gold that may be a
// range (content `Gold`: its bounds, middle and words; rewards.ts rolls it), and
// the check of the economy's ranges and the shop's own cards.

import type { EconomyField, StaticMod } from "../ops.ts";
import type { ActNo, CaseTier, Content, Economy, Gold, GoldRange, Grudges, PayWay } from "../content.ts";
import type { Game } from "../rules.ts";
import type { RelicId } from "../ids.ts";
import type { RunState } from "../state.ts";
import { relicDef } from "../engine/lookup.ts";
import type { Bps } from "../math.ts";
import { idiv, timesWhole } from "../math.ts";
import { mechEconomy } from "../mechanic.ts";

type EconomyMod = Extract<StaticMod, { readonly mod: "economy" }>;

/** The economy statics of the relics owned, in the order got. */
export function economyMods(game: Game, run: RunState, field: EconomyField): EconomyMod[] {
  const out: EconomyMod[] = [];
  for (const relic of run.relics) {
    for (const s of relicDef(game.content, relic).passives.statics) if (s.mod === "economy" && s.field === field) out.push(s);
  }
  return out;
}

/** A number with the owned relics' changes and the defining module's (`Mechanic.economy`): deltas added, the last `set` replacing the result, never below 0. */
export function adjusted(game: Game, run: RunState, field: EconomyField, base: number): number {
  let value = base + mechEconomy(game, run, field);
  let set: number | null = null;
  for (const m of economyMods(game, run, field)) {
    value += m.delta ?? 0;
    if (m.set !== undefined) set = m.set;
  }
  return Math.max(0, set ?? value);
}

/** What a won fight of an act heals before the relics' changes, on each setting: the act's own number, else the economy's. */
export const fightHeal = (content: Pick<Content, "acts" | "economy">, act: ActNo): Economy["healAfterCase"] =>
  content.acts.find((a) => a.act === act)?.healAfterCase ?? content.economy.healAfterCase;

/** The act from which on a won fight heals nothing on a setting, where those before it do heal; undefined where none is. */
export const healsNoneFrom = (content: Pick<Content, "acts" | "economy">, difficulty: RunState["difficulty"]): ActNo | undefined =>
  content.acts.find((_, i, acts) => i > 0 && acts.slice(i).every((a) => fightHeal(content, a.act)[difficulty] === 0) && fightHeal(content, acts[i - 1]!.act)[difficulty] > 0)?.act;

/** The share of max HP a Rest heals on a setting before the relics' changes. */
export const restOn = (eco: Pick<Economy, "restHeal" | "hard">, difficulty: RunState["difficulty"]): Bps => (difficulty === "hard" ? (eco.hard.restHeal ?? eco.restHeal) : eco.restHeal);

/**
 * The run number a field names: card reward size (every card reward, the
 * boss's rares included, never the Fence), Study's upgrades, off-duty actions
 * per act, the heal after a case and what a Rest heals (rules 96, 110 and 133,
 * after difficulty).
 * Lead lifespans are per lead (difficulty.ts leadLifespan).
 */
export function economyValue(game: Game, run: RunState, field: Exclude<EconomyField, "leadLifespan">): number {
  const eco = game.content.economy;
  switch (field) {
    case "offerSize":
      return adjusted(game, run, field, eco.offerSize);
    case "studyUpgrades":
      return adjusted(game, run, field, eco.studyUpgrades);
    case "offDutyPerAct":
      return adjusted(game, run, field, eco.offDutyPerAct);
    case "healAfterCase":
      return adjusted(game, run, field, fightHeal(game.content, run.act)[run.difficulty]);
    case "restHeal":
      return adjusted(game, run, field, restOn(game.content.economy, run.difficulty));
    // Rules only a relic makes, above 0 while it is held: a card reward is taken whole, or as much of it as one likes; a card made better takes every
    // copy of it along; a card passed takes one out of the deck, and for so much; a Rest cannot be slept through; a fight pays no gold; the
    // map's next row is open whole; more on the Fence's shelf, and so much off its prices; a Rest goes on to the Study.
    case "wholeOffer":
    case "anyOffered":
    case "fixCopies":
    case "passRemoves":
    case "passCosts":
    case "noRest":
    case "noFightGold":
    case "anyStop":
    case "fenceRelics":
    case "fenceLess":
    case "fenceFirst":
    case "restAndStudy":
      return adjusted(game, run, field, 0);
    // So many times what a fight pays in money.
    case "goldTimes":
      return adjusted(game, run, field, 1);
  }
}

/** What one card of a card choice is drawn as (rules 123-125): one of the decks' powers, a rare, or at a tier's odds. */
export type OfferSlot = "power" | "rare" | "normal" | "elite";

/**
 * The cards of a card choice, each as it is drawn, in the order shown (rules 96, 100, 101, 123): a case's own reward is
 * offerSize cards at its tier's odds (a boss's all rares); a take (rule 100) is offerSize rares, or with `power` one of
 * the decks' powers first. `joins` is the case's own reward when it joins the take (rule 100, the one tuning, 2026-12-08:
 * an elite pays one choice): the take's first two cards, then offerSize at that tier's odds. `cards`: the number the
 * defining module gives this fight in offerSize's place (mechanic.ts `Mechanic.offer`), the relics' changes added to it.
 */
export function offerSlots(game: Game, run: RunState, tier: CaseTier | "rare" | "power", joins?: CaseTier, cards?: number): OfferSlot[] {
  const size = cards === undefined ? economyValue(game, run, "offerSize") : adjusted(game, run, "offerSize", cards);
  const at = (t: CaseTier | "rare", n: number): OfferSlot[] => Array<OfferSlot>(n).fill(t === "rare" || t === "boss" ? "rare" : t);
  if (joins !== undefined) return [tier === "power" ? "power" : "rare", "rare", ...at(joins, size)];
  if (tier !== "power") return at(tier, size);
  return size === 0 ? [] : ["power", ...at("rare", size - 1)];
}

// ---------------------------------------------------------------------------
// Gold that may be a range (content `Gold`; LN540)

/** How many have a grudge against this run, as a case counts them (content `Grudges`). */
export const grudges = (run: Pick<RunState, "byFists">, of: Grudges): number => Math.min(of.atMost, Math.max(of.atLeast, run.byFists ?? 0));

/** What a way of ending a case pays this run: its gold, and what it pays for each of those (content `PayWay.each`). */
export function wayGold(run: Pick<RunState, "byFists">, way: PayWay): GoldRange {
  const { min, max } = goldBounds(way.gold);
  const more = way.each === undefined ? 0 : way.each.gold * grudges(run, way.each.of);
  return { min: min + more, max: max + more };
}

/** What a fight pays once the relics held have changed it (`EconomyField` goldTimes), in whole coins: what is paid and what is said both come through here. */
export const paidGold = (game: Game, run: RunState, gold: number): number => timesWhole(gold, economyValue(game, run, "goldTimes"));

/** The things he holds that change a number of the run, in the order he came by them. */
export const changedBy = (game: Game, run: RunState, field: EconomyField): RelicId[] => run.relics.filter((r) => relicDef(game.content, r).passives.statics.some((s) => s.mod === "economy" && s.field === field));

/** The least and the most a `Gold` pays: a flat number is both. */
export function goldBounds(g: Gold): GoldRange {
  return typeof g === "number" ? { min: g, max: g } : g;
}

/**
 * One whole number for a `Gold`, for a page or a player that weighs a pay before it is rolled: a flat number itself, a
 * range's middle rounded down (10 to 20: 15; 10 to 15: 12).
 */
export function goldMid(g: Gold): number {
  const { min, max } = goldBounds(g);
  return idiv(min + max, 2);
}

/** A `Gold` as a page says it, before the game's word for its money: "15", or "10 to 20". */
export function goldText(g: Gold): string {
  const { min, max } = goldBounds(g);
  return min === max ? `${min}` : `${min} to ${max}`;
}

/** How many values one roll can draw from (rng.ts `rollBelow`'s largest bound, 2^32): the most a range may hold. */
const ROLL_VALUES = 0x100000000;

const whole = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n >= 0;

/** What is wrong with a number named `at` that must be whole and 0 or more (a price, a count), or nothing. */
function wholeFaults(at: string, n: unknown): string[] {
  if (n === undefined) return [`${at} is missing: a whole number of 0 or more`];
  return whole(n) ? [] : [`${at} is ${String(n)}, not a whole number of 0 or more`];
}

/**
 * What is wrong with a `Gold` named `at`, or nothing: a flat number whole and 0 or more, or a range of such numbers
 * whose least is no more than its most and whose values one roll can draw (rewards.ts rolls it with `rollIndex`).
 */
function goldFaults(at: string, g: Gold): string[] {
  if (typeof g !== "object" || g === null) return wholeFaults(at, g);
  if (!whole(g.min) || !whole(g.max)) return [`${at} runs from ${g.min} to ${g.max}: both must be whole numbers of 0 or more`];
  if (g.min > g.max) return [`${at} runs from ${g.min} to ${g.max}: its least is more than its most`];
  if (g.max - g.min >= ROLL_VALUES) return [`${at} runs from ${g.min} to ${g.max}: one roll draws from at most ${ROLL_VALUES} values`];
  return [];
}

const checked = new WeakMap<Content, readonly string[]>();

/**
 * What is wrong with the economy's ranges and the shop's own cards (LN538, LN540), each in a sentence; none for content
 * that states neither. A fight's gold by tier: whole, 0 or more, a range's least no more than its most and its values
 * no more than one roll draws from. What a passed card pays: health and gold, each whole and 0 or more. The second
 * shelf: a whole number of cards, priced by a mark-up or by a table (one, not both or neither) of whole numbers of 0 or
 * more, the table's every rarity given. A card only the shop sells: a card with a reward's rarity (common, uncommon or rare), so it has odds and a price; never named where a list of cards
 * is offered or given (the run's first choice, a prize stop's stated cards, the decks' powers, the starting deck), since
 * only the shop sells it. A run checks its content as it starts (new-run.ts `initialRun`), once for each content.
 */
export function economyFaults(content: Content): readonly string[] {
  const known = checked.get(content);
  if (known !== undefined) return known;
  const eco = content.economy;
  const out: string[] = [];
  for (const tier of ["normal", "elite", "boss"] as const) out.push(...goldFaults(`economy.gold.${tier}`, eco.gold[tier]));
  if (eco.passPays !== undefined) for (const k of ["health", "gold"] as const) out.push(...wholeFaults(`economy.passPays.${k}`, eco.passPays[k]));
  const second = eco.fence.secondShelf;
  if (second !== undefined) {
    out.push(...wholeFaults("economy.fence.secondShelf.cards", second.cards));
    // The type allows one way to price; content built without it (a cast, a file read) may name both or neither.
    const price: { readonly markup?: unknown; readonly byRarity?: Readonly<Record<string, unknown>> } | undefined = second.price;
    const at = "economy.fence.secondShelf.price";
    if (price !== undefined && (price.markup === undefined) === (price.byRarity === undefined)) out.push(`${at} names ${price.markup === undefined ? "neither" : "both"} of markup and byRarity: it names one`);
    else if (price?.markup !== undefined) out.push(...wholeFaults(`${at}.markup`, price.markup));
    else if (price?.byRarity !== undefined) for (const r of ["common", "uncommon", "rare"] as const) out.push(...wholeFaults(`${at}.byRarity.${r}`, price.byRarity[r]));
  }
  if (eco.fence.trade !== undefined) {
    out.push(...wholeFaults("economy.fence.trade.starter", eco.fence.trade.starter));
    for (const k of ["halfPrice", "fixed"] as const) if ((eco.fence[k] ?? 0) > 0) out.push(`economy.fence.${k} is ${eco.fence[k]} and the first shelf is traded for: it has no price and no tier of its own`);
  }
  const found = Object.values(content.relics).filter((r) => r.found === true);
  for (const r of found) if (r.rarity !== "boss") out.push(`relic ${r.id} is a find of the road and ${r.rarity}: a find is a boss's`);
  if (eco.finds === undefined ? found.length > 0 : found.length === 0) out.push("economy.finds says how likely a find of the road is, and relics marked `found` are what it may be: a game has both or neither");
  const fenceOnly = new Set<string>();
  for (const def of Object.values(content.cards)) {
    if (def.type === "junk" || def.fenceOnly !== true) continue;
    fenceOnly.add(def.id);
    if (def.rarity !== "common" && def.rarity !== "uncommon" && def.rarity !== "rare") out.push(`card ${def.id} is sold only at the shop and is ${def.rarity}: such a card is common, uncommon or rare`);
  }
  const spent = new Set(Object.values(content.cards).flatMap((def) => (def.type === "junk" ? [] : (def.spends ?? []))));
  for (const def of Object.values(content.cards)) if (def.type !== "junk" && def.onlyMakes !== undefined && !spent.has(def.onlyMakes)) out.push(`card ${def.id} only makes ${def.onlyMakes}, which no card spends`);
  const offered = (at: string, list: readonly string[] | undefined) => {
    for (const c of list ?? []) if (fenceOnly.has(c)) out.push(`${at} offers ${c}, which only the shop sells`);
  };
  offered("firstChoice.cards", content.firstChoice?.cards);
  for (const [card, partners] of Object.entries(content.firstChoice?.partners ?? {})) offered(`firstChoice.partners.${card}`, partners.map((p) => p.card));
  offered("economy.powers", eco.powers);
  for (const [kind, def] of Object.entries(content.map?.kinds ?? {})) if (def.does.does === "prize") offered(`map.kinds.${kind}`, def.does.cards);
  for (const c of new Set(content.starterDeck)) if (fenceOnly.has(c)) out.push(`starterDeck holds ${c}, which only the shop sells`);
  checked.set(content, out);
  return out;
}

/**
 * Rule 109 (the maintainer's ruling 22, 2026-12-04: "Days off are earned, not taken up front"): why no off-duty action
 * may be taken today, or null when one may: none left this act; or, under economy.offDutyWhen's `afterLead`, no lead
 * followed yet this act, or one taken yesterday.
 */
export function offDutyBar(game: Game, run: RunState): "noneLeft" | "noLeadYet" | "yesterday" | null {
  if (run.offDutyLeft <= 0) return "noneLeft";
  if (game.content.economy.offDutyWhen === "afterLead") {
    if (run.actLog.followed === 0) return "noLeadYet";
    if (run.actLog.lastOffDuty !== 0 && run.actLog.lastOffDuty === run.day - 1) return "yesterday";
  }
  return null;
}
