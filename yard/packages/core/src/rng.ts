// Keyed random rolls (rule 129; bible part 3, Determinism). A roll is a pure
// function of the run seed, a key from rng-keys.ts and a counter, so there is
// no stream state to save and one card changing cannot shift another roll.
// A shuffle or a draw from a pool gives each card or candidate a roll of its
// own (itemRoll, by its id; a card's is its origin), so neither the pile's
// order nor the pool's other members move it. Forced rolls in `run.forced`
// (state.ts) win over the hash.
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

/**
 * Rule 129: one candidate's own n-th roll of the key's stream, named by its
 * id. It reads nothing about the other candidates, so a pool or a pile that
 * gains or loses a member leaves every other member's roll where it was.
 */
export function itemRoll(seed: Seed, key: RngKey, n: number, item: string): number {
  return itemsRoll(hash32(seed, key, n), item);
}

/** `itemRoll` from the roll all the items share, `hash32(seed, key, n)`: a draw works that out once. */
const itemsRoll = (shared: number, item: string): number => fmix32(fnv(shared ^ GOLDEN, item));

/** Lower item roll first, the lower id on a tie, so the order is total. */
export function byItemRoll<T>(seed: Seed, key: RngKey, n: number, id: (t: T) => string): (a: T, b: T) => number {
  const rolls = new Map<T, number>();
  const shared = hash32(seed, key, n);
  const roll = (t: T) => {
    let r = rolls.get(t);
    if (r === undefined) rolls.set(t, (r = itemsRoll(shared, id(t))));
    return r;
  };
  return (a, b) => roll(a) - roll(b) || (id(a) < id(b) ? -1 : id(a) > id(b) ? 1 : 0);
}

/**
 * Rule 129's draw from a pool that earlier choices change (leads, relics,
 * offered cards): the candidate with the lowest n-th item roll. A candidate
 * that joins or leaves the pool changes the draw only when it is the one
 * drawn. Undefined for an empty pool.
 */
export function drawFrom<T>(seed: Seed, key: RngKey, n: number, pool: readonly T[], id: (t: T) => string): T | undefined {
  if (pool.length === 0) return undefined;
  const shared = hash32(seed, key, n);
  let best = pool[0]!;
  let name = id(best);
  let roll = itemsRoll(shared, name);
  for (let i = 1; i < pool.length; i++) {
    const t = pool[i]!;
    const its = id(t);
    const r = itemsRoll(shared, its);
    if (r < roll || (r === roll && its < name)) [best, name, roll] = [t, its, r];
  }
  return best;
}

/** The most a candidate of `drawWeighted` may weigh: a draw rolls once for each unit of weight in its pool. */
export const WEIGHT_MOST = 1000;

/**
 * Rule 129's draw with a weight on each candidate (ask T3-weights: a pack's lean toward the deck's colours). A candidate
 * of weight w holds w tickets, each with an item roll of its own: the first is the candidate's own n-th item roll, as
 * `drawFrom` reads it, and ticket k's is the roll of `<id>#<k>`. The candidate holding the lowest roll is drawn, so each
 * is drawn with odds in proportion to its weight, and one that joins or leaves the pool changes the draw only when it is
 * the one drawn. A tie goes to the lower id, so with every weight 1 it draws what `drawFrom` draws. Integers only (the
 * determinism lint). A weight is a whole number from 1 to WEIGHT_MOST: 0 would take a candidate out of the draw, which
 * the caller does by leaving it out of the pool. Undefined for an empty pool.
 */
