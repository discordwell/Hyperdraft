// The Dead Letter Office (fights.md 68): nothing is lost there. Every card you have Exhausted is back in your hand as your
// next turn starts, and each one that comes back makes the postmaster hit harder. There is a letter waiting for you, so a
// deck that Exhausts nothing meets the rule too.

import type { CardId, EncSim, EnemyId } from "@yard/core";
import { createCard, enemyByUid, gainPlace, toHandOrDiscard } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: who hits harder, by how much for each card that has come back, and the card waiting for you. */
type Numbers = { readonly who: EnemyId; readonly each: number; readonly letter: CardId };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;

/** How many have come back in this fight. */
type Returned = { readonly n: number };
const returned = (s: unknown): number => (s as Returned | null)?.n ?? 0;

export const returnedRule: RoomRule = {
  id: "returned",
  hooks: {
    turnStart: (es, s) => {
      if (s === null) {
        const { letter } = numbers(es);
        const uid = createCard(es.run, letter, 0, "encounter", gainPlace(es.state));
        es.log.emit({ e: "cardGained", card: uid, def: letter, tier: 0, lifetime: "encounter" });
        toHandOrDiscard(es, uid);
      }
      const back = [...es.enc.piles.exhausted];
      for (const uid of back) toHandOrDiscard(es, uid);
      keep(es, { n: returned(s) + back.length });
    },
  },
  foes: {
    attack: (es, s, foe, as) => (enemyByUid(es, foe)?.enemy === numbers(es).who ? { ...as, amount: as.amount + numbers(es).each * returned(s) } : null),
    traits: (es, s, foe) => {
      const n = returned(s);
      return n === 0 || enemyByUid(es, foe)?.enemy !== numbers(es).who ? [] : [{ id: "returned", name: `${n} returned`, n, says: `${n === 1 ? "One card has" : `${n} cards have`} come back to you, so he hits ${numbers(es).each * n} harder.` }];
    },
  },
  observe: (_es, s) => ({ returned: returned(s) }),
  narrate: (now) => {
    const n = (now as { readonly returned: number }).returned;
    return n === 0 ? [] : [`Cards returned so far: ${n}.`];
  },
};
