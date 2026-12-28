// Leads (rules 112-122, 147-149). Unit: run layer (U5).

import type { CaseId, FavorId, FlagId, JobId, LeadId, RelicId } from "../ids.ts";
import type { ActDef, ActNo, CaseDef, CaseTier, ColdOutcome, Content, Gold, GoldRange, LeadDef, PayWay, StopPay, WayMark } from "../content.ts";
import { dealRule, goldRange } from "../content.ts";
import { SYMBOLS } from "../symbols.ts";
import type { Sym } from "../symbols.ts";
import type { Game, Sim } from "../rules.ts";
import type { DealtJob, OpenLead, RunState } from "../state.ts";
import type { RngKey } from "../rng-keys.ts";
import { rngKeys } from "../rng-keys.ts";
import { drawFrom, rollBelow, rollFrom } from "../rng.ts";
import { cardDef, caseDef, leadDef } from "../engine/lookup.ts";
import { startEncounter } from "../engine/encounter.ts";
import { favorCard, favorDef } from "../engine/favors.ts";
import { caseEffects, caseSlots, caseSteps, enemiesOfCase, opsIn } from "../query.ts";
import type { OfferSlot } from "./economy.ts";
import { changedBy, economyValue, goldMid, offDutyBar, offerSlots, paidGold, wayGold } from "./economy.ts";
import { leadDays, leadLifespan } from "./difficulty.ts";
import { hasFlag, setFlag } from "./flags.ts";
import { OPENINGS, dealtAct, midpointsOf } from "./deal.ts";
import { dealJob, hasOwnKind, jobDef, takeJob, waysOf } from "./jobs.ts";
import { gainGold } from "./rewards.ts";
import { grantText } from "../ops/reward.ts";
import { relicWord, sumSaid, wordsOf } from "../text/words.ts";
import { article } from "../text/grammar.ts";
import { cardTextAt } from "../text/render.ts";

/** Rule 120: the midpoint is day 4's new lead. */
export const MIDPOINT_DAY = 4;
/** Rule 118: a soured lead is open for 2 days. */
const SOURED_DAYS = 2;
/** Rule 114: the act's first board day, which brings its opening leads: day 1 where the act opens on its board (rule 107), else day 2. */
export function openingDay(game: Game, run: RunState): 1 | 2 {
  return actDef(game, run).opensOn === undefined ? 2 : 1;
}
/** Rule 121: 2 elite leads an act on Regular (Hard's 3 is economy.hard.elites). */
const REGULAR_ELITES = 2;
/** Rule 121: the first elite arrives by day 5 (day 4's lead is the midpoint). */
const FIRST_ELITE_BY = 5;
/** Rule 121: the second on days 6 to 9. */
const SECOND_ELITE_DAYS = { from: 6, to: 9 } as const;

/**
 * Rule 114: the days a lead joins the board, from the game's calendar: day 2's opening leads, then one new lead on each of
 * days 3 to the act's last day but two (days 3 to 10 of a twelve-day act). Rule 121's elite days are drawn from these
 * alone: a window of fixed days rolled day 5 in a six-day act, where no lead arrives on day 5, and a third of Hard's acts
 * lost their elite (T5 r1 finding F3).
 */
function joinDays(game: Game): number[] {
  const out = [2];
  for (let d = 3; d <= game.content.economy.daysPerAct - 2; d++) out.push(d);
  return out;
}

// ---------------------------------------------------------------------------
// Hints (rules 113, 147)

/**
 * Rule 113: the symbol named by the most steps (a Defeat step counts as boot,
 * the optional step as nothing); ties go to a symbol a step asks for over
 * the boot of a Defeat step, then to the symbol named earliest along the
 * case, then rule 1's order. A step counts a symbol once, even when its
 * Defeat way and its symbol way both name boot. Boot for a case that names none (`caseHint` says so).
 */
export function hintSymbol(def: CaseDef): Sym {
  return caseHint(def) ?? SYMBOLS[0];
}

/**
 * Rule 113's hint, or null for a case whose steps name no symbol (a game with no steps): such a lead shows no hint. It
 * read "boot" on every lead of a game whose cases have no steps (T5 r1 finding F8).
 */
export function caseHint(def: CaseDef): Sym | null {
  const count: Record<Sym, number> = { boot: 0, lens: 0, lips: 0, key: 0, book: 0 };
  const first: Record<Sym, number> = { boot: -1, lens: -1, lips: -1, key: -1, book: -1 };
  const asked = new Set<Sym>();
  caseSteps(def).forEach((step, i) => {
    const named = new Set<Sym>();
    for (const goal of step.goals) {
      if (goal.goal === "defeat" || goal.goal === "deed") named.add("boot");
      if (goal.goal === "symbols") for (const s of goal.accepts) asked.add(s), named.add(s);
    }
    for (const s of named) {
      count[s] += 1;
      if (first[s] === -1) first[s] = i;
    }
  });
  let best: Sym = SYMBOLS[0];
  for (const s of SYMBOLS) {
    if (count[s] === 0) continue;
    const tie = asked.has(s) === asked.has(best) ? first[s] < first[best] : asked.has(s);
    const better = count[best] === 0 || count[s] > count[best] || (count[s] === count[best] && tie);
    if (better) best = s;
  }
  return count[best] === 0 ? null : best;
}

/** One hint symbol per route (rule 147); none when a route's case names no symbol. */
export function leadHints(game: Game, lead: LeadDef): Sym[] {
  return hintsOf(routeCases(lead).map((c) => caseDef(game.content, c)));
}

function hintsOf(cases: readonly CaseDef[]): Sym[] {
  const hints = cases.map(caseHint);
  return hints.every((h): h is Sym => h !== null) ? hints : [];
}

// ---------------------------------------------------------------------------
// The act's leads

/** The run's act as the run was dealt it (deal.ts). */
export function actDef(game: Game, run: Pick<RunState, "act" | "deal">): ActDef {
  const act = game.content.acts.find((a) => a.act === run.act);
  if (act === undefined) throw new Error(`no act ${run.act}`);
  return dealtAct(act, run);
}

/** The elite leads this act offers, in order (rules 121, 132), as the run was dealt them. */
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
  // Every day a lead joins but the midpoint's; a twelve-day act's windows are the rule's own ([2, 3, 5] and [6, 9]).
  const free = joinDays(game).filter((d) => d !== MIDPOINT_DAY);
  actElites(game, run).forEach((_, i) => {
    const open = free.filter((d) => !days.includes(d));
    const want = i === 0 ? open.filter((d) => d <= FIRST_ELITE_BY) : i === 1 ? open.filter((d) => d >= SECOND_ELITE_DAYS.from && d <= SECOND_ELITE_DAYS.to) : open.filter((d) => d !== 2);
    // A short act may hold no day of the rule's window: the elite then takes any free day that is left, or none.
    const window = want.length > 0 ? want : open;
    days.push(window.length === 0 ? 0 : window[rollBelow(run.seed, key, i, window.length)]!);
  });
  return days;
}

