// What a foe's body is told of the fight, so that what it asks of you is seen on it: the numbers of its own rule as its
// plate has them, the light you hold, its health, and the move it shows; and what Pip's is told, in a fight and between
// two. Pure; theatre.tsx eases them, foes/ and pip.ts wear them.

import type { EnemyView, Observation, View } from "../../../../packages/core/src/index.ts";
import { encounterOf, marksOf } from "../table.tsx";
import type { Tells } from "./foes/kit.ts";

/**
 * How worn Pip is by the health it has lost, in three steps that can be told apart from across a room: 0 well, 1 under two
 * thirds of it, 2 hurt, under one third (2026-12-23: 7 of 64 looked like 64).
 */
export const wornBy = (hp: number, maxHp: number): 0 | 1 | 2 => (hp / maxHp < HURT ? 2 : hp / maxHp < WORN ? 1 : 0);
/** The shares of its health it is so under. */
export const HURT = 1 / 3, WORN = 2 / 3;

/** Pip's health as its body is told it. */
export const healthOf = ({ run }: Observation, hp = run.hp): Tells => ({ health: Math.max(0, hp) / Math.max(1, run.maxHp), worn: wornBy(hp, run.maxHp) });

/** Every number a foe's body may read, at 0 where nothing is said of it. */
export function tellsOf(o: Observation, v: View["encounter"], e: EnemyView): Tells {
  const seen = v?.enemies.find((x) => x.uid === e.uid), standing = (encounterOf(o)?.enemies ?? []).filter((x) => v === null || v.enemies.some((y) => y.uid === x.uid));
  const marks = Object.fromEntries(marksOf(o, e.uid).map((m) => [m.id, m.n ?? (m.id === "thief" ? 0 : 1)]));
  const move = Number(/_(\d+)$/.exec(e.intent?.action ?? "")?.[1] ?? -1);
  return {
    // Its plate shows no mark for an empty belly.
    belly: 0,
    ...marks,
    light: v === null || v.turn === 0 ? 0 : v.energy,
    health: Math.max(0, seen?.hp ?? e.hp) / Math.max(1, e.maxHp),
    block: seen?.block ?? e.block,
    flame: (seen?.statuses ?? e.statuses).grit,
    company: standing.length - 1,
    nth: standing.filter((x) => x.enemy === e.enemy).findIndex((x) => x.uid === e.uid),
    stops: e.intent?.hesitate === true ? 1 : 0,
    ...(move < 0 ? {} : { [`next${move}`]: 1 }),
  };
}
