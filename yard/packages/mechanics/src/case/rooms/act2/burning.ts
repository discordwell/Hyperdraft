// Coyle's Furnace (fights.md 6): the pages are in the fire. A turn that puts nothing on them costs one more, and they ask
// that much more, up to so many.

import type { EncSim, StepKey } from "@yard/core";
import { openSteps } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What burns, and how much of it can. */
type Data = { readonly step: StepKey; readonly most: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** How many have burned, and what was on the step as the turn began: null while it is not to be worked yet. */
type Fire = { readonly burned: number; readonly had: number | null };

const onIt = (es: EncSim): number | null => openSteps(es.enc.progress).find((s) => s.key === dataOf(es).step)?.placed ?? null;

export const burningRule: RoomRule<Fire | null> = {
  id: "burning",
  hooks: {
    turnStart: (es, s) => keep(es, { burned: s?.burned ?? 0, had: onIt(es) }),
    turnEnd: (es, s) => {
      const { step, most } = dataOf(es);
      const now = onIt(es);
      if (s === null || s.had === null || now === null || now > s.had || s.burned >= most) return;
      keep(es, { ...s, burned: s.burned + 1 });
      rewriteStep(es, { step: "key", key: step }, { grow: 1 }, null);
    },
  },
  observe: (es, s) => {
    const { most } = dataOf(es);
    const n = most - (s?.burned ?? 0);
    return { left: { n, of: most, says: n === 0 ? "No more of it can burn" : `${n} more can burn` } };
  },
};
