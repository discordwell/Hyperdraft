// Too Heavy (fights.md 45): the boat is sinking, and the river hits you for what it weighs. A card out of the fight is
// weight over the side, and so are a crate once nobody sits on it and the families once they have moved.

import type { CardId, EncSim, EnemyId, StepKey } from "@yard/core";
import { enemyDef, lendToHand, progressSteps, toHandOrDiscard } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What the boat weighs as it casts off, what each card thrown takes off, who sits on the crate and which step moves the families, with what each weighs; and the card you throw with, which stays by you. */
type Data = { readonly starts: number; readonly each: number; readonly crate: EnemyId; readonly crateWeighs: number; readonly families: StepKey; readonly familiesWeigh: number; readonly throws: CardId };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

const sitting = (es: EncSim): boolean => es.enc.enemies.some((e) => e.enemy === dataOf(es).crate);

function weighs(es: EncSim): number {
  const d = dataOf(es);
  const aft = progressSteps(es.enc.progress).some((s) => s.key === d.families && s.filled);
  return Math.max(0, d.starts - d.each * es.enc.piles.exhausted.length - (sitting(es) ? 0 : d.crateWeighs) - (aft ? d.familiesWeigh : 0));
}

/** The throwing card is in your hand at the start of every turn. */
function toHand(es: EncSim): void {
  const { throws } = dataOf(es);
  if (es.enc.turn === 1) return lendToHand(es, throws);
  const { hand, discard } = es.enc.piles;
  const uid = discard.find((u) => es.run.deck[u]?.card === throws);
  if (uid !== undefined && !hand.some((h) => h.uid === uid)) toHandOrDiscard(es, uid);
}

export const weightRule: RoomRule = {
  id: "weight",
  hooks: { afterDraw: toHand },
  keepsHand: (es) => es.enc.piles.hand.filter((h) => es.run.deck[h.uid]?.card === dataOf(es).throws).map((h) => h.uid),
  counter: (es, _s, of) => (of === "weight" ? weighs(es) : 0),
  foes: {
    traits: (es, _s, foe) => {
      const { crate, crateWeighs } = dataOf(es);
      const who = es.enc.enemies.find((e) => e.uid === foe)?.enemy;
      return who !== crate ? [] : [{ id: "on_the_crate", name: "Sits on a crate", n: -crateWeighs, says: `Put every ${enemyDef(es.game.content, crate).name} down, and it goes over the side: ${crateWeighs} less.` }];
    },
  },
  // Another turn of it, for a test player.
  value: (es) => -weighs(es),
  observe: (es) => ({ short: `The boat weighs ${weighs(es)}`, sign: { n: weighs(es) } }),
};
