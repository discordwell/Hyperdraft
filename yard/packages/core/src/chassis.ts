// The chassis's own parts on the fight screen that a game may not use (X4b): the first game's energy, Drunk and spend
// limit. A game that does not use one never shows it, in the observation, the text game or a client, and a game with no
// energy pool plays its cards free of energy, so no screen shows a cost in energy or refuses a card for one.

import type { Game } from "./rules.ts";
import { modulesOf } from "./mechanic.ts";

export type ChassisPart = "energy" | "drunk" | "spendLimit";

/** Rule 13: whether the game has an energy pool to pay for cards with: its economy gives energy each turn. */
export function hasEnergyPool(game: Game): boolean {
  return game.content.economy.energy > 0;
}

/**
 * The parts the game does not use: energy without a pool; Drunk when no module writes it (the first game's `drink`
 * does); the spend limit at a limit of 0 (nothing is spent). Empty for the first game.
 */
export function unusedParts(game: Game): ChassisPart[] {
  const out: ChassisPart[] = [];
  if (!hasEnergyPool(game)) out.push("energy");
  if (!modulesOf(game).some((m) => m.writes.includes("drunk"))) out.push("drunk");
  if (game.content.tuning.spendLimit <= 0) out.push("spendLimit");
  return out;
}
