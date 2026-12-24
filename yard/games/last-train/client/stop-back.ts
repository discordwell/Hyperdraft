// What UNDO takes back at a stop. The owner, 2026-12-24, of every roguelike: "It should also let you undo shopping
// decisions and choices when you haven't moved on yet". So whatever was chosen there goes back until she sets out for the
// next one: a purchase, a removal, an upgrade, a card or a fitting taken, a rest, an answer, the way out of the page, and
// from the chart too once the page has closed. On Hard a choice that showed what nobody could know before it stands.

import type { Action, GameState, LogEntry } from "../../../packages/core/src/index.ts";

/** What a reward's page offers now, each thing of it as a word to compare. */
const offered = (s: GameState): readonly string[] => (s.screen.screen === "reward" ? (s.screen.queue[0]?.options ?? []).map((x) => JSON.stringify(x)) : []);

const betters = (xs: readonly LogEntry[]): boolean => xs.some((x) => ("block" in x ? betters(x.children) : x.e === "cardUpgraded"));

/** Whether a choice showed what nobody could know before it: a new offer, the next act's chart, or the card a rest makes better by chance. */
function showed(before: GameState, a: Action, after: GameState, events: readonly LogEntry[]): boolean {
  const known = new Set(offered(before));
  return after.run.act !== before.run.act || offered(after).some((x) => !known.has(x)) || (a.t === "offDuty" && betters(events));
}

/** Whether a step taken at a stop, or on the chart, can be taken back; null for one of a fight. `events`: all it did. */
export function stopGoesBack(before: GameState, a: Action, after: GameState, events: readonly LogEntry[]): boolean | null {
  if (before.screen.screen === "encounter") return null;
  if (a.t === "travel" || after.screen.screen === "encounter") return false;
  return before.run.difficulty !== "hard" || !showed(before, a, after, events);
}
