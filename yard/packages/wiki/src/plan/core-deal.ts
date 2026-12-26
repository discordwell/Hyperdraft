// Runs of a game on core dealt along a way of its plan, to hold the plan against (held.ts). The run is the game's own:
// core starts it, goes from stop to stop, closes each fight as won and answers each choice through the functions a
// player's step calls. Only the road is laid here, one stop a row in place of a map, so that it is the way asked for.

import type { Action, ActNo, CaseDef, CaseId, Difficulty, Game, GameState, MapState, MapStop, PayWay, RelicDef, Sim, StopKind } from "@yard/core";
import {
  LAST_STOP,
  SCHEMA,
  actRulesOf,
  boardAction,
  boardActions,
  cardsBeside,
  cardsForSale,
  choosingAt,
  createLog,
  encSim,
  fenceAction,
  finishEncounter,
  initialRun,
  onMap,
  openFirstChoice,
  rewardAction,
  seed,
  startDay,
  stopAt,
  stopId,
  studyAction,
  studyActions,
  travel,
} from "@yard/core";
import type { OwnPlan, PlanSource } from "./core.ts";
import { layActs, layings } from "./core-acts.ts";
import type { Laid } from "./core-acts.ts";
import { answerCaller, followAny } from "./core-board.ts";
import { BOSS, HIDDEN, apartOf, eachKind, kindsBehind, stopGroups } from "./core-stops.ts";
import type { Apart } from "./core-stops.ts";
import type { Deal, Dealt } from "./held.ts";
import type { StopId } from "./plan.ts";

/** The module's part of a dealt run: what core's screens do not show. */
export type OwnDeal = {
  /** The game with a slow part of its module worked out once and kept, where ten thousand runs would take minutes. It must deal what the game deals, and the game's test says so. */
  readonly game?: Game;
  /** Which of a module's acts he takes where the game has him take one (an event's ways, a stop's one act): by default any, each as likely. */
  readonly takes?: (state: GameState, acts: readonly Action[], pick: (below: number) => number) => Action;
  /** What the module lays before him on the screen as it stands, by the plan's ids, beside what core's own screens show. */
  readonly lays?: (state: GameState) => Dealt | null;
};

/** Whether a relic changes how many cards a page has, for as long as he holds it: the plan's pages are those of a run without one. */
export const changesPages = (relic: RelicDef): boolean => relic.passives.statics.some((s) => s.mod === "economy" && s.field === "offerSize");

/** The game with those relics doing nothing to a page. */
function evenPages(game: Game): Game {
  const relics = Object.entries(game.content.relics);
  if (!relics.some(([, r]) => changesPages(r))) return game;
  const plain = (r: RelicDef): RelicDef => (changesPages(r) ? { ...r, passives: { ...r.passives, statics: r.passives.statics.filter((s) => s.mod !== "economy" || s.field !== "offerSize") } } : r);
  return { ...game, content: { ...game.content, relics: Object.fromEntries(relics.map(([id, r]) => [id, plain(r)])) as typeof game.content.relics } };
}

/**
 * The way he ends a fight that pays by how it ended (core's `PayWay`): one that pays its page of cards, where one does,
 * sooner without a relic beside it, for the plan counts none there. What each way brings is said by the fight's name.
 */
export function endsFor({ pays }: Pick<CaseDef, "pays">): PayWay | undefined {
  return pays?.find((w) => w.card && w.relic !== true) ?? pays?.find((w) => w.card) ?? pays?.[0];
}

/**
 * The game with each such fight ended that way. A fight dealt here is won with the room as it opened, so Two Undertakers
 * paid as with both of them standing, and no run was dealt its cards (Harrow, 2026-12-22): he ends it for what he wants
 * of it, as he takes what he may.
 */
function endedForCards(game: Game): Game {
  const cases = Object.entries(game.content.cases);
  if (!cases.some(([, c]) => (c.pays?.length ?? 0) > 1)) return game;
  const ended = (c: CaseDef): CaseDef => {
    const way = endsFor(c);
    return way === undefined ? c : { ...c, pays: [{ ...way, when: [] }] };
  };
  return { ...game, content: { ...game.content, cases: Object.fromEntries(cases.map(([id, c]) => [id, ended(c)])) as typeof game.content.cases } };
}

/** The game with every lead paying as its case does: a kind of lead (core `Jobs`) pays in the case's place, half of them no cards, and which of the board's leads he follows is his to say. */
function plainLeads(game: Game): Game {
  const { jobs, ...content } = game.content;
  return jobs === undefined ? game : { ...game, content };
}

/**
 * The game with every fight's page of cards the size its plan counts, which the page says (core.ts `earned`), where the
 * game's module counts them by how the fight was fought (core's `Mechanic.offer`). A fight dealt here is won with the room
 * as it opened, so each paid the least (Everybody Back In, 2026-12-22: two cards for an empty cage, where the plan counts three).
 */