/**
 * The act's last day a lead can be followed: daysPerAct - 1, or daysPerAct - 2 in an act with a late case (rules 107,
 * 120, 132): the day before the boss's, or before the late case's.
 */
export function lastFreeDay(game: Game, run: RunState): number {
  const days = game.content.economy.daysPerAct;
  return actDef(game, run).lateCase === undefined ? days - 1 : days - 2;
}

/**
 * Rule 132: the day by which Hard's first elite must be followed: `hard.firstEliteBy`, as many days earlier as the act's
 * late case takes from it, and never later than the day before the midpoint must be (rule 120, lastFreeDay), since a day
 * takes one lead. With both due on one day the elite was forced and the midpoint dropped unfought (T5 r1, ask
 * T5-must-follow).
 */
export function firstEliteBy(game: Game, run: RunState): number {
  const last = lastFreeDay(game, run);
  return Math.min(game.content.economy.hard.firstEliteBy - (game.content.economy.daysPerAct - 1 - last), last - 1);
}

/** A lead of the act's that has to be followed (rules 120, 132), from the day it is on the board to the day it is due. */
export type OwedLead = { readonly lead: LeadId; readonly from: number; readonly by: number };

/** The leads still to be followed whatever else is, the soonest due first: Hard's first elite and the midpoint, on the board or still to arrive. */
export function owedLeads(game: Game, run: RunState): readonly OwedLead[] {
  const out: OwedLead[] = [];
  const owe = (lead: LeadId, arrives: number, by: number): void => {
    if (!canCome(game, run, lead)) return;
    if (run.leads.some((l) => l.lead === lead)) out.push({ lead, from: run.day, by });
    else if (!run.offered.includes(lead) && arrives > run.day) out.push({ lead, from: arrives, by });
  };
  const elite = run.difficulty === "hard" ? actElites(game, run)[0] : undefined;
  if (elite !== undefined) owe(elite, eliteDays(game, run)[0]!, firstEliteBy(game, run));
  owe(actDef(game, run).midpoint, MIDPOINT_DAY, lastFreeDay(game, run));
  return out;
}

/** The last day from `from` to `to` that no owed lead takes, so any other lead can be followed on it; null when they take them all. */
function lastOpenTo(game: Game, run: RunState, from: number, to: number): number | null {
  const taken = owedLeads(game, run).map((o) => Math.max(o.by, run.day));
  for (let day = Math.min(to, lastFreeDay(game, run)); day >= from; day--) if (!taken.includes(day)) return day;
  return null;
}

export function isMidpoint(game: Game, run: RunState, lead: LeadId): boolean {
  return actDef(game, run).midpoint === lead;
}

/** Rule 132: on Hard the act's first elite never goes cold and must be followed by firstEliteBy. */
export function isForcedElite(game: Game, run: RunState, lead: LeadId): boolean {
  return run.difficulty === "hard" && actElites(game, run)[0] === lead;
}

/** Rules 120 and 132: leads that never go cold. */
function neverCold(game: Game, run: RunState, lead: LeadId): boolean {
  return isMidpoint(game, run, lead) || isForcedElite(game, run, lead);
}

/** The hot tip's rule: its gold when no elite is left for it. */
export const TIP_GOLD = 15;

/**
 * The hot tip's rule (story v2 BUILD R7; story v3 10.3): the act's next elite lead that has not arrived (the soonest by
 * its rolled day, rule 121), other than Hard's first (rule 132), whose case can still be played; null when none is left,
 * or when it could not be followed tomorrow, its one day (the boss's or the late case's, rules 107 and 108, or one an
 * owed lead takes), so the tip pays its gold instead.
 */
export function tipLead(game: Game, run: RunState): LeadId | null {
  if (lastOpenTo(game, run, run.day + 1, run.day + 1) === null) return null;
  const days = eliteDays(game, run);
  const left = actElites(game, run)
    .map((lead, i) => ({ lead, day: days[i]! }))
    .filter(({ lead }) => !run.offered.includes(lead) && run.tip !== lead && !isForcedElite(game, run, lead))
    .filter(({ lead }) => canCome(game, run, lead));
  left.sort((a, b) => a.day - b.day);
  return left[0]?.lead ?? null;
}

/**
 * What a tip's step pays as the fight stands: the elite its fill noted (until the case closes), else the elite a fill
 * would note now, else null for its gold. Regression (Her Mark 4a's look, finding 5): read through tipLead alone, a fill
 * that took the act's last elite turned the step's mark and words to "15 gold" while the elite came the next day.
 */
export function tipPays(game: Game, run: RunState): LeadId | null {
  return run.tip ?? tipLead(game, run);
}

/** The cases a lead's routes lead to: one, or two for a split lead. */
function routeCases(lead: LeadDef): CaseId[] {
  return lead.target.kind === "case" ? [lead.target.case] : lead.target.routes.map((r) => r.case);
}

/**
 * Rules 118 and 122: a non-street case cannot be played once it has closed,
 * nor once a lead to it has gone cold with its consequence (that flag set):
 * the chance the lead offered is gone.
 */
export function caseIsPlayable(game: Game, run: RunState, c: CaseId): boolean {
  if (caseDef(game.content, c).street) return true;
  if (run.closed.includes(c)) return false;
  return !consequenceLeads(game.content.leads).some((l) => l.cold.cold === "consequence" && hasFlag(run, l.cold.flag) && routeCases(l).includes(c));
}

/**
 * Whether a lead is any use on the board: one of its cases can still be played. A case can close with no lead of its own
 * followed (a caller's fight, which takes no day), so every place that deals a lead asks this first, the fixed places too
 * (an elite's rolled day, the midpoint, an opening, a follow-up, the hot tip). Regression (2026-12-22): The Other Mr.
 * Sloane, beaten on day 3 from the office, was dealt again on day 10 as the act's elite, with no way to follow him.
 */
function canCome(game: Game, run: RunState, lead: LeadId): boolean {
  return routeCases(leadDef(game.content, lead)).some((c) => caseIsPlayable(game, run, c));
}

/** The leads whose going cold has a consequence, in content order, read once a content (the hot tip asks at every search leaf). */
const consequences = new WeakMap<Content["leads"], readonly LeadDef[]>();
function consequenceLeads(leads: Content["leads"]): readonly LeadDef[] {
  let out = consequences.get(leads);
  if (out === undefined) consequences.set(leads, (out = Object.values(leads).filter((l) => l.cold.cold === "consequence")));
  return out;
}

