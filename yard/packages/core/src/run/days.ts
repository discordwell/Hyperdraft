// The calendar (rules 106-111, 114-115, 120, 132). Unit: run layer (U5).

import type { Action } from "../actions.ts";
import type { CaseId, LeadId } from "../ids.ts";
import type { Game, Sim } from "../rules.ts";
import type { GameState, RunState } from "../state.ts";
import { rngKeys } from "../rng-keys.ts";
import { rollIndex } from "../rng.ts";
import type { Condition } from "../ops.ts";
import type { Sym } from "../symbols.ts";
import { caseDef, deckCards, dropFromRun, leadDef } from "../engine/lookup.ts";
import { hasFlag, runCondition, setFlag } from "./flags.ts";
import {
  actDef,
  caseHint,
  caseIsPlayable,
  firstEliteBy,
  followLead,
  fresh,
  freshStreet,
  goCold,
  isForcedElite,
  isMidpoint,
  lastFreeDay,
  leadsGoCold,
  newLeadArrives,
  openingDay,
  openingLeads,
  owedLeads,
  playCase,
  routeCase,
} from "./leads.ts";
import { openStudy, rest } from "./off-duty.ts";
import { doorOpens } from "./door.ts";
import { healRun, openGifts, panelsOf, winRun } from "./rewards.ts";
import { healBetweenActs } from "./difficulty.ts";
import { economyValue } from "./economy.ts";
import { openFence } from "./fence.ts";
import { ON_BOARD, applyHub, hubOffers, hubStarts, settingOffers, settleRun, stopActHere, stopOffers } from "../mechanic.ts";
import { choosingAt, dayScenes, ensureMap, mapRulesOf, markActed, onMap, openStops, playHubScenes, playSceneAct, rowScenes, settleEvent, stopAt, travel, travelActions, waitsAt } from "./map.ts";
import { LAST_STOP } from "../content.ts";
import { actKeepsKit, startKit, topUpKit, topUpPieces } from "./kit.ts";

/**
 * Whether a map's board holds something to do beside its one way on: a module's act (X4b) or setting (ask T3-settings: a
 * setting stands before a travel the board would take by itself). With nothing, the board goes straight on.
 */
const holdsMore = (game: Game, run: RunState): boolean => hubOffers(game, run).length > 0 || settingOffers(game, run, ON_BOARD).length > 0;

/** Rule 107: day 1's case. Act 1's is the run's chosen variant (rule 150); later acts have one. */
function coldOpen(game: Game, run: RunState): CaseId {
  return run.act === game.content.acts[0].act ? run.coldOpen : actDef(game, run).coldOpens[0];
}

/**
 * Rule 107: the boss case, by the first variant whose conditions all hold (rule 105), the kit read as rule 192's top-up
 * leaves it (rule 193), so a probe before the boss's day reads the form the day will choose.
 */
export function bossCase(game: Game, run: RunState): CaseId {
  const boss = actDef(game, run).boss;
  const topUp = topUpPieces(game, run);
  const read = topUp.length === 0 ? run : { ...run, kit: [...(run.kit ?? []), ...topUp] };
  const variant = boss.variants.find((v) => v.when.every((c) => runCondition(game, read, c)));
  return variant === undefined ? boss.fallback : variant.case;
}

/**
 * The symbol the boss's case asks for most (rule 113), where whatever the run may still do leaves him the same one: null
 * while a form he may yet be fought in asks for another. A flag once set stays set, and who was dealt is dealt; a piece
 * of the kit can still be found or put back.
 */
export function bossHint(game: Game, run: RunState): Sym | null {
  const settled = (c: Condition): boolean | null => (c.cond === "boss" ? runCondition(game, run, c) : c.cond === "flag" && hasFlag(run, c.flag) ? c.set : null);
  const boss = actDef(game, run).boss;
  const open: CaseId[] = [];
  for (const { when, case: kase } of boss.variants) {
    if (when.some((c) => settled(c) === false)) continue;
    open.push(kase);
    // The first that holds is his, so none after one that holds for good.
    if (when.every((c) => settled(c) === true)) return oneHint(game, open);
  }
  return oneHint(game, [...open, boss.fallback]);
}

/** The hint all of these cases share, or null. */
export function oneHint(game: Game, cases: readonly CaseId[]): Sym | null {
  const [first, ...more] = new Set(cases.map((c) => caseHint(caseDef(game.content, c))));
  return more.length > 0 ? null : (first ?? null);
}

