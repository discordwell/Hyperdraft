// Twelve Dollars and a Watch (fights.md 6): each hit of the Peacoat's that gets through your Block gives him 1 Grit. He has it
// as your next turn starts, so that the swings he shows are the swings that land.

import type { EnemyId } from "@yard/core";
import { runAtOnce } from "../../steps.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

type Data = { readonly who: EnemyId; readonly grit: number };

/** The hits that drew blood since your turn ended. */
type Blood = { readonly hits: number };

export const drawsBlood: RoomRule<Blood | null> = {
  id: "draws_blood",
  afterHit: (es, s, hit) => {
    const { who } = roomOf(es).rule as unknown as Data;
    const by = hit.source.src === "enemy" ? hit.source.enemy : null;
    if ((hit.lost ?? 0) > 0 && es.enc.enemies.some((e) => e.uid === by && e.enemy === who)) keep(es, { hits: (s?.hits ?? 0) + 1 });
  },
  hooks: {
    turnStart: (es, s) => {
      const { who, grit } = roomOf(es).rule as unknown as Data;
      const he = es.enc.enemies.find((e) => e.enemy === who);
      if (s === null || s.hits === 0) return;
      keep(es, { hits: 0 });
      if (he !== undefined) runAtOnce(es, [{ op: "applyStatus", status: "grit", stacks: grit * s.hits, target: { sel: "chosen" } }], { source: { src: "case" }, target: he.uid, subject: null, paired: false });
    },
  },
  foes: {
    traits: (es, _s, foe) => {
      const { who, grit } = roomOf(es).rule as unknown as Data;
      return es.enc.enemies.some((e) => e.uid === foe && e.enemy === who) ? [{ id: "draws_blood", name: "Likes blood", says: `Each hit of his that gets through your Block gives him ${grit} Grit.` }] : [];
    },
  },
};