/**
 * Rule 122: a street case is fresh unless it tells one event (`once`) and has been told: closed, or offered on the board
 * (a lead to it that went cold unplayed). A once case told comes back only when no fresh street case is left to offer
 * or walk (`fresh`). The 4d look: "“The Dead Cart” goes cold and is gone. New lead: The Dead Cart", the same widow the
 * same morning, where only a closed once case was kept off.
 */
export function freshStreet(game: Game, run: RunState, c: CaseId): boolean {
  const def = caseDef(game.content, c);
  if (def.once !== true) return true;
  return !run.closed.includes(c) && !run.offered.some((id) => routeCases(leadDef(game.content, id)).includes(c));
}

/** Rule 122: the street leads or cases whose case is fresh, or all of them when none is. */
export function fresh<T>(all: readonly T[], isFresh: (x: T) => boolean): readonly T[] {
  const out = all.filter(isFresh);
  return out.length > 0 ? out : all;
}

/** Every flag a case reads (rules 105, 139, 141): Scene and enemy swaps, enemies there only with a flag, start progress, and `if` conditions. */
function caseReads(game: Game, def: CaseDef): Set<FlagId> {
  const content = game.content;
  const out = new Set<FlagId>();
  const enemies = [...enemiesOfCase(content, def)].map((id) => content.enemies[id]!);
  for (const p of [def.scene.pattern, ...enemies.map((e) => e.pattern)]) for (const s of p?.swaps ?? []) if (s.when.swap === "flag") out.add(s.when.flag);
  for (const slot of caseSlots(def)) if (slot.ifFlag !== undefined) out.add(slot.ifFlag);
  for (const s of caseSteps(def)) {
    for (const sp of s.startProgress) out.add(sp.flag);
    for (const from of s.startFrom ?? []) if ("flags" in from) for (const f of from.flags) out.add(f);
  }
  const conditions = [
    ...[...caseEffects(def), ...enemies.flatMap((e) => [...e.pattern.actions.map((a) => a.effect), ...e.triggers.map((t) => t.effect)])].flatMap((e) =>
      opsIn(e).flatMap((op) => (op.op === "if" ? [op.cond] : [])),
    ),
    ...enemies.flatMap((e) => e.triggers.flatMap((t) => (t.when === null ? [] : [t.when]))),
  ];
  for (const c of conditions) if (c.cond === "flag") out.add(c.flag);
  return out;
}

/**
 * Rule 118: whether a case still to come reads the flag if it is set on
 * `day`, so a consequence setting it then changes something: a playable case
 * of this act if that day is a board day, this act's late case if that day is
 * not past it (rule 107), this act's boss if that day is not past it, or
 * anything in a later act. A boss reads its variants' flags and its cases'
 * flags.
 */
function flagStillRead(game: Game, run: RunState, flag: FlagId, day: number): boolean {
  return flagReaders(game, run, flag, day).length > 0;
}

/** The cases still to come that read the flag if it is set on `day` (flagStillRead's), this act's first, a boss's after. */
function flagReaders(game: Game, run: RunState, flag: FlagId, day: number): CaseDef[] {
  const content = game.content;
  const lastDay = content.economy.daysPerAct;
  const late = actDef(game, run).lateCase;
  // A midpoint or an opening the run was not dealt never comes, in this act or a later one.
  const never = new Set(content.acts.flatMap((a) => { const of = dealtAct(a, run); return [...midpointsOf(a), ...(a.opensOn ?? [])].filter((l) => l !== of.midpoint && of.opensOn?.includes(l) !== true); }).flatMap((l) => routeCases(leadDef(content, l))));
  // This act's cases a lead can still reach (a board day), or its late case on its own day or before.
  const ahead = (c: CaseDef): boolean => (day <= lastFreeDay(game, run) || (c.id === late && day < lastDay)) && caseIsPlayable(game, run, c.id);
  const out: CaseDef[] = Object.values(content.cases).filter((c) => c.tier !== "boss" && !never.has(c.id) && (c.act > run.act || (c.act === run.act && ahead(c))) && caseReads(game, c).has(flag));
  for (const act of content.acts.map((a) => dealtAct(a, run))) {
    const bossAhead = act.act > run.act || (act.act === run.act && day <= lastDay);
    if (!bossAhead) continue;
    const bossCases = [...act.boss.variants.map((v) => v.case), act.boss.fallback];
    for (const v of act.boss.variants) if (v.when.some((c) => c.cond === "flag" && c.flag === flag)) out.push(caseDef(content, v.case));
    for (const c of bossCases) if (caseReads(game, caseDef(content, c)).has(flag)) out.push(caseDef(content, c));
  }
  return [...new Set(out)];
}

/**
 * Rule 118's consequence as the board shows it. A consequence's line names its nearest reader, this act's (run-whole.md
 * 2.2, 2026-12-06: A1-7's says the midpoint gains a Goon); once only a later act's case reads the flag, the board says
 * the flag's own meaning instead (rule 105), so the words never name a case that is past.
 */
function consequenceCold(game: Game, run: RunState, cold: Extract<ColdOutcome, { cold: "consequence" }>, day: number, own: readonly CaseDef[]): LeadCold {
  const readers = flagReaders(game, run, cold.flag, day).filter((c) => !own.includes(c));
  const here = readers.some((c) => c.act === run.act);
  return { cold: "consequence", says: here ? cold.says : (game.content.flags[cold.flag]?.meaning ?? cold.says), cases: readers.map((c) => c.name) };
}

// ---------------------------------------------------------------------------
// Arrivals and going cold (rules 114-118, 120-121, 132, 149)

/** The last day a lead arriving on `day` is open: its lifespan (rule 131), or the day it must be followed by (rules 120, 132). */
function lastDayOf(game: Game, run: RunState, lead: LeadDef, day: number): number {
  if (isMidpoint(game, run, lead.id)) return lastFreeDay(game, run);
  if (isForcedElite(game, run, lead.id)) return firstEliteBy(game, run);
  return day + leadLifespan(game, run, lead) - 1;
}

/**
 * Rules 107, 108 and 112: a lead can be followed on days 2 to the act's last
 * free day only (11, or 10 in an act with a late case), so the last day it is
 * open is never later than that. A lifespan that runs past it ends there, and
 * the lead goes cold as the next day starts (rule 115), with its line.
 */
export function lastOpenDay(game: Game, run: RunState, day: number): number {
  return Math.min(day, lastFreeDay(game, run));
}

/** Puts a lead on the board, its last day capped by lastOpenDay, the one day the arrival, the board and going cold all read. */
function addLead(sim: Sim, open: OpenLead): void {
  const placed = { ...open, lastDay: lastOpenDay(sim.game, sim.state.run, open.lastDay) };
  sim.state.run.leads.push(placed);
  sim.log.emit({ e: "leadArrived", lead: placed.lead, lastDay: placed.lastDay, soured: placed.soured });
}

