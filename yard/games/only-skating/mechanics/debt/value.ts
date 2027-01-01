// The debt's worth at the leaf, and its cards' and parts' (synthesis 9.2 `value`): a debt owed priced by what it will
// cost her, at `runWorth`. Unit `debt-hub`.
//
// By the weighing's own terms (weigh.ts), so a blessing is priced the same at the offer and in a fight:
// - each blessing she holds, at its share of every fight ahead;
// - each debt owed, at what it still costs her once this fight is over (`debtCost`).
// So whatever rids her of a debt raises the value. Every term is carried into
// the run, so the whole is multiplied by `runWorth`; a daemon standing in this fight is a foe the leaf already counts.
// Sized by behaviour, never by a win rate.
//
// A search reads `value` at every leaf, and the road and the deck's symbols do not change inside one fight, so they are
// read once a fight (`termsOf`, keyed by the run's seed, act, stop and deck).

import type { CardId, EncSim, Game, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import type { BarRead, DebtState } from "../types.ts";
import { daemonsCalled } from "../state.ts";
import { debtTuning } from "./tuning.ts";
import type { FightsAhead } from "./weigh.ts";
import { debtCost, fightCostOf, linePerTurn, roadAhead, shareOf, stillAhead } from "./weigh.ts";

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
  const { mu, aheadCost } = termsOf(es.game, es.run);
  let v = 0;
  for (const b of s.blessings) v += shareOf(b.id, t) * aheadCost;
  // Whoever stands beside the boss of this very fight is done with in it, one way or the other.
  if (s.here?.is !== "gate") for (const d of s.owed) v -= debtCost(t, stillAhead(es.run, d), mu);
  return runWorth * v;
}

/** The health one more of the small ones in a fight is likely to cost her. */
const CALLED = 2;
/** What one play of a card does through the debt, in health (core `cardWorth`): each daemon it calls in (Sign Here) stands in this fight for no debt, and is one more to fell. */
export function debtCardWorth(game: Game, card: CardId, upgraded: boolean): number {
  const def = game.content.cards[card];
  return def === undefined || def.type === "junk" ? 0 : -CALLED * daemonsCalled(upgraded ? def.upgraded : def.base);
}

/** No part is the debt's to price: the parts that count blessings (the Dark God's Wheels, Cracked Deck) are the line's. */
export function debtRelicWorth(_game: Game, _relic: RelicId): number {
  return 0;
}
