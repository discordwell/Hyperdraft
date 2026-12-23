// Food: into the fall, out of it by mouth, out of it by fire; and growth, which most of it becomes.

import type { EncSim } from "../../../../../packages/core/src/index.ts";
import type { Cause, FallState, Follower } from "../../types.ts";
import { FALL_EV } from "../../types.ts";
import { owns } from "../data.ts";
import { eatsNothing, floorStatic, foodCounts, keepsakeStatic, keptWords, stands } from "../floor.ts";
import { countTurn } from "../ledger.ts";
import { Ctx } from "../lines.ts";
import { happen, tell } from "../queue.ts";
import { fallTuning } from "../tuning.ts";
import { growUp } from "./join.ts";
import { hit } from "./strike.ts";

/** `mine`: it counts as dropped by her this turn (her cards, her dead); the hunt's dead leave food that is not. */
export function drop(es: EncSim, s: FallState, n: number, cause: Cause, mine = true): void {
  if (n <= 0) return;
  s.fall += n;
  if (mine) countTurn(s.ledger, "mydropped", n);
  tell(es, s, FALL_EV.drop, n, { cause });
  happen(es, s, { what: "drops", who: null, n, cause });
}

/**
 * It eats up to `n` now and is not tapped by it. What a young one needs is used up first, its own and then that of any young
 * one aboard; the rest is growth. `whole`: it eats as if the others had not, and the food stays. Returns the food taken.
 */
export function gulp(es: EncSim, s: FallState, f: Follower, n: number, cause: Cause, how: "eat" | "gulp" = "gulp", whole = false): number {
  if (!stands(s, f) || eatsNothing(es, s, f)) return 0;
  const took = Math.min(n, s.fall);
  if (took <= 0) return 0;
  if (!whole) s.fall -= took;
  delete f.slimed;
  if (owns(es.run, "glass_shrimp")) s.ledger.used[`ate ${f.id}`] = 1;
  const who = { f: f.id };
  let food = took * foodCounts(es, s, f);
  const young = [f, ...f.guests].filter((b) => b.young !== null);
  for (const b of young) {
    const used = Math.min(food, b.young!);
    b.young! -= used;
    food -= used;
  }
  // Told with what a young one still needs.
  tell(es, s, how === "eat" ? FALL_EV.eat : FALL_EV.gulp, took, { who, cause });
  for (const b of young) if (b.young !== null && b.young <= 0) growUp(es, s, b, cause);
  // One who doubles all growth doubles this too, and the two do not multiply.
  const each = floorStatic(es, s, "grow_each") > 0 ? 1 : Math.max(1, floorStatic(es, s, "eat_each"));
  grow(es, s, f, food * each, cause);
  happen(es, s, { what: "eats", who, n: took, cause });
  return took;
}

/** Grows for good, while it stays on the floor. */
export function grow(es: EncSim, s: FallState, f: Follower, n: number, cause: Cause): void {
  if (n <= 0 || !stands(s, f)) return;
  const by = n * Math.max(1, floorStatic(es, s, "grow_each"));
  f.growth = Math.min(MOST, f.growth + by);
  const who = { f: f.id };
  tell(es, s, FALL_EV.grow, by, { who, cause });
  happen(es, s, { what: "grows", who, n: by, cause });
}
/** No number of a creature's passes this, so a doubling of doublings stays a whole number. */
export const MOST = 10_000_000;

/** What each kept trick that makes a Vent burn hotter counts before it: the food burned this turn, or this fight. */
function smokers(es: EncSim, s: FallState): readonly number[] {
  const out: number[] = [];
  for (const k of s.kept) {
    const smokes = keptWords(es, k).armed?.["smoker"];
    if (smokes === undefined) continue;
    const c = new Ctx(es, s, { by: "card", key: k.key, id: k.card });
    c.me = k;
    out.push(Number(smokes(c)));
  }
  return out;
}
/** Food burned this fight: the practised Black Smoker's count. */
export const BURNED = "burned";

/** Burns up to `n` food; the hunter takes the tuning's `vent` for each. With no food it is no Vent. Returns the food burned. */
export function vent(es: EncSim, s: FallState, n: number, cause: Cause): number {
  const more = s.ledger.turn.vented === 0 ? keepsakeStatic(es, s, "kettle") : 0;
  const burned = Math.min(n, s.fall + more);
  if (burned <= 0) return 0;
  s.fall = Math.max(0, s.fall - burned);
  const each = fallTuning(es.game).vent + keepsakeStatic(es, s, "vent_more");
  let damage = burned * each;
  if (s.kept.length > 0) {
    for (const before of smokers(es, s)) damage += burned * before + (burned * (burned - 1)) / 2;
  }
  if (owns(es.run, "black_smoker")) s.flags[BURNED] = (s.flags[BURNED] ?? 0) + burned;
  tell(es, s, FALL_EV.vent, burned, { cause });
  hit(es, s, "hunter", damage, cause);
  happen(es, s, { what: "vents", who: null, n: burned, cause });
  return burned;
}