export function drawWeighted<T>(seed: Seed, key: RngKey, n: number, pool: readonly T[], id: (t: T) => string, weight: (t: T) => number): T | undefined {
  let best: { readonly t: T; readonly roll: number; readonly id: string } | undefined;
  for (const t of pool) {
    const w = weight(t);
    const name = id(t);
    if (!Number.isSafeInteger(w) || w < 1 || w > WEIGHT_MOST) throw new Error(`invalid weight ${w} for ${name} on ${key}: a weight is a whole number from 1 to ${WEIGHT_MOST}`);
    let roll = itemRoll(seed, key, n, name);
    for (let k = 1; k < w; k++) roll = Math.min(roll, itemRoll(seed, key, n, `${name}#${k}`));
    if (best === undefined || roll < best.roll || (roll === best.roll && name < best.id)) best = { t, roll, id: name };
  }
  return best?.t;
}

/** drawFrom for a single-roll key, honouring a forced `index` into the pool as given (rollIndex's contract). */
export function rollFrom<T>(run: RunState, key: RngKey, pool: readonly T[], id: (t: T) => string): T | undefined {
  if (pool.length === 0) return undefined;
  if (run.forced[key] !== undefined) return pool[rollIndex(run, key, pool.length)];
  return drawFrom(run.seed, key, 0, pool, id);
}

/**
 * A shuffle of cards (rules 19, 95), honouring a forced `order` (which must
 * be a permutation of `uids`, or this throws). Rule 129: each card goes by
 * its own item roll, named by its origin (CardInstance.origin, not its uid,
 * which counts every card made before it), so the order the cards reached
 * the pile in never changes the deal, a card more or fewer moves no other
 * card's place relative to the rest, and neither does a card gained or
 * skipped earlier.
 */
export function rollShuffle(run: RunState, key: RngKey, uids: readonly CardUid[]): CardUid[] {
  const forced = run.forced[key];
  if (forced === undefined || forced.forced === "first") {
    const first = (uid: CardUid): number => { const at = forced === undefined ? -1 : forced.uids.indexOf(uid); return at === -1 ? Infinity : at; };
    const shared = hash32(run.seed, key, 0);
    const pile = uids.map((uid) => {
      const card = run.deck[uid];
      if (card === undefined) throw new Error(`shuffle ${key}: card uid ${uid} is not in the deck`);
      return { uid, origin: card.origin, roll: itemsRoll(shared, card.origin) };
    });
    // Lower roll first, the lower origin on a tie, as `byItemRoll` orders.
    pile.sort((a, b) => a.roll - b.roll || (a.origin < b.origin ? -1 : a.origin > b.origin ? 1 : 0));
    return (forced === undefined ? pile : pile.sort((a, b) => (first(a.uid) === first(b.uid) ? 0 : first(a.uid) - first(b.uid)))).map((c) => c.uid);
  }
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
 * A weighted pick among pattern options (rule 48), honouring a forced `pick`
 * stated under `stated` (rngKeys.statedIntent for an intent, which names an
 * enemy as an example does). `exclude` is the previous pick when it is "never
 * twice in a row".
 */
export function rollPick(run: RunState, key: RngKey, options: readonly PickOption[], exclude: ActionId | null, stated: RngKey = key): ActionId {
  const allowed = options.filter((o) => !(o.notTwice && o.action === exclude));
  if (allowed.length === 0) throw new Error(`no option left for ${key}: every option is excluded`);
  const forced = run.forced[stated];
  if (forced !== undefined) {
    if (forced.forced !== "pick") throw new Error(`forced roll ${stated} is a ${forced.forced}, not a pick`);
    if (!allowed.some((o) => o.action === forced.action)) throw new Error(`forced pick ${forced.action} for ${stated} is not an allowed option`);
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

/** Each content object's hash, computed once: content is never mutated, and hashing it is a pass over all of it. */
const hashes = new WeakMap<Content, string>();

/** A stable hash of the content data, stored in every state and replay. */
export function contentHash(content: Content): string {
  const known = hashes.get(content);
  if (known !== undefined) return known;
  const json = JSON.stringify(content);
  const a = fmix32(fnv(0x811c9dc5, json));
  const b = fmix32(fnv(0x01000193 ^ GOLDEN, json) ^ json.length);
  const h = a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
  hashes.set(content, h);
  return h;
}
