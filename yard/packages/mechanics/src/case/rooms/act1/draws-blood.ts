// Twelve Dollars and a Watch (fights.md 6): each hit of the Peacoat's that gets through your Block gives him 1 Grit.

import type { EnemyId } from "@yard/core";
import { runAtOnce } from "../../steps.ts";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

type Data = { readonly who: EnemyId; readonly grit: number };

export const drawsBlood: RoomRule = {
  id: "draws_blood",
  afterHit: (es, _s, hit) => {
    const { who, grit } = roomOf(es).rule as unknown as Data;
    const by = hit.source.src === "enemy" ? hit.source.enemy : null;
    if ((hit.lost ?? 0) <= 0 || !es.enc.enemies.some((e) => e.uid === by && e.enemy === who)) return;
    runAtOnce(es, [{ op: "applyStatus", status: "grit", stacks: grit, target: { sel: "chosen" } }], { source: { src: "case" }, target: by, subject: null, paired: false });
  },
  foes: {
    traits: (es, _s, foe) => {
      const { who, grit } = roomOf(es).rule as unknown as Data;
      return es.enc.enemies.some((e) => e.uid === foe && e.enemy === who) ? [{ id: "draws_blood", name: "Likes blood", says: `Each hit of his that gets through your Block gives him ${grit} Grit.` }] : [];
    },
  },
};
