// Leads (rules 112-122, 147-149). Unit: run layer (U5).

import type { LeadId, CaseId } from "../ids.ts";
import type { ActDef, CaseDef, CaseTier, LeadDef } from "../content.ts";
import { SYMBOLS } from "../symbols.ts";
import type { Sym } from "../symbols.ts";
import type { Game, Sim } from "../rules.ts";
import type { OpenLead, RunState } from "../state.ts";
import { rngKeys } from "../rng-keys.ts";
import { rollBelow, rollIndex } from "../rng.ts";
import { caseDef, leadDef } from "../engine/lookup.ts";
import { startEncounter } from "../engine/encounter.ts";
import { daysOpen, leadLifespan } from "./difficulty.ts";
import { hasFlag, setFlag } from "./flags.ts";

/** Rule 120: the midpoint is day 4's new lead. */
export const MIDPOINT_DAY = 4;
/** Rule 118: a soured lead is open for 2 days. */
const SOURED_DAYS = 2;
/** Rule 121: 2 elite leads an act on Regular (Hard's 3 is economy.hard.elites). */
const REGULAR_ELITES = 2;
/** Rule 121: the first elite arrives by day 5 (day 4's lead is the midpoint). */
const FIRST_ELITE_DAYS = [2, 3, 5] as const;
/** Rule 121: the second on days 6 to 9. */
const SECOND_ELITE_DAYS = [6, 7, 8, 9] as const;
/** Days with a new lead after the opening board (rule 114). */
const ARRIVAL_DAYS = [3, 4, 5, 6, 7, 8, 9, 10] as const;

// ---------------------------------------------------------------------------
// Hints (rules 113, 147)

/**
 * Rule 113: the symbol named by the most steps (a Defeat step counts as boot,
 * a Survive step and the optional step count as nothing); ties go to the
 * symbol named earliest along the case, then rule 1's order. A step counts a
 * symbol once, even when its Defeat way and its symbol way both name boot.
 * A case whose steps name no symbol at all (only Survive steps) shows boot.
 */
export function hintSymbol(def: CaseDef): Sym {
  const count: Record<Sym, number> = { boot: 0, lens: 0, lips: 0, key: 0, book: 0 };
  const first: Record<Sym, number> = { boot: -1, lens: -1, lips: -1, key: -1, book: -1 };
  def.steps.forEach((step, i) => {
    const named = new Set<Sym>();
    for (const goal of step.goals) {
      if (goal.goal === "defeat") named.add("boot");
      if (goal.goal === "symbols") for (const s of goal.accepts) named.add(s);
    }
    for (const s of named) {
      count[s] += 1;
      if (first[s] === -1) first[s] = i;
    }
  });
  let best: Sym = SYMBOLS[0];
  for (const s of SYMBOLS) {
    if (count[s] === 0) continue;
    const better = count[best] === 0 || count[s] > count[best] || (count[s] === count[best] && first[s] < first[best]);
    if (better) best = s;
  }
  return best;
}

/** One hint symbol per route (rule 147). */
export function leadHints(game: Game, lead: LeadDef): Sym[] {
  return routeCases(lead).map((c) => hintSymbol(caseDef(game.content, c)));
}

// ---------------------------------------------------------------------------
// The act's leads

export function actDef(game: Game, run: RunState): ActDef {
  const act = game.content.acts.find((a) => a.act === run.act);
  if (act === undefined) throw new Error(`no act ${run.act}`);
  return act;
}

/** The elite leads this act offers, in order (rules 121, 132). */
export function actElites(game: Game, run: RunState): readonly LeadId[] {
  const wanted = run.difficulty === "hard" ? game.content.economy.hard.elites : REGULAR_ELITES;
  return actDef(game, run).elites.slice(0, wanted);
}

/**
 * The day each of the act's elite leads arrives, rolled with
 * rngKeys.eliteDays(act): the first by day 5, the second on days 6 to 9 (rule
 * 121), and Hard's third on any other arrival day but the midpoint's.
 */
