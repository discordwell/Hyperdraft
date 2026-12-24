// Ashworth's Mirrors, a trial (P3 "mirrors"): whoever you put down steps out of the mirror again, without his face. Break it,
// and they go with it (the step's own onFill). Graves himself gets up as he always has.

import type { EncSim, EnemyId, Mark, StepKey } from "@yard/core";
import { addEnemy, arrivalOrigin, lying, progressSteps, takeAway, trial } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who comes out of it, whose fall brings nobody, the step that breaks it, and where it hangs. */
type Data = { readonly guest: EnemyId; readonly master: EnemyId; readonly breaks: StepKey; readonly from: Mark };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;
const whole = (es: EncSim): boolean => progressSteps(es.enc.progress).some((x) => x.key === dataOf(es).breaks && !x.filled);

export const inTheGlassRule: RoomRule = {
  id: "in_the_glass",
  foes: {
    gone: (es, _s, _foe, { was }) => {
      const { guest, master, from } = dataOf(es);
      if (!trial("mirrors") || was.hp > 0 || !whole(es) || was.enemy === guest || was.enemy === master) return;
      for (const d of [...lying(es)]) if (d.enemy.enemy !== master && d.enemy.enemy !== guest) takeAway(es, d.enemy.uid, "killed");
      addEnemy(es, guest, { origin: arrivalOrigin(es, guest), cast: null, ownStep: null, from });
    },
  },
  observe: (es) => (whole(es) ? { short: "Whoever goes down steps out of the mirror" } : { short: "The mirror is broken", sign: { off: true } }),
};
