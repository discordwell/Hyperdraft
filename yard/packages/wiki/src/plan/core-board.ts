// The acts of a game on core whose run is a lead board and no map (core run/leads.ts, run/days.ts): each day he follows a
// fight that has come to the board or takes a day off, and the last day is the boss's. A day is a stop of the plan. The
// acts are counted from runs played by core's own functions, the same ones at every build: what is on the board each day,
// and what a run that takes any of it as likely has passed. core-deal.ts deals along a way with `followAny`.

import type { Action, ActNo, CallerDef, CallerWay, CaseId, CaseTier, DayOff, Game, GameState, RunState, Sim, StopKindDef } from "@yard/core";
import { MIDPOINT_DAY, SCHEMA, actDef, boardAction, boardActions, callerAct, callerNow, capitalize, createLog, eliteDays, encSim, fenceAction, finishEncounter, initialRun, lastFreeDay, leadLifespan, openFirstChoice, orList, rewardAction, seed, startDay, studyAction, wordsOf } from "@yard/core";
import type { Laid } from "./core-acts.ts";
import type { Tally } from "./core-acts.ts";
import { countedAct, hardShares, tally } from "./core-acts.ts";
import { BOSS } from "./core-stops.ts";
import type { StopGroup } from "./core-stops.ts";
import { numberWord } from "./core-words.ts";
import { rolls } from "./odds.ts";
import type { StopId } from "./plan.ts";

const FIGHT: StopId = "fight";
const HARD: StopId = "hard";
const OFF = ["rest", "study", "fence"] as const satisfies readonly DayOff[];
/** So many runs are played for what stands on the board, and so many for each way of taking the hard fights. */
const RUNS = 1000;
const FEWER = 500;

/** What a day may hold, as the kinds of a map would say it: a fight, a hard one, each kind of day off. */
export function boardGroups(game: Game): readonly StopGroup[] {
  const w = wordsOf(game);
  const of = (id: StopId, as: StopGroup["as"], word: string, does: StopKindDef["does"]): StopGroup => ({ id, as, word, kinds: [id], def: { does, word, weight: 1 } });
  return [
    of(FIGHT, "fight", capitalize(w.fight), { does: "fight", tier: "normal" }),
    of(HARD, "hard", `Hard ${w.fight}`, { does: "fight", tier: "elite" }),
    of("rest", "rest", w.dayOffName.rest, { does: "rest" }),
    of("study", "rest", w.dayOffName.study, { does: "study" }),
    of("fence", "shop", w.dayOffName.fence, { does: "fence" }),
  ];
}

type Follow = { readonly lead: RunState["leads"][number]["lead"]; readonly route: 0 | 1 | null; readonly kase: CaseId };
const tierOf = (game: Game, c: CaseId): CaseTier => game.content.cases[c]!.tier;
const stopOfCase = (game: Game, c: CaseId): StopId => (tierOf(game, c) === "elite" ? HARD : tierOf(game, c) === "boss" ? BOSS : FIGHT);

/** The case each way of a lead goes to. */
function waysOf(game: Game, lead: Follow["lead"]): Follow[] {
  const { target } = game.content.leads[lead]!;
  return target.kind === "case" ? [{ lead, route: null, kase: target.case }] : target.routes.map((r, i) => ({ lead, route: i as 0 | 1, kase: r.case }));
}
/** The fights of the board he may follow now. */
const open = (game: Game, state: GameState): Follow[] => boardActions(game, state).flatMap((a) => (a.t === "follow" ? waysOf(game, a.lead).filter((f) => f.route === a.route) : []));

/** The stop a day's action goes to; a day with nothing on the board brings a fight of the street. */
const stopOf = (game: Game, a: Action): StopId => (a.t === "offDuty" ? a.what : a.t === "follow" ? stopOfCase(game, waysOf(game, a.lead).find((f) => f.route === a.route)!.kase) : FIGHT);

