// The Dead Cart (fights.md 6): the League pays by the body. While the driver is on his feet, whoever is lying there as
// your turn ends goes on his cart: gone for good, and so much gold to you.

import type { EncSim, EnemyId } from "@yard/core";
import { gainGold, takeAway } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: who drives (the name he goes by there), and what each body pays. */
type Numbers = { readonly driver: { readonly enemy: EnemyId; readonly cast: string }; readonly pays: number };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;

const driving = (es: EncSim): boolean => {
  const { driver } = numbers(es);
  return es.enc.enemies.some((e) => e.enemy === driver.enemy && e.cast === driver.cast);
};

export const cartRule: RoomRule = {
  id: "cart",
  hooks: {
    turnEnd: (es) => {
      if (!driving(es)) return;
      for (const d of [...(es.enc.down ?? [])]) if (takeAway(es, d.enemy.uid, "killed")) gainGold(es, numbers(es).pays);
    },
  },
};