export function eliteDays(game: Game, run: RunState): number[] {
  const key = rngKeys.eliteDays(run.act);
  const days: number[] = [];
  actElites(game, run).forEach((_, i) => {
    const window: readonly number[] =
      i === 0 ? FIRST_ELITE_DAYS : i === 1 ? SECOND_ELITE_DAYS : ARRIVAL_DAYS.filter((d) => d !== MIDPOINT_DAY && !days.includes(d));
    days.push(window[rollBelow(run.seed, key, i, window.length)]!);
  });
  return days;
}

export function isMidpoint(game: Game, run: RunState, lead: LeadId): boolean {
  return actDef(game, run).midpoint === lead;
}

/** Rule 132: on Hard the act's first elite never goes cold and must be followed by day 10. */
export function isForcedElite(game: Game, run: RunState, lead: LeadId): boolean {
  return run.difficulty === "hard" && actDef(game, run).elites[0] === lead;
}

/** Rules 120 and 132: leads that never go cold. */
function neverCold(game: Game, run: RunState, lead: LeadId): boolean {
  return isMidpoint(game, run, lead) || isForcedElite(game, run, lead);
}

/** The cases a lead's routes lead to: one, or two for a split lead. */
function routeCases(lead: LeadDef): CaseId[] {
  return lead.target.kind === "case" ? [lead.target.case] : lead.target.routes.map((r) => r.case);
}

/** Rule 122: a non-street case already closed cannot be played again. */
export function caseIsPlayable(game: Game, run: RunState, c: CaseId): boolean {
  return caseDef(game.content, c).street || !run.closed.includes(c);
}

// ---------------------------------------------------------------------------
// Arrivals and going cold (rules 114-118, 120-121, 132, 149)

/** The last day a lead arriving on `day` is open: its lifespan (rule 131), or the day it must be followed by (rules 120, 132). */
function lastDayOf(game: Game, run: RunState, lead: LeadDef, day: number): number {
  if (isMidpoint(game, run, lead.id)) return game.content.economy.daysPerAct - 1;
  if (isForcedElite(game, run, lead.id)) return game.content.economy.hard.firstEliteBy;
  return day + leadLifespan(game, run, lead) - 1;
}

function addLead(sim: Sim, open: OpenLead): void {
  sim.state.run.leads.push(open);
  sim.log.emit({ e: "leadArrived", lead: open.lead, lastDay: open.lastDay, soured: open.soured });
}

function offer(sim: Sim, lead: LeadDef, lastDay: number): void {
  const run = sim.state.run;
  if (!run.offered.includes(lead.id)) run.offered.push(lead.id);
  addLead(sim, { lead: lead.id, lastDay, soured: false });
}

/**
 * Rule 118: the lead leaves the board and does what it showed. A soured lead
 * has no harder version left, so it vanishes; so does a souring lead when the
 * act is over (`canSour` false).
 */
export function goCold(sim: Sim, open: OpenLead, canSour: boolean): void {
  const { game, state } = sim;
  const run = state.run;
  const at = run.leads.indexOf(open);
  if (at === -1) throw new Error(`lead ${open.lead} is not open`);
  run.leads.splice(at, 1);
  const cold = leadDef(game.content, open.lead).cold;
  const sours = cold.cold === "sour" && !open.soured && canSour;
  const why = cold.cold === "consequence" ? "consequence" : sours ? "sour" : "vanish";
  sim.log.emit({ e: "leadGone", lead: open.lead, title: leadDef(game.content, open.lead).title, why });
  if (cold.cold === "consequence") setFlag(sim, cold.flag);
  if (sours) addLead(sim, { lead: open.lead, lastDay: run.day + daysOpen(game, run, SOURED_DAYS) - 1, soured: true });
}

/**
 * V32: a lead's lifespan is read live, so a relic that changes it (Wanted
 * Poster) changes the leads already open. `change` gives the relic; each open
 * lead whose last day came from its lifespan (not the midpoint's or a forced
 * elite's deadline, nor a soured lead's 2 days) moves by the difference.
 */
export function shiftOpenLeads(sim: Sim, change: () => void): void {
  const { game, state } = sim;
  const run = state.run;
  const before = run.leads.map((open) => leadLifespan(game, run, leadDef(game.content, open.lead)));
  change();
  run.leads.forEach((open, i) => {
    if (open.soured || neverCold(game, run, open.lead)) return;
    open.lastDay += leadLifespan(game, run, leadDef(game.content, open.lead)) - before[i]!;
  });
}