function offer(sim: Sim, lead: LeadDef, lastDay: number, from = sim.state.run.day): void {
  const run = sim.state.run;
  if (!run.offered.includes(lead.id)) run.offered.push(lead.id);
  // The kind of lead it comes as, which may say itself how long it is open.
  const job = dealJob(sim.game, run, lead.id, from);
  const days = job === undefined ? undefined : jobDef(sim.game, job.id).days;
  addLead(sim, { lead: lead.id, lastDay: days === undefined ? lastDay : from + leadDays(sim.game, run, days) - 1, soured: false, ...(job === undefined ? {} : { job }) });
}

/** What a lead going cold now does (rules 118, 158), and so what the board shows it will do. */
type ColdAction = "vanish" | "sour" | "consequence";

/**
 * Rules 118 and 158: a soured lead has no harder version left, and one that
 * would sour with no day left to be followed (the boss's day, the late case's,
 * or one an owed lead takes) vanishes too, as does a consequence
 * whose flag nothing still to come reads.
 */
function coldAction(game: Game, run: RunState, open: OpenLead, coldDay: number): ColdAction {
  // The hot tip: its elite had its one day (story v3 10.3: "let go, that elite is lost for the act").
  if (open.tip === true) return "vanish";
  const cold = leadDef(game.content, open.lead).cold;
  if (cold.cold === "sour") return !open.soured && lastOpenTo(game, run, coldDay, coldDay + leadDays(game, run, SOURED_DAYS) - 1) !== null ? "sour" : "vanish";
  if (cold.cold === "consequence") return flagStillRead(game, run, cold.flag, coldDay) ? "consequence" : "vanish";
  return "vanish";
}

/** Rule 118: the lead leaves the board and does what it showed. */
export function goCold(sim: Sim, open: OpenLead): void {
  const { game, state } = sim;
  const run = state.run;
  const at = run.leads.indexOf(open);
  if (at === -1) throw new Error(`lead ${open.lead} is not open`);
  const def = leadDef(game.content, open.lead);
  const why = coldAction(game, run, open, run.day);
  run.leads.splice(at, 1);
  sim.log.emit({ e: "leadGone", lead: open.lead, title: def.title, why });
  if (why === "consequence" && def.cold.cold === "consequence") setFlag(sim, def.cold.flag);
  if (why === "sour") addLead(sim, { lead: open.lead, lastDay: run.day + leadDays(game, run, SOURED_DAYS) - 1, soured: true, ...(open.job === undefined ? {} : { job: open.job }) });
}

/** The days an open lead is open for: its lifespan, or a soured lead's 2 (rule 118), after relics (V32) and Hard (rule 131). */
function openDays(game: Game, run: RunState, open: OpenLead): number {
  if (open.soured) return leadDays(game, run, SOURED_DAYS);
  const days = open.job === undefined ? undefined : jobDef(game, open.job.id).days;
  return days === undefined ? leadLifespan(game, run, leadDef(game.content, open.lead)) : leadDays(game, run, days);
}

/**
 * V32: a lead's lifespan is read live, so a relic that changes it (Wanted
 * Poster) changes the leads already open, soured ones included. `change` gives
 * the relic; each open lead whose last day came from its lifespan (not the
 * midpoint's or a forced elite's deadline, nor the hot tip's one day) moves by
 * the difference.
 */
export function shiftOpenLeads(sim: Sim, change: () => void): void {
  const { game, state } = sim;
  const run = state.run;
  const before = run.leads.map((open) => openDays(game, run, open));
  change();
  run.leads.forEach((open, i) => {
    // The hot tip's elite is open its one day whatever its lifespan.
    if (neverCold(game, run, open.lead) || open.tip === true) return;
    open.lastDay = lastOpenDay(game, run, open.lastDay + openDays(game, run, open) - before[i]!);
  });
}

/**
 * Rule 115's first half and 118: leads whose last day has passed leave and
 * vanish, sour (a new soured lead open 2 days) or set their consequence flag;
 * a lead whose case a consequence has taken then leaves too (rule 122).
 */
export function leadsGoCold(sim: Sim): void {
  const { game, state } = sim;
  const run = state.run;
  const expired = run.leads.filter((l) => l.lastDay < run.day && !neverCold(game, run, l.lead));
  for (const open of expired) goCold(sim, open);
  dropClosedLeads(sim);
}

/**
 * Rule 149: a lead from the act's pool not yet offered (and whose case can
 * still be played, rule 122), else a street lead not already on the board
 * whose case can still be played (a fresh one while one is left, rule 122).
 * A pool lead whose case is already on the board, under another of its texts,
 * is not drawn: the day's lead is a street lead in its place (act1-rulings
 * item 18: two texts of one case shared the board on a fifth of days, and the
 * act's ten pool texts for five cases left the street cases almost never
 * offered). `draw` is the keyed draw (rng.ts drawFrom, rule 129): each lead
 * goes by its own roll, so a lead offered or closed earlier changes the day's
 * lead only when it is the one drawn. A case the player's last run met waits
 * at the bottom of the pile (deal.ts). Null when nothing is left.
 */
function drawLead(game: Game, run: RunState, draw: (pool: readonly LeadDef[]) => LeadDef | undefined): LeadDef | null {
  const act = actDef(game, run);
  const pool = act.pool
    .filter((id) => !run.offered.includes(id) && canCome(game, run, id))
    .map((id) => leadDef(game.content, id));
  const onBoard = new Set(run.leads.flatMap((open) => routeCases(leadDef(game.content, open.lead))));
  // The deal: a lead to a case the last run met is drawn only when every other left is on the board already.
  const last = run.deal?.last ?? [];
  const unmet = last.length === 0 ? [] : pool.filter((l) => !routeCases(l).some((c) => last.includes(c) || onBoard.has(c)));
  const from = unmet.length > 0 ? unmet : pool;
  // A case two leads tell of is as likely as any other: one of the two is in this run's draw, and the other after it.
  const once = from.filter((l) => {
    const same = from.filter((o) => String(routeCases(o)) === String(routeCases(l)));
    return same[run.seed % same.length] === l;
  });
  // The board shows no two of a kind while another lead is left (run/jobs.ts).
  const ownKind = once.filter((l) => hasOwnKind(game, run, l.id) && !routeCases(l).some((c) => onBoard.has(c)));
  const drawn = draw(ownKind.length > 0 ? ownKind : once) ?? null;
  if (drawn !== null && !routeCases(drawn).some((c) => onBoard.has(c))) return drawn;
  // A street lead whose case can no longer be played is not drawn either: the board would list it with no way to follow
  // it (delve T5 r6 F6: a street lead to Act 3's cold open, already won, on day 2 or 3 of every run). Every street case
  // of the first game is playable at all times, so its draw is unchanged.
  const street = act.street
    .filter((id) => !run.leads.some((l) => l.lead === id) && canCome(game, run, id))
    .map((id) => leadDef(game.content, id));
  return draw(fresh(street, (l) => routeCases(l).some((c) => freshStreet(game, run, c)))) ?? null;
}

