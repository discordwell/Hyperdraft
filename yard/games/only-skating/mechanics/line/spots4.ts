// The Last Park's own place (spots.ts, spot-verbs.ts): what the last boss does with the Block Scuff keeps, and with what she owes
// (mechanics/line/park.ts, which does it), said on the board from the first turn, on the button that brings her out and in the
// wiki. Until she is out nobody says who it is. Its numbers are content/park-level.ts's.

import { PARK_LEVEL } from "../../content/park-level.ts";
import { debtsOwed } from "../state.ts";
import { atHer, owedBlock, turnsTop } from "./park.ts";
import { type SpotRow, figure, isHard } from "./spot-verbs.ts";

const at = (hard: boolean) => PARK_LEVEL[hard ? "hard" : "regular"];
const comesOut = (hard: boolean): string => `As she comes out everybody else goes, and she wears ${at(hard).owed} Block for each debt you still owe.`;
/** The same once she is out: what she does from then on. */
const WHEN_OUT = (hard: boolean): string => `After her move she takes the Block you have left and stands on it, and her next move hits harder by half of that, unless a landing knocks it out from under her first. Every second turn she takes all your Block before she hits, if you ride. She hits ${at(hard).grows} harder every turn too. With her down the fight is over.`;

export const SPOTS4: Readonly<Record<string, SpotRow>> = {
  "a4-park": {
    says: "Somebody in Velvet takes the Block you have left, and kicks harder by half of it.",
    rule: (hard) => `Land on Velvet at 1 health and somebody comes out of her. ${comesOut(hard)} ${WHEN_OUT(hard)}`,
    now: ({ es, s }) => (s.receiver ? { says: "She stands on the Block you have left, and kicks harder by half of it.", rule: WHEN_OUT(isHard(es)) } : null),
    more: (hard) => `Every second turn she takes all your Block before she hits, if you ride. ${comesOut(hard)}`,
    name: "She stands on your Block",
    thing: "receiver",
    // What she stands on now; till she is out, what she will for the debts, over what her arm has.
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
    stands: ({ es, s }, uid) => (s.reached > 0 && atHer(es)?.uid === uid ? [{ id: "turns_top", name: "At Most", says: `Her move takes no more than ${turnsTop(es, s)} health off you this turn.` }] : []),
  },
};
