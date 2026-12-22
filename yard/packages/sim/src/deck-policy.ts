import type { Game, Observation } from "@yard/core";
import { modulesOf } from "@yard/core";
import type { Features, PlayRates, RunPolicy } from "./policy.ts";
import { cardFeatures, deckShares, dot, relicFeatures } from "./policy.ts";

/** Whether this reading of a deck is a game's: not where a module says itself what a deck is worth (core Mechanic.deckWorth). */
export function usesDeckEngine(game: Game): boolean {
  if (game.content.tuning.spendLimit !== 0 || modulesOf(game).some((m) => m.deckWorth !== undefined)) return false;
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
  let cards = faces(prior.rates);
  const density = (feature: string) => cards.reduce((sum, face) => sum + (face[feature] ?? 0), 0) / size;
  const passive: Features = {};
  for (const item of relics) {
    const def = game.content.relics[item.relic];
    if (!def) continue;
    const perTurn = relicFeatures(def, prior.rates.plays / prior.rates.turns, prior.rates);
    for (const key of ["draw", "energy", "block", "grit"]) passive[key] = (passive[key] ?? 0) + (perTurn[key] ?? 0);
  }

  const hand = tuning.draw + (passive["draw"] ?? 0);
  const budget = economy.energy + (passive["energy"] ?? 0);
  const seen = Math.min(economy.handCap, hand * (1 + density("draw")));
  const available = budget + seen * density("energy");
  const plays = Math.min(seen, available / Math.max(0.25, density("cost")));
  // Block and Grit are stateful resources, so a fitted table's one-size
  // fallback of 1 badly underprices their follow-up cards. Estimate what a
  // typical turn in this deck has already built, then value cards against that
  // local state. The cap keeps a defensive deck from making every guard payoff
  // look like free damage.
  const passiveBlock = passive["block"] ?? 0;
  const projectedBlock = Math.min(8, Math.max(1, density("block") * Math.max(1, plays * 0.8) + passiveBlock));
  const wick = game.rules.mechanics.defining.id === "wick";
  const gritSource = density("grit") + (wick ? 0.75 : 0);
  const projectedGrit = gritSource > 0 ? Math.max(1, Math.min(4, gritSource * Math.max(1, plays * 0.45))) : undefined;
  const rates: PlayRates = {
    ...prior.rates,
    counts: {
      ...prior.rates.counts,
      block: projectedBlock,
      playedThisTurn: Math.max(0, plays - 1) * 0.65,
      energy: Math.max(0, available - density("cost")) * 0.75,
      exhausted: Math.min(size, seen * 2) * density("exhaust") * 0.75,
      ...(projectedGrit === undefined ? {} : { "statusStacks.grit.player": projectedGrit }),
    },
  };
  // Re-read card amounts such as Sea Glass and Furnace with the projected
  // resources. `faces` is cached per rates object, so this stays deterministic.
  cards = faces(rates);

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