/**
 * Takes the day a way asks for: the day off, or a fight of that kind on the board, the one the act's calendar will not let
 * him leave before any other. Where none of the kind has come to the board yet, one of the act's own is laid there.
 */
export function followAny(sim: Sim, stop: StopId, pick: (below: number) => number): void {
  const { game, state } = sim;
  const { run } = state;
  const off = OFF.find((what) => what === stop);
  if (off !== undefined) {
    // A relic he took may cost him a day off an act: the way is gone all the same.
    run.offDutyLeft = Math.max(1, run.offDutyLeft);
    return boardAction(sim, { t: "offDuty", what: off });
  }
  const act = actDef(game, run);
  const of = (all: readonly Follow[]): Follow[] => all.filter((f) => stopOfCase(game, f.kase) === stop);
  // One gone sour pays no card of its own: he leaves it.
  const sour = new Set(run.leads.filter((l) => l.soured).map((l) => l.lead));
  const here = of(open(game, state)).filter((f) => !sour.has(f.lead));
  const must = here.find((f) => f.lead === act.midpoint);
  let go = must ?? here[pick(here.length)];
  if (go === undefined) {
    const fresh = of([...act.elites, ...act.pool].flatMap((l) => waysOf(game, l))).filter((f) => !run.closed.includes(f.kase));
    const all = fresh.length > 0 ? fresh : of(act.street.flatMap((l) => waysOf(game, l)));
    go = all[pick(all.length)];
    if (go === undefined) throw new Error(`act ${run.act} of ${game.content.name} has no ${stop} left for day ${run.day}`);
    run.leads = run.leads.filter((l) => l.lead !== go!.lead);
    run.leads.push({ lead: go.lead, lastDay: run.day, soured: false });
    if (!run.offered.includes(go.lead)) run.offered.push(go.lead);
  }
  boardAction(sim, { t: "follow", lead: go.lead, route: go.route });
}

/** Whether an answer costs a day, or begins a fight that takes none. */
const movesDays = (w: CallerWay): boolean => [...(w.pays ?? []), ...w.gets].some((x) => "days" in x || "tonight" in x);
/** Whether an answer moves only his health and his money, and nobody comes back for it: what he holds and what he meets stay as they were. */
const movesNothing = (game: Game, c: CallerDef, w: CallerWay): boolean =>
  [...(w.pays ?? []), ...w.gets].every((x) => "gold" in x || "hp" in x || "maxHp" in x || "heal" in x) &&
  !game.content.callers!.list.some((o) => o.on?.answered?.caller === c.id && o.on.answered.way === w.id);

/**
 * Whoever calls of a morning (core run/callers.ts) stands before the board until he has an answer. The plan counts nothing
 * of callers, so he is given one that moves nothing it counts, where there is one, and else one that leaves the day alone.
 * False where nobody stands there. Regression (2026-12-22): any answer was as likely, and one that costs a day or begins a
 * fight put every later day of the act one off.
 */
export function answerCaller(sim: Sim, pick: (below: number) => number): boolean {
  const { game, state } = sim;
  const may = boardActions(game, state);
  if (may.length === 0 || !may.every((a) => a.t === "mech")) return false;
  const c = callerNow(game, state.run);
  const which = (fits: (w: CallerWay) => boolean): Action[] => may.filter((a) => c !== null && a.t === "mech" && c.ways.some((w) => callerAct(c, w) === a.payload && fits(w)));
  const from = [which((w) => movesNothing(game, c!, w)), which((w) => !movesDays(w)), may].find((all) => all.length > 0)!;
  boardAction(sim, from[pick(from.length)]!);
  return true;
}

/** One act of a run: day by day what stood on the board, what he took and whom he fought, and every fight that came to the board. */
type Played = { readonly days: { readonly on: readonly StopId[]; readonly took: StopId; kase: CaseId | null }[]; readonly came: Map<string, StopId> };
type Choose = (stops: readonly StopId[], pick: (below: number) => number) => number;