/** Rule 115's first half and 118: leads whose last day has passed leave and vanish, sour (a new soured lead open 2 days) or set their consequence flag. */
export function leadsGoCold(sim: Sim): void {
  const { game, state } = sim;
  const run = state.run;
  const expired = run.leads.filter((l) => l.lastDay < run.day && !neverCold(game, run, l.lead));
  for (const open of expired) goCold(sim, open, true);
}

/**
 * Rule 149: a lead from the act's pool not yet offered (and whose case can
 * still be played, rule 122), else a street lead not already on the board.
 * `roll(bound)` is the keyed roll. Null when nothing is left.
 */
function drawLead(game: Game, run: RunState, roll: (bound: number) => number): LeadDef | null {
  const act = actDef(game, run);
  const pool = act.pool
    .filter((id) => !run.offered.includes(id))
    .map((id) => leadDef(game.content, id))
    .filter((l) => routeCases(l).some((c) => caseIsPlayable(game, run, c)));
  if (pool.length > 0) return pool[roll(pool.length)]!;
  const street = act.street.filter((id) => !run.leads.some((l) => l.lead === id));
  if (street.length === 0) return null;
  return leadDef(game.content, street[roll(street.length)]!);
}

/** Rules 116 and 117: follow-ups do not count toward the cap of 4. */
export function capped(game: Game, run: RunState): OpenLead[] {
  return run.leads.filter((open) => leadDef(game.content, open.lead).kind !== "followUp");
}

/**
 * Rule 116: of the leads the cap counts, the one with the earliest last day,
 * the older one on a tie, never the midpoint nor Hard's first elite (rule 132,
 * it never goes cold). At most two leads are exempt, so a full board always
 * has one to push out.
 */
function evictee(game: Game, run: RunState): OpenLead {
  let out: OpenLead | null = null;
  for (const open of capped(game, run)) {
    if (neverCold(game, run, open.lead)) continue;
    if (out === null || open.lastDay < out.lastDay) out = open;
  }
  if (out === null) throw new Error("unreachable: a full board with no lead to push out");
  return out;
}

/**
 * Rule 115's second half: the day's new lead (rules 114, 116, 120, 121, 132,
 * 149), rolled with rngKeys.lead(act, day). On a board of 4 leads that are not
 * follow-ups, one is pushed out first, and it vanishes (rule 116).
 */
export function newLeadArrives(sim: Sim): void {
  const { game, state } = sim;
  const run = state.run;
  const day = run.day;
  const act = actDef(game, run);
  let lead: LeadDef | null;
  if (day === MIDPOINT_DAY) lead = leadDef(game.content, act.midpoint);
  else {
    const elite = eliteDays(game, run).indexOf(day);
    lead =
      elite !== -1
        ? leadDef(game.content, actElites(game, run)[elite]!)
        : drawLead(game, run, (bound) => rollIndex(run, rngKeys.lead(run.act, day), bound));
  }
  if (lead === null) return;
  if (capped(game, run).length >= game.content.economy.leadCap) {
    const out = evictee(game, run);
    run.leads.splice(run.leads.indexOf(out), 1);
    sim.log.emit({ e: "leadGone", lead: out.lead, title: leadDef(game.content, out.lead).title, why: "pushedOut" });
  }
  offer(sim, lead, lastDayOf(game, run, lead, day));
}

/** Day 2's three leads (rule 114): an elite whose day is 2, then leads drawn by rule 149 with rngKeys.openingLeads(act). */
export function openingLeads(sim: Sim): void {
  const { game, state } = sim;
  const run = state.run;
  const day = run.day;
  const elites = actElites(game, run);
  let added = 0;
  const add = (lead: LeadDef) => {
    offer(sim, lead, lastDayOf(game, run, lead, day));
    added += 1;
  };
  eliteDays(game, run).forEach((d, i) => {
    if (d === day) add(leadDef(game.content, elites[i]!));
  });
  const key = rngKeys.openingLeads(run.act);
  for (let n = 0; added < game.content.economy.leadsOnDay2; n++) {
    const lead = drawLead(game, run, (bound) => rollBelow(run.seed, key, n, bound));
    if (lead === null) break;
    add(lead);
  }
}

