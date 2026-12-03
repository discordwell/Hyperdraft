// The executable example format (bible part 3 section 3; wiki-and-executable-rules R3):
// a starting state built from content plus a stated draw order, a list of
// actions, and typed checks. The wiki prints the example and writes its
// caption from the checks; the build runs it through the real `step`.
//
// Cards and enemies are named by labels so an example reads like the bible's
// playtest: "JabA", "R1". Labels resolve to uids when the state is built.

import type { ActionId, CardId, CaseId, FlagId, RelicId } from "../ids.ts";
import type { Difficulty } from "../content.ts";
import type { StatusId } from "../statuses.ts";

/** A label for a deck card in the example, such as "JabA". */
export type CardLabel = string;
/** A label for an enemy, such as "R1". */
export type EnemyLabel = string;

export type ExampleSetup = {
  /** The case to start. Built with run/new-run.ts initialRun and encounter.startEncounter. */
  readonly case: CaseId;
  readonly difficulty: Difficulty;
  readonly hp: number;
  readonly gold: number;
  /** The deck, uids 1..n in this order. */
  readonly deck: readonly { readonly label: CardLabel; readonly card: CardId; readonly upgraded: boolean }[];
  readonly relics: readonly RelicId[];
  readonly flags: readonly FlagId[];
  /**
   * The encounter's shuffles in order, each top card first: shuffles[0] is
   * shuffle 1, the one that forms the first draw pile (rule 95). Each must be a
   * permutation of the cards being shuffled at that moment.
   */
  readonly shuffles: readonly (readonly CardLabel[])[];
  /** Stated random picks: which action an actor's pattern picks for a turn (rule 48). */
  readonly picks: readonly { readonly actor: "scene" | EnemyLabel; readonly turn: number; readonly action: ActionId }[];
  /** Enemy label -> arrival order in the encounter (its EnemyUid). */
  readonly enemies: Readonly<Record<EnemyLabel, number>>;
};

export type ExampleAction =
  | { readonly do: "play"; readonly card: CardLabel; readonly target: EnemyLabel | null }
  | { readonly do: "endTurn"; readonly spend: readonly CardLabel[]; readonly optionalFirst: boolean }
  | { readonly do: "scry"; readonly at: number | "discard" };

/** A step's expected progress: "done", or [placed, size] as the bible writes "1/2". */
export type StepCheck = "done" | readonly [number, number];

/** Checks that read what the player sees (observe), so they go in an `expect`, never in an `afterEnemyTurn`. */
export const OBSERVED_CHECKS: ReadonlySet<Check["check"]> = new Set(["intent", "incoming", "canPlay", "spendLimit", "optional"]);

export type Check =
  | { readonly check: "case"; readonly steps: readonly StepCheck[] }
  | { readonly check: "hp"; readonly is: number }
  | { readonly check: "block"; readonly is: number }
  | { readonly check: "drunk"; readonly is: number }
  | { readonly check: "energy"; readonly is: number }
  | { readonly check: "gold"; readonly is: number }
  /** The enemies on the board, left to right. */
  | { readonly check: "enemies"; readonly are: readonly EnemyLabel[] }
  /** Exactly these hand cards are Paired. */
  | { readonly check: "paired"; readonly are: readonly CardLabel[] }
  /** The hand, left to right. */
  | { readonly check: "hand"; readonly is: readonly CardLabel[] }
  /** The encounter ended this way (read from run.lastEncounter). */
  | { readonly check: "ended"; readonly result: "victory" | "loss" }
  /** The current turn, or the turn the encounter ended on once it has. */
  | { readonly check: "turn"; readonly is: number }
  /** A unit's stacks of one status (rule 78). */
  | { readonly check: "status"; readonly unit: "player" | EnemyLabel; readonly status: StatusId; readonly is: number }
  /** The intent an enemy or the Scene shows, as text with rule 47's numbers ("Bite 2", "1 Sewer Rat arrives"). `expect` only. */
  | { readonly check: "intent"; readonly actor: "scene" | EnemyLabel; readonly is: string }
  /** The sum of the shown intents' damage to you (observe's incoming total). `expect` only. */
  | { readonly check: "incoming"; readonly is: number }
  /** An enemy's HP (rules 64-70). */
  | { readonly check: "enemyHp"; readonly enemy: EnemyLabel; readonly is: number }
  /** An enemy's Block (rule 13). */
  | { readonly check: "enemyBlock"; readonly enemy: EnemyLabel; readonly is: number }
  /**
   * A pile's cards in order. The window and the draw pile list the top card
   * first; the draw pile is the window, then the unseen cards in their stated
   * order (rules 85-90). The discard and exhausted piles list the oldest first.
   */
  | { readonly check: "pile"; readonly pile: "draw" | "window" | "discard" | "exhausted"; readonly is: readonly CardLabel[] }
  /** Whether a card in hand can be played now (rules 9, 15, 71, 81). `expect` only. */
  | { readonly check: "canPlay"; readonly card: CardLabel; readonly is: boolean }
  /** How many cards you may spend this turn (rules 23, 24, 84). `expect` only. */
  | { readonly check: "spendLimit"; readonly is: number }
  /** The rival's meter: boxes filled (rules 60-61). */
  | { readonly check: "meter"; readonly is: number }
  /** The optional step: "done", or [placed, size] (rules 41-43). `expect` only. */
  | { readonly check: "optional"; readonly is: StepCheck };

/**
 * `expect` checks the state after the previous action. `afterEnemyTurn` checks
 * the moment the bible's replay describes after an end of turn: the enemy turn
 * done, the next turn not yet started (Block still up, Drunk not yet dropped).
 * It is read from view.ts: projectView of the state before the last action,
 * folded over that action's events up to the last `turnStart` block.
 */
export type ExampleStep =
  | { readonly act: ExampleAction }
  | { readonly expect: readonly Check[] }
  | { readonly afterEnemyTurn: readonly Check[] };

export type Example = {
  readonly id: string;
  readonly title: string;
  /** Rule numbers of bible part 1 this example shows. The wiki checks every rule is covered (lint 10). */
  readonly teaches: readonly number[];
  readonly setup: ExampleSetup;
  readonly script: readonly ExampleStep[];
};
