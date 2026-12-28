// Why a day off is shut today, in words. By itself, so that a check in a browser's test can read it without the page and its pictures.

import type { BoardView } from "@yard/core";
import { mustToday } from "./way-on.ts";

/**
 * The padlock's reasons (BUILD-WORDS W4; the words table's `new:office:padlock-no-lead` and `new:office:padlock-yesterday`),
 * by the core's words for each (core observe.ts offDutyNotText), which the text game prints with its rule. A reason the
 * core words another way shows as the core gives it, with its stop.
 */
export const PADLOCK_WHY: Readonly<Record<string, string>> = {
  // The words build's cold look (2026-12-09): on day 2, just back from the cold open's case, "once you've followed a lead
  // this act" read as if he had not; the cold open is no lead. A player (2026-12-23) read "Follow a lead first" as "and then
  // today": a day off is a day of its own.
  "No day off until you have followed a lead after the cold open": "Go out on a lead first. A day off takes a whole day of its own.",
  "No day off two days running": "You can't take a day off two days running.",
};

/**
 * Why no day off may be taken today, from the observation: its own reason where it gives one, else none left, else the
 * lead that must be followed. Each a sentence with its stop (the core's has none: the text game cites the rule after it).
 */
export function offDutyWhyNot(board: BoardView): string {
  if (board.offDutyNot !== null) return PADLOCK_WHY[board.offDutyNot] ?? `${board.offDutyNot}.`;
  const must = mustToday(board);
  if (must !== null) return must;
  if (board.offDutyUsable === 0) return "No days off are left in this act.";
  return "Not today.";
}

/**
 * Why a lead followed today loses him a day off, and what does not. Regression (a stranger, 2026-12-24): "Take
 * one today, or you lose one: the days run out" was read twice and not believed, with four days still to come; that no two
 * are taken running, he learned from the next day's padlock.
 */
export function losesOne(board: BoardView): string {
  const keep = board.leads.filter((l) => !board.offDutyLosers.includes(l.lead)).map((l) => `“${l.title}”`);
  const ways = [...(board.offDutyNot === null ? [board.offDutyUsable === 1 ? "take it today" : "take one today"] : []), ...(keep.length === 0 ? [] : [`follow ${keep.join(" or ")}`])];
  return `You can't take a day off two days running. Unless you ${ways.join(" or ")}, there won't be days enough for ${board.offDutyUsable === 1 ? "it" : `all ${board.offDutyUsable}`}.`;
}