/**
 * Rule 117: follow-ups join regardless of the cap, open for their full
 * lifespan. They join after the day's one action, so their lifespan counts
 * from the next day.
 */
export function addFollowUps(sim: Sim, leads: readonly LeadId[]): void {
  const { game, state } = sim;
  const run = state.run;
  for (const id of leads) offer(sim, leadDef(game.content, id), run.day + leadLifespan(game, run, leadDef(game.content, id)));
}

/**
 * Rule 122: a lead none of whose routes can still be played (its case closed
 * through another lead) leaves the board as its case closes, instead of
 * staying open with no way to follow it.
 */
export function dropClosedLeads(sim: Sim): void {
  const { game, state } = sim;
  const run = state.run;
  for (const open of [...run.leads]) {
    if (routeCases(leadDef(game.content, open.lead)).some((c) => caseIsPlayable(game, run, c))) continue;
    run.leads.splice(run.leads.indexOf(open), 1);
    sim.log.emit({ e: "leadGone", lead: open.lead, title: leadDef(game.content, open.lead).title, why: "closedRoute" });
  }
}

/** Rule 119: removes the lead (the other route closes) and starts the route's case, soured if the lead is. */
export function followLead(sim: Sim, lead: LeadId, route: 0 | 1 | null): void {
  const { game, state } = sim;
  const run = state.run;
  const open = run.leads.find((l) => l.lead === lead);
  if (open === undefined) throw new Error(`lead ${lead} is not open`);
  const target = routeCase(leadDef(game.content, lead), route);
  run.leads.splice(run.leads.indexOf(open), 1);
  sim.log.emit({ e: "leadGone", lead, title: leadDef(game.content, lead).title, why: "followed" });
  playCase(sim, target, open.soured);
}

/** Starts a case from the board: a street case is keyed by act and day (rule 122). */
export function playCase(sim: Sim, c: CaseId, soured: boolean): void {
  const run = sim.state.run;
  const street = caseDef(sim.game.content, c).street ? { act: run.act, day: run.day } : null;
  startEncounter(sim, { caseId: c, soured, street });
}

/** The case a route leads to. */
export function routeCase(lead: LeadDef, route: 0 | 1 | null): CaseId {
  if (lead.target.kind === "case") {
    if (route !== null) throw new Error(`lead ${lead.id} has no routes`);
    return lead.target.case;
  }
  if (route === null) throw new Error(`split lead ${lead.id} needs a route`);
  return lead.target.routes[route].case;
}

// ---------------------------------------------------------------------------
// What the board shows (rule 112)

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

/** Rules 100, 118: what a case of this tier pays; a soured lead pays no card. */
export function rewardText(game: Game, tier: CaseTier, soured: boolean): string {
  const gold = `${game.content.economy.gold[tier]} gold`;
  const parts = tier === "normal" ? [gold] : [gold, "a relic"];
  if (!soured) parts.push("a card");
  return parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]!}`;
}

export function leadInfo(game: Game, run: RunState, open: OpenLead): LeadInfo {
  const def = leadDef(game.content, open.lead);
  const cases = routeCases(def).map((c) => caseDef(game.content, c));
  const rewards = [...new Set(cases.map((c) => rewardText(game, c.tier, open.soured)))];
  const cold = neverCold(game, run, def.id)
    ? "never goes cold"
    : open.soured || def.cold.cold === "vanish"
      ? "vanishes"
      : def.cold.cold === "sour"
        ? "sours"
        : def.cold.says;
  return {
    hints: cases.map(hintSymbol),
    // The last day of the act is the boss's (rule 106), so no lead can be followed after the day before it.
    lastDay: Math.min(open.lastDay, game.content.economy.daysPerAct - 1),
    reward: rewards.join(" or "),
    cold,
    redPencil: cases.some((c) => c.tier === "elite"),
    flagsShown: def.reads.filter((f) => hasFlag(run, f)),
  };
}
