// Captain Royce (fights.md 3): what you sign goes home with you. The paper and the pen are cards of the fight's own
// (content act1/fights/royce.ts); this says what a paper costs a player who looks no further than the fight.

import type { EncSim } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What a paper costs the rest of the run, in health: a dead card in every deck of fights, or a visit to the shop to be rid of it. */
const PAPER = 10;

const papers = (es: EncSim): number => Object.values(es.run.deck).filter((c) => c.card === roomOf(es).rule?.["paper"]).length;

export const signed: RoomRule = {
  id: "signed",
  carries: true,
  value: (es) => -PAPER * papers(es),
};