/**
 * Starts `run.day`: day 1 starts the cold open (act 1: run.coldOpen), or the
 * board in an act that opens on it (ActDef.opensOn); day 12 starts the boss
 * case (content BossDef by flags); in an act with a late case (ActDef.lateCase,
 * rule 107) day 11 starts it; every other day runs rule 115 (the act's first
 * board day: the opening leads; from the next: leads past their last day go
 * cold, then the day's new lead arrives) and shows the board.
 * `again`: the run's first day, of a player who has started a run before (content `MapRules.waits` "start").
 */
export function startDay(sim: Sim, again = false): void {
  const { game, state } = sim;
  const run = state.run;
  const lastDay = game.content.economy.daysPerAct;
  sim.log.open("day", `act ${run.act} day ${run.day}`);
  const calendar = (actDef(game, run).calendar ?? []).filter((c) => run.day >= c.from).map((c) => c.flag);
  // On a map, the scenes of the row the day comes to play with it, their pictures chosen by the day's flags.
  const scenes = onMap(game) ? dayScenes(game, run, calendar) : [];
  sim.log.emit({ e: "day", act: run.act, day: run.day, ...(scenes.length === 0 ? {} : { scenes }) });
  // Rule 185: from its day on, so a run that reaches a later day by any road holds every flag before it.
  for (const flag of calendar) setFlag(sim, flag);
  settleRun(sim, "day");
  // A run on a map (run/map.ts): its day is its row, from 1; the act's map is made as its first day starts, and the
  // board lists the stops of the next row. No lead, cold open or boss day: the map's last stop is the boss. A scene of
  // the row shows until the player's next action, whatever the run goes straight on to (engine/step.ts); one that does a
  // module's act does it now (`RowScene.does`), before the row's stops are chosen.
  if (onMap(game)) {
    const map = ensureMap(sim);
    // After what the step that ended the day before still shows (a stop's own way out).
    if (scenes.length > 0) map.scenes = [...(map.scenes ?? []), ...scenes.map((x) => x.scene)];
    for (const x of rowScenes(game, run)) playSceneAct(sim, x);
    playHubScenes(sim);
    const next = openStops(game, run);
    sim.log.close();
    state.screen = { screen: "board" };
    // WORDS.md rule 8, no screen with one choice: a stop with one way on, and nothing else to do before it, goes straight
    // on, unless it is one the game has wait for the player's press (content `MapRules.waits`).
    const opensHere = again && mapRulesOf(game)?.waits?.includes("start") === true;
    if (next.length === 1 && !opensHere && !holdsMore(game, run) && !waitsAt(game, run, next[0]!)) travel(sim, next[0]!.id);
    return;
  }
  const opening = openingDay(game, run);
  if (run.day > opening) leadsGoCold(sim);
  if (run.day === opening) openingLeads(sim);
  // Rule 114: one new lead on each day after it to day 10, the last two free days having none.
  else if (run.day > opening && run.day <= lastDay - 2) newLeadArrives(sim);
  // Rule 192: as the last act's boss case starts, before its form is chosen (rule 107), a thin kit is topped up.
  if (run.day === lastDay) topUpKit(sim);
  sim.log.close();
  const late = actDef(game, run).lateCase;
  if (run.day < opening) playCase(sim, coldOpen(game, run), false);
  else if (run.day === lastDay) playCase(sim, bossCase(game, run), false);
  else if (run.day === lastDay - 1 && late !== undefined) playCase(sim, late, false);
  else {
    state.screen = { screen: "board" };
    doorOpens(sim);
    goStraightOn(sim);
  }
}

/**
 * A board day with one way on and nothing else of the day's own (content `oneWay` "on"; ask delve T7-forced-day; WORDS.md
 * rule 8): the run takes that way at once, as a boss's day starts its fight, and its lead's `leadGone` says so. Its
 * fight is the one the player would have pressed, by the board's own rules, so nothing is skipped; the modules' acts
 * between fights stood on the page the step left (the reward before, or the board of a day off), where they are still
 * offered.
 */
