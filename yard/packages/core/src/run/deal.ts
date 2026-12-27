// The deal: who stands in an act's fixed places this run, where the content lists more than one for a place (ActDef
// `others`), and what the player's last run met. What a player met goes to the bottom of its pile: a place takes the one
// met longest ago, and a lead to a case of the last run is drawn only when no other is left (leads.ts drawLead). It is
// written into the run as it starts, so a seed replays, and a run saved before it plays the act as listed. Unit: run
// layer (U5).

import type { ActNo, ActDef, BossDef } from "../content.ts";
import type { Game } from "../rules.ts";
import type { CaseId, LeadId, RelicId, Seed } from "../ids.ts";
import type { Deal, DealtPlaces, GameState, RunState } from "../state.ts";
import type { Difficulty } from "../content.ts";
import { rngKeys } from "../rng-keys.ts";
import { rollBelow } from "../rng.ts";
import { leadDef } from "../engine/lookup.ts";

/** When the player last met each case, each caller and each relic of a first choice, by id, as the number of the run it was in (Profile `met`); one not in it was never met. */
export type MetCases = Readonly<Record<string, number>>;

/** How many of an act's openings are on its first board. */
export const OPENINGS = 2;

/** Everyone who may be an act's boss, the one it lists first. */
export const bossesOf = (act: ActDef): readonly BossDef[] => [act.boss, ...(act.others?.bosses ?? [])];
/** Those of them a new run is dealt one of. */
export const drawnBossesOf = (act: ActDef): readonly BossDef[] => bossesOf(act).filter((b) => b.undrawn !== true);
export const midpointsOf = (act: ActDef): readonly LeadId[] => [act.midpoint, ...(act.others?.midpoints ?? [])];
export const lateCasesOf = (act: ActDef): readonly CaseId[] => (act.lateCase === undefined ? [] : [act.lateCase, ...(act.others?.lateCases ?? [])]);
/** Every case a boss is played as, whatever the flags choose. */
export const casesOfBoss = (b: BossDef): readonly CaseId[] => [...b.variants.map((v) => v.case), b.fallback];

export function casesOfLead(game: Game, id: LeadId): readonly CaseId[] {
  const t = leadDef(game.content, id).target;
  return t.kind === "case" ? [t.case] : t.routes.map((r) => r.case);
}

/** Every case a run of the game can deal, in any act. */
export function casesDealt(game: Game): readonly CaseId[] {
  const leads = (Object.keys(game.content.leads) as LeadId[]).flatMap((id) => casesOfLead(game, id));
  const placed = game.content.acts.flatMap((a) => [...a.coldOpens, ...lateCasesOf(a), ...drawnBossesOf(a).flatMap(casesOfBoss)]);
  return [...new Set([...leads, ...placed])];
}

/** `all` with the one met longest ago first and, among those met alike, in an order the seed rolls. */
function pile<T>(seed: Seed, act: ActNo, place: string, all: readonly T[], idsOf: (x: T) => readonly string[], met: MetCases): T[] {
  const key = rngKeys.deal(act, place);
  return all
    .map((x, i) => ({ x, last: Math.max(0, ...idsOf(x).map((c) => met[c] ?? 0)), roll: rollBelow(seed, key, i, 1 << 30) }))
    .sort((a, b) => a.last - b.last || a.roll - b.roll)
    .map((e) => e.x);
}

