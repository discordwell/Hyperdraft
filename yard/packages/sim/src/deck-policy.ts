import type { Game, Observation } from "@yard/core";
import type { Features, PlayRates, RunPolicy } from "./policy.ts";
import { cardFeatures, deckShares, dot, relicFeatures } from "./policy.ts";

export function usesDeckEngine(game: Game): boolean {
  if (game.content.tuning.spendLimit !== 0) return false;
  return Object.values(game.content.cards).some(card => card.type !== "junk" && card.base.effect.some(op =>
    (op.op === "damage" || op.op === "block") && typeof op.amount !== "number" && op.amount.per > 0
    && ["playedThisTurn", "energy", "exhausted"].includes(op.amount.of.count)));
}

export function deckPolicy(game: Game, obs: Observation, prior: RunPolicy): RunPolicy {
  const { deck, relics } = obs.run;
  const { economy, tuning } = game.content;
  const shares = deckShares(obs);
  const size = Math.max(1, deck.length);
  const faces = (rates: PlayRates) => deck.map(card => cardFeatures(game, card.card, card.upgraded, rates, shares));
  const cards = faces(prior.rates);
  const density = (feature: string) => cards.reduce((sum, face) => sum + (face[feature] ?? 0), 0) / size;
  const passive: Features = {};
  for (const item of relics) {
    const def = game.content.relics[item.relic];
    if (!def) continue;
    const perTurn = relicFeatures(def, prior.rates.plays / prior.rates.turns, prior.rates);
    for (const key of ["draw", "energy"]) passive[key] = (passive[key] ?? 0) + (perTurn[key] ?? 0);
  }

  const hand = tuning.draw + (passive["draw"] ?? 0);
  const budget = economy.energy + (passive["energy"] ?? 0);
  const seen = Math.min(economy.handCap, hand * (1 + density("draw")));
  const available = budget + seen * density("energy");
  const plays = Math.min(seen, available / Math.max(0.25, density("cost")));
  const rates: PlayRates = {
    ...prior.rates,
    counts: {
      ...prior.rates.counts,
      playedThisTurn: Math.max(0, plays - 1) * 0.65,
      energy: Math.max(0, available - density("cost")) * 0.75,
      exhausted: Math.min(size, seen * 2) * density("exhaust") * 0.75,
    },
  };

  const values = (sample: PlayRates) => faces(sample).map(face => dot(prior.weights, face));
  const baseline = values(rates);
  const payoff = (count: string) => {
    const raised = values({ ...rates, counts: { ...rates.counts, [count]: (rates.counts[count] ?? 0) + 1 } });
    return Math.min(4, raised.reduce((sum, value, index) => sum + value - baseline[index]!, 0) * plays / size);
  };
  const extraPlay = payoff("playedThisTurn");
  const quality = baseline.reduce((sum, value) => sum + Math.max(0, Math.min(14, value)), 0) / size;
  const draw = 1 + quality * 0.55 + 2 * available / Math.max(1, seen);
  const energy = 4 + Math.min(3, Math.max(0, seen - plays) * 0.65) + payoff("energy");
  const slot = draw - extraPlay * 0.6;
  return {
    rates,
    weights: {
      ...prior.weights, draw, energy, cost: -4 - extraPlay * 0.35, exhaust: payoff("exhausted"),
      take: -slot, takeDeck: 0, takeDay: 0, buyCard: -slot, removeCard: slot, price: -3,
    },
  };
}
