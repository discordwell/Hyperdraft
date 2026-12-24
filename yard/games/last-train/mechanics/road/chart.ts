// What the road does to the act's chart: what stands at each Unknown stop, and the fights it puts on the line ahead.
//
// Each Unknown stop is dealt its happening once, as the act's second day starts, so what Ezra sees there is what stands there. No line
// passes the same one twice while there are enough of them, and where one does, another stands at the second. Each stands no lower than
// its scene's row in the story where one can. A stop's roll is the seed's.
//
// `RoadRun.laid` holds every stop the road has turned into another fight, with what it was, so one met puts the rest back.

import type { CaseId, Game, MapStop, RunState } from "../../../../packages/core/src/index.ts";
import { rngKeys, rollBelow, stopAt } from "../../../../packages/core/src/index.ts";
import { story } from "../../bible/story.ts";
import type { CastFight } from "../../content/events/cast.ts";
import { CAST_FIGHTS } from "../../content/events/cast.ts";
import type { EventKey } from "../../content/events/index.ts";
import { EVENTS, EVENT_KEYS } from "../../content/events/index.ts";
import { DEALS, MOST_DEALS } from "../../content/events/offers.ts";
import type { ActNo } from "../../content/keys.ts";
import { FIGHTS, FIGHT_KEYS, fight, fightsOf } from "../../content/keys.ts";
import type { TrainRun } from "../types.ts";
import { offRoad, onRoad, roadOf } from "./state.ts";

/** What can stand at an Unknown stop: a happening, or the Devil with an offer. */
export type Standing = EventKey | "deal";

/** The rows of an act's chart, its last the water before the end of the line. */
const LAST_ROW = 10;

/** The lowest row of the chart a scene may stand on: the story counts the act's line coming in as row 0, the chart its first stops. */
export function rowOfScene(key: string): number {
  const s = story.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`mechanics/road/chart.ts: the bible has no scene ${key}`);
  return Math.max(0, Math.ceil(s.day) - 1);
}

/** Whether a scene of the story plays as the train comes to a row of an act. */
const hasScene = (act: number, row: number): boolean => story.scenes.some((s) => s.act === act && (s.slot === "midpoint" || s.slot === "late") && rowOfScene(s.key) === row);

/** The happening that jumps a row of the line. */
const JUMPS: EventKey = "a3-moon";

/** Whether a happening can stand at a stop. The Big Moon needs a row to jump, and one with no scene of the story on it. */
function fits(key: EventKey, stop: MapStop): boolean {
  if (stop.row < rowOfScene(key)) return false;
  return key !== JUMPS || (stop.row + 2 < LAST_ROW && !hasScene(3, stop.row + 1));
}

/** Whoever waits at the end of the run's act: the one it was dealt, or the act's own. */
const waiting = (run: RunState): CaseId => run.deal?.places[run.act]?.boss ?? fight(fightsOf(run.act as ActNo, "boss")[0]!);
/** The happenings a run can be dealt in its act: not one that is another boss's, nor one that follows another. */
const dealable = (run: RunState): EventKey[] => EVENT_KEYS.filter((k) => ((e) => e.act === run.act && e.after === undefined && (e.boss === undefined || fight(e.boss) === waiting(run)))(EVENTS[k]));

