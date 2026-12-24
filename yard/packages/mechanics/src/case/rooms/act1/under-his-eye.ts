// Night Court (fights.md 6): the desk sergeant is watching, and nobody lays a hand on her until a step is done.

import type { EncSim, EnemyId, EnemyUid, StepKey } from "@yard/core";
import { progressSteps } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who is out of reach, and the step that ends it. */
type Data = { readonly who: EnemyId; readonly until: StepKey };

const handsOff = (es: EncSim, foe: EnemyUid): boolean => {
  const { who, until } = roomOf(es).rule as unknown as Data;
  return es.enc.enemies.some((e) => e.uid === foe && e.enemy === who) && !progressSteps(es.enc.progress).some((s) => s.key === until && s.filled);
};

/** The step that ends it, by its name on the page. */
const stepOf = (es: EncSim): string => progressSteps(es.enc.progress).find((s) => s.key === (roomOf(es).rule as unknown as Data).until)?.def.name ?? "";

export const underHisEye: RoomRule = {
  id: "under_his_eye",
  foes: {
    reach: (es, _s, foe) => !handsOff(es, foe),
    traits: (es, _s, foe) => (handsOff(es, foe) ? [{ id: "under_his_eye", name: "The sergeant is watching", says: `You can't lay a hand on her until “${stepOf(es)}” is done.` }] : []),
  },
  observe: (es) => (es.enc.enemies.some((e) => handsOff(es, e.uid)) ? {} : { short: "", sign: { off: true } }),
};
