// The debt's worth at the leaf, and its cards' and parts' (synthesis 9.2 `value`): a debt owed priced by what it will
// cost her, at `runWorth`. Unit `debt-hub`.
//
// By the weighing's own terms (weigh.ts), so a blessing is priced the same at the offer and in a fight:
// - each debt owed, at what its life ahead is likely to cost (its Bailiff's hits and the cut in the fights after this
//   one), less what its blessing is likely to give once it wakes; and, in the session arm, the cut this fight takes if
//   it is won with the debt unpaid (promise 46);
// - each blessing that works (awake in the session arm, held in the codex arm), at its share of every fight ahead.
// So a landing that lets a debt go raises the value by the debt's cost and its blessing's worth, and a card or a foe
// that opens one lowers it. Every term is carried into the run, so the whole is multiplied by `runWorth`; the Bailiff
// standing in this fight is a foe the leaf already counts. Sized by behaviour, never by a win rate.
//
// A search reads `value` at every leaf, and the road and the deck's symbols do not change inside one fight, so they are
// read once a fight (`termsOf`, keyed by the run's seed, act, stop and deck).

import type { CardId, EncSim, Game, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import type { BarRead, DebtState, DebtTuning } from "../types.ts";
import { DEBT } from "../types.ts";
import { debtTuning } from "./tuning.ts";
import type { FightsAhead } from "./weigh.ts";
import { bailiffHit, fightCostOf, linePerTurn, onceOf, roadAhead, sessionLife, shareOf } from "./weigh.ts";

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

/** The cut a won fight takes for each debt it leaves unpaid (session), as her most health stands. */
const cutNow = (t: DebtTuning, run: RunState): number => Math.min(t.cut.maxHp, Math.max(0, run.maxHp - t.cut.floor));

export function debtValue(es: EncSim, s: DebtState, runWorth = 1): number {
  const t = debtTuning(es.game);
  const terms = termsOf(es.game, es.run);
  const arm = t.bargain;
  let v = 0;
  for (const b of s.blessings) if (arm === "codex" || b.awake) v += shareOf(arm, b.id, t) * terms.aheadCost;
  if (arm === "session") {
    for (const d of s.owed) {
      const heldBefore = s.blessings.filter((b) => b.debt < d.id).length;
      const ahead = s.owed.filter((x) => x.god === d.god && x.id < d.id).length;
      const life = sessionLife(es.game, es.run, s, { god: d.god, heldBefore, ahead }, terms.road, terms.mu);
      const blessing = s.blessings.find((b) => b.debt === d.id && !b.awake) ?? null;
      const worth = blessing === null ? 0 : shareOf(arm, blessing.id, t) * life.awake + onceOf(arm, blessing.id, t) * life.paid;
      v += worth - life.cost - cutNow(t, es.run);
    }
  }
  return runWorth * v;
}

/**
 * What one play of a card does through the debt, in health (core `cardWorth`): each Bailiff it calls (the operation
 * `{ op: "mech", id: "debt", ev: "call" }`: Sign Here, the codex arm's Call cards) stands in this fight and collects
 * nothing, so he costs his hits, read with no run: an Act 1 Bailiff's first hit, doubling for `weigh.bailiffTurns`
 * turns; negative.
 */
export function debtCardWorth(game: Game, card: CardId, upgraded: boolean): number {
  const def = game.content.cards[card];
  if (def === undefined || def.type === "junk") return 0;
  const face = upgraded ? def.upgraded : def.base;
  const calls = face.effect.reduce((n, o) => n + (o.op === "mech" && o.id === DEBT && o.ev === "call" ? o.n : 0), 0);
  if (calls === 0) return 0;
  const t = debtTuning(game);
  const h = bailiffHit(t, 1, 0, "grind");
  let hits = 0;
  for (let k = 0; k < Math.max(1, t.weigh.bailiffTurns); k++) hits += h * t.bailiff.times ** k;
  return -calls * hits;
}

/** No part is the debt's to price: the parts that count blessings (the Dark God's Wheels, Cracked Deck) are the line's. */
export function debtRelicWorth(_game: Game, _relic: RelicId): number {
  return 0;
}
