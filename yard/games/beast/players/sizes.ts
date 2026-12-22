// The things' sizes by act, for the forks' populations (bible/forks.json; synthesis 12.5 and 16.1; sim.py `GROW`). The
// probe pack writes the eight things at Act 1's size. At a later act a room's nerve and push grow 1.5 times at Act 2
// and 1.7 times at Act 3, and the act's boss grows as his rooms (fork gate closed on boss-as-rooms at T5 r7; 12.5 had
// him at 2.0 and 2.2 times), his count twice his own from Act 2 on, and every hit 1.15 and 1.3 times. A thing's nerve is its enemy `hp` and its push its
// `mech.cage.push`, so a size is content: a game whose things are sized, made once a seat starts, before any fight.
//
// The boss is the enemy whose `role` is "boss" (the Counting Man); the moths of his fight grow as rooms, as sim.py grows
// every thing but him. Fork gate's arms carry `sizes` (`BossSizes`): `bossAs: "rooms"` grows the boss as his rooms, and
// `count` is what his count adds each move.
//
// Rounding is sim.py's: nerve and push to the nearest whole, a half to the even one (Python's `round`); a hit times the
// act's hits cut to a whole (sim.py `int`). Push is sized from the pack's push, which sim.py rounds from a weight the
// pack does not keep, so a sized push can stand one over sim.py's. A move's cage word (a guard's Cut the Bars) does not
// grow: sim.py plays no cut.

import type { ActNo, EnemyDef, Game, Json } from "../../../packages/core/src/index.ts";
import type { ThingData } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

/** One act's growth against Act 1's, in bps but for `count`, which multiplies the boss's own count. */
export type ActGrowth = { readonly rooms: number; readonly boss: number; readonly count: number; readonly hits: number };

/**
 * 12.5's table (sim.py `GROW`: G, B, C and H of each act), with the boss grown as his rooms: fork gate closed on
 * boss-as-rooms at T5 r7 (bible/forks.json `settled`), the only arm at which two routes clear Act 2 and one clears three
 * acts in ten on the trusted reference. Its arm `bossAs: "rooms"` now reads as the default.
 */
export const ACT_SIZES: Readonly<Record<ActNo, ActGrowth>> = {
  1: { rooms: 10_000, boss: 10_000, count: 1, hits: 10_000 },
  2: { rooms: 15_000, boss: 15_000, count: 2, hits: 11_500 },
  3: { rooms: 17_000, boss: 17_000, count: 2, hits: 13_000 },
  // The game has three acts; no run asks for a fourth.
  4: undefined as never,
};

/** Fork gate's arm `sizes`: the boss grown as his rooms, and what his count adds each move. */
export type BossSizes = { readonly bossAs?: "rooms"; readonly count?: number };

export type Size = { readonly act: ActNo; readonly boss?: BossSizes };

/** n times bps / 10000, to the nearest whole, a half to the even one (Python's `round`, which sim.py sizes with). */
export function roundBps(n: number, bps: number): number {
  const x = n * bps;
  const q = Math.floor(x / 10_000);
  const r = x - q * 10_000;
  return r > 5_000 || (r === 5_000 && q % 2 === 1) ? q + 1 : q;
}

/** A thing's cage data on its definition, or null for an enemy the cage holds none for. */
function cageData(e: EnemyDef): ThingData | null {
  const d = e.mech?.[CAGE] as ThingData | undefined;
  return d === undefined || typeof d.push !== "number" ? null : d;
}

/** Every hit on the Beast in an enemy's moves, times `bps`, cut to a whole; everything else as it is. */
function harder(x: Json, bps: number): Json {
  if (Array.isArray(x)) return (x as readonly Json[]).map((y) => harder(y, bps));
  if (typeof x !== "object" || x === null) return x;
  const o = x as { readonly [k: string]: Json };
  const out: Record<string, Json> = {};
  for (const [k, v] of Object.entries(o)) out[k] = o["op"] === "attack" && k === "amount" && typeof v === "number" ? Math.floor((v * bps) / 10_000) : harder(v, bps);
  return out;
}

/** One thing at a size: a room's or the boss's growth on its nerve and push, the act's on its hits, the boss's count. */
export function sizedThing(e: EnemyDef, s: Size): EnemyDef {
  const d = cageData(e);
  if (d === null) return e;
  const g = ACT_SIZES[s.act];
  const isBoss = e.role === "boss";
  const grow = isBoss && s.boss?.bossAs !== "rooms" ? g.boss : g.rooms;
  const counts = d.counts === undefined ? undefined : (s.boss?.count ?? d.counts * g.count);
  const data: ThingData = { ...d, push: roundBps(d.push, grow), ...(counts === undefined ? {} : { counts }) };
  return {
    ...e,
    hp: roundBps(e.hp, grow),
    mech: { ...e.mech, [CAGE]: data as unknown as Json },
    pattern: g.hits === 10_000 ? e.pattern : (harder(e.pattern as unknown as Json, g.hits) as unknown as EnemyDef["pattern"]),
  };
}

/** The game with every thing at this size. Act 1 with no boss sizes is the game itself. */
export function sized(game: Game, s: Size): Game {
  if (s.act === 1 && s.boss === undefined) return game;
  const enemies = Object.fromEntries(Object.entries(game.content.enemies).map(([id, e]) => [id, sizedThing(e as EnemyDef, s)]));
  return { ...game, content: { ...game.content, enemies: enemies as Game["content"]["enemies"] } };
}
