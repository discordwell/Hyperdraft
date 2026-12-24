// No Name on the Tag (fights.md 6): what they took off the dead man is in their sacks, so each of them put down fills 1 on
// the open step.

import type { EnemyId } from "@yard/core";
import { runAtOnce } from "../../steps.ts";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

export const sacksRule: RoomRule = {
  id: "the_sacks",
  foes: {
    gone: (es, _s, _foe, { was }) => {
      const { who } = roomOf(es).rule as unknown as { readonly who: EnemyId };
      // Put down, not gone home: whoever leaves takes his sack with him.
      if (was.enemy === who && es.enc.defeated.at(-1)?.left !== true) runAtOnce(es, [{ op: "fill", n: 1 }], { source: { src: "case" }, target: null, subject: null, paired: false });
    },
    traits: (es, _s, foe) => (es.enc.enemies.some((e) => e.uid === foe && e.enemy === (roomOf(es).rule as unknown as { readonly who: EnemyId }).who) ? [{ id: "his_sack", name: "In his sack", says: "Put him down and what he took fills 1." }] : []),
  },
};
