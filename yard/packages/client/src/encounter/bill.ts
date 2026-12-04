// The bill on the encounter screen (SPEC §6.5; rules 165-172; the owner's
// "play now, pay later", 2026-12-03): the words the screen says, built from
// the observation's `bill` only, so they say what the rules do.

import type { BillView } from "@yard/core";

/** Rule 167 with the relics in force (`bill.blurred`): what a Blurred card can still do this turn, as its stamp says. */
export function blurWords(b: BillView["blurred"]): string {
  // V34d (Iron Liver): "You may play a Blurred card for 1 more energy." V34c (Rosa's Tab): a spent Blurred card shows 1 wild.
  const play = b.playExtra === null ? null : `PLAYS FOR +${b.playExtra} ENERGY`;
  const spend = b.spend === "no" ? null : b.spend === "wild" ? "SPENDS AS 1 WILD" : "CAN BE SPENT";
  if (play === null && spend === null) return "CAN'T PLAY OR SPEND THIS TURN";
  return `${play ?? "CAN'T PLAY"} · ${spend ?? "CAN'T SPEND"}`;
}

/** Rule 167 as a sentence, for a screen reader. */
export function blurSentence(b: BillView["blurred"]): string {
  const play = b.playExtra === null ? "cannot be played" : `can be played for ${b.playExtra} more energy`;
  const spend = b.spend === "no" ? "cannot be spent" : b.spend === "wild" ? "can be spent as 1 wild" : "can be spent";
  return `Blurred this turn: it ${play} and ${spend} (rule 167).`;
}

/** A drink's preview of the next turn's bill, short enough for the glasses' row (SPEC §6.4): "NEXT BILL 2", or null for none. */
export function nextBillShort(next: BillView["next"]): string | null {
  return next === null || next.bill === 0 ? null : `NEXT BILL ${next.bill}`;
}
