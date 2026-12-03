// The run policy: every decision outside an encounter (auto-balance rec 2, P4's
// cheap first form). A transparent scoring function over the observation, with
// every weight in `RUN_WEIGHTS`. It reads the Observation and the content's
// card data (public: the wiki prints every card), never the state.
//
// Variants (auto-balance rec 2): `archetype` prefers one symbol's cards;
// `omit` never takes a named card or relic; `prefer` always takes it when
// offered (and affordable at the Fence).

import type { CardFaceView, CardId, Game, LegalAction, Observation, RelicId, Sym } from "@yard/core";
import { SYMBOLS } from "@yard/core";
import { faceWorth } from "./eval.ts";
import { mixString } from "./model.ts";

export type RunWeights = {
  /** Base score of following any lead. */
  readonly follow: number;
  /** Times the share of the deck's symbols that match the lead's hint symbol. */
  readonly hintMatch: number;
  /** A lead on its last open day. */
  readonly expiring: number;
  /** An elite lead (red pencil) when HP is at least `eliteHpAbove` of max, and when it is not. */
  readonly eliteHealthy: number;
  readonly eliteHurt: number;
  readonly eliteHpAbove: number;
  readonly soured: number;
  /** Rest: times the missing share of max HP, minus `restBase`. */
  readonly rest: number;
  readonly restBase: number;
  /** Study: flat, when a card can be upgraded. */
  readonly study: number;
  /** The Fence: flat plus per gold above `fenceGold`. */
  readonly fence: number;
  readonly fenceGold: number;
  readonly fencePerGold: number;
  /** A card reward: per point of face worth, per symbol, per symbol the deck already leans on. */
  readonly cardWorth: number;
  readonly cardSymbol: number;
  readonly cardDeckSymbol: number;
  /** Archetype-forced: per home symbol on the card, and for a card with none. */
  readonly archetypeHome: number;
  readonly archetypeOff: number;
  /** Skip a card reward scoring below this, plus `bloat` per card above `deckTarget`. */
  readonly skipBelow: number;
  readonly bloat: number;
  readonly deckTarget: number;
  /** Fence buys: points per gold of price; buy a card or relic scoring above these. */
  readonly pointsPerGold: number;
  readonly buyCardAbove: number;
  readonly relicValue: number;
  readonly buyRelicAbove: number;
  /** Remove the weakest card when its score is below this. */
  readonly removeBelow: number;
};

/**
 * Fitted 2026-12-03 to P4's lookahead labels (bin/run-labels.ts fit, least
 * value lost over 1,175 labeled choices from 58 dev runs played by the
 * previous weights). Those almost never went off duty and lost the act's four
 * off-duty days; these rest, study and visit the Fence. On whole runs of the
 * confirm pool: T2 +4.1 win points [1.3, 6.9] and +5.3 final HP over 340
 * pairs, greedy 46% -> 96% over 50.
 */
export const RUN_WEIGHTS: RunWeights = {
  follow: 5,
  hintMatch: 2.1875,
  expiring: 1,
  eliteHealthy: 3,
  eliteHurt: -8,
  eliteHpAbove: 0.9141,
  soured: -3,
  rest: 63.2813,
  restBase: -0.0938,
  study: 10.5,
  fence: 9,
  fenceGold: 150,
  fencePerGold: 0.04,
  cardWorth: 0.875,
  cardSymbol: 0.6328,
  cardDeckSymbol: 3.1641,
  archetypeHome: 5,
  archetypeOff: -6,
  skipBelow: 2,
  bloat: 0.4,
  deckTarget: 16,
  pointsPerGold: 0.0006,
  buyCardAbove: 6.75,
  relicValue: 14,
  buyRelicAbove: 2,
  removeBelow: 3,
};

export type RunVariant = {
  /** Archetype-forced: the symbol whose cards it prefers. */
  readonly archetype: Sym | null;
  /** Never takes these card or relic ids. */
  readonly omit: ReadonlySet<string>;
  /** Always takes these when offered. */
  readonly prefer: ReadonlySet<string>;
};