/** The run's deal, or undefined where nothing is dealt: no place has two for it and no last run is known. */
export function dealFor(game: Game, setup: { readonly seed: Seed; readonly difficulty: Difficulty; readonly met?: MetCases; readonly runsPlayed?: number; readonly opened?: readonly CaseId[] }): Deal | undefined {
  const met = setup.met ?? {};
  const places: Partial<Record<ActNo, DealtPlaces>> = {};
  for (const act of game.content.acts) {
    const top = <T>(place: string, all: readonly T[], casesOf: (x: T) => readonly CaseId[]): T | undefined => (all.length < 2 ? undefined : pile(setup.seed, act.act, place, all, casesOf, met)[0]);
    const boss = top("boss", drawnBossesOf(act), casesOfBoss)?.fallback;
    const midpoint = top("midpoint", midpointsOf(act), (l) => casesOfLead(game, l));
    const late = top("late", lateCasesOf(act), (c) => [c]);
    // An act offers up to Hard's number of elites (leads.ts actElites): with more listed, the pile says which, and in what order.
    const offered = game.content.economy.hard.elites;
    const elites = act.elites.length > offered ? pile(setup.seed, act.act, "elites", act.elites, (l) => casesOfLead(game, l), met).slice(0, offered) : undefined;
    const openings = act.opensOn !== undefined && act.opensOn.length > OPENINGS ? pile(setup.seed, act.act, "openings", act.opensOn, (l) => casesOfLead(game, l), met).slice(0, OPENINGS) : undefined;
    const calling = (game.content.callers?.list ?? []).filter((c) => c.act === act.act && c.on === undefined);
    const callers = calling.length < 2 ? undefined : pile(setup.seed, act.act, "callers", calling, (c) => [c.id], met).map((c) => c.id);
    const first = (game.content.map?.early ?? []).filter((e) => e.act === act.act).flatMap((e) => e.rooms);
    const early = first.length < 2 ? undefined : pile(setup.seed, act.act, "early", first, (c) => [c], met);
    // Who has met none has them as the module lays them, and a run with no profile too.
    const known = game.content.map?.asks?.[act.act] ?? [];
    const asks = known.some((id) => met[id] !== undefined) ? pile(setup.seed, act.act, "asks", known, (id) => [id], met) : undefined;
    if (boss === undefined && midpoint === undefined && late === undefined && elites === undefined && openings === undefined && callers === undefined && early === undefined && asks === undefined) continue;
    places[act.act] = { ...(boss === undefined ? {} : { boss }), ...(midpoint === undefined ? {} : { midpoint }), ...(late === undefined ? {} : { late }), ...(elites === undefined ? {} : { elites }), ...(openings === undefined ? {} : { openings }), ...(callers === undefined ? {} : { callers }), ...(early === undefined ? {} : { early }), ...(asks === undefined ? {} : { asks }) };
  }
  const runs = setup.runsPlayed ?? 0;
  const lastMet = runs === 0 ? [] : Object.keys(met).filter((c) => met[c] === runs).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const isRelic = (id: string): boolean => game.content.relics[id as RelicId] !== undefined;
  const relics = lastMet.filter(isRelic) as RelicId[];
  const last = lastMet.filter((id) => !isRelic(id)) as CaseId[];
  const opened = setup.opened ?? [];
  return Object.keys(places).length === 0 && lastMet.length === 0 && opened.length === 0 ? undefined : { places, last, ...(relics.length === 0 ? {} : { relics }), ...(opened.length === 0 ? {} : { opened }) };
}

/** The dealt bosses a run on a map has shown its player: a map shows who waits at the end of its act from the first step. */
export const bossesShown = (run: RunState): readonly CaseId[] =>
  run.map === undefined ? [] : Object.entries(run.deal?.places ?? {}).flatMap(([act, p]) => (Number(act) <= run.act && p.boss !== undefined ? [p.boss] : []));

/** The cases this run met, each one closed and the one it was lost in, the bosses its maps showed, the callers, what the module's event stops asked, and the relics of its first choice. */
export function metIn(state: GameState): readonly string[] {
  const lost = state.screen.screen === "encounter" ? state.screen.enc.caseId : state.run.lastEncounter?.case;
  return [...new Set([...state.run.closed, ...(lost === undefined ? [] : [lost]), ...bossesShown(state.run), ...(state.run.called ?? []).map((c) => c.id), ...(state.run.asked ?? []), ...(state.run.shown?.first ?? [])])];
}

const dealt = new WeakMap<ActDef, Map<string, ActDef>>();

/** `act` as this run was dealt it: its boss, midpoint, late case, elites and openings are the run's. */
export function dealtAct(act: ActDef, run: Pick<RunState, "deal">): ActDef {
  const p = run.deal?.places[act.act];
  if (p === undefined) return act;
  const key = `${p.boss ?? ""}/${p.midpoint ?? ""}/${p.late ?? ""}/${(p.elites ?? []).join()}/${(p.openings ?? []).join()}`;
  let of = dealt.get(act);
  if (of === undefined) dealt.set(act, (of = new Map()));
  let out = of.get(key);
  if (out === undefined) {
    const [first, ...rest] = p.elites ?? [];
    const [opening, ...others] = p.openings ?? [];
    out = {
      ...act,
      boss: bossesOf(act).find((b) => b.fallback === p.boss) ?? act.boss,
      midpoint: p.midpoint ?? act.midpoint,
      ...(p.late === undefined ? {} : { lateCase: p.late }),
      ...(first === undefined ? {} : { elites: [first, ...rest] }),
      ...(opening === undefined ? {} : { opensOn: [opening, ...others] }),
    };
    of.set(key, out);
  }
  return out;
}