function pagesAsCounted(game: Game): Game {
  const { offer, ...defining } = game.rules.mechanics.defining;
  return offer === undefined ? game : { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } } };
}

/** More steps than any run takes: a run that takes more is caught in a circle. */
const STEPS = 2000;

export function coreDeal(source: Pick<PlanSource, "game">, own: Pick<OwnPlan, "deal" | "stops"> = {}, difficulty: Difficulty = "regular"): Deal {
  const game = pagesAsCounted(plainLeads(endedForCards(evenPages(own.deal?.game ?? source.game))));
  const mapped = onMap(game);
  const roads = roadsOf(game, apartOf(own));
  const log = createLog(false);
  return (n, route, pick) => {
    const run = initialRun(game, { seed: seed(n + 1), difficulty });
    const state: GameState = { schema: SCHEMA, contentHash: "plan", run, screen: { screen: "board" } };
    const sim: Sim = { game, state, log };
    const acts = game.content.acts.map((a) => a.act);
    // Where each act's stops begin among all that is dealt, what the run opens with standing first.
    const begins = route.reduce<number[]>((at, way) => [...at, at.at(-1)! + way.length], [1]);
    const dealt = Array.from({ length: begins.at(-1)! }, () => ({ free: [] as string[], sale: [] as string[] }));
    let at = 0;
    // Whether what this step lays comes of somebody who called of a morning, which no stop gives and the plan does not count.
    let called = false;
    const lay = (what: Partial<Dealt>, to = at): void => {
      if (called) return;
      dealt[to]!.free.push(...(what.free ?? []));
      dealt[to]!.sale.push(...(what.sale ?? []));
    };
    if (mapped) run.map = roads(acts[0]!, route[0]!, pick);
    if (game.content.firstChoice?.at === "start") openFirstChoice(sim);
    else startDay(sim);
    // The act whose road is laid but not yet begun: the run stands at the last fight of the act before it.
    let next: number | null = null;
    for (let steps = 0; steps < STEPS; steps++) {
      const { screen } = state;
      called = false;
      if (screen.screen === "over") return dealt;
      if (next !== null && run.act === acts[next]) {
        run.map!.at = null;
        next = null;
        const first = run.map!.stops[0]!;
        if (state.screen.screen === "board") travel(sim, first.id);
        continue;
      }
      const act = acts.indexOf(run.act);
      if (next === null) {
        const here = run.map === undefined ? null : stopAt(run.map);
        at = !mapped ? begins[act]! + run.day - 1 : here === null ? (act === 0 ? 0 : begins[act]! - 1) : begins[act]! + here.row;
      }
      const more = own.deal?.lays?.(state);
      if (more !== undefined && more !== null) lay(more);
      const relics = new Set<string>(run.relics);
      const chosen = new Set<string>();
      switch (screen.screen) {
        case "encounter": {
          // The next act's road goes under the run before its boss closes, for the act may end in that step: it stands
          // at that road's last stop meanwhile, which is all the day's end asks of a map.
          if (mapped && stopAt(run.map!)?.kind === LAST_STOP && act + 1 < acts.length) {
            next = act + 1;
            const road = roads(acts[next]!, route[next]!, pick);
            run.map = { ...road, at: road.stops.at(-1)!.id };
          }
          const es = encSim(sim);
          called = es.enc.tonight === true;
          es.enc.outcome = "victory";
          finishEncounter(es);
          break;
        }
        case "reward": {
          called = screen.stays === true || screen.tonight === true;
          const head = screen.queue[0]!;
          const opening = (head as { readonly opening?: true }).opening === true;
          if (head.choice === "card") {
            const { options } = head;
            lay({ free: options.flatMap((o) => [`c:${o.card}`, ...((o as { readonly partner?: { readonly card: string } }).partner === undefined ? [] : [`c:${(o as { readonly partner?: { readonly card: string } }).partner!.card}`])]) }, opening ? 0 : at);
            rewardAction(sim, { t: "takeCard", card: options[pick(options.length)]!.card });
          } else if (head.choice === "thing") {
            // A relic among them is said and not counted: it is one he has not seen.
            const others = head.options.flatMap((o, i) => (o.gives === "relic" ? [] : [i]));
            rewardAction(sim, { t: "takeThing", at: others[pick(others.length)] ?? 0 });
          } else {
            lay({ free: head.options.map((id) => `r:${id}`) }, opening ? 0 : at);
            const relic = head.options[pick(head.options.length)]!;
            chosen.add(relic);
            rewardAction(sim, { t: "takeRelic", relic });
          }
          break;
        }
        case "fence":
          lay({ sale: [...[...cardsForSale(screen.stock).map((c) => c.slot.offer), ...cardsBeside(screen.stock)].map((c) => `c:${c.card}`), ...screen.stock.relics.map((x) => `r:${x.relic}`)] });
          fenceAction(sim, { t: "leaveFence" });
          break;
        case "study": {
          // While finishing goes back to the stop's choices (`StudyScreen.back`) he makes a card better first, or a stop
          // where nobody can rest would be gone round for ever.
          const better = screen.back === true ? studyActions(game, state).find((a) => a.t === "upgrade") : undefined;
          studyAction(sim, better ?? { t: "finishStudy" });
          break;
        }
        case "board": {
          if (!mapped) {
            called = answerCaller(sim, pick);
            if (!called) followAny(sim, route[act]![run.day - 1]!, pick);
            break;
          }
          const choosing = choosingAt(game, run);
          const may = boardActions(game, state);
          const ways = may.filter((a) => a.t === "mech");
          // What a module gives there he takes, and a choice of the stop's own is a rest where it has one.
          const go = choosing !== null && !may.every((a) => a.t === "mech") ? may.find((a) => a.t === "offDuty" && a.what === "rest") ?? may[0]! : may.find((a) => a.t === "travel") ?? (own.deal?.takes?.(state, ways, pick) ?? ways[pick(ways.length)]!);
          boardAction(sim, go);
          break;
        }
      }
      // A relic that came with no choice of his: a case's own, or a module's.
      for (const id of run.relics) if (!relics.has(id) && !chosen.has(id)) lay({ free: [`r:${id}`] });
    }
    throw new Error(`run ${n} does not end in ${STEPS} steps`);
  };
}