/** What stands at each Unknown stop of the act's chart. */
export function dealt(run: RunState, r: TrainRun | null): Record<string, Standing> {
  const map = run.map;
  if (map === undefined) return {};
  const act = map.act;
  const pool = dealable(run);
  const deal = (DEALS as Readonly<Record<number, { readonly scene: string; readonly most: number }>>)[act];
  const out: Record<string, Standing> = {};
  const used: Partial<Record<Standing, number>> = {};
  /** What each stop's lines have passed before it, and the most offers one of them has. */
  const passed = new Map<string, { readonly met: ReadonlySet<Standing>; readonly deals: number }>();
  const into = (stop: MapStop) => map.stops.filter((s) => s.to.includes(stop.id));
  for (const stop of [...map.stops].sort((a, b) => a.row - b.row || a.col - b.col)) {
    const before = into(stop).map((s) => ({ met: new Set([...(passed.get(s.id)?.met ?? []), ...(out[s.id] === undefined ? [] : [out[s.id]!])]), deals: (passed.get(s.id)?.deals ?? 0) + (out[s.id] === "deal" ? 1 : 0) }));
    const here = { met: new Set(before.flatMap((b) => [...b.met])), deals: Math.max(0, ...before.map((b) => b.deals)) };
    passed.set(stop.id, here);
    if (stop.kind !== "unknown") continue;
    const fresh = pool.filter((k) => !here.met.has(k));
    const may: Standing[] = fresh.filter((k) => fits(k, stop));
    // Twice in the hat: he is the villain, and the one stop of these whose price is said a whole act before it is paid.
    if (deal !== undefined && stop.row >= rowOfScene(deal.scene) && here.deals < deal.most && (roadOf(r).deals ?? 0) + here.deals < MOST_DEALS) may.push("deal", "deal");
    // Every one that may is behind some line to here: any will do, for what a run has met already is changed as it comes (`standsAt`).
    const from = may.length > 0 ? may : pool.filter((k) => k !== JUMPS);
    // Those that stand at the fewest stops so far, so a chart shows as many as it can.
    const least = Math.min(...from.map((k) => used[k] ?? 0));
    const rare = from.filter((k) => (used[k] ?? 0) === least);
    const key = rare[rollBelow(run.seed, rngKeys.event(act, stop.id, "stands"), 0, rare.length)]!;
    out[stop.id] = key;
    used[key] = (used[key] ?? 0) + 1;
  }
  return out;
}

/** Whether a stop has been answered, however it was. */
export const hasMet = (r: TrainRun | null, key: string): boolean => (roadOf(r).met ?? []).some((m) => m.startsWith(`${key}/`));

/** A stop as the run keeps the last one it answered. */
export const stopKey = (run: RunState, stop: MapStop): string => `${run.act}:${stop.id}`;

/** What the run holds of the act's Unknown stops: what each was dealt, or what stood there as she answered it (`keepStanding`). */
const standings = (run: RunState, r: TrainRun | null): Readonly<Record<string, Standing>> => {
  const road = roadOf(r);
  return ((road.act === run.act ? road.stands : undefined) as Readonly<Record<string, Standing>> | undefined) ?? dealt(run, r);
};

/** What stands at an Unknown stop for this run now: what it was dealt, but for one that follows another and comes at the next stop it can. */
export function standsAt(run: RunState, r: TrainRun | null, stop: MapStop): Standing | null {
  if (stop.kind !== "unknown") return null;
  const key = standings(run, r)[stop.id] ?? null;
  // One behind the train keeps what stood there: the one it stands at is behind it once it is answered.
  const behind = run.map?.at === stop.id ? roadOf(r).answered === stopKey(run, stop) : run.map?.taken.includes(stop.id) === true;
  if (behind) return key;
  const next = EVENT_KEYS.find((k) => {
    const { act, after } = EVENTS[k];
    return after !== undefined && act === run.act && hasMet(r, after) && !hasMet(r, k) && fits(k, stop);
  });
  if (next !== undefined) return next;
  if (key === null || key === "deal" || !hasMet(r, key)) return key;
  // None comes twice in a run: another of the act's that has not been met stands here.
  return dealable(run).find((k) => !hasMet(r, k) && (k === JUMPS ? fits(k, stop) : true)) ?? null;
}

/** The run keeps what stands at an Unknown stop as she answers it: what it was dealt may be another, and the answer moves the run on from both. */
export function keepStanding(run: RunState, r: TrainRun, stop: MapStop): TrainRun {
  const stood = standsAt(run, r, stop);
  return stood === null ? r : onRoad(r, { act: run.act, stands: { ...standings(run, r), [stop.id]: stood } });
}

// ---- fights put on the line ------------------------------------------------------------------------------------------

type Why = NonNullable<NonNullable<TrainRun["road"]>["laid"]>[string]["why"];

/** These stops of the chart are this fight now. */
function lay(run: RunState, r: TrainRun, ids: readonly string[], kind: "hard" | "fight", kase: CaseId, why: Why): TrainRun {
  if (ids.length === 0 || run.map === undefined) return r;
  const was = Object.fromEntries(run.map.stops.filter((s) => ids.includes(s.id)).map((s) => [s.id, { kind: s.kind, case: s.case, why }]));
  run.map = { ...run.map, stops: run.map.stops.map((s) => (ids.includes(s.id) ? { ...s, kind, case: kase } : s)) };
  return onRoad(r, { laid: { ...was, ...roadOf(r).laid } });
}