const leadIdOf = (l: LeadDef): string => l.id;

/** `n` of the leads the days still to come may bring, to pick one from (`RewardGrant` nextLead); none when no day brings another. */
export function leadsToCome(game: Game, run: RunState, key: RngKey, n: number): LeadId[] {
  const more = joinDays(game).some((d) => d > run.day && d !== MIDPOINT_DAY && lastOpenTo(game, run, d, lastFreeDay(game, run)) !== null);
  const out: LeadId[] = [];
  while (more && out.length < n) {
    const next = drawLead(game, { ...run, offered: [...run.offered, ...out] }, (pool) => rollFrom(run, key, pool.filter((l) => !out.includes(l.id)), leadIdOf));
    if (next === null) break;
    out.push(next.id);
  }
  return out;
}

/** The lead you picked to come next, if it still can. */
function pickedLead(game: Game, run: RunState): LeadDef | null {
  const id = run.nextLead;
  delete run.nextLead;
  if (id === undefined || run.offered.includes(id) || run.leads.some((l) => l.lead === id)) return null;
  return canCome(game, run, id) ? leadDef(game.content, id) : null;
}

/** Rules 116 and 117: follow-ups, the hot tip's elite among them, do not count toward the cap of 4. */
export function capped(game: Game, run: RunState): OpenLead[] {
  return run.leads.filter((open) => open.tip !== true && leadDef(game.content, open.lead).kind !== "followUp");
}

/**
 * Rule 116: of the leads the cap counts, the one with the earliest last day,
 * the older one on a tie, never the midpoint nor Hard's first elite (rule 132,
 * it never goes cold). At most two leads are exempt, so a full board always
 * has one to push out.
 */
function evictee(game: Game, run: RunState, board: readonly OpenLead[] = capped(game, run)): OpenLead {
  let out: OpenLead | null = null;
  for (const open of board) {
    if (neverCold(game, run, open.lead)) continue;
    if (out === null || open.lastDay < out.lastDay) out = open;
  }
  if (out === null) throw new Error("unreachable: a full board with no lead to push out");
  return out;
}

/**
 * Rules 115 and 116, read a day ahead for the board: the lead tomorrow's new
 * lead pushes out if the board the cap counts is still full once tomorrow's
 * cold leads have left, or null when tomorrow brings no new lead or room is
 * left, as it is on a day with no day off to take.
 */
function pushedOutTomorrow(game: Game, run: RunState): LeadId | null {
  const tomorrow = run.day + 1;
  // Rule 114: a new lead comes on each day after the opening leads' to the act's last day but two, by the game's calendar.
  if (tomorrow <= openingDay(game, run) || !joinDays(game).includes(tomorrow) || lastOpenTo(game, run, tomorrow, lastFreeDay(game, run)) === null) return null;
  // No day off to take: he goes out on one of those the cap counts, and there is room.
  if (offDutyBar(game, run) !== null && capped(game, run).length === run.leads.length) return null;
  const staying = capped(game, run).filter((open) => neverCold(game, run, open.lead) || open.lastDay >= tomorrow);
  return staying.length < game.content.economy.leadCap ? null : evictee(game, run, staying).lead;
}

/**
 * Rule 115's second half: the day's new lead (rules 114, 116, 120, 121, 132,
 * 149), rolled with rngKeys.lead(act, day). On a board of 4 leads that are not
 * follow-ups, one is pushed out first, and it vanishes (rule 116). None comes
 * on a day an owed lead takes with none after it: it could never be followed.
 */
export function newLeadArrives(sim: Sim): void {
  const { game, state } = sim;
  const run = state.run;
  const day = run.day;
  const act = actDef(game, run);
  if (lastOpenTo(game, run, day, lastFreeDay(game, run)) === null) return;
  // An elite the hot tip brought already was offered, and one already fought cannot come: its rolled day draws the day's
  // lead as any other day (rule 149).
  const elite = eliteDays(game, run).indexOf(day);
  const due = day === MIDPOINT_DAY ? act.midpoint : elite === -1 ? null : actElites(game, run)[elite]!;
  const lead =
    due !== null && !run.offered.includes(due) && canCome(game, run, due)
      ? leadDef(game.content, due)
      : (pickedLead(game, run) ?? drawLead(game, run, (pool) => rollFrom(run, rngKeys.lead(run.act, day), pool, leadIdOf)));
  if (lead === null) return;
  if (capped(game, run).length >= game.content.economy.leadCap) {
    const out = evictee(game, run);
    run.leads.splice(run.leads.indexOf(out), 1);
    sim.log.emit({ e: "leadGone", lead: out.lead, title: leadDef(game.content, out.lead).title, why: "pushedOut" });
  }
  offer(sim, lead, lastDayOf(game, run, lead, day));
}

/** The act's three opening leads (rule 114): an elite whose day it is, the two leads the act opens on (rule 107), then leads drawn by rule 149 with rngKeys.openingLeads(act). */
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
    if (d === day && !run.offered.includes(elites[i]!) && canCome(game, run, elites[i]!)) add(leadDef(game.content, elites[i]!));
  });
  const openings = (actDef(game, run).opensOn ?? []).slice(0, OPENINGS).filter((id) => canCome(game, run, id));
  for (const id of openings) add(leadDef(game.content, id));
  // Two of them are joined: following one is leaving the other.
  if (openings.length === 2) for (const open of run.leads) {
    const other = openings.find((id) => id !== open.lead);
    if (openings.includes(open.lead) && other !== undefined) open.joined = other;
  }
  const key = rngKeys.openingLeads(run.act);
  for (let n = 0; added < game.content.economy.leadsOnDay2; n++) {
    const lead = drawLead(game, run, (pool) => drawFrom(run.seed, key, n, pool, leadIdOf));
    if (lead === null) break;
    add(lead);
  }
}

/**
 * Rule 117: follow-ups join regardless of the cap, open for their full
 * lifespan. They join after the day's one action, so their lifespan counts
 * from the next day. Then the hot tip's elite, noted when its optional step
 * filled (ops/tip.ts), joins as a follow-up open the next day only, and is
 * offered, so its rolled day passes it by (newLeadArrives).
 */