export const NO_VARIANT: RunVariant = { archetype: null, omit: new Set(), prefer: new Set() };

/** A scored legal action. */
export type Scored = { readonly legal: LegalAction; readonly score: number };

/** Symbols in the deck, by kind, and how many cards. */
function deckProfile(obs: Observation): { share: Record<Sym, number>; size: number } {
  const counts: Record<string, number> = {};
  let total = 0;
  for (const c of obs.run.deck) {
    for (const s of c.symbols) {
      if (s === "wild") continue;
      counts[s] = (counts[s] ?? 0) + 1;
      total++;
    }
  }
  const share = {} as Record<Sym, number>;
  for (const s of SYMBOLS) share[s] = total === 0 ? 0 : (counts[s] ?? 0) / total;
  return { share, size: obs.run.deck.length };
}

function cardScore(game: Game, view: CardFaceView, obs: Observation, w: RunWeights, v: RunVariant): number {
  const def = game.content.cards[view.card];
  if (def === undefined || def.type === "junk") return -10;
  const face = view.upgraded ? def.upgraded : def.base;
  const { share } = deckProfile(obs);
  let s = w.cardWorth * faceWorth(face, def.type === "habit");
  let home = 0;
  for (const sym of view.symbols) {
    if (sym === "wild") {
      s += w.cardSymbol * 2;
      continue;
    }
    s += w.cardSymbol + w.cardDeckSymbol * share[sym];
    if (sym === v.archetype) home++;
  }
  if (v.archetype !== null) s += home > 0 ? w.archetypeHome * home : w.archetypeOff;
  return s;
}

function relicScore(game: Game, relic: RelicId, text: string, w: RunWeights, v: RunVariant): number {
  let s = w.relicValue;
  if (v.archetype !== null && text.toLowerCase().includes(v.archetype)) s += w.archetypeHome;
  if (game.content.relics[relic] === undefined) s -= 100;
  return s;
}