/** Stops laid for a reason and still ahead are what they were. */
export function putBack(run: RunState, r: TrainRun, why: Why): TrainRun {
  const { laid = {} } = roadOf(r);
  const map = run.map;
  const back = Object.keys(laid).filter((id) => laid[id]!.why === why);
  if (map === undefined || back.length === 0) return r;
  run.map = { ...map, stops: map.stops.map((s) => (back.includes(s.id) && !map.taken.includes(s.id) ? { ...s, kind: laid[s.id]!.kind, case: laid[s.id]!.case as CaseId | null } : s)) };
  const left = Object.fromEntries(Object.entries(laid).filter(([id]) => !back.includes(id)));
  return Object.keys(left).length === 0 ? offRoad(r, "laid") : onRoad(r, { laid: left });
}

/** Whether the stop the train stands at was laid there for this reason. */
export const laidHere = (run: RunState, r: TrainRun | null, why: Why): boolean => {
  const at = run.map?.at;
  return at != null && roadOf(r).laid?.[at]?.why === why;
};

/** The first plain fight of each line on from here, so every track meets one. */
function firstFights(run: RunState): string[] {
  const map = run.map!;
  const here = stopAt(map);
  const out = new Set<string>();
  const seen = new Set<string>();
  const walk = (id: string): void => {
    if (seen.has(id)) return;
    seen.add(id);
    const s = map.stops.find((x) => x.id === id)!;
    if (s.kind === "fight") out.add(id);
    else s.to.forEach(walk);
  };
  here?.to.forEach(walk);
  return [...out];
}

/** A fight put on the line ahead, on every track. */
export const putAhead = (run: RunState, r: TrainRun, who: CastFight): TrainRun => lay(run, r, firstFights(run), "hard", fight(CAST_FIGHTS[who]), "asked");
/** Whether there is a plain fight ahead to put one in the place of. */
export const roomAhead = (run: RunState): boolean => run.map !== undefined && firstFights(run).length > 0;

/** She is late: the plain fights the train comes to next are hard ones, until one has been fought. */
export function turnHard(run: RunState, r: TrainRun): TrainRun {
  const map = run.map;
  const all = FIGHT_KEYS.filter((k) => FIGHTS[k].kind === "hard" && FIGHTS[k].act === run.act);
  if (map === undefined || all.length === 0) return r;
  // One that stands nowhere on the chart, else one she has not fought, so she meets none twice in an act.
  const on = new Map(map.stops.flatMap((s) => (s.case === null ? [] : [[s.case, map.taken.includes(s.id)] as const])));
  const hard = [all.filter((k) => !on.has(fight(k))), all.filter((k) => on.get(fight(k)) !== true)].find((x) => x.length > 0) ?? all;
  const here = stopAt(map);
  const next = map.stops.filter((s) => s.kind === "fight" && (here === null ? s.row === 0 : here.to.includes(s.id)));
  return lay(run, r, next.map((s) => s.id), "hard", fight(hard[rollBelow(run.seed, rngKeys.event(run.act, `day-${run.day}`, "late"), 0, hard.length)]!), "late");
}

/** Money is owing at the end of the line: they stand where the last water was. */
export function standBeforeTown(run: RunState, r: TrainRun): TrainRun {
  const last = run.map?.stops.filter((s) => s.row === LAST_ROW) ?? [];
  return lay(run, r, last.map((s) => s.id), "fight", fight(CAST_FIGHTS.repossession), "tab");
}
/** Whether the train comes to the last row of its act now. */
export const atLastRow = (run: RunState): boolean => run.day === LAST_ROW + 1;

/** A row of the line is jumped: the stop leads to the stops after the next, and core passes the day in between (run/days.ts `endDay`). */
export function jumpRow(run: RunState): void {
  const map = run.map!;
  const here = stopAt(map)!;
  const after = [...new Set(here.to.flatMap((id) => map.stops.find((s) => s.id === id)!.to))];
  const to = map.stops.filter((s) => after.includes(s.id)).map((s) => s.id);
  run.map = { ...map, stops: map.stops.map((s) => (s.id === here.id ? { ...s, to } : s)), passed: [...map.passed, ...map.stops.filter((s) => s.row === here.row + 1).map((s) => s.id)] };
}