export function addFollowUps(sim: Sim, leads: readonly LeadId[]): void {
  const { game, state } = sim;
  const run = state.run;
  for (const id of leads) if (canCome(game, run, id)) offer(sim, leadDef(game.content, id), run.day + leadLifespan(game, run, leadDef(game.content, id)), run.day + 1);
  const tipped = run.tip;
  if (tipped === undefined) return;
  delete run.tip;
  if (!canCome(game, run, tipped)) return;
  if (!run.offered.includes(tipped)) run.offered.push(tipped);
  addLead(sim, { lead: tipped, lastDay: run.day + 1, soured: false, tip: true });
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
    if (canCome(game, run, open.lead)) continue;
    run.leads.splice(run.leads.indexOf(open), 1);
    sim.log.emit({ e: "leadGone", lead: open.lead, title: leadDef(game.content, open.lead).title, why: "closedRoute" });
  }
}

/** What a lead joined to another says, on its card and in the text game. */
export const joinedLine = (other: string): string => `Follow this one and “${other}” goes cold tonight.`;

/** Rules 120, 132: whose a day of this lead's is, if the other is left until then (`LeadInfo.behind`), as words after its own. */
export const behindLine = (l: { readonly behind?: LeadInfo["behind"] }): string => (l.behind ?? []).map((b) => ` Day ${b.day} is for “${b.title}”, if that is still open.`).join("");

/** Rule 119: removes the lead (the other route closes) and starts the route's case, soured if the lead is. */
export function followLead(sim: Sim, lead: LeadId, route: 0 | 1 | null, straightOn?: 120 | 132 | "one"): void {
  const { game, state } = sim;
  const run = state.run;
  const open = run.leads.find((l) => l.lead === lead);
  if (open === undefined) throw new Error(`lead ${lead} is not open`);
  const target = routeCase(leadDef(game.content, lead), route);
  run.leads.splice(run.leads.indexOf(open), 1);
  run.actLog.followed += 1;
  sim.log.emit({ e: "leadGone", lead, title: leadDef(game.content, lead).title, why: "followed", ...(straightOn === undefined ? {} : { straightOn }) });
  const joined = run.leads.find((l) => l.joined === lead);
  if (joined !== undefined) goCold(sim, joined);
  if (open.job !== undefined) takeJob(sim, lead, open.job, (gold) => gainGold(sim, gold));
  playCase(sim, target, open.soured, { job: open.job });
}

/** Starts a case from the board, with the job taken with it: a street case is keyed by act and day (rule 122), and so is any a module's act starts (`byDay`). */
export function playCase(sim: Sim, c: CaseId, soured: boolean, how: { readonly job?: DealtJob | undefined; readonly byDay?: true } = {}): void {
  const run = sim.state.run;
  const street = how.byDay === true || caseDef(sim.game.content, c).street ? { act: run.act, day: run.day } : null;
  startEncounter(sim, { caseId: c, soured, street, job: how.job });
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
  /** The last day it is open, as its arrival said and as going cold reads it. */
  readonly lastDay: number;
  /** Rules 120, 132: its last days, where another open lead has to be followed on them if that one is still open then. */
  readonly behind: readonly { readonly day: number; readonly title: string }[];
  readonly reward: string;
  /** The same as data, one entry per different pay of its routes, in route order. */
  readonly pays: readonly LeadPay[];
  /** What each route of a split lead pays, in route order, where they don't pay alike. */
  readonly routePays?: readonly (readonly LeadPay[])[];
  readonly cold: string;
  /** The same as data: what going cold the day after its last day does. */
  readonly goesCold: LeadCold;
  readonly redPencil: boolean;
  /** Rule 105: flags it reads that are set. */
  readonly flagsShown: readonly string[];
  /** Rule 122: the other open leads that lead to one of its cases. */
  readonly sameCase: readonly LeadId[];
  /** Rule 116: tomorrow's new lead pushes it out if the board is still full then. */
  readonly pushedOutNext: boolean;
};

/**
 * A take's offer (rule 100's elite's take; teeth, 2026-12-07): `rare`, a choice of rares; `power`, one of the decks'
 * powers first, whatever its rarity, then rares (the maintainer's ruling, 2026-12-07, teeth-check: extra loose).
 */
export type TakeTier = "rare" | "power";

/**
 * A take as the board shows it (rule 100): what it offers first, and each card of its one choice as it will be drawn,
 * with the relics the run holds (economy.ts offerSlots), so a relic that changes a reward's size changes what it says.
 */
export type TakePay = { readonly tier: TakeTier; readonly slots: readonly OfferSlot[] };

/**
 * What a case pays as the board shows it (rules 100, 118): its gold, whether a relic comes with it, whether its own card
 * reward does (`card`; an elite's joins its take instead, rule 100), and the takes its own close adds, soured or not.
 * `gold` is one whole number: the tier's flat gold, or where it is a range (content `Gold`, LN540) the range's middle
 * rounded down (economy.ts `goldMid`), with the range itself in `goldRange` so a page can say "10 to 20"; `goldRange` is
 * absent for a flat number.
 */
export type LeadPay = {
  readonly gold: number;
  readonly goldRange?: GoldRange;
  readonly relic: boolean;
  readonly card: boolean;
  readonly takes: readonly TakePay[];
  /** What its gold would be without the things he holds that change what a fight pays, and which they are; absent where none does. */
  readonly usual?: UsualGold;
  /** Who owes you one for it, by name (content `PayWay.owes`). */
  readonly owes?: string;
  /** What he then does for you when asked, in words, and the symbols he is worth spent on a case. */
  readonly favor?: { readonly text: string; readonly symbols: readonly string[] };
  /** Which way of ending the case this is the pay for, where it pays by how it ends (content `PayWay`): "Plumb standing". */
  readonly says?: string;
  /** The same as a picture and a number, where they say all of it (content `PayWay.mark`). */
  readonly mark?: WayMark;
  /** How many of the cards offered you keep, where it is more than one. */
  readonly picks?: number;
  /** What else comes with it, in words (content `PayWay.gives`). */
  readonly gives?: readonly string[];
  /** The gold is in your hand as you take the lead. */
  readonly upFront?: true;
};

/**
 * What a lead going cold does as the board shows it (rules 115, 118, 120, 132): never (the midpoint, Hard's forced
 * elite), vanishes, sours (open `days` more as a harder case that pays no card), or sets its consequence, `says`, read
 * by `cases`, the later cases (by name) that read its flag, its own routes' left out.
 */
export type LeadCold =
  | { readonly cold: "never" }
  | { readonly cold: "vanishes" }
  | { readonly cold: "sours"; readonly days: number }
  | { readonly cold: "consequence"; readonly says: string; readonly cases: readonly string[] };

/**
 * Rules 100, 101: whether a case of this tier pays a relic in this pack: an elite's choice when the pack offers one and
 * has relics to offer, a boss's from its boss relics. A pack with none promised "a relic" on every elite, and none came
 * (T5 r1, ask T5-board-words).
 */
function paysRelic(game: Game, tier: CaseTier): boolean {
  const has = (rarities: readonly string[]) => Object.values(game.content.relics).some((r) => rarities.includes(r.rarity));
  if (tier === "elite") return game.content.economy.eliteRelicOffer > 0 && has(["common", "uncommon", "rare"]);
  return tier === "boss" && has(["boss"]);
}