/** One of these, as often as it was counted; nothing where none was. */
function counted<T>(all: readonly (readonly [T, number])[], pick: (below: number) => number): T | undefined {
  let at = pick(all.reduce((n, [, stood]) => n + stood, 0));
  return all.find(([, stood]) => (at -= stood) < 0)?.[0];
}

/**
 * Lays an act's road along the stops of a way: the kinds the game would put there, each fight one of its kind's pool as
 * often as the act's own maps have it at such a stop, none twice until all have stood. Regression (2026-12-22): each was
 * as likely as the next, and Only Skating's maps put one of Act 2's three hard fights at seven of ten.
 */
function roadsOf(game: Game, apart: Apart): (act: ActNo, way: readonly StopId[], pick: (below: number) => number) => MapState {
  const known = new Map<string, ReturnType<typeof kindsBehind>>();
  const kindsAt = (act: ActNo, stop: StopId): ReturnType<typeof kindsBehind> => {
    const key = `${act} ${stop}`;
    const had = known.get(key);
    if (had !== undefined) return had;
    const rules = actRulesOf(game, act)!;
    const group = eachKind(stopGroups(rules, apart)).find((g) => g.id === stop);
    if (group === undefined) throw new Error(`${stop} is no stop of ${game.content.name}'s map`);
    const kinds = kindsBehind(game, act, rules, group);
    if (kinds.length === 0) throw new Error(`no ${stop} stands in act ${act}`);
    known.set(key, kinds);
    return kinds;
  };
  let maps: ReadonlyMap<ActNo, Laid> | undefined;
  /** The act's own maps, counted, as its plan is. */
  const laid = (act: ActNo): Laid => (maps ??= layActs(game, layings(game), apart)).get(act)!;
  /** What a stop the map hides turns out to be at this row: any that stood there on the act's own maps, as often as it did. */
  const turnsOut = (act: ActNo, row: number, pick: (below: number) => number): StopId => {
    const kind = counted(Object.entries(laid(act).behind?.[row] ?? {}), pick);
    if (kind === undefined) throw new Error(`no hidden stop stands at row ${row + 1} of act ${act}`);
    return kind;
  };
  return (act, way, pick) => {
    const rules = actRulesOf(game, act)!;
    const through = rules.spacing?.through ?? {};
    const stood = new Set<CaseId>();
    const stops = way.map((stop, row): MapStop => {
      const to = row + 1 < way.length ? [stopId(row + 1, 0)] : [];
      const at = { id: stopId(row, 0), row, col: 0, to };
      if (stop === BOSS) return { ...at, kind: LAST_STOP, case: null };
      const is = stop === HIDDEN ? turnsOut(act, row, pick) : stop;
      const kinds = kindsAt(act, is);
      const drawn = kinds.filter((k) => k.def.weight > 0);
      const kind = kinds.find((k) => k.kind === (through[row] as StopKind | undefined)) ?? drawn[pick(drawn.length)] ?? kinds[0]!;
      if (kind.cases.length === 0 || kind.def.dealt !== undefined) return { ...at, kind: kind.kind, case: null };
      const fresh = kind.cases.filter((c) => !stood.has(c));
      const from = fresh.length > 0 ? fresh : kind.cases;
      const met = laid(act).met.get(is);
      const kase = counted(from.map((c) => [c, met?.get(c) ?? 0] as const), pick) ?? from[pick(from.length)]!;
      stood.add(kase);
      return { ...at, kind: kind.kind, case: kase };
    });
    return { act, stops, at: null, taken: [], passed: [] };
  };
}
