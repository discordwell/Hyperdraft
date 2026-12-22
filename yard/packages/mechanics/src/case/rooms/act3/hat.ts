// The Last Car Up the Hill (fights.md 6): the marked man wants you to have his hat, with the chalk on it, and pushes it
// into your hand as each of your turns starts. Whoever wears it is the one they came for: put it on one of them, and
// the others swing at him this turn and not at you. What holding on to it costs is on the card (its `held`).

import type { CardId, EncSim, EnemyUid, Json } from "@yard/core";
import { aboutToAttack, enemyByUid, lendToHand, swingAt } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

const hatOf = (es: EncSim): CardId => (roomOf(es).rule as unknown as { readonly hat: CardId }).hat;

/** Who has it on this turn. */
type Worn = { readonly on: EnemyUid | null };
const wearer = (es: EncSim, s: Json): EnemyUid | null => {
  const on = (s as Worn | null)?.on ?? null;
  return on !== null && enemyByUid(es, on) !== null ? on : null;
};

export const hatRule: RoomRule = {
  id: "hat",
  hooks: {
    turnStart: (es) => keep(es, { on: null }),
    afterDraw: (es) => lendToHand(es, hatOf(es)),
  },
  hears: { hat: { apply: (es, _s, _n, on) => keep(es, { on }), text: () => "it is his hat now: the others swing at him this turn, not at you" } },
  foes: {
    acts: (es, s, foe) => {
      const [on, he] = [wearer(es, s), enemyByUid(es, foe)];
      if (on === null || on === foe || he === null || !aboutToAttack(es, he)) return false;
      swingAt(es, foe, [on]);
      return true;
    },
    traits: (es, s, foe) => (wearer(es, s) === foe ? [{ id: "wears_the_hat", name: "Wears the hat", says: "The others swing at him this turn, and not at you." }] : []),
  },
};