function goStraightOn(sim: Sim): void {
  const { game, state } = sim;
  if (game.content.oneWay !== "on") return;
  const ways = dayActions(game, state);
  const way = ways.length === 1 ? ways[0]! : null;
  if (way === null || (way.t !== "follow" && way.t !== "walkBeat")) return;
  // A street case walked into says itself as its fight starts; a lead followed says the run went straight on to it.
  if (way.t === "follow") followLead(sim, way.lead, way.route, mustFollow(game, state)?.rule ?? "one");
  else walkBeat(sim);
}

/**
 * A map's board a step between fights leaves with one way on and nothing else (ask delve G2-after-raise; WORDS.md rule
 * 8): a module's act taken there (a forge raise) that leaves no other act travels on, as `startDay` does on arriving at
 * such a stop, and waits where it would (content `MapRules.waits`), or after any such act where the game says so
 * ("acted"). The step's log says what the act did, for the page it comes to. The lead board keeps its page after a module's act (X4b: the act ends no day). At an event stop, a way
 * taken that leaves none ends its day (map.ts `settleEvent`).
 */
function goOnFromBoard(sim: Sim): void {
  const { game, state } = sim;
  if (actEnds(sim)) return;
  if (!onMap(game) || settleEvent(sim) || state.screen.screen !== "board" || holdsMore(game, state.run)) return;
  if (choosingAt(game, state.run) !== null || mapRulesOf(game)?.waits?.includes("acted") === true) return;
  const ways = travelActions(game, state);
  const way = ways.length === 1 ? ways[0]! : null;
  if (way === null || way.t !== "travel") return;
  const stop = openStops(game, state.run).find((s) => s.id === way.stop);
  if (stop !== undefined && !waitsAt(game, state.run, stop)) travel(sim, way.stop);
}

/** The act's last fight is won and paid, and nothing is asked on its board any more: the next act begins (content `MapRules.finishes`). Whether it did. */
export function actEnds(sim: Sim): boolean {
  const { game, state } = sim, { map } = state.run;
  if (map === undefined || state.screen.screen !== "board" || stopAt(map)?.kind !== LAST_STOP || holdsMore(game, state.run)) return false;
  endDay(sim);
  return true;
}

/**
 * Ends the day's one action (rule 106): the next day, or after day 12 the next
 * act. Rule 109: unused off-duty actions are lost. Rule 145: act-long cards
 * leave once the boss case has closed. Leads still open go cold (rule 158),
 * with no days left to sour. Rule 186 between two acts, in one step: the
 * closing cutscene of the act that ended, the heal between acts, the next
 * act's card with its opening cutscene, then its day 1.
 */
export function endDay(sim: Sim): void {
  const { game, state } = sim;
  const run = state.run;
  run.day += 1;
  // On a map a day is its row's, so a stop whose every way on leads past the next row passes that row's day too (a module may
  // jump a row: its stop's `to`).
  const ahead = run.map === undefined ? [] : (stopAt(run.map)?.to ?? []).map((id) => run.map!.stops.find((s) => s.id === id)!.row);
  if (ahead.length > 0) run.day = Math.max(run.day, Math.min(...ahead) + 1);
  // A run on a map: the act ends once its last fight's rewards are done.
  const actOver = run.map !== undefined && onMap(game) ? stopAt(run.map)?.kind === LAST_STOP : run.day > game.content.economy.daysPerAct;
  if (actOver) {
    for (const open of [...run.leads]) goCold(sim, open);
    const acts = game.content.acts;
    const ended = actDef(game, run);
    const next = acts[acts.findIndex((a) => a.act === run.act) + 1];
    if (next === undefined) throw new Error(`act ${run.act} is the last act; its boss ends the run`);
    // Rule 186: the closing, its pictures chosen by the flags as the act ends; then the heal between acts, which is not
    // a heal on closing a case, so a relic that stops those (V32, The Float) does not stop it.
    sim.log.emit({ e: "actEnded", act: ended.act, panels: panelsOf(game, run, ended.closing ?? []) });
    healRun(sim, healBetweenActs(game, run, next));
    run.act = next.act;
    run.day = 1;
    // Rule 186: the act card (its number and name) and the opening, before day 1.
    sim.log.emit({ e: "actStarted", act: next.act, name: next.name, panels: panelsOf(game, run, next.opening ?? []) });
    // Rules 189, 190: the act that keeps the kit starts it, with the pieces carried in from earlier acts (Act 1's chalk).
    if (actKeepsKit(game, run)) startKit(sim, next);
    run.offDutyLeft = economyValue(game, run, "offDutyPerAct");
    run.actLog = { followed: 0, lastOffDuty: 0 };
    run.fenceVisits = 0;
    for (const card of deckCards(run)) if (card.lifetime === "act") dropFromRun(sim, card.uid);
  }
  startDay(sim);
  const { opens } = run;
  if (opens === undefined) return;
  delete run.opens;
  openGifts(sim, [opens]);
}

