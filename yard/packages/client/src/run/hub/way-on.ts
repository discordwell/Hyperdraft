// The day's one way on (WORDS.md rule 8: no screen with one choice; Her Mark 4c, item 4, the split's ruling 24). A
// board day whose only action is walking the beat (rule 111), or following one lead into its one case (the lead a forced
// day must follow, rules 120 and 132, or the board's only lead on a day with no day off open), has nothing to choose:
// the office's door takes the day on, lit, as that lead's own card does. Every lead stays readable where it is told (its card's days, pay and speech; its
// pin). A split lead's routes are a choice: their FOLLOWs stay.

import type { BoardView, CaseId, Content, LeadId, Observation } from "@yard/core";

export type WayOn =
  | { readonly to: "walk"; readonly key: string }
  /** The one lead's one route: its case's name is the door's label. */
  | { readonly to: "case"; readonly key: string; readonly lead: LeadId; readonly name: string }
  /** The case today has of its own (the boss's day, an act's late case: `Snapshot.dayCase`), which no lead leads to. */
  | { readonly to: "own"; readonly case: CaseId | null; readonly name: string };

/** The board's one way on today, or null on a day with a choice. Only the day's own actions count (not a module's hub act). */
export function dayWayOn(obs: Observation | null, content: Content, dayCase: string | null = null): WayOn | null {
  if (dayCase !== null) return { to: "own", case: caseToday(obs), name: dayCase };
  if (obs === null || obs.screen.view !== "board") return null;
  const day = obs.legal.filter((l) => l.action.t === "follow" || l.action.t === "offDuty" || l.action.t === "walkBeat");
  if (day.length !== 1) return null;
  const only = day[0]!;
  if (only.action.t === "walkBeat") return { to: "walk", key: only.key };
  if (only.action.t !== "follow") return null;
  const lead = only.action.lead;
  const def = content.leads[lead];
  const at = def === undefined ? undefined : def.target.kind === "case" ? def.target.case : def.target.routes[only.action.route ?? 0]?.case;
  const name = (at === undefined ? undefined : content.cases[at]?.name) ?? def?.title ?? "";
  return { to: "case", key: only.key, lead, name };
}

/** The case the calendar has for today: the boss's on the act's last day, a late case on its own. */
function caseToday(obs: Observation | null): CaseId | null {
  if (obs === null || obs.screen.view !== "board") return null;
  return obs.screen.ahead?.days.find((d) => d.day === obs.run.day && (d.kind === "boss" || d.kind === "late"))?.case ?? null;
}

/** On a day that must follow one lead (rules 120 and 132), what every other one says of itself; null on a free day. */
export function mustToday(board: BoardView): string | null {
  const title = board.leads.find((l) => l.lead === board.mustFollow?.lead)?.title;
  return title === undefined ? null : `“${title}” must be followed today.`;
}
