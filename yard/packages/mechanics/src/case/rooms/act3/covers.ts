// Walk Tuesday Home (fights.md 72): somebody stands beside you, and every bit of Block you gain is in front of him and not
// you. When he goes down they have what they came for: the case is over and nobody pays.

import type { EncSim, EnemyId, FlagId, UnitRef } from "@yard/core";
import { addBlock, loseBlock, setFlag } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: who you cover, and the flag set when he falls. */
type Numbers = { readonly who: EnemyId; readonly falls: FlagId };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;
const him = (es: EncSim) => es.enc.enemies.find((e) => e.enemy === numbers(es).who);

/** What a point of his health is worth to a test player, in points of yours: what is left of him walks home. */
const HIS = 0.5;

export const coversRule: RoomRule = {
  id: "covers",
  hooks: {
    // What covered him last turn is gone, as yours is.
    turnStart: (es) => {
      const e = him(es);
      if (e !== undefined) loseBlock(es, { unit: "enemy", uid: e.uid }, e.block);
    },
    blockComing: (es, _s, n) => {
      const e = him(es);
      if (e === undefined) return n;
      addBlock(es, { unit: "enemy", uid: e.uid } satisfies UnitRef, n);
      return 0;
    },
  },
  foesKeepBlock: () => true,
  value: (es) => HIS * (him(es)?.hp ?? 0),
  foes: {
    gone: (es, _s, _foe, was) => {
      if (was.was.enemy !== numbers(es).who || es.enc.outcome !== null) return;
      setFlag(es, numbers(es).falls);
      es.enc.unpaid = true;
      es.enc.outcome = "victory";
    },
  },
};
