// The deal: who stands in an act's fixed places this run, where the content lists more than one for a place (ActDef
// `others`), and what the player's last run met. What a player met goes to the bottom of its pile: a place takes the one
// met longest ago, and a lead to a case of the last run is drawn only when no other is left (leads.ts drawLead). It is
// written into the run as it starts, so a seed replays, and a run saved before it plays the act as listed. Unit: run
// layer (U5).

import type { ActNo, ActDef, BossDef } from "../content.ts";
import type { Game } from "../rules.ts";
import type { CaseId, LeadId, Seed } from "../ids.ts";
import type { Deal, DealtPlaces, GameState, RunState } from "../state.ts";
import type { Difficulty } from "../content.ts";
import { rngKeys } from "../rng-keys.ts";
import { rollBelow } from "../rng.ts";
import { leadDef } from "../engine/lookup.ts";

/** When the player last met each case, as the number of the run it was met in (Profile `met`); a case not in it was never met. */
export type MetCases = Readonly<Record<CaseId, number>>;

/** Everyone who may be an act's boss, the one it lists first. */
export const bossesOf = (act: ActDef): readonly BossDef[] => [act.boss, ...(act.others?.bosses ?? [])];
export const midpointsOf = (act: ActDef): readonly LeadId[] => [act.midpoint, ...(act.others?.midpoints ?? [])];
export const lateCasesOf = (act: ActDef): readonly CaseId[] => (act.lateCase === undefined ? [] : [act.lateCase, ...(act.others?.lateCases ?? [])]);
/** The leads an act may open its board on; none where it starts in its first case. */
export const opensOf = (act: ActDef): readonly LeadId[] => (act.opensOn === undefined ? [] : [act.opensOn, ...(act.others?.opens ?? [])]);
/** Every case a boss is played as, whatever the flags choose. */
export const casesOfBoss = (b: BossDef): readonly CaseId[] => [...b.variants.map((v) => v.case), b.fallback];

export function casesOfLead(game: Game, id: LeadId): readonly CaseId[] {
  const t = leadDef(game.content, id).target;
  return t.kind === "case" ? [t.case] : t.routes.map((r) => r.case);
}

/** `all` with the one met longest ago first and, among those met alike, in an order the seed rolls. */
function pile<T>(seed: Seed, act: ActNo, place: string, all: readonly T[], casesOf: (x: T) => readonly CaseId[], met: MetCases): T[] {
  const key = rngKeys.deal(act, place);
  return all
    .map((x, i) => ({ x, last: Math.max(0, ...casesOf(x).map((c) => met[c] ?? 0)), roll: rollBelow(seed, key, i, 1 << 30) }))
    .sort((a, b) => a.last - b.last || a.roll - b.roll)
    .map((e) => e.x);
}

/** The run's deal, or undefined where nothing is dealt: no place has two for it and no last run is known. */
export function dealFor(game: Game, setup: { readonly seed: Seed; readonly difficulty: Difficulty; readonly met?: MetCases; readonly runsPlayed?: number }): Deal | undefined {
  const met = setup.met ?? {};
  const places: Partial<Record<ActNo, DealtPlaces>> = {};
  for (const act of game.content.acts) {
    const top = <T>(place: string, all: readonly T[], casesOf: (x: T) => readonly CaseId[]): T | undefined => (all.length < 2 ? undefined : pile(setup.seed, act.act, place, all, casesOf, met)[0]);
    const opens = top("opens", opensOf(act), (l) => casesOfLead(game, l));
    const boss = top("boss", bossesOf(act), casesOfBoss)?.fallback;
    const midpoint = top("midpoint", midpointsOf(act), (l) => casesOfLead(game, l));
    const late = top("late", lateCasesOf(act), (c) => [c]);
    // An act offers up to Hard's number of elites (leads.ts actElites): with more listed, the pile says which, and in what order.
    const offered = game.content.economy.hard.elites;
    const elites = act.elites.length > offered ? pile(setup.seed, act.act, "elites", act.elites, (l) => casesOfLead(game, l), met).slice(0, offered) : undefined;
    if (opens === undefined && boss === undefined && midpoint === undefined && late === undefined && elites === undefined) continue;
    places[act.act] = { ...(opens === undefined ? {} : { opens }), ...(boss === undefined ? {} : { boss }), ...(midpoint === undefined ? {} : { midpoint }), ...(late === undefined ? {} : { late }), ...(elites === undefined ? {} : { elites }) };
  }
  const runs = setup.runsPlayed ?? 0;
  const last = runs === 0 ? [] : (Object.keys(met) as CaseId[]).filter((c) => met[c] === runs).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return Object.keys(places).length === 0 && last.length === 0 ? undefined : { places, last };
}

/** The cases this run met: each one closed, and the one it was lost in. */
export function casesMet(state: GameState): readonly CaseId[] {
  const lost = state.screen.screen === "encounter" ? state.screen.enc.caseId : state.run.lastEncounter?.case;
  return [...new Set([...state.run.closed, ...(lost === undefined ? [] : [lost])])];
}

const dealt = new WeakMap<ActDef, Map<string, ActDef>>();

/** `act` as this run was dealt it: its boss, midpoint, late case and elites are the run's. */
export function dealtAct(act: ActDef, run: Pick<RunState, "deal">): ActDef {
  const p = run.deal?.places[act.act];
  if (p === undefined) return act;
  const key = `${p.opens ?? ""}/${p.boss ?? ""}/${p.midpoint ?? ""}/${p.late ?? ""}/${(p.elites ?? []).join()}`;
  let of = dealt.get(act);
  if (of === undefined) dealt.set(act, (of = new Map()));
  let out = of.get(key);
  if (out === undefined) {
    const [first, ...rest] = p.elites ?? [];
    out = {
      ...act,
      ...(p.opens === undefined ? {} : { opensOn: p.opens }),
      boss: bossesOf(act).find((b) => b.fallback === p.boss) ?? act.boss,
      midpoint: p.midpoint ?? act.midpoint,
      ...(p.late === undefined ? {} : { lateCase: p.late }),
      ...(first === undefined ? {} : { elites: [first, ...rest] }),
    };
    of.set(key, out);
  }
  return out;
}
