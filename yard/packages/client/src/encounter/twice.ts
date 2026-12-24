// What Sleep on It says by the spend slots, on the steps and over END TURN.

import type { CountsTwice, EncounterView } from "@yard/core";
import type { TipWords } from "../shared/ui/Tip.tsx";

/** The order's words for what a card on the case costs while you mean to sleep on it (2026-12-24). */
export const COSTS_TOMORROW = "Spend here, and nothing counts twice tomorrow.";

export const twiceWords = (of: CountsTwice): string => (of === "all" ? "everything you put on the case counts twice" : "each symbol you spend counts twice");

/** Whether the first card spent now costs you the night: you mean to sleep on it, and none is in a slot. */
export const wakesHim = (enc: Pick<EncounterView, "sleepsOn">, staged: readonly unknown[]): boolean => enc.sleepsOn !== undefined && staged.length === 0;

/** The sign's words by the slots: what waits for tomorrow, that it is lost with the card in the slot, or what counts twice today. */
export function sleptWords(enc: Pick<EncounterView, "sleepsOn" | "twice">, spends: boolean): TipWords | null {
  if (enc.sleepsOn !== undefined) return { page: "c:sleep_on_it", ...(spends ? { title: "Nothing counts twice tomorrow", line: "You are spending a card this turn." } : { title: "Sleep on it", line: `Spend no card this turn, and next turn ${twiceWords(enc.sleepsOn)}.` }) };
  return enc.twice === undefined ? null : { page: "c:sleep_on_it", title: "You slept on it", line: `This turn ${twiceWords(enc.twice)}.` };
}
