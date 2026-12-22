// Grudge Night (fights.md 67): a man for each case the run has closed with its fists, so many at a time until they are
// all in the room.

import type { EncSim, EnemyId, Grudges } from "@yard/core";
import { addEnemy, arrivalOrigin, grudges } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: whose brothers they are, in turn; how many come in at once; how many may be up at a time; and how the run's cases are counted. */
type Numbers = { readonly men: readonly EnemyId[]; readonly together: number; readonly room: number; readonly of: Grudges };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;

/** How many have come in. */
const came = (es: EncSim, s: unknown): number => (s as { readonly came: number } | null)?.came ?? es.enc.enemies.length;
const all = (es: EncSim): number => grudges(es.run, numbers(es).of);

/** What a man still to come is worth to a test player, in health. */
const A_MAN = 6;

export const grudgeRule: RoomRule = {
  id: "grudge",
  hooks: {
    turnStart: (es, s) => {
      const { men, together, room } = numbers(es);
      let n = came(es, s);
      // Those of the first turn are in the room as the case opens.
      if (es.enc.turn > 1) {
        for (let i = 0; i < together && n < all(es) && es.enc.enemies.length < room; i++, n++) {
          const who = men[n % men.length]!;
          addEnemy(es, who, { origin: arrivalOrigin(es, who), cast: null, ownStep: null, from: null });
        }
      }
      keep(es, { came: n });
    },
  },
  value: (es, s) => -A_MAN * (all(es) - came(es, s)),
  observe: (es, s) => {
    const left = all(es) - came(es, s);
    return { short: left === 0 ? `${all(es)} men, all here` : `${all(es)} men, ${left} to come` };
  },
};
