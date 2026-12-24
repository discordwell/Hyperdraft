// Going Up (fights.md 43): what the alderman is carrying is in his coat, and asks less with him down.

import type { EncSim, EnemyId, StepKey } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

type Data = { readonly who: EnemyId; readonly step: StepKey; readonly less: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

export const coatRule: RoomRule = {
  id: "coat",
  foes: {
    gone: (es, _s, _foe, { was }) => {
      const { who, step, less } = dataOf(es);
      // A coat comes off once, however often he gets up.
      if (was.enemy === who && was.falls === undefined) rewriteStep(es, { step: "key", key: step }, { grow: -less }, null);
    },
  },
};