/** Every legal action outside an encounter, scored; the policy takes the best. */
export function scoreRunActions(game: Game, obs: Observation, w: RunWeights = RUN_WEIGHTS, v: RunVariant = NO_VARIANT): Scored[] {
  const screen = obs.screen;
  const out: Scored[] = [];
  const hpFrac = obs.run.maxHp === 0 ? 0 : obs.run.hp / obs.run.maxHp;
  const omitted = (id: string) => v.omit.has(id);
  const preferred = (id: string) => v.prefer.has(id);
  switch (screen.view) {
    case "board": {
      const { share } = deckProfile(obs);
      for (const legal of obs.legal) {
        const a = legal.action;
        let score = -100;
        if (a.t === "follow") {
          const lead = screen.leads.find((l) => l.lead === a.lead);
          score = w.follow;
          if (lead !== undefined) {
            const hint = lead.hints[a.route ?? 0];
            if (hint !== undefined) score += w.hintMatch * share[hint] * 5;
            if (lead.lastDay <= obs.run.day) score += w.expiring;
            if (lead.redPencil) score += hpFrac >= w.eliteHpAbove ? w.eliteHealthy : w.eliteHurt;
            if (lead.soured) score += w.soured;
          }
        } else if (a.t === "offDuty") {
          if (a.what === "rest") score = w.rest * (1 - hpFrac) - w.restBase;
          else if (a.what === "study") score = obs.run.deck.some((c) => !c.upgraded && c.type !== "junk") ? w.study : -50;
          else score = obs.run.gold >= w.fenceGold ? w.fence + (obs.run.gold - w.fenceGold) * w.fencePerGold : -50;
        } else if (a.t === "walkBeat") {
          score = 0;
        }
        out.push({ legal, score });
      }
      return out;
    }
    case "reward": {
      if (screen.choice.choice === "card") {
        const { size } = deckProfile(obs);
        const bar = w.skipBelow + w.bloat * Math.max(0, size - w.deckTarget);
        for (const legal of obs.legal) {
          const a = legal.action;
          if (a.t === "skipCard") {
            out.push({ legal, score: bar });
            continue;
          }
          if (a.t !== "takeCard") continue;
          const view = screen.choice.options.find((o) => o.card === a.card);
          let score = view === undefined ? -10 : cardScore(game, view, obs, w, v);
          if (omitted(a.card)) score = -1000;
          if (preferred(a.card)) score = 1000;
          out.push({ legal, score });
        }
        return out;
      }
      for (const legal of obs.legal) {
        const a = legal.action;
        if (a.t !== "takeRelic") continue;
        const view = screen.choice.options.find((o) => o.relic === a.relic);
        let score = relicScore(game, a.relic, view?.text ?? "", w, v);
        if (omitted(a.relic)) score = -1000;
        if (preferred(a.relic)) score = 1000;
        out.push({ legal, score });
      }
      return out;
    }
    case "fence": {
      for (const legal of obs.legal) {
        const a = legal.action;
        let score = -100;
        if (a.t === "leaveFence") score = 0;
        else if (a.t === "buyCard") {
          const item = screen.cards.find((c) => c.card.card === a.card && !c.sold);
          if (item !== undefined) score = cardScore(game, item.card, obs, w, v) - w.buyCardAbove - item.price * w.pointsPerGold;
          if (omitted(a.card)) score = -1000;
          if (preferred(a.card)) score = 1000;
        } else if (a.t === "buyRelic") {
          const item = screen.relics.find((r) => r.relic === a.relic && !r.sold);
          if (item !== undefined) score = relicScore(game, a.relic, item.text, w, v) - w.buyRelicAbove - item.price * w.pointsPerGold;
          if (omitted(a.relic)) score = -1000;
          if (preferred(a.relic)) score = 1000;
        } else if (a.t === "removeCard") {
          const card = obs.run.deck.find((c) => c.uid === a.card);
          if (card !== undefined) {
            const worth = card.type === "junk" ? -20 : cardScore(game, card, obs, w, v);
            score = w.removeBelow - worth - screen.removalPrice * w.pointsPerGold;
            if (preferred(card.card)) score = -1000;
          }
        }
        out.push({ legal, score });
      }
      return out;
    }
    case "study": {
      for (const legal of obs.legal) {
        const a = legal.action;
        if (a.t === "finishStudy") {
          out.push({ legal, score: 0 });
          continue;
        }
        if (a.t !== "upgrade") continue;
        const card = obs.run.deck.find((c) => c.uid === a.card);
        const def = card === undefined ? undefined : game.content.cards[card.card as CardId];
        let score = -1;
        if (def !== undefined && def.type !== "junk") {
          const habit = def.type === "habit";
          score = faceWorth(def.upgraded, habit) - faceWorth(def.base, habit) + 0.5;
        }
        out.push({ legal, score });
      }
      return out;
    }
    default:
      return obs.legal.map((legal) => ({ legal, score: 0 }));
  }
}

const isRelic = (s: Scored) => s.legal.action.t === "takeRelic" || s.legal.action.t === "buyRelic";

/**
 * The run policy's choice: the best-scored action first, ties to the first
 * listed. relicScore scores every known relic alike, so a tie between two
 * relics goes by a hash of each among the relics on offer: the pick follows
 * what the offer holds, not the order it was rolled in, and no relic is
 * favoured by its name (review R27).
 */
export function runChoice(game: Game, obs: Observation, w: RunWeights = RUN_WEIGHTS, v: RunVariant = NO_VARIANT): Scored[] {
  const scored = scoreRunActions(game, obs, w, v);
  const offer = scored.filter(isRelic).map((s) => s.legal.key).sort().join(" ");
  // Among equal scores: relics before anything else (so the order is total), relics by the hash, the rest as listed.
  const tie = (s: Scored) => (isRelic(s) ? mixString(`${offer}|${s.legal.key}`) : 2 ** 32);
  return [...scored].sort((a, b) => b.score - a.score || (isRelic(a) || isRelic(b) ? tie(a) - tie(b) : 0));
}
