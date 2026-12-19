// V32: run numbers that relics change. Content stays immutable: the run layer
// reads each number through here, as the content's number plus the deltas of
// the relics owned, a `set` replacing it, never below 0. Only relics count,
// since Habits are in play only during an encounter. Then gold that may be a
// range (content `Gold`: its bounds, middle and words; rewards.ts rolls it), and
// the check of the economy's ranges and the shop's own cards.

import type { EconomyField, StaticMod } from "../ops.ts";
import type { CaseTier, Content, Gold, GoldRange } from "../content.ts";
import type { Game } from "../rules.ts";
import type { RunState } from "../state.ts";
import { relicDef } from "../engine/lookup.ts";
import { idiv } from "../math.ts";

type EconomyMod = Extract<StaticMod, { readonly mod: "economy" }>;

/** The economy statics of the relics owned, in the order got. */
export function economyMods(game: Game, run: RunState, field: EconomyField): EconomyMod[] {
  const out: EconomyMod[] = [];
  for (const relic of run.relics) {
    for (const s of relicDef(game.content, relic).passives.statics) if (s.mod === "economy" && s.field === field) out.push(s);
  }
  return out;
}

/** A number with the owned relics' changes: deltas added, the last `set` replacing the result, never below 0. */
export function adjusted(game: Game, run: RunState, field: EconomyField, base: number): number {
  let value = base;
  let set: number | null = null;
  for (const m of economyMods(game, run, field)) {
    value += m.delta ?? 0;
    if (m.set !== undefined) set = m.set;
  }
  return Math.max(0, set ?? value);
}

/**
 * The run number a field names: card reward size (every card reward, the
 * boss's rares included, never the Fence), Study's upgrades, off-duty actions
 * per act, and the heal after a case (rules 96 and 133, after difficulty).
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
      return adjusted(game, run, field, eco.healAfterCase[run.difficulty]);
  }
}

/** What one card of a card choice is drawn as (rules 123-125): one of the decks' powers, a rare, or at a tier's odds. */
export type OfferSlot = "power" | "rare" | "normal" | "elite";

/**
 * The cards of a card choice, each as it is drawn, in the order shown (rules 96, 100, 101, 123): a case's own reward is
 * offerSize cards at its tier's odds (a boss's all rares); a take (rule 100) is offerSize rares, or with `power` one of
 * the decks' powers first. `joins` is the case's own reward when it joins the take (rule 100, the one tuning, 2026-12-08:
 * an elite pays one choice): the take's first two cards, then offerSize at that tier's odds.
 */
export function offerSlots(game: Game, run: RunState, tier: CaseTier | "rare" | "power", joins?: CaseTier): OfferSlot[] {
  const size = economyValue(game, run, "offerSize");
  const at = (t: CaseTier | "rare", n: number): OfferSlot[] => Array<OfferSlot>(n).fill(t === "rare" || t === "boss" ? "rare" : t);
  if (joins !== undefined) return [tier === "power" ? "power" : "rare", "rare", ...at(joins, size)];
  if (tier !== "power") return at(tier, size);
  return size === 0 ? [] : ["power", ...at("rare", size - 1)];
}

// ---------------------------------------------------------------------------
// Gold that may be a range (content `Gold`; LN540)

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

/** What is wrong with a `Gold` named `at`, or nothing. */
function goldFaults(at: string, g: Gold): string[] {
  const whole = (n: number) => Number.isSafeInteger(n) && n >= 0;
  if (typeof g === "number") return whole(g) ? [] : [`${at} is ${g}, not a whole number of 0 or more`];
  const out: string[] = [];
  if (!whole(g.min) || !whole(g.max)) out.push(`${at} runs from ${g.min} to ${g.max}: both must be whole numbers of 0 or more`);
  else if (g.min > g.max) out.push(`${at} runs from ${g.min} to ${g.max}: its least is more than its most`);
  return out;
}

const checked = new WeakMap<Content, readonly string[]>();

/**
 * What is wrong with the economy's ranges and the shop's own cards (LN538, LN540), each in a sentence; none for content
 * that states neither. A fight's gold by tier: whole, 0 or more, a range's least no more than its most. The second
 * shelf: a whole number of cards, its prices whole and 0 or more. A card only the shop sells: a card with a reward's
 * rarity (common, uncommon or rare), so it has odds and a price; never named where a list of cards is offered (the run's
 * first choice, a prize stop's stated cards), since only the shop sells it. A run checks its content as it starts
 * (new-run.ts `initialRun`), once for each content.
 */
export function economyFaults(content: Content): readonly string[] {
  const known = checked.get(content);
  if (known !== undefined) return known;
  const eco = content.economy;
  const out: string[] = [];
  for (const tier of ["normal", "elite", "boss"] as const) out.push(...goldFaults(`economy.gold.${tier}`, eco.gold[tier]));
  const second = eco.fence.secondShelf;
  if (second !== undefined) {
    if (!Number.isSafeInteger(second.cards) || second.cards < 0) out.push(`economy.fence.secondShelf.cards is ${second.cards}, not a whole number of 0 or more`);
    const price = second.price;
    if (price !== undefined && "markup" in price) out.push(...goldFaults("economy.fence.secondShelf.price.markup", price.markup));
    if (price !== undefined && "byRarity" in price) for (const r of ["common", "uncommon", "rare"] as const) out.push(...goldFaults(`economy.fence.secondShelf.price.byRarity.${r}`, price.byRarity[r]));
  }
  const fenceOnly = new Set<string>();
  for (const def of Object.values(content.cards)) {
    if (def.type === "junk" || def.fenceOnly !== true) continue;
    fenceOnly.add(def.id);
    if (def.rarity !== "common" && def.rarity !== "uncommon" && def.rarity !== "rare") out.push(`card ${def.id} is sold only at the shop and is ${def.rarity}: such a card is common, uncommon or rare`);
  }
  const offered = (at: string, list: readonly string[] | undefined) => {
    for (const c of list ?? []) if (fenceOnly.has(c)) out.push(`${at} offers ${c}, which only the shop sells`);
  };
  offered("firstChoice.cards", content.firstChoice?.cards);
  for (const [kind, def] of Object.entries(content.map?.kinds ?? {})) if (def.does.does === "prize") offered(`map.kinds.${kind}`, def.does.cards);
  checked.set(content, out);
  return out;
}
