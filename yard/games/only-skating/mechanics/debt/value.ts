// The debt's worth at the leaf, and its cards' and parts' (synthesis 9.2 `value`): a debt owed priced by what it will
// cost her, at `runWorth`. Unit `debt-hub`.
//
// By the weighing's own terms (weigh.ts), so a blessing is priced the same at the offer and in a fight:
// - each blessing she holds, at its share of every fight ahead;
// - each debt owed, at what its Bailiff's hits are likely to cost her in the fights after this one, less what he is likely
//   to be worth once he is hers;
// - each Bailiff on her side, at his share of every fight ahead.
// So a landing that pays a debt raises the value, and a card or a foe that opens one lowers it. Every term is carried into
// the run, so the whole is multiplied by `runWorth`; the Bailiff standing in this fight is a foe the leaf already counts.
// Sized by behaviour, never by a win rate.
//
// A search reads `value` at every leaf, and the road and the deck's symbols do not change inside one fight, so they are
// read once a fight (`termsOf`, keyed by the run's seed, act, stop and deck).

import type { CardId, EncSim, Game, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import type { BarRead, DebtState } from "../types.ts";
import { bailiffsCalled } from "../state.ts";
import { debtTuning } from "./tuning.ts";
import type { FightsAhead } from "./weigh.ts";
import { bailiffHit, costsHer, debtLife, fightCostOf, linePerTurn, roadAhead, shareOf } from "./weigh.ts";

/** What a search's leaves share in one fight: the fights after it and the symbols a line holds. */
type Terms = { readonly road: readonly FightsAhead[]; readonly mu: BarRead; readonly aheadCost: number };

/** The last fight's terms, by game. */
const LAST = new WeakMap<Game, { readonly key: string; readonly terms: Terms }>();

/** The terms of the run as this fight stands, read once a fight. */
function termsOf(game: Game, run: RunState): Terms {
  const key = `${run.seed}|${run.act}|${run.map?.at ?? ""}|${run.nextCardUid}|${Object.keys(run.deck).length}|${run.maxHp}`;
  const last = LAST.get(game);
  if (last !== undefined && last.key === key) return last.terms;
  const t = debtTuning(game);
  const road = roadAhead(game, run);
  const terms: Terms = { road, mu: linePerTurn(game, run), aheadCost: road.reduce((a, f) => a + f.n * fightCostOf(t, f.act, f.tier), 0) };
  LAST.set(game, { key, terms });
  return terms;
}

export function debtValue(es: EncSim, s: DebtState, runWorth = 1): number {
  const t = debtTuning(es.game);
  const { road, mu, aheadCost } = termsOf(es.game, es.run);
  let v = t.weigh.yours * aheadCost * s.letGo.length;
  for (const b of s.blessings) v += shareOf(b.id, t) * aheadCost;
  for (const d of s.owed) {
    const heldBefore = s.blessings.filter((b) => b.debt < d.id).length;
    const ahead = s.owed.filter((x) => x.god === d.god && x.id < d.id).length;
    const life = debtLife(es.game, es.run, s, { god: d.god, heldBefore, ahead }, road, mu);
    // A debt a card opened has no gift, and no Bailiff who comes over.
    v += (s.blessings.some((b) => b.debt === d.id) ? t.weigh.yours * life.after : 0) - life.cost;
  }
  return runWorth * v;
}

/**
 * What one play of a card does through the debt, in health (core `cardWorth`): each Bailiff it calls (the operation
 * `{ op: "mech", id: "debt", ev: "call" }`: Sign Here) stands in this fight and collects
 * nothing, so he costs his hits, read with no run: an Act 1 Bailiff's first hit, as the weighing counts
 * them (`costsHer`); negative.
 */
export function debtCardWorth(game: Game, card: CardId, upgraded: boolean): number {
  const def = game.content.cards[card];
  if (def === undefined || def.type === "junk") return 0;
  const face = upgraded ? def.upgraded : def.base;
  const calls = bailiffsCalled(face);
  if (calls === 0) return 0;
  const t = debtTuning(game);
  return -calls * costsHer(t, 1, bailiffHit(t, 1, 0, "grind"));
}

/** No part is the debt's to price: the parts that count blessings (the Dark God's Wheels, Cracked Deck) are the line's. */
export function debtRelicWorth(_game: Game, _relic: RelicId): number {
  return 0;
}
