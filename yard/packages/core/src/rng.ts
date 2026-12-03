// Keyed random rolls (rule 129; bible part 3, Determinism). A roll is a pure
// function of the run seed, a key from rng-keys.ts and a counter, so there is
// no stream state to save and one card changing cannot shift another roll.
// Forced rolls in `run.forced` (state.ts) win over the hash.
//
// Unit: engine (U1).

import type { ActionId, CardUid, Seed } from "./ids.ts";
import type { PickOption } from "./content.ts";
import type { RngKey } from "./rng-keys.ts";
import type { RunState } from "./state.ts";
import type { Content } from "./content.ts";
import { notImplemented } from "./todo.ts";

/** An unsigned 32-bit hash of (seed, key, n). The n-th roll of the key's stream. */
export function hash32(seed: Seed, key: RngKey, n: number): number {
  return notImplemented("hash32");
}

/** A uniform integer in [0, bound), without modulo bias. `bound` >= 1. */
export function rollBelow(seed: Seed, key: RngKey, n: number, bound: number): number {
  return notImplemented("rollBelow");
}

/** Fisher-Yates over a copy, every swap keyed by its position. */
export function shuffled<T>(seed: Seed, key: RngKey, items: readonly T[]): T[] {
  return notImplemented("shuffled");
}

/** A shuffle of cards, honouring a forced `order` (which must be a permutation of `uids`, or this throws). */
export function rollShuffle(run: RunState, key: RngKey, uids: readonly CardUid[]): CardUid[] {
  return notImplemented("rollShuffle");
}

/**
 * A weighted pick among pattern options (rule 48), honouring a forced `pick`.
 * `exclude` is the previous pick when it is "never twice in a row".
 */
export function rollPick(run: RunState, key: RngKey, options: readonly PickOption[], exclude: ActionId | null): ActionId {
  return notImplemented("rollPick");
}

/** One integer in [0, bound) for a single-roll key, honouring a forced `index`. */
export function rollIndex(run: RunState, key: RngKey, bound: number): number {
  return notImplemented("rollIndex");
}

/** Weighted index in basis points or integer weights, n-th roll of the key. */
export function rollWeighted(seed: Seed, key: RngKey, n: number, weights: readonly number[]): number {
  return notImplemented("rollWeighted");
}

/** A stable hash of the content data, stored in every state and replay. */
export function contentHash(content: Content): string {
  return notImplemented("contentHash");
}
