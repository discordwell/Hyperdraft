// Encounter lifecycle and playing cards. Unit: engine (U1).

import type { CaseId, CardUid, EnemyId, EnemyUid, StepKey } from "../ids.ts";
import type { ActNo, CardFace } from "../content.ts";
import type { EncSim, Sim } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export type EncounterStart = {
  readonly caseId: CaseId;
  /** Rule 148: the soured version of the case. */
  readonly soured: boolean;
  /** Street cases are keyed by act and day (rng-keys.ts encounterKey). */
  readonly street: { readonly act: ActNo; readonly day: number } | null;
};

/**
 * Rule 95, in order: the deck shuffled into the draw pile (shuffle 1); Drunk,
 * Block and statuses cleared; start-of-encounter triggers (relics in the order
 * got); every enemy and the Scene show their first intents; turn 1 starts.
 * The case is adjusted first (run/difficulty.ts effectiveCase) and its
 * progress built by `game.rules.caseTrack.init`. Sets the screen to the encounter.
 */
export function startEncounter(sim: Sim, start: EncounterStart): void {
  notImplemented("startEncounter");
}

/**
 * Called by `step` once `enc.outcome` is set. Rule 97: Exhausted cards and
 * Habits return, Drunk, Block and statuses clear, `encounter`-lifetime cards
 * leave the deck. Records `run.lastEncounter`. Victory -> run/rewards.ts
 * closeCase; loss -> rule 99, the `over` screen.
 */
export function finishEncounter(es: EncSim): void {
  notImplemented("finishEncounter");
}

/** Whether the card in hand can be played now: rules 9, 15, 71, 81 (via rules.drink.canPlay), and no pending choice. */
export function canPlayCard(es: EncSim, uid: CardUid): boolean {
  return notImplemented("canPlayCard");
}

/** Rule 71: whether a face's effect uses the `chosen` selector anywhere, `if` branches included. */
export function needsTarget(face: CardFace): boolean {
  return notImplemented("needsTarget");
}

/**
 * Rules 15-16, 7: the card leaves the hand at once (into `piles.resolving`),
 * energy is paid, a Both card is recorded in `turnState.bothPlayed`, and its
 * effect runs with ctx { source: card, target, paired as it left the hand }.
 * The frame's `done` moves it on via finishCardPlay.
 */
export function playCard(es: EncSim, uid: CardUid, target: EnemyUid | null): void {
  notImplemented("playCard");
}

/** Rule 16 / 5 / 6: after the text finishes, to the discard pile, Habits in play, or Exhausted. */
export function finishCardPlay(es: EncSim, uid: CardUid): void {
  notImplemented("finishCardPlay");
}

/**
 * Rule 69 after each hit: a player at 0 HP sets outcome "loss" (checked
 * first); enemies at 0 HP are removed (rule 58); then caseTrack.settle fills
 * Defeat steps and checks victory (rule 40).
 */
export function settle(es: EncSim): void {
  notImplemented("settle");
}

/** Rule 58: removes the enemy now; fleeing counts as defeated. Emits `defeated`. Does not settle. */
export function defeatEnemy(es: EncSim, uid: EnemyUid, how: "killed" | "fled"): void {
  notImplemented("defeatEnemy");
}

export type Arrival = { readonly cast: string | null; readonly ownStep: StepKey | null };

/**
 * Rule 54: joins the right end of the row with full HP (run/difficulty.ts
 * enemyMaxHp). During the player's turn it shows its intent at once; during
 * the enemy turn it waits for rule 53. Returns its uid.
 */
export function addEnemy(es: EncSim, enemy: EnemyId, arrival: Arrival): EnemyUid {
  return notImplemented("addEnemy");
}
