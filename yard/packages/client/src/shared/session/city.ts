// The wall map read off a run on any of its pages: the day's board, though the page is a fight, what it paid, a shop or a
// scene. It holds what the map between cases shows, and lists no action.

import type { BoardView, CaseId, Game, GameState, Observation } from "@yard/core";
import { observe, offDutyUsable } from "@yard/core";

/** Where he is: at a case, at the act's shop, or at home. */
export type Where = { readonly at: "case"; readonly case: CaseId } | { readonly at: "fence" } | { readonly at: "office" };

export type City = {
  /** The run as its map shows it, with no action to take. */
  readonly obs: Observation & { readonly screen: BoardView };
  readonly where: Where;
  /** Whether the day's one thing is done or under way: a lead whose last day is today is out of reach. */
  readonly spent: boolean;
};

export function cityOf(game: Game, state: GameState): City {
  const { run } = state;
  const spent = state.screen.screen !== "board" && !homeStill(state);
  const seen = observe(game, { ...state, screen: { screen: "board" } });
  if (seen.screen.view !== "board") throw new Error("a board that is none");
  const { caller: _nobody, door: _noSeller, ...board } = seen.screen;
  const screen: BoardView = spent ? { ...board, mustFollow: null, offDutyLosers: [], offDutyNot: null, offDutyUsable: offDutyUsable(game, { ...run, day: run.day + 1 }) } : board;
  return { obs: { ...seen, legal: [], screen }, where: whereOf(state), spent };
}

/** A choice made at the office door or by somebody who called there: the same morning goes on after it. */
const homeStill = (state: GameState): boolean => {
  const s = state.screen.screen === "study" ? state.screen.then : state.screen;
  return s?.screen === "reward" && (s.stays === true || s.opening === true);
};

function whereOf(state: GameState): Where {
  const s = state.screen;
  if (s.screen === "encounter") return { at: "case", case: s.enc.caseId };
  if (s.screen === "fence") return { at: "fence" };
  const paid = s.screen === "reward" || (s.screen === "study" && s.then !== undefined);
  const last = state.run.lastEncounter;
  return paid && !homeStill(state) && last !== null ? { at: "case", case: last.case } : { at: "office" };
}
