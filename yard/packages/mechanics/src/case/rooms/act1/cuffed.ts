// Cuffed to the Witness (fights.md 23): play a card, and the card on its right in the hand is pitched with it. Until the
// step its case names has filled, that is the only pitching there is; then the cuffs are off.

import type { CardUid, EncSim } from "@yard/core";
import { defOf, progressSteps } from "@yard/core";
import { pitchNow } from "../../spend.ts";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

const cuffed = (es: EncSim): boolean => progressSteps(es.enc.progress).some((s) => s.key === roomOf(es).rule?.["until"] && !s.filled);

/** Junk can be neither played nor pitched (rule 9), so it pulls nothing and stays where it is. */
const goes = (es: EncSim, card: CardUid): boolean => defOf(es.game, es.run, card).type !== "junk";

export const cuffedRule: RoomRule = {
  id: "cuffed",
  spendLimit: (es, _s, n) => (cuffed(es) ? 0 : n),
  hooks: {
    cardPlayed: (es, _s, _card, next) => {
      if (next !== null && cuffed(es) && goes(es, next)) pitchNow(es, next);
    },
  },
  // The cards that pull the next one along as they are played, so a screen can tie them.
  // Once they are off, the short line says so.
  observe: (es) => ({ ...(cuffed(es) ? {} : { short: "The cuffs are off", sign: { off: true } }), pulls: cuffed(es) ? es.enc.piles.hand.slice(0, -1).filter((h, i) => goes(es, h.uid) && goes(es, es.enc.piles.hand[i + 1]!.uid)).map((h) => h.uid) : null }),
  narrate: (now) => [(now as { readonly pulls: readonly number[] | null }).pulls === null ? "The cuffs are off: you spend as you always do." : "Cuffed: a card you play spends the one after it in your hand, and nothing is spent at the end of the turn."],
};
