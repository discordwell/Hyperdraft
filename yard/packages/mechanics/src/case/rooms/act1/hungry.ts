// Ma Mulcahy's Table, a trial (P3 "ma"): they haven't had their supper as you walk in, each as much short of his health as a
// supper mends: let them eat and they are whole, spoil it and they never get it back.

import type { RoomRule } from "../rule.ts";
import { roomOf } from "../rule.ts";

export const hungryRule: RoomRule = {
  id: "hungry",
  hooks: {
    turnStart: (es) => {
      if (es.enc.turn !== 1) return;
      for (const e of es.enc.enemies) e.hp = Math.max(1, e.hp - (roomOf(es).rule as unknown as { short: number }).short);
    },
  },
};
