// Leads (rules 112-122, 147-149). Unit: run layer (U5).

import type { LeadId, CaseId } from "../ids.ts";
import type { CaseDef, LeadDef } from "../content.ts";
import type { Sym } from "../symbols.ts";
import type { Game, Sim } from "../rules.ts";
import type { OpenLead, RunState } from "../state.ts";
import { notImplemented } from "../todo.ts";

/**
 * Rule 113: the symbol named by the most steps (a Defeat step counts as boot,
 * a Survive step and the optional step count as nothing); ties go to the
 * symbol named earliest along the case, then rule 1's order.
 */
export function hintSymbol(def: CaseDef): Sym {
  return notImplemented("hintSymbol");
}

/** One hint symbol per route (rule 147). */
export function leadHints(game: Game, lead: LeadDef): Sym[] {
  return notImplemented("leadHints");
}

/** Rule 115's first half and 118: leads whose last day has passed leave and vanish, sour (a new soured lead open 2 days) or set their consequence flag. */
export function leadsGoCold(sim: Sim): void {
  notImplemented("leadsGoCold");
}

/**
 * Rule 115's second half: the day's new lead (rules 114, 116, 120, 121, 132,
 * 149), rolled with rngKeys.lead(act, day). Evicts the open lead with the
 * earliest last day when 4 or more are open, never the midpoint.
 */
export function newLeadArrives(sim: Sim): void {
  notImplemented("newLeadArrives");
}

/** Day 2's three leads (rule 114). */
export function openingLeads(sim: Sim): void {
  notImplemented("openingLeads");
}

/** Rule 117: follow-ups join regardless of the cap, open for their full lifespan. */
export function addFollowUps(sim: Sim, leads: readonly LeadId[]): void {
  notImplemented("addFollowUps");
}

/** Rule 119: removes the lead (the other route closes) and starts the route's case, soured if the lead is. */
export function followLead(sim: Sim, lead: LeadId, route: 0 | 1 | null): void {
  notImplemented("followLead");
}

/** The case a route leads to. */
export function routeCase(lead: LeadDef, route: 0 | 1 | null): CaseId {
  return notImplemented("routeCase");
}

/** What the board shows for an open lead (rule 112), for observe. */
export type LeadInfo = {
  readonly hints: readonly Sym[];
  readonly lastDay: number;
  readonly reward: string;
  readonly cold: string;
  readonly redPencil: boolean;
  /** Rule 105: flags it reads that are set. */
  readonly flagsShown: readonly string[];
};

export function leadInfo(game: Game, run: RunState, open: OpenLead): LeadInfo {
  return notImplemented("leadInfo");
}