/** Follow actions for one open lead: one per playable route (rules 119, 122, 147). */
function followActions(game: Game, run: RunState, lead: LeadId): Action[] {
  const def = leadDef(game.content, lead);
  const routes: (0 | 1 | null)[] = def.target.kind === "case" ? [null] : [0, 1];
  return routes
    .filter((route) => caseIsPlayable(game, run, routeCase(def, route)))
    .map((route) => ({ t: "follow", lead, route }));
}

/**
 * The lead that must be followed today, with a route still playable, and the
 * rule that says so: the midpoint on the act's last free day (rule 120), or
 * Hard's first elite from firstEliteBy (rule 132). Null on a free day.
 */
export function mustFollow(game: Game, state: GameState): { readonly lead: LeadId; readonly rule: 120 | 132 } | null {
  const run = state.run;
  for (const l of run.leads) {
    const rule = isForcedElite(game, run, l.lead) && run.day >= firstEliteBy(game, run) ? 132 : isMidpoint(game, run, l.lead) && run.day >= lastFreeDay(game, run) ? 120 : null;
    if (rule !== null && followActions(game, run, l.lead).length > 0) return { lead: l.lead, rule };
  }
  return null;
}

/**
 * Rule 109 (the maintainer's ruling 22, 2026-12-04: "Days off are earned, not taken up front"): why no off-duty action
 * may be taken today, or null when one may: none left this act; or, under economy.offDutyWhen's `afterLead`, no lead
 * followed yet this act, or one taken yesterday.
 */
export function offDutyBar(game: Game, run: RunState): "noneLeft" | "noLeadYet" | "yesterday" | null {
  if (run.offDutyLeft <= 0) return "noneLeft";
  if (game.content.economy.offDutyWhen === "afterLead") {
    if (run.actLog.followed === 0) return "noLeadYet";
    if (run.actLog.lastOffDuty !== 0 && run.actLog.lastOffDuty === run.day - 1) return "yesterday";
  }
  return null;
}

/**
 * Rule 109 (ruling 22): how many of the off-duty actions left can still be taken, from today (a board day) to the act's
 * last free day: each on the first day the rule allows it, the leads that have to be followed (rules 120, 132) on the
 * days between, and no later than they are due. With `follow`, a lead followed today. Public: the rule, the day and what
 * the act has done.
 */
export function offDutyUsable(game: Game, run: RunState, follow?: LeadId): number {
  let owed = owedLeads(game, run);
  let r: RunState = { ...run, actLog: { ...run.actLog } };
  let used = 0;
  for (let day = run.day; day <= lastFreeDay(game, run); day++) {
    r = { ...r, day };
    const goes = day === run.day ? follow : undefined;
    const due = owed.find((o) => o.by <= day);
    if (goes === undefined && due === undefined && offDutyBar(game, r) === null) {
      used += 1;
      r = { ...r, offDutyLeft: r.offDutyLeft - 1, actLog: { ...r.actLog, lastOffDuty: day } };
    } else {
      const lead = goes ?? (due ?? owed.find((o) => o.from <= day))?.lead;
      owed = owed.filter((o) => o.lead !== lead);
      r = { ...r, actLog: { ...r.actLog, followed: r.actLog.followed + 1 } };
    }
  }
  return used;
}

/** The leads that cost a day off if followed today: with one of them followed, fewer can still be taken after than now. */
export function offDutyLosers(game: Game, state: GameState): LeadId[] {
  const { run } = state;
  if (mustFollow(game, state) !== null) return [];
  const now = offDutyUsable(game, run);
  return run.leads.map((l) => l.lead).filter((lead) => followActions(game, run, lead).length > 0 && offDutyUsable(game, run, lead) < now);
}

/**
 * The board's legal actions: follow each open lead (each route of a split
 * lead); off duty while rule 109 allows it today (offDutyBar); walkBeat only
 * when neither exists (rule 111). The act's last free day with the midpoint
 * open allows only following it (rule 120), as on Hard the first elite's does
 * (rule 132).
 */