/**
 * Rule 100: whether an elite's own card reward joins its take as one choice (the one tuning, 2026-12-08), as closeCase
 * pays it: an elite case's, not soured (a soured lead pays no card of its own), to its first take.
 */
export function joinsTake(kase: Pick<CaseDef, "tier">, soured: boolean): boolean {
  return kase.tier === "elite" && !soured;
}

/** What this act's fights of a tier pay: one number, or a range (content `goldRange`). `stop`: the map stop's own gold, in their place. */
export function tierGold(game: Game, run: RunState, tier: CaseTier, times = 1, stop?: Gold): GoldRange {
  // A relic that ends the fights' own pay (`Economy` "noFightGold").
  if (economyValue(game, run, "noFightGold") > 0) return { min: 0, max: 0 };
  const { lo, hi } = goldRange(game.content.economy, tier, times, game.content.acts.find((a) => a.act === run.act), stop);
  return { min: lo, max: hi };
}

/** A `Gold` as a pay states it: its middle, and the range itself where it is one. */
const goldPay = (g: GoldRange): Pick<LeadPay, "gold" | "goldRange"> => ({ gold: goldMid(g), ...(g.min === g.max ? {} : { goldRange: g }) });

/** A pay's gold before the things held changed it, and whose doing the change is. */
export type UsualGold = GoldRange & { readonly by: readonly RelicId[] };

/** A fight's gold as it will be paid: with what the relics held make of it, and what it was without them. */
function heldPay(game: Game, run: RunState, g: GoldRange): Pick<LeadPay, "gold" | "goldRange" | "usual"> {
  const paid = { min: paidGold(game, run, g.min), max: paidGold(game, run, g.max) };
  return { ...goldPay(paid), ...(paid.max === g.max ? {} : { usual: { ...g, by: changedBy(game, run, "goldTimes") } }) };
}

/** Every pay a case can end in: one, by its tier, or one for each of its own ways (content `CaseDef.pays`), in their order. */
export function rewardsOf(game: Game, run: RunState, kase: PaidCase, soured: boolean, stop?: StopPay): LeadPay[] {
  const pay = rewardOf(game, run, kase, soured, stop);
  return (kase.pays === undefined ? [pay] : kase.pays.map((w) => payOfWay(game, run, pay, w, kase.pays!.length > 1))).map((p, i) => underDeal(game, p, kase, soured, kase.pays?.[i]));
}

const inFavors = (n: number): string => (n === 1 ? "a favor" : `${n} favors`);

/** What the run's deal pays in place of a card or a relic (content `DealRules` casePays, favorsForRelics), as `closeCase` pays it. */
function underDeal(game: Game, pay: LeadPay, kase: PaidCase, soured: boolean, way: PayWay | undefined): LeadPay {
  const relics = dealRule(game, "casePays");
  if (relics !== undefined) {
    // A card it promises by name is gold here, and an ordinary case's own card is a relic.
    const promised = [...kase.onClose.flatMap((op) => (op.op === "reward" ? [op.grant] : [])), ...(way?.gives ?? [])].filter((g) => g.grant === "card");
    const names = promised.map((g) => grantText(game, g));
    const gives = [...(pay.gives ?? []).filter((g) => !names.includes(g)), ...(promised.length === 0 ? [] : [`${sumSaid(wordsOf(game), relics.gold * promised.length)} more`])];
    const { gives: _gives, picks: _picks, ...rest } = pay;
    return { ...rest, card: false, takes: [], relic: pay.relic || (kase.tier === "normal" && pay.card), ...(gives.length === 0 ? {} : { gives }) };
  }
  const favors = dealRule(game, "favorsForRelics");
  if (favors === undefined) return pay;
  const n = (soured ? 0 : favors[kase.tier]) + (way?.relic === true ? 1 : 0);
  return { ...pay, relic: false, ...(n === 0 ? {} : { gives: [inFavors(n), ...(pay.gives ?? [])] }) };
}

/** One way's pay over what its case would pay by its tier; named by how it is come by where there is more than one. `run`: null for what it pays anybody. */
function payOfWay(game: Game, run: RunState | null, pay: LeadPay, w: PayWay, named: boolean): LeadPay {
  const picks = (w.gives ?? []).reduce((n, g) => n + (g.grant === "more" && g.of === "picks" ? g.n : 0), 1);
  const gives = (w.gives ?? []).filter((g) => g.grant !== "more").map((g) => grantText(game, g));
  return {
    // Gold paid as the way is taken is no fight's pay (rewards.ts `caseGold`).
    ...withoutGold(pay), ...(w.upFront === true || run === null ? goldPay(wayGold(run ?? {}, w)) : heldPay(game, run, wayGold(run, w))), card: pay.card && w.card, relic: pay.relic || w.relic === true,
    ...(w.owes === undefined ? {} : { owes: favorDef(game.content, w.owes).name, favor: worthOf(game, w.owes, run?.act ?? 1) }), ...(named ? { says: w.says, ...(w.mark === undefined ? {} : { mark: w.mark }) } : {}),
    ...(picks > 1 && pay.card && w.card ? { picks } : {}), ...(gives.length > 0 ? { gives } : {}), ...(w.upFront === true ? { upFront: true as const } : {}),
  };
}

/** What somebody who owes you one is worth in this act. */
function worthOf(game: Game, favor: FavorId, act: ActNo): NonNullable<LeadPay["favor"]> {
  const card = cardDef(game.content, favorCard(game.content, favor, act));
  return { text: cardTextAt({ game, combat: null }, card, 0), symbols: card.type === "junk" ? [] : card.symbols };
}

const withoutGold = ({ gold: _gold, goldRange: _range, usual: _usual, ...rest }: LeadPay): Omit<LeadPay, "gold" | "goldRange" | "usual"> => rest;

type PaidCase = Pick<CaseDef, "tier" | "onClose" | "pays" | "goldTimes">;

/** The case as the kind of lead it comes as pays it (run/jobs.ts). */
export function paidAs<T extends PaidCase>(game: Game, run: RunState, kase: T, job: DealtJob | undefined): T {
  const pays = waysOf(game, run, kase, job);
  return pays === undefined || pays === kase.pays ? kase : { ...kase, pays };
}

/**
 * Rules 100, 118: what a case pays by its tier and its own close; a soured lead pays no card, but its take still comes.
 * `stop`: what the map's stop pays in the tier's place (content `StopPay`).
 */
