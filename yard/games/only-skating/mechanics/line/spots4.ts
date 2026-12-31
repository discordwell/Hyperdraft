// The Last Park's own place (spots.ts, spot-verbs.ts): what the last boss does with the Block she keeps, and with what she owes
// (mechanics/line/park.ts, which does it), said on the board from the first turn, on the button that brings it out and in the
// wiki. Its numbers are content/park-level.ts's.

import { PARK_LEVEL } from "../../content/park-level.ts";
import { debtsOwed } from "../state.ts";
import { atHer, owedBlock, turnsTop } from "./park.ts";
import { type SpotRow, figure } from "./spot-verbs.ts";

const at = (hard: boolean) => PARK_LEVEL[hard ? "hard" : "regular"];
const goesAlone = (hard: boolean): string => `As it comes out everybody else goes, and it wears ${at(hard).owed} Block for each debt you still owe.`;

export const SPOTS4: Readonly<Record<string, SpotRow>> = {
  "a4-park": {
    says: "It takes the Block you have left, and hits you harder by half of it.",
    rule: (hard) => `Land on Velvet at 1 health and what is in her comes out. ${goesAlone(hard)} After its move it takes the Block you have left and wears it, and its next move hits harder by half of that, unless a landing breaks it off first. Every second turn it takes all your Block before it hits, if you ride. It hits ${at(hard).grows} harder every turn too. With it down the fight is over.`,
    more: (hard) => `Every second turn it takes all your Block before it hits, if you ride. ${goesAlone(hard)}`,
    name: "It wears your Block",
    thing: "receiver",
    // What it wears now; till it is out, what it will for her debts, over what its arm has.
    sign: (_, fight) => {
      if (fight === null) return figure(null, [{ does: "harder" }]);
      const { es, s } = fight, worn = (atHer(es)?.block ?? 0) + (s.receiver ? 0 : owedBlock(es, debtsOwed(es).length));
      return figure(worn, [{ does: "harder" }]);
    },
    pays: [],
    place: true,
    allFight: true,
    boss: "receiver",
    last: true,
    stands: ({ es, s }, uid) => (s.reached > 0 && atHer(es)?.uid === uid ? [{ id: "turns_top", name: "At Most", says: `Its move takes no more than ${turnsTop(es, s)} health off you this turn.` }] : []),
  },
};
