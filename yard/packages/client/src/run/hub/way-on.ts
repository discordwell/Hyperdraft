// The day's one way on (WORDS.md rule 8: no screen with one choice; Her Mark 4c, item 4, the split's ruling 24). A
// board day whose only action is walking the beat (rule 111), or following the lead a forced day must follow (rules 120,
// 132) into its one case, has nothing to choose: the office's door takes the day on, lit, and no lead card carries a
// FOLLOW that day, so neither the case file nor the map is a chooser with one choice. Every lead stays readable where
// it is told (its card's days, pay and speech; its pin). A forced split lead's routes are a choice: their FOLLOWs stay.

import type { Content, LeadId, Observation } from "@yard/core";

export type WayOn =
  | { readonly to: "walk"; readonly key: string }
  /** The forced lead's one route: its case's name is the door's under the pointer. */
  | { readonly to: "case"; readonly key: string; readonly lead: LeadId; readonly name: string };

/** The board's one way on today, or null on a day with a choice. Only the day's own actions count (not a module's hub act). */
export function dayWayOn(obs: Observation | null, content: Content): WayOn | null {
  if (obs === null || obs.screen.view !== "board") return null;
  const day = obs.legal.filter((l) => l.action.t === "follow" || l.action.t === "offDuty" || l.action.t === "walkBeat");
  if (day.length !== 1) return null;
  const only = day[0]!;
  if (only.action.t === "walkBeat") return { to: "walk", key: only.key };
  const must = obs.screen.mustFollow;
  if (only.action.t !== "follow" || must === null || only.action.lead !== must.lead) return null;
  const def = content.leads[must.lead];
  const at = def === undefined ? undefined : def.target.kind === "case" ? def.target.case : def.target.routes[only.action.route ?? 0]?.case;
  const name = (at === undefined ? undefined : content.cases[at]?.name) ?? def?.title ?? "";
  return { to: "case", key: only.key, lead: must.lead, name };
}
