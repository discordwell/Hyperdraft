// What UNDO takes back at a stop. The owner, 2026-12-24, of every roguelike: "It should also let you undo shopping
// decisions and choices when you haven't moved on yet". So whatever was chosen there goes back until she sets out for the
// next one: a purchase, a removal, an upgrade, a card or a fitting taken, a rest, an answer, the way out of the page, and
// from the chart too once the page has closed. On Hard a choice that showed what nobody could know before it stands.
//
// Core's own answer (`takesBack`) takes the step on copies whose hidden things are drawn anew, and here who waits at a stop
// is drawn from the run's seed, at the one she stands at too: on a copy the same answer is another one, or none.

import type { Action, Game, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { step } from "../../../packages/core/src/index.ts";

/** What a reward's page offers now, each thing of it as a word to compare. */
const offered = (s: GameState): readonly string[] => (s.screen.screen === "reward" ? (s.screen.queue[0]?.options ?? []).map((x) => JSON.stringify(x)) : []);

const betters = (xs: readonly LogEntry[]): boolean => xs.some((x) => ("block" in x ? betters(x.children) : x.e === "cardUpgraded"));

/** Whether a choice showed what nobody could know before it: a new offer, the next act's chart, or the card a rest makes better by chance. */
function showed(before: GameState, a: Action, after: GameState, events: readonly LogEntry[]): boolean {
  const known = new Set(offered(before));
  return after.run.act !== before.run.act || offered(after).some((x) => !known.has(x)) || (a.t === "offDuty" && betters(events));
}

/** Whether a step taken at a stop, or on the chart, can be taken back; null for one of a fight. */
export function stopGoesBack(game: Game, before: GameState, a: Action): boolean | null {
  if (before.screen.screen === "encounter") return null;
  const r = step(game, before, a);
  if (!r.ok || a.t === "travel" || r.state.screen.screen === "encounter") return false;
  return before.run.difficulty !== "hard" || !showed(before, a, r.state, r.events);
}
