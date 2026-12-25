// Ma Mulcahy's Table (fights.md 4), on Hard: whoever is at supper as you walk in came to it hungry, as much short of his
// health as a supper mends. Let him eat, and he has it back.

import type { EncSim } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

const shortOf = (es: EncSim): number => (roomOf(es).rule as unknown as { readonly short: number }).short;

export const hungry: RoomRule = {
  id: "hungry",
  hooks: {
    turnStart: (es) => {
      if (es.enc.turn !== 1) return;
      // Whoever else came along sat down to nothing, and is only just in.
      for (const e of es.enc.enemies.filter((x) => !x.justIn)) {
        const hp = Math.max(1, e.hp - shortOf(es));
        if (hp === e.hp) continue;
        es.log.emit({ e: "hp", unit: { unit: "enemy", uid: e.uid }, delta: hp - e.hp, after: hp, cause: "damage" });
        e.hp = hp;
      }
    },
  },
};
