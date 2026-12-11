// The things' sizes by act, for the forks' populations (bible/forks.json; synthesis 10.5 and sim.py `GROWN`). The probe
// pack writes the eight things at Act 1's size; Act 2's are three times its nerve and strain with hits a quarter harder,
// and Act 3's four times with hits half again. A thing's nerve is its enemy `hp` and its strain its `mech.pen.strain`,
// so a size is content: a game whose things are sized, made once a population starts, before any fight.
//
// Fork strain's size arms carry `size` (bps of the act's nerve and strain, hits as the act has them): the pen cannot
// resize a thing as a fight starts, so the size is applied here, to every thing of the content, beside the act's.
// Rounding is sim.py's: nerve and strain to the nearest whole, a hit up to the next whole.

import type { ActNo, EnemyDef, Game, Json } from "../../../packages/core/src/index.ts";
import type { ThingData } from "../mechanics/types.ts";
import { PEN } from "../mechanics/types.ts";

export type Size = { readonly act: ActNo; readonly bps: number };

/** Each act's size against Act 1's, in bps: nerve and strain together, and hits (synthesis 10.5; sim.py `GROWN`). */
export const ACT_SIZES: Readonly<Record<ActNo, { readonly grow: number; readonly hits: number }>> = {
  1: { grow: 10_000, hits: 10_000 },
  2: { grow: 30_000, hits: 12_500 },
  3: { grow: 40_000, hits: 15_000 },
};

/** The size an arm plays at: the act's, with fork strain's `size` on top (10000 when the arm carries none). */
export const sizeOf = (act: ActNo, bps = 10_000): Size => ({ act, bps });

/** A thing's pen data on its definition, or null for an enemy the pen does not hold (or a Porter, who has no nerve). */
function thingData(e: EnemyDef): ThingData | null {
  const d = e.mech?.[PEN] as ThingData | undefined;
  return d === undefined || typeof d.strain !== "number" || d.porter === true ? null : d;
}

/** Every hit on the Beast in an enemy's moves, times `bps`, rounded up; everything else as it is. */
function harder(x: Json, bps: number): Json {
  if (Array.isArray(x)) return (x as readonly Json[]).map((y) => harder(y, bps));
  if (typeof x !== "object" || x === null) return x;
  const o = x as { readonly [k: string]: Json };
  const out: Record<string, Json> = {};
  for (const [k, v] of Object.entries(o)) out[k] = o["op"] === "attack" && k === "amount" && typeof v === "number" ? Math.ceil((v * bps) / 10_000) : harder(v, bps);
  return out;
}

/** One thing at a size: nerve and strain times the act's growth and the arm's bps, hits times the act's. */
export function sizedThing(e: EnemyDef, s: Size): EnemyDef {
  const d = thingData(e);
  if (d === null) return e;
  const { grow, hits } = ACT_SIZES[s.act];
  const k = (n: number): number => Math.round((n * grow * s.bps) / 1e8);
  return {
    ...e,
    hp: k(e.hp),
    mech: { ...e.mech, [PEN]: { ...d, strain: k(d.strain) } as unknown as Json },
    pattern: hits === 10_000 ? e.pattern : (harder(e.pattern as unknown as Json, hits) as unknown as EnemyDef["pattern"]),
  };
}

/** The game with every thing at this size. Act 1 at 10000 bps is the game itself. */
export function sized(game: Game, s: Size): Game {
  if (s.act === 1 && s.bps === 10_000) return game;
  const enemies = Object.fromEntries(Object.entries(game.content.enemies).map(([id, e]) => [id, sizedThing(e as EnemyDef, s)]));
  return { ...game, content: { ...game.content, enemies: enemies as Game["content"]["enemies"] } };
}