export function rewardOf(game: Game, run: RunState, kase: PaidCase, soured: boolean, stop?: StopPay): LeadPay {
  let joined = false;
  // Each take keeps what it offers: a power first (trunk check B: the lead had called it rares).
  const takes = kase.onClose.flatMap((op): TakePay[] => {
    if (op.op !== "reward" || op.grant.grant !== "card" || (op.grant.tier !== "rare" && op.grant.tier !== "power")) return [];
    const joins = !joined && joinsTake(kase, soured);
    joined ||= joins;
    return [{ tier: op.grant.tier, slots: offerSlots(game, run, op.grant.tier, joins ? kase.tier : undefined) }];
  });
  const heard = kase.onClose.flatMap((op) => (op.op === "reward" && op.grant.grant === "nextLead" ? [grantText(game, op.grant)] : []));
  return { ...heldPay(game, run, tierGold(game, run, kase.tier, kase.goldTimes, stop?.gold)), relic: paysRelic(game, kase.tier) && !run.relics.some((r) => { const held = game.content.relics[r]; return held?.noRelic === true && (held.against ?? kase.tier) === kase.tier; }), card: !soured && !joined, takes, ...(heard.length === 0 ? {} : { gives: heard }) };
}

/** A take's one choice in words: "a card of 5: a power, a rare and 3 at elite odds". */
function takeText(slots: readonly OfferSlot[]): string {
  const n = (s: OfferSlot) => slots.filter((x) => x === s).length;
  const one = (s: OfferSlot, word: string) => (n(s) === 0 ? [] : [n(s) === 1 ? `a ${word}` : `${n(s)} ${word}s`]);
  const parts = [...one("power", "power"), ...one("rare", "rare"), ...(n("elite") > 0 ? [`${n("elite")} at elite odds`] : []), ...(n("normal") > 0 ? [`${n("normal")} at a case's odds`] : [])];
  const list = parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]!}`;
  return `a card of ${slots.length}: ${list}`;
}

/**
 * rewardOf in words ("30 gold, a relic and a card of 5: a power, a rare and 3 at elite odds"), with `more` (what the
 * game's modules pay in their own words, run/map.ts `modulePays`) after the card and before a take. A tier whose gold is
 * drawn from a range (`Economy.goldSpread`) says the range, "10 to 20 gold", never its middle alone (only-skating T4 r4).
 */
export function rewardText(game: Game, run: RunState, kase: PaidCase, soured: boolean, more: readonly string[] = [], stop?: StopPay): string {
  return rewardsOf(game, run, kase, soured, stop).map((p) => (p.says === undefined ? payText(game, p, more) : `${p.says}: ${payText(game, p, more)}`)).join("; ");
}

/** One pay in words, without the way it is for: "12 to 18 gold and a card". */
export function payText(game: Game, pay: LeadPay, more: readonly string[] = []): string {
  // The game's own words for its money and its relic, "gold" and "relic" where it gives none (ask beast T4-money-words).
  const w = wordsOf(game);
  const gold = pay.goldRange ?? pay.gold;
  const relic = article(relicWord(w));
  const two = pay.relic && pay.gives?.includes(relic) === true;
  const parts = [...(gold === 0 && (pay.says !== undefined || pay.card || pay.relic || pay.gives !== undefined) ? [] : [`${sumSaid(w, gold)}${pay.upFront === true ? " as you take it" : ""}`]), ...(pay.relic ? [two ? `two ${relicWord(w)}s` : relic] : []), ...(pay.card ? [pay.picks === undefined ? "a card" : `${pay.picks} cards`] : []), ...(pay.owes === undefined ? [] : ["a favor"]), ...(pay.gives ?? []).filter((g) => !two || g !== relic), ...more, ...pay.takes.map((t) => takeText(t.slots))];
  return parts.length < 2 ? (parts[0] ?? "nothing") : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]!}`;
}

/** What a kind of lead pays in an act, in words, where it pays in place of its case; null for one that pays what its case does. */
export function jobPayText(game: Game, id: JobId, act: number): string | null {
  const def = jobDef(game, id);
  const ways = def.pays?.[act - 1];
  if (ways === undefined) return null;
  const text = ways.map((w) => `${ways.length > 1 ? `${w.says}: ` : ""}${payText(game, payOfWay(game, null, { gold: 0, card: true, relic: false, takes: [] }, w, ways.length > 1))}`).join("; ");
  const kinds = (def.inKind ?? []).map((g) => grantText(game, g));
  return kinds.length === 0 ? text : `${text}, and one of these: ${kinds.join(", ")}`;
}

export function leadInfo(game: Game, run: RunState, open: OpenLead): LeadInfo {
  const def = leadDef(game.content, open.lead);
  const cases = routeCases(def).map((c) => paidAs(game, run, caseDef(game.content, c), open.job));
  // One where its routes pay alike, else each route's own.
  const said = cases.map((c) => rewardText(game, run, c, open.soured));
  const rewards = new Set(said).size === 1 ? said.slice(0, 1) : said;
  const byRoute = cases.map((c) => rewardsOf(game, run, c, open.soured));
  const pays = [...new Map(byRoute.flat().map((p) => [JSON.stringify(p), p])).values()];
  // It goes cold the day after its last day (rule 115).
  const action = coldAction(game, run, open, open.lastDay + 1);
  const goesCold: LeadCold = neverCold(game, run, def.id)
    ? { cold: "never" }
    : action === "sour"
      ? { cold: "sours", days: leadDays(game, run, SOURED_DAYS) }
      : action === "consequence" && def.cold.cold === "consequence"
        ? consequenceCold(game, run, def.cold, open.lastDay + 1, cases)
        : { cold: "vanishes" };
  const cold = goesCold.cold === "never" ? "never goes cold" : goesCold.cold === "consequence" ? goesCold.says : goesCold.cold;
  return {
    hints: hintsOf(cases),
    lastDay: open.lastDay,
    behind: (neverCold(game, run, open.lead) ? [] : owedLeads(game, run))
      .filter((o) => o.by > (lastOpenTo(game, run, run.day, open.lastDay) ?? run.day) && o.by <= open.lastDay && run.leads.some((l) => l.lead === o.lead))
      .map((o) => ({ day: o.by, title: leadDef(game.content, o.lead).title })),
    reward: def.target.kind === "split" && rewards.length > 1 ? def.target.routes.map((r, i) => `${r.name}: ${rewards[i]!}`).join(". ") : rewards[0]!,
    pays,
    ...(rewards.length > 1 ? { routePays: byRoute } : {}),
    cold,
    goesCold,
    redPencil: cases.some((c) => c.tier === "elite"),
    flagsShown: def.reads.filter((f) => hasFlag(run, f)),
    sameCase: run.leads
      .filter((other) => other.lead !== open.lead && routeCases(leadDef(game.content, other.lead)).some((c) => cases.some((mine) => mine.id === c)))
      .map((other) => other.lead),
    pushedOutNext: pushedOutTomorrow(game, run) === open.lead,
  };
}
