// The School on Cable Street (fights.md 6): the Professor takes half of every hit while one of his boys is standing.

import type { EncSim, EnemyId, EnemyUid, StepKey } from "@yard/core";
import { addEnemy, arrivalOrigin, progressSteps, trial } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

type Data = { readonly who: EnemyId; readonly boys: EnemyId; readonly talk?: StepKey };

const covered = (es: EncSim, foe: EnemyUid): boolean => {
  const { who, boys } = roomOf(es).rule as unknown as Data;
  return es.enc.enemies.some((e) => e.uid === foe && e.enemy === who) && es.enc.enemies.some((e) => e.enemy === boys);
};

export const behindHisBoys: RoomRule = {
  id: "behind_his_boys",
  foes: {
    // Trial "school": a boy put down is up again at once, for as long as Stanley hasn't been talked out.
    gone: (es, _s, _foe, { was }) => {
      const { boys, talk } = roomOf(es).rule as unknown as Data;
      if (!trial("school") || talk === undefined || was.enemy !== boys || was.hp > 0) return;
      if (!progressSteps(es.enc.progress).some((x) => x.key === talk && !x.filled)) return;
      addEnemy(es, boys, { origin: arrivalOrigin(es, boys), cast: was.cast, ownStep: was.ownStep, from: null });
    },
    takes: (es, _s, foe, amount) => (covered(es, foe) ? Math.ceil(amount / 2) : amount),
    traits: (es, _s, foe) => (covered(es, foe) ? [{ id: "behind_his_boys", name: "Behind his boys", says: "He takes half of every hit while one of his boys is standing." }] : []),
  },
};
