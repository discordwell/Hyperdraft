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

const TWO_32 = 0x100000000;
const GOLDEN = 0x9e3779b9;

/** Murmur3's finalizer: a 32-bit avalanche. */
function fmix32(x: number): number {
  let h = x >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** FNV-1a over a string's UTF-16 code units, starting from `h`. */
function fnv(h: number, s: string): number {
  let x = h >>> 0;
  for (let i = 0; i < s.length; i++) {
    x ^= s.charCodeAt(i);
    x = Math.imul(x, 0x01000193);
  }
  return x >>> 0;
}

/** An unsigned 32-bit hash of (seed, key, n). The n-th roll of the key's stream. */
export function hash32(seed: Seed, key: RngKey, n: number): number {
  if (!Number.isSafeInteger(n) || n < 0 || n >= TWO_32) throw new Error(`invalid roll counter: ${n}`);
  const k = fmix32(fnv(0x811c9dc5 ^ fmix32(seed ^ GOLDEN), key));
  return fmix32(k ^ fmix32(Math.imul(n + 1, GOLDEN) ^ seed));
}

/** A uniform integer in [0, bound), without modulo bias. `bound` >= 1. */
export function rollBelow(seed: Seed, key: RngKey, n: number, bound: number): number {
  if (!Number.isSafeInteger(bound) || bound < 1 || bound > TWO_32) throw new Error(`invalid roll bound: ${bound}`);
  // Reject the top partial block of 2^32 so every residue is equally likely.
  const limit = TWO_32 - (TWO_32 % bound);
  let h = hash32(seed, key, n);
  for (let attempt = 1; h >= limit; attempt++) h = fmix32(h ^ Math.imul(attempt, GOLDEN));
  return h % bound;
}

/** Fisher-Yates over a copy, every swap keyed by its position. */
export function shuffled<T>(seed: Seed, key: RngKey, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = rollBelow(seed, key, i, i + 1);
    const a = out[i] as T;
    out[i] = out[j] as T;
    out[j] = a;
  }
  return out;
}

/** A shuffle of cards, honouring a forced `order` (which must be a permutation of `uids`, or this throws). */
export function rollShuffle(run: RunState, key: RngKey, uids: readonly CardUid[]): CardUid[] {
  const forced = run.forced[key];
  if (forced === undefined) return shuffled(run.seed, key, uids);
  if (forced.forced !== "order") throw new Error(`forced roll ${key} is a ${forced.forced}, not a shuffle order`);
  const byUid = (a: CardUid, b: CardUid) => a - b;
  const want = [...uids].sort(byUid);
  const got = [...forced.uids].sort(byUid);
  if (want.length !== got.length || want.some((u, i) => u !== got[i])) {
    throw new Error(`forced shuffle ${key} [${forced.uids.join(",")}] is not a permutation of [${uids.join(",")}]`);
  }
  return [...forced.uids];
}

/**
 * A weighted pick among pattern options (rule 48), honouring a forced `pick`.
 * `exclude` is the previous pick when it is "never twice in a row".
 */
export function rollPick(run: RunState, key: RngKey, options: readonly PickOption[], exclude: ActionId | null): ActionId {
  const allowed = options.filter((o) => !(o.notTwice && o.action === exclude));
  if (allowed.length === 0) throw new Error(`no option left for ${key}: every option is excluded`);
  const forced = run.forced[key];
  if (forced !== undefined) {
    if (forced.forced !== "pick") throw new Error(`forced roll ${key} is a ${forced.forced}, not a pick`);
    if (!allowed.some((o) => o.action === forced.action)) throw new Error(`forced pick ${forced.action} for ${key} is not an allowed option`);
    return forced.action;
  }
  const chosen = allowed[rollWeighted(run.seed, key, 0, allowed.map((o) => o.weight))];
  if (chosen === undefined) throw new Error(`pick out of range for ${key}`);
  return chosen.action;
}

/** One integer in [0, bound) for a single-roll key, honouring a forced `index`. */
export function rollIndex(run: RunState, key: RngKey, bound: number): number {
  const forced = run.forced[key];
  if (forced === undefined) return rollBelow(run.seed, key, 0, bound);
  if (forced.forced !== "index") throw new Error(`forced roll ${key} is a ${forced.forced}, not an index`);
  if (!Number.isSafeInteger(forced.index) || forced.index < 0 || forced.index >= bound) {
    throw new Error(`forced index ${forced.index} for ${key} is outside [0, ${bound})`);
  }
  return forced.index;
}

/** Weighted index in basis points or integer weights, n-th roll of the key. */
export function rollWeighted(seed: Seed, key: RngKey, n: number, weights: readonly number[]): number {
  let total = 0;
  for (const w of weights) {
    if (!Number.isSafeInteger(w) || w < 0) throw new Error(`invalid weight ${w} for ${key}`);
    total += w;
  }
  if (total === 0) throw new Error(`weights for ${key} sum to 0`);
  let r = rollBelow(seed, key, n, total);
  for (let i = 0; i < weights.length; i++) {
    const w = weights[i] as number;
    if (r < w) return i;
    r -= w;
  }
  throw new Error("unreachable: weighted roll past the end");
}

/** A stable hash of the content data, stored in every state and replay. */
export function contentHash(content: Content): string {
  const json = JSON.stringify(content);
  const a = fmix32(fnv(0x811c9dc5, json));
  const b = fmix32(fnv(0x01000193 ^ GOLDEN, json) ^ json.length);
  return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}
