// Soldier Dace (fights.md 31): your first hit on him in a turn is the only one he feels, until somebody tells him why.

import type { EncSim, EnemyId } from "@yard/core";
import { progressSteps } from "@yard/core";
import { halfBlock, halfBlockTrait } from "../half-block.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who it is, what every hit after the first does to him, and the step that ends it. */
type Data = { readonly enemy: EnemyId; readonly after: number; readonly until: string };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** The last turn you hit him in. */
type Hit = { readonly on: number };

/** He has been told, and feels every hit from then on. */
const told = (es: EncSim): boolean => progressSteps(es.enc.progress).some((x) => x.key === dataOf(es).until && x.filled);

const numb = (es: EncSim, foe: number): boolean => es.enc.enemies.some((e) => e.uid === foe && e.enemy === dataOf(es).enemy) && !told(es);
const spent = (es: EncSim, s: Hit | null): boolean => s?.on === es.enc.turn;

export const oneBlowRule: RoomRule<Hit | null> = {
  id: "one_blow",
  // Made before the first card, so what the rule says of him is there from turn 1.
  hooks: { turnStart: (es, s) => { if (s === null) keep(es, { on: 0 }); } },
  beforeBlock: (es, _s, hit) => halfBlock(es, hit),
  foes: {
    takes: (es, s, foe, amount) => (numb(es, foe) && spent(es, s) ? Math.min(amount, dataOf(es).after) : amount),
    struck: (es, _s, foe) => { if (numb(es, foe)) keep(es, { on: es.enc.turn }); },
    traits: (es, s, foe) => {
      // On Hard he comes through your guard whether he has been told or not.
      const through = halfBlockTrait(es, foe);
      if (!numb(es, foe)) return through;
      const { after } = dataOf(es);
      return [...through, spent(es, s) ? { id: "numb", name: "Rolling with it", says: `You have hit him this turn. Every other hit does ${after}.` } : { id: "first_blow", name: "One at a time", says: `Your next hit lands whole. Every other hit this turn does ${after}.` }];
    },
  },
  observe: (es) => (told(es) ? { short: "He feels every hit now", sign: { off: true } } : null),
};
