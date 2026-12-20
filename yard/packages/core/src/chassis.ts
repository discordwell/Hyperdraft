// The chassis's own parts on the fight screen that a game may not use (X4b): the first game's energy, Drunk and spend
// limit, and its scry's window (X4c). A game that does not use one never shows it, in the observation, the text game or a client, and a game with no
// energy pool plays its cards free of energy, so no screen shows a cost in energy or refuses a card for one.

import type { Content } from "./content.ts";
import type { Game } from "./rules.ts";
import { modulesOf } from "./mechanic.ts";
import { opsIn } from "./query.ts";

export type ChassisPart = "energy" | "drunk" | "spendLimit" | "window" | "scene";

/** Rule 13: whether the game has an energy pool to pay for cards with: its economy gives energy each turn. */
export function hasEnergyPool(game: Game): boolean {
  return game.content.economy.energy > 0;
}

const scries = new WeakMap<Content, boolean>();

/**
 * Rule 85: whether any card of the game can scry, the only way a card reaches the window (engine/scry.ts): by its own
 * text, or as a relic's or Habit's `drinkScries` makes a Drink card's play end (form F6).
 */
function hasWindow(content: Content): boolean {
  let has = scries.get(content);
  if (has === undefined) {
    const passives = [...Object.values(content.relics).map((r) => r.passives), ...Object.values(content.cards).flatMap((d) => (d.type === "habit" ? [d.base.passives, d.upgraded.passives] : []))];
    has =
      Object.values(content.cards).some((d) => d.type !== "junk" && [d.base, d.upgraded].some((f) => opsIn([...f.effect, ...(f.spent ?? [])]).some((op) => op.op === "scry"))) ||
      passives.some((p) => p.statics.some((st) => st.mod === "drinkScries"));
    scries.set(content, has);
  }
  return has;
}

/**
 * The parts the game does not use: energy without a pool; Drunk when no module writes it (the first game's `drink`
 * does); the spend limit at a limit of 0 (nothing is spent); the window when no card scries (X4c). Empty for the first
 * game.
 */
export function unusedParts(game: Game): ChassisPart[] {
  const out: ChassisPart[] = [];
  if (!hasEnergyPool(game)) out.push("energy");
  if (!modulesOf(game).some((m) => m.writes.includes("drunk"))) out.push("drunk");
  if (game.content.tuning.spendLimit <= 0) out.push("spendLimit");
  if (!hasWindow(game.content)) out.push("window");
  // HG (ask T5-chassis-text 3): no case's Scene acts, so a fight's Scene "does nothing" every turn.
  if (Object.values(game.content.cases).every((c) => c.scene.pattern === null)) out.push("scene");
  return out;
}