/** Plays a run to its end, every fight won: each day `choose` says which of the board's stops he takes, a stop standing there once for each fight of its kind. */
function played(game: Game, n: number, choose: Choose): ReadonlyMap<ActNo, Played> {
  const next = rolls(n * 31 + 7);
  const pick = (below: number): number => Math.floor(next() * below);
  const run = initialRun(game, { seed: seed(n + 1), difficulty: "regular" });
  const state: GameState = { schema: SCHEMA, contentHash: "plan", run, screen: { screen: "board" } };
  const sim: Sim = { game, state, log: createLog(false) };
  const out = new Map<ActNo, Played>(game.content.acts.map(({ act }) => [act, { days: [], came: new Map() }]));
  if (game.content.firstChoice?.at === "start") openFirstChoice(sim);
  else startDay(sim);
  for (;;) {
    const { screen } = state;
    const { days, came } = out.get(run.act)!;
    switch (screen.screen) {
      case "over":
        return out;
      case "encounter": {
        const es = encSim(sim);
        const kase = es.enc.caseId;
        // One a caller's answer began takes no day; one the calendar brings itself, the act's first, its late one, the boss, does.
        if (es.enc.tonight !== true && days.length < run.day) {
          const stop = stopOfCase(game, kase);
          days.push({ on: [stop], took: stop, kase });
          came.set(`day ${run.day}`, stop);
        } else if (es.enc.tonight !== true) days.at(-1)!.kase = kase;
        es.enc.outcome = "victory";
        finishEncounter(es);
        break;
      }
      case "reward": {
        const head = screen.queue[0]!;
        rewardAction(sim, head.choice === "card" ? { t: "takeCard", card: head.options[0]!.card } : head.choice === "thing" ? { t: "takeThing", at: 0 } : { t: "takeRelic", relic: head.options[0]! });
        break;
      }
      case "fence":
        fenceAction(sim, { t: "leaveFence" });
        break;
      case "study":
        studyAction(sim, { t: "finishStudy" });
        break;
      case "board": {
        if (answerCaller(sim, pick)) break;
        const may = boardActions(game, state).flatMap((a) => (a.t === "mech" ? [] : [{ a, stop: stopOf(game, a) }]));
        for (const l of run.leads) came.set(l.lead, stopOfCase(game, waysOf(game, l.lead)[0]!.kase));
        const on = may.map((m) => m.stop);
        const { a, stop } = may[choose(on, pick)]!;
        days.push({ on, took: stop, kase: null });
        boardAction(sim, a);
        break;
      }
    }
  }
}

/** Any of the board's kinds, each as likely however many fights stand there, then any one of it. */
const anyKind: Choose = (stops, pick) => {
  const kinds = [...new Set(stops)];
  return anyOf(stops, kinds[pick(kinds.length)]!, pick);
};
const anyOf = (stops: readonly StopId[], kind: StopId, pick: (below: number) => number): number => {
  const at = stops.flatMap((s, i) => (s === kind ? [i] : []));
  return at[pick(at.length)]!;
};
const hardFirst: Choose = (stops, pick) => (stops.includes(HARD) ? anyOf(stops, HARD, pick) : anyKind(stops, pick));
const hardNever: Choose = (stops, pick) => {
  const others = stops.filter((s) => s !== HARD);
  return others.length === 0 ? pick(stops.length) : anyOf(stops, others[anyKind(others, pick)]!, pick);
};

