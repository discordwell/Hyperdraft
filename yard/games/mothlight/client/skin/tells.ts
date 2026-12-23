// What a foe's body is told of the fight, so that what it asks of you is seen on it: the numbers of its own rule as its
// plate has them, the light you hold, its health, and the move it shows. Pure; theatre.tsx eases them, foes/ wears them.

import type { EnemyView, Observation, View } from "../../../../packages/core/src/index.ts";
import { encounterOf, marksOf } from "../table.tsx";
import type { Tells } from "./foes/kit.ts";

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
