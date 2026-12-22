// Dutch Albrecht's Funeral (fights.md 46): two gangs in one chapel, and nobody will go first. Put enough Shaken and
// Exposed on one man and he blames the other gang, and from then on they swing at each other (./two-sides.ts). If that has not
// happened by the time the service is over, they come for you, hit or not.

import type { ActionId, EncSim, EnemyId, EnemyUid, StatusStacks } from "@yard/core";
import { enemyByUid, showMove } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";
import { sidesOf, swingOf } from "./two-sides.ts";

/** They are at it. */
type War = { readonly war: true };

/** How much on one man starts it; how many turns the service lasts, and what each of them does after it. */
type Data = { readonly blame: number; readonly service: number; readonly comes: Readonly<Record<EnemyId, ActionId>> };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;
const blameOf = (es: EncSim): number => dataOf(es).blame;
const mourns = (es: EncSim, foe: EnemyUid): boolean => sidesOf(es).some((s) => s.who === enemyByUid(es, foe)?.enemy);
const on = (es: EncSim, foe: EnemyUid): number => {
  const has = enemyByUid(es, foe)?.statuses as StatusStacks | undefined;
  return (has?.["shaken"] ?? 0) + (has?.["exposed"] ?? 0);
};

const everybodySwings = (es: EncSim): void => {
  for (const e of [...es.enc.enemies]) {
    const to = swingOf(es, e);
    if (to !== null) showMove(es, e.uid, to);
  }
};

/** What it is worth to a test player to have them at each other's throats, in health. */
const AT_IT = 12;

export const blameRule: RoomRule<War | null> = {
  id: "blame",
  hooks: {
    statusApplied: (es, s, put) => {
      if (s !== null || put.unit.unit !== "enemy" || !mourns(es, put.unit.uid) || on(es, put.unit.uid) < blameOf(es)) return;
      keep(es, { war: true });
      everybodySwings(es);
    },
  },
  foes: {
    // Asked as a turn ends, for the one after it.
    move: (es, s, foe, picked) => {
      const him = enemyByUid(es, foe)!;
      return s !== null ? swingOf(es, him) ?? picked : es.enc.turn + 1 > dataOf(es).service ? dataOf(es).comes[him.enemy] ?? picked : picked;
    },
    gone: (es, s) => { if (s !== null) everybodySwings(es); },
    traits: (es, s, foe) => (s !== null || !mourns(es, foe) ? [] : [{ id: "wont_go_first", name: "Won't go first", n: Math.max(0, blameOf(es) - on(es, foe)), says: `${blameOf(es)} Shaken or Exposed on him, and the two gangs go for each other.` }]),
  },
  value: (_es, s) => (s === null ? 0 : AT_IT),
  observe: (es, s) => {
    const { service } = dataOf(es);
    return s !== null ? { short: "They're at each other's throats" } : es.enc.turn > service ? { short: "The service is over" } : { left: { n: service - es.enc.turn + 1, of: service } };
  },
  narrate: (now) => {
    const n = (now as { readonly left?: { readonly n: number } }).left?.n;
    return n === undefined ? [] : [`${n === 1 ? "1 turn" : `${n} turns`} of the service left, this one counted.`];
  },
};
