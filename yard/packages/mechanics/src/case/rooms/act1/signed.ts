// Captain Royce (fights.md 3): what you sign goes home with you. The paper and the pen are cards of the fight's own
// (content act1/fights/royce.ts); this says what a paper costs a player who looks no further than the fight.

import type { EncSim } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What a paper costs the rest of the run, in health: a dead card in every deck of fights, or a visit to the shop to be rid of it. */
const PAPER = 10;

const papers = (es: EncSim): number => Object.values(es.run.deck).filter((c) => c.card === roomOf(es).rule?.["paper"]).length;

/** Whether there is a pen in your hand to sign with. */
const offered = (es: EncSim): boolean => es.enc.piles.hand.some((h) => es.run.deck[h.uid]?.card === roomOf(es).rule?.["pen"]);

export const signed: RoomRule = {
  id: "signed",
  carries: true,
  value: (es) => -PAPER * papers(es),
  // Until he offers it there is nothing to sign, and a player told to looks for the card.
  observe: (es) => (offered(es) ? null : { short: papers(es) === 0 ? "He'll bring you a paper" : "He'll bring you another paper", sign: { off: true } }),
};