export function boardActions(game: Game, state: GameState): Action[] {
  const run = state.run;
  // A run on a map goes on along its paths (run/map.ts) in place of the day's one action, once a stop of one thing or
  // another has had its choice (choosingAt): its own actions until then.
  const choosing = onMap(game) ? choosingAt(game, run) : null;
  const out: Action[] = choosing !== null ? choosing.map((what): Action => ({ t: "offDuty", what })) : onMap(game) ? travelActions(game, state) : dayActions(game, state);
  // The modules' acts between fights (mechanic.ts HubActs, X4b), after the day's, on every board day, a forced one
  // included (T5 r1 finding F2: the forge was listed and refused on the day a lead had to be followed): none ends the day.
  // An act the game gives (`HubOffer.forced`) is taken before anything else: while one is listed it is all the board offers.
  const hubs = hubOffers(game, run);
  const given = hubs.filter((h) => h.offer.forced === true);
  if (given.length > 0) return given.map((h) => h.action);
  for (const h of hubs) out.push(h.action);
  return out;
}

/** The day's one action: the forced lead's routes (rules 120, 132), or every lead, off duty, and walkBeat when none. */
function dayActions(game: Game, state: GameState): Action[] {
  const run = state.run;
  const forced = mustFollow(game, state);
  if (forced !== null) return followActions(game, run, forced.lead);
  const out = run.leads.flatMap((l) => followActions(game, run, l.lead));
  if (offDutyBar(game, run) === null) {
    out.push({ t: "offDuty", what: "rest" }, { t: "offDuty", what: "study" }, { t: "offDuty", what: "fence" });
  }
  if (out.length === 0) out.push({ t: "walkBeat" });
  return out;
}

/** Rule 111: a random street case, rolled with rngKeys.street(act, day): a fresh one while one is left (rule 122). */
function walkBeat(sim: Sim): void {
  const { game, state } = sim;
  const run = state.run;
  const all = actDef(game, run).street.flatMap((id) => {
    const def = leadDef(game.content, id);
    return def.target.kind === "case" ? [def.target.case] : def.target.routes.map((r) => r.case);
  });
  const cases = fresh(all, (c) => freshStreet(game, run, c));
  playCase(sim, cases[rollIndex(run, rngKeys.street(run.act, run.day), cases.length)]!, false);
}

/** Applies a board action: leads.followLead, rest.rest, study, fence.openFence, a street case, or a module's act between fights. */
export function boardAction(sim: Sim, action: Action): void {
  switch (action.t) {
    case "follow":
      return followLead(sim, action.lead, action.route);
    case "offDuty":
      if (action.what === "rest") return rest(sim, choosingAt(sim.game, sim.state.run)?.includes("study") === true);
      if (action.what === "study") return openStudy(sim, onMap(sim.game) && choosingAt(sim.game, sim.state.run) !== null && boardActions(sim.game, sim.state).length > 1);
      return openFence(sim);
    case "walkBeat":
      return walkBeat(sim);
    case "mech": {
      // One of the offers of the stop stood on (a module's act at a stop, content `StopDoes` mech): the stop's one act.
      const here = stopActHere(sim.game, sim.state.run);
      const atStop = here !== null && here.id === action.id && stopOffers(sim.game, sim.state.run, here).some((o) => o.payload === action.payload);
      // One of the choices of the stop stood on (mechanic.ts `HubOffer.instead`) ends its day, as its rest does.
      const chosen = choosingAt(sim.game, sim.state.run) !== null && hubOffers(sim.game, sim.state.run).some((h) => h.offer.instead === true && h.action.id === action.id && h.action.payload === action.payload);
      const asked = sim.state.run.onward !== undefined;
      applyHub(sim, action.id, action.payload);
      if (atStop) markActed(sim.state.run.map!, here.stop);
      // A fight the act starts (mechanic.ts `HubActs.starts`).
      const fight = sim.state.screen.screen === "board" ? hubStarts(sim.game, sim.state.run) : null;
      if (fight !== null) return playCase(sim, fight, false, { byDay: true });
      // He does not go on to the fight his last one leads on to (state.ts `RunState.onward`): the run is won.
      if (asked && sim.state.run.onward === undefined) return winRun(sim);
      return chosen ? endDay(sim) : goOnFromBoard(sim);
    }
    case "travel":
      return travel(sim, action.stop);
    default:
      throw new Error(`not a board action: ${action.t}`);
  }
}
