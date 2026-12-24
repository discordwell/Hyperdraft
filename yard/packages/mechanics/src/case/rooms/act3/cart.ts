// The Dead Cart (fights.md 6): the League pays by the body. While the driver is on his feet, one of the dead gets off his
// cart as each of your turns ends, and whoever is lying there goes on it: gone for good, and so much gold to you.

import type { EncSim, EnemyId, Json, Mark } from "@yard/core";
import { addEnemy, arrivalOrigin, gainGold, takeAway } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: who drives (the name he goes by there), what each body pays, who gets off, how many there are of him and from where in the picture. */
type Numbers = { readonly driver: { readonly enemy: EnemyId; readonly cast: string }; readonly pays: number; readonly off: EnemyId; readonly aboard: number; readonly from: Mark };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;

/** How many have got off. */
type Cart = { readonly off: number };
const offOf = (s: Json): number => (s as Cart | null)?.off ?? 0;

const driving = (es: EncSim): boolean => {
  const { driver } = numbers(es);
  return es.enc.enemies.some((e) => e.enemy === driver.enemy && e.cast === driver.cast);
};

export const cartRule: RoomRule = {
  id: "cart",
  hooks: {
    turnEnd: (es, s) => {
      if (!driving(es)) return;
      const { pays, off, aboard, from } = numbers(es);
      for (const d of [...(es.enc.down ?? [])]) if (takeAway(es, d.enemy.uid, "killed")) gainGold(es, pays);
      if (offOf(s) >= aboard) return;
      keep(es, { off: offOf(s) + 1 });
      addEnemy(es, off, { origin: arrivalOrigin(es, off), cast: null, ownStep: null, from });
    },
  },
  observe: (es, s) => {
    const { aboard } = numbers(es);
    if (!driving(es)) return { short: "The cart has stopped", sign: { off: true } };
    const n = aboard - offOf(s);
    return { left: { n, of: aboard, says: n === 0 ? "Nobody is left on his cart" : `${n} still on his cart` } };
  },
};
