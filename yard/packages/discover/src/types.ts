// @yard/discover: a player that learns a game nobody explained to it (audit-players, methods A to G; BRIEF 5.11:
// "self-evals have to get to make a good game. You have to get good at playing the game."). It knows the engine's
// schema (a deck, a face, an operation, a fight, a legal action) and no content: every card, relic, enemy and status
// it names in a report is read from the game it was handed. test/no-ids.test.ts holds that.

import type { Difficulty } from "@yard/core";
import type { BotSpec, GameRef } from "@yard/sim";

/**
 * A card in a deck: its id and whether it is upgraded, and its tier where a reading sets one (the strength measure at
 * the tiers a run reaches, tiers.ts): absent, the tier a found card starts at, a tier up if upgraded.
 */
export type Slot = readonly [card: string, upgraded: boolean, tier?: number];

/** A build: the deck and relics a fight starts with. HP is the fight's, not the build's (Fight.hp). */
export type Build = { readonly deck: readonly Slot[]; readonly relics: readonly string[] };

/**
 * One fight of a gauntlet: a case at a difficulty, entered at `hp`. With `turns`, the fight is read to the end of that
 * turn and stopped there (the scaling measure reads damage a turn up to a set turn, routes.ts); absent, to its end.
 */
export type Fight = { readonly case: string; readonly difficulty: Difficulty; readonly hp: number; readonly turns?: number };

/**
 * A gauntlet: fixed fights, each on the same `shuffles` seeds for every build, so two builds are compared fight by
 * fight (audit-players way A). A lost fight is worth minus `death`.
 */
export type Gauntlet = { readonly fights: readonly Fight[]; readonly shuffles: number; readonly seedBase: number; readonly death: number };

/**
 * One use of a card switched off, by a change to the content (so the pilot plans with it and the engine holds it):
 *   noPlay   the card cannot be played (its cost is out of reach);
 *   noSpent  its text on being spent is gone;
 *   noMarks  spending it places nothing (its symbols are gone);
 *   inert    all three: a dead card in the same slot.
 *   flat     the card with every count it reads held at nothing (the scaling measure, routes.ts): an amount per a
 *            count is its base, a repeated hit one hit of the same total, a lasting trigger gone.
 */
export type MaskMode = "noPlay" | "noSpent" | "noMarks" | "inert" | "flat";
export type Mask = { readonly card: string; readonly mode: MaskMode };

/**
 * How the game a lab job plays differs from the game as shipped: masks, every enemy's HP times `stress`, and every hit
 * on the player times `hits` (absent: as shipped).
 */
export type Shape = { readonly masks: readonly Mask[]; readonly stress: number; readonly hits?: number };
export const PLAIN: Shape = { masks: [], stress: 1 };

/** The in-fight pilot: one of the engine's search players as data, with usage rules it has learned (masks). */
export type Pilot = { readonly bot: BotSpec; readonly rules: readonly Mask[] };

/** What a card did in one fight. `tossed` is drawn and neither played, spent nor kept. */
export type Uses = { drawn: number; played: number; spent: number };

export type FightOut = {
  readonly won: boolean;
  /** Stopped at the fight's `turns`, neither won nor lost. */
  readonly stopped?: true;
  /**
   * The fight did not end and was cut at the sim's cap (harness.ts STALL_TURNS): "stalled" when the player lost no
   * health in its last turns, "capped" otherwise (`endAtCap`). Neither won nor lost: a reading counts it apart from a
   * loss (`ended`), and the gate on fights that cannot end reads why (HT's "not built" 5).
   */
  readonly cut?: "stalled" | "capped";
  /** HP as the fight ended (before any heal its close gives); 0 for a loss. */
  readonly hpLeft: number;
  /** HP the fight took: the HP going in less the HP left. */
  readonly hpLost: number;
  readonly turns: number;
  /** By card id. */
  readonly uses: Readonly<Record<string, Uses>>;
  /** HP taken from enemies on each turn (index 0 is turn 1). */
  readonly dealt: readonly number[];
};

/** One arm on a gauntlet: a build, a shape and a pilot, plain JSON so a worker can play it. */
export type LabJob = {
  readonly game: GameRef;
  readonly shape: Shape;
  readonly pilot: Pilot;
  readonly build: Build;
  readonly gauntlet: Gauntlet;
  /** Which fights of the gauntlet (indices into fights x shuffles, row-major); all when absent. */
  readonly only?: readonly number[];
};
