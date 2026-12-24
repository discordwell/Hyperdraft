// Grudge Night (fights.md 67): a man for each case the run has closed with its fists, and every one of them has a kid
// brother, who comes in where he went down. The kid has none. Who the men are and when they come is the case's own data (waves
// whose slots ask for so many, `EnemySlot.ifFists`); this counts them for the screen.

import type { EncSim } from "@yard/core";
import { addEnemy, arrivalOrigin, caseDef, slotComes } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What a brother goes by, and so who has none himself; and how much of the man's health he has. */
type Data = { readonly brother: string; readonly share: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;
const brotherOf = (es: EncSim): string => dataOf(es).brother;

export const grudgeRule: RoomRule = {
  id: "grudge",
  foes: {
    gone: (es, _s, _foe, { was, behind }) => {
      const cast = brotherOf(es);
      // Each has one brother, however often he gets up himself.
      if (was.hp > 0 || was.cast === cast || was.falls !== undefined) return;
      const at = es.enc.enemies.findIndex((e) => behind.includes(e.uid));
      addEnemy(es, was.enemy, { origin: arrivalOrigin(es, was.enemy), cast, ownStep: null, from: null, hp: Math.ceil(was.maxHp * dataOf(es).share), ...(at === -1 ? {} : { at }) });
    },
  },
  observe: (es: EncSim) => {
    const kase = caseDef(es.game.content, es.enc.caseId);
    const toCome = kase.waves.reduce((n, w, i) => n + (es.enc.waves[i]?.came === 0 ? w.enemies.filter((slot) => slotComes(es.run, slot)).length : 0), 0);
    const brothers = toCome + es.enc.enemies.filter((e) => e.cast !== brotherOf(es)).length;
    return { short: brothers === 0 ? "No more brothers" : `${brothers} ${brothers === 1 ? "brother" : "brothers"} to come`, sign: brothers === 0 ? { off: true } : { n: brothers } };
  },
};
