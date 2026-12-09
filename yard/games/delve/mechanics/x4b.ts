// The seam between delve and harness unit X4b (LN24, 2026-12-09). X4b adds to the mechanic contract what the X4 check
// found it could not say (`yard/notes/harness-X4-check.md` items 1 to 13): a module's value at the search's leaf, its
// act between fights, the words of the cards it fires, its words for its events, an enemy's word to a module, the
// chassis's `hesitate` and an arrival's weight, module data on content, a starting tier, and a fight screen free of the
// first game's parts. It is built on the branch `yard-x4b` and is not yet on the trunk this lane was merged from.
//
// Delve is written to X4b's shapes now, with every one of them declared here, mirrored from the branch's
// `packages/core/src/mechanic.ts`, `content.ts`, `ops/changeIntent.ts`, `run/off-duty.ts` and `engine/encounter.ts`.
// Nothing outside this file names a shape or a verb X4b has not landed. A promise whose example needs one of them is
// marked waiting with the `WAITS` entry's words, as an `it.todo`, never worked round by hand.
//
// When X4b is on the trunk and merged into the lane, this file shrinks to re-exports and two spreads are added:
//   1. the mirrored types below become `export type { HubOffer, HubActs, MechData } from core`;
//   2. `hesitate`, `raiseTier` and `arrive` call core's `hesitate`, `raiseTier` and `addEnemy(..., { hp })`;
//   3. `WithMech<T>` becomes `T`, `DelveTuning` becomes `Tuning & { mech: ... }` without `starterTier`;
//   4. `course/index.ts` and `noise/index.ts` spread their `x4b` member objects into the module;
//   5. the `WAITS` entries that landed are deleted, and each `it.todo` that names one becomes its test.

import type { CardDef, CardUid, EncSim, EnemyId, EnemyUid, Game, Json, MechEvent, RunState, Sim, Tuning, Words } from "../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin } from "../../../packages/core/src/index.ts";

// ---- mirrored types (X4b's mechanic.ts) --------------------------------------------------------------------------

/** One thing a module offers between fights: its payload, and its name and price as the board says them. */
export type HubOffer = { readonly payload: string; readonly name: string; readonly price: string };

/** A module's act between fights: `menu` lists what can be taken now, best first; `apply` takes one and returns the run state. */
export type HubActs<R extends Json = Json> = {
  readonly menu: (game: Game, run: RunState, r: R | null) => readonly HubOffer[];
  readonly apply: (sim: Sim, r: R | null, payload: string) => R;
};

/** An enemy's operation `{ op: "mech", id, ev, n }` naming the module: what it does to the module's state, and its words in an intent. */
export type EnemyOpMember<S extends Json = Json> = {
  readonly apply: (es: EncSim, s: S, ev: string, n: number, by: EnemyUid | null) => void;
  readonly text: (ev: string, n: number) => string;
};

/**
 * The members X4b adds to `Mechanic`, as delve's modules give them. Each module exports one of these as `x4b`, typed
 * here, and spreads it into its `Mechanic` once X4b lands (step 4 above).
 */
export type X4bMembers<S extends Json = Json, R extends Json = Json> = {
  /** Its fight state's worth at a search's leaf, in the leaf's unit (one point of Wren's health). Writes nothing. */
  readonly value: (es: EncSim, s: S) => number;
  /** The words of a card it fires, at a tier; null for a card it leaves to the chassis. */
  readonly cardText?: (game: Game, card: CardDef, tier: number) => string | null;
  /** Its act between fights. */
  readonly hub?: HubActs<R>;
  /** An enemy's word to it. */
  readonly enemyOp?: EnemyOpMember<S>;
  /** Its words for one of its public events in the narration, or null for the chassis's plain line. */
  readonly tell: (ev: MechEvent, words: Words) => string | null;
};

/** A module's data on a content definition, by module id (X4b's `MechData` on a card, a case and an enemy). */
export type MechData = Readonly<Record<string, Json>>;

/** A content definition with module data. Until X4b the field is not in core's types, so delve's defs carry it this way. */
export type WithMech<T> = T & { readonly mech?: MechData };

/**
 * The content's tuning as delve writes it: the chassis's fields, X4b's `starterTier`, and each module's numbers and
 * switches under `mech.<module id>`, where an override (`--tuning mech.course.firstHand=1`) and a variant file
 * (`"tuning.mech.course.firstHand": 1`) reach them by path. Core's `Tuning` has no `mech` yet; see `open` in the T4
 * architect's report.
 */
export type DelveTuning = Tuning & { readonly starterTier: number; readonly mech: { readonly [module: string]: { readonly [key: string]: Json } } };

// ---- mirrored verbs ----------------------------------------------------------------------------------------------

/**
 * Rule 56: the enemy loses its next move (X4b's `hesitate`, ops/changeIntent.ts). Until X4b lands it does nothing and
 * returns false: a night thing that shies, and a foe a pail turns to stone, still act. The examples that read it wait on
 * `WAITS.hesitate`.
 */
export function hesitate(_es: EncSim, _uid: EnemyUid): boolean {
  return false;
}

/** Raises a card in the deck one tier (X4b's `raiseTier`, run/off-duty.ts). Until X4b lands nothing calls it: the forge is not wired. */
export function raiseTier(_sim: Sim, _uid: CardUid): void {
  throw new Error(`delve's forge raised a card before X4b landed (${WAITS.hub})`);
}

/**
 * An arrival a module brings in at a turn's start (no engine path: `addEnemy` in a `turnStart`, X4 ask 5), at `hp`
 * when X4b's `Arrival.hp` has landed. Until then it comes in at its content's health and `hp` is not applied: the
 * weight in health waits on `WAITS.arrivalHp`; the weight in its hits (a status) does not.
 */
export function arrive(es: EncSim, kind: EnemyId, _hp: number | null): EnemyUid {
  return addEnemy(es, kind, { origin: arrivalOrigin(es, kind), cast: null, ownStep: null, from: null });
}

// ---- what waits on X4b -------------------------------------------------------------------------------------------

/** Each X4b part a delve example waits on, in the words an `it.todo` names it by. */
export const WAITS = {
  value: "waits on X4b: Mechanic.value at the search's leaf",
  hub: "waits on X4b: Mechanic.hub, the act between fights, and core's raiseTier",
  cardText: "waits on X4b: Mechanic.cardText, a card's words from its module",
  tell: "waits on X4b: Mechanic.tell, a module's words for its events",
  enemyOp: "waits on X4b: an enemy's { op: \"mech\" } and Mechanic.enemyOp",
  hesitate: "waits on X4b: core's hesitate verb (rule 56)",
  arrivalHp: "waits on X4b: Arrival.hp, an arrival's weight in health",
  mechData: "waits on X4b: MechData on content in core's types",
  starterTier: "waits on X4b: Tuning.starterTier, the starter at slate",
  unusedParts: "waits on X4b: a fight screen with no energy, Drunk, spend limit or steps",
  stepless: "waits on X4b: a case with no step (beats: [])",
} as const;

export type Wait = keyof typeof WAITS;
