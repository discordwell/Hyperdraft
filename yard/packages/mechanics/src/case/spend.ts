// End-of-turn spending (rules 21-29, 7, 10, 84) and Fill (rule 38).
// Unit: case track (U3).

import type { CardSymbol, CardUid, EncSim, Sym } from "@yard/core";
import { effectiveSymbols, inSymbolOrder, staticTotal, toDiscard } from "@yard/core";
import { planPlacementDetail, takeSize } from "./place.ts";
import type { Pool, Take } from "./place.ts";
import { currentStep, defeatDoneKeys } from "./progress.ts";
import { fillStep, settle } from "./steps.ts";

/** Rule 23: economy.spendLimit + turn and encounter deltas + spendLimitAlways statics - rules.drink.spendPenalty, never below 0. */
export function spendLimit(es: EncSim): number {
  const limit =
    es.game.content.economy.spendLimit +
    es.enc.turnState.spendDelta +
    es.enc.encounterSpendDelta +
    staticTotal(es, "spendLimitAlways") -
    es.game.rules.drink.spendPenalty(es);
  return Math.max(0, limit);
}

/** Rule 26: wilds from a turn's spent symbols (Both cards included); wilds never count as a kind (rule 2). Eureka's hunchBonus adds to a Hunch that fires. */
export function hunchWilds(spent: readonly (readonly CardSymbol[])[], four: number, five: number, bonus: number): number {
  const kinds = new Set<Sym>();
  for (const card of spent) for (const s of card) if (s !== "wild") kinds.add(s);
  if (kinds.size >= 5) return five + bonus;
  if (kinds.size === 4) return four + bonus;
  return 0;
}

/**
 * Rule 21 middle: collect the spent cards' and Both cards' effective symbols
 * (triggers.effectiveSymbols), emit `spent`, spent cards to the discard pile
 * (rule 25), Hunch, place step by step (re-planned after each fill, since an
 * on-fill effect may Rewrite or summon), lost symbols, then the Floor: 2+
 * cards spent, Both included, and nothing from this spend went onto a step,
 * the optional step included (economy.floor.wilds placed on the case). Stops
 * the moment the encounter ends (rule 39).
 *
 * Spent cards leave the hand before their symbols are placed, so an on-fill
 * effect sees the hand without them. Rule 10: a spent card's text never runs.
 */
export function endTurnSpend(es: EncSim, spend: readonly CardUid[], optionalFirst: boolean): void {
  const cards = [...spend, ...es.enc.turnState.bothPlayed];
  if (cards.length === 0) return;
  const economy = es.game.content.economy;
  es.log.open("spend", "spend");

  const perCard = cards.map((uid) => effectiveSymbols(es, uid));
  const all = inSymbolOrder(perCard.flat());
  es.log.emit({ e: "spent", cards, symbols: all });
  for (const uid of spend) toDiscard(es, uid);

  const hunch = hunchWilds(perCard, economy.hunchWilds.four, economy.hunchWilds.five, staticTotal(es, "hunchBonus"));
  if (hunch > 0) es.log.emit({ e: "hunch", wilds: hunch });

  const symbols = all.filter((s): s is Sym => s !== "wild");
  const wilds = all.length - symbols.length + hunch;
  placePool(es, { symbols, wilds }, optionalFirst);

  // Rule 29: the Floor. "Nothing at all went onto a step this turn" includes a Fill played earlier this turn.
  if (es.enc.outcome === null && cards.length >= economy.floor.minSpent && !es.enc.turnState.placed) {
    es.log.emit({ e: "floor", wilds: economy.floor.wilds });
    placePool(es, { symbols: [], wilds: economy.floor.wilds }, false);
  }
  es.log.close();
}

/** Rule 38 (Fill N, Press Card, Deduce): N wilds placed now like spent symbols. */
export function fillWilds(es: EncSim, n: number): void {
  if (n <= 0) return;
  placePool(es, { symbols: [], wilds: n }, false);
}

/**
 * Places a pool one step at a time (rules 27, 33, 42): plan, put the first
 * placement on its step, fill it if complete (its on-fill effect may Rewrite a
 * later step or bring enemies, rule 138), then plan the rest again. Emits
 * `symbolsLost` for what is left (rule 28). Returns how many symbols went onto
 * a step, the optional step included.
 */
function placePool(es: EncSim, pool: Pool, optionalFirst: boolean): number {
  let rest: Pool = pool;
  let placed = 0;
  let optionalTurn = optionalFirst;
  settle(es);
  while (es.enc.outcome === null) {
    const plan = planPlacementDetail(es.enc.progress, rest, optionalTurn, defeatDoneKeys(es));
    const opt = es.enc.progress.optional;
    if (optionalTurn) {
      optionalTurn = false;
      const n = takeSize(plan.optional);
      if (opt !== null && n > 0) {
        opt.placed += n;
        placed += n;
        rest = without(rest, plan.optional);
        es.log.emit({ e: "placed", step: opt.def.key, optional: true, n, after: opt.placed });
        if (opt.placed >= opt.def.goal.count) fillStep(es, opt.def.key, true);
      }
      continue;
    }
    const first = plan.steps[0];
    const cur = currentStep(es.enc.progress);
    if (first === undefined || cur === null || cur.key !== first.key) break;
    const n = takeSize(first.take);
    cur.placed += n;
    placed += n;
    rest = without(rest, first.take);
    es.log.emit({ e: "placed", step: cur.key, optional: false, n, after: cur.placed });
    // Rule 33: only a filled step passes symbols on. settle fills it, with its on-fill effect, then re-plan.
    settle(es);
    if (!cur.filled) break;
  }
  if (placed > 0) es.enc.turnState.placed = true;
  const lost = rest.symbols.length + rest.wilds;
  if (es.enc.outcome === null && lost > 0) es.log.emit({ e: "symbolsLost", n: lost });
  return placed;
}

function without(pool: Pool, take: Take): Pool {
  const symbols = [...pool.symbols];
  for (const s of take.symbols) {
    const i = symbols.indexOf(s);
    if (i !== -1) symbols.splice(i, 1);
  }
  return { symbols, wilds: pool.wilds - take.wilds };
}