/** The calendar's own rules, a line each. */
function says(game: Game, act: ActNo, runs: readonly RunState[]): string[] {
  const eco = game.content.economy;
  const w = wordsOf(game);
  const at = runs.map((run) => ({ ...run, act }));
  const off = orList(OFF.map((what) => w.dayOffName[what]));
  const last = lastFreeDay(game, at[0]!);
  const days = at.map((run) => eliteDays(game, run));
  const span = (i: number): string => {
    const all = days.flatMap((d) => ((d[i] ?? 0) > 0 ? [d[i]!] : []));
    const [from, to] = [Math.min(...all), Math.max(...all)];
    return from === to ? `at stop ${from}` : `between stops ${from} and ${to}`;
  };
  const elites = days[0]!.length;
  // How long a fight stands on the board, where that is shorter than the act.
  const def = actDef(game, at[0]!);
  const stands = [...def.pool, ...def.elites, ...def.street].map((l) => leadLifespan(game, at[0]!, game.content.leads[l]!));
  const [least, most] = [Math.min(...stands), Math.max(...stands)];
  const sour = [...def.pool, ...def.elites, ...def.street].some((l) => game.content.leads[l]!.cold.cold === "sour");
  return [
    `Up to ${numberWord(eco.leadCap)} ${w.fight}s to choose from at once.${least > last ? "" : ` One you leave is gone after ${least === most ? least : `${least} to ${most}`} stops.${sour ? " Some go sour first: harder, and no page of cards for it." : ""}`}`,
    ...(elites === 0 ? [] : [elites === 1 ? `The hard ${w.fight} joins them ${span(0)}.` : `One hard ${w.fight} joins them ${span(0)}, another ${span(1)}.`]),
    `One ${w.fight} comes at stop ${MIDPOINT_DAY} that you must take by stop ${last}.`,
    `${off}: ${numberWord(eco.offDutyPerAct)} an act in all${eco.offDutyWhen === "afterLead" ? `, never two running, the first once you have chosen a ${w.fight}` : ""}.`,
  ];
}

/** The game with nothing to choose after a fight or in its shop: what comes to the board hangs on none of it, and rolling it is most of a run's time. */
function boardAlone(game: Game): Game {
  const { economy } = game.content;
  return { ...game, content: { ...game.content, economy: { ...economy, offerSize: 0, eliteRelicOffer: 0, fence: { ...economy.fence, cards: 0, relics: 0 } } } };
}

/** Every act read from its runs. */
export function layBoards(whole: Game): ReadonlyMap<ActNo, Laid> {
  const game = boardAlone(whole);
  const groups = boardGroups(game);
  const kinds = [...groups.map((g) => g.id), BOSS];
  const play = (choose: Choose, runs: number) => Array.from({ length: runs }, (_, i) => played(game, i, choose));
  const [any, most, fewest] = [play(anyKind, RUNS), play(hardFirst, FEWER), play(hardNever, FEWER)];
  const runs = Array.from({ length: RUNS }, (_, i) => initialRun(game, { seed: seed(i + 1), difficulty: "regular" }));
  const off = Object.fromEntries(OFF.map((what) => [what, game.content.economy.offDutyPerAct]));
  return new Map(
    game.content.acts.map(({ act }) => {
      const met = new Map<StopId, Map<CaseId, number>>();
      const rows: Tally[] = [];
      for (const { days } of any.map((r) => r.get(act)!))
        days.forEach(({ on, took, kase }, i) => {
          const row = (rows[i] ??= {});
          for (const stop of on) row[stop] = (row[stop] ?? 0) + 1;
          if (kase === null) return;
          const at = met.get(took) ?? new Map<CaseId, number>();
          at.set(kase, (at.get(kase) ?? 0) + 1);
          met.set(took, at);
        });
      const wayOf = (r: ReadonlyMap<ActNo, Played>): StopId[] => r.get(act)!.days.map((d) => d.took);
      const byHard = (all: typeof any) => all.map(wayOf).map((stops) => ({ n: stops.filter((s) => s === HARD).length, stops }));
      const holds = any.map((r) => ({ ...tally([...r.get(act)!.came.values()]), ...off }));
      return [act, countedAct({ kinds, rows, holds, ways: any.map(wayOf), most: byHard(most), fewest: byHard(fewest), met, where: (_shares, n) => [...says(game, act, runs), ...hardShares(n, "runs", wordsOf(game).fight)] })];
    }),
  );
}
