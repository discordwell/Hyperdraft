// Dutch Albrecht's Funeral (fights.md 46): two gangs in one chapel, and nobody will go first. Put enough Shaken and
// Exposed on one man and he blames the other gang, and from then on they swing at each other (./two-sides.ts).

import type { EncSim, EnemyUid, StatusStacks } from "@yard/core";
import { enemyByUid, showMove } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";
import { sidesOf, swingOf } from "./two-sides.ts";

/** They are at it. */
type War = { readonly war: true };

const blameOf = (es: EncSim): number => (roomOf(es).rule as unknown as { readonly blame: number }).blame;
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
    move: (es, s, foe, picked) => (s === null ? picked : swingOf(es, enemyByUid(es, foe)!) ?? picked),
    gone: (es, s) => { if (s !== null) everybodySwings(es); },
    traits: (es, s, foe) => (s !== null || !mourns(es, foe) ? [] : [{ id: "wont_go_first", name: "Won't go first", n: Math.max(0, blameOf(es) - on(es, foe)), says: `${blameOf(es)} Shaken or Exposed on him, and the two gangs go for each other.` }]),
  },
  value: (_es, s) => (s === null ? 0 : AT_IT),
  observe: (_es, s) => (s === null ? null : { short: "They're at each other's throats" }),
};
