// The road of a debt: which stops of the act's map are his (docs/yard/only-skating/daemons.md, 1). Laid once, as she takes
// the gift, from where she stands: `FREE` stops nobody comes at, and from then on one stop in every row, up to the last
// row of fights. On one of them his daemon stands himself (`his`), over the others hangs his mark (`marks`). What the offer
// shows before she takes it (`giftRoad`) and what taking it lays (`hub.ts`) are this one function.
//
// Two things hold of the roads ahead of her as it is laid: one of them meets nothing of any god's, and one comes to each
// daemon past no mark. Only plain fights of the act's page are his: no hard fight, no Rest, Shop or Stash, nothing in the
// undercity. Where the act has no such road left he has no stop, and waits at the boss alone.
//
// What stands at his stop is the fight dealt onto it (`MapState.dealt`): the map, the fight and the page read it there. It
// is taken off again when his debt goes, and when she has walked past him.

import type { CaseId, EnemyId, Game, MapState, MapStop, RunState, StopId } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, mapRulesOf } from "../../../../packages/core/src/index.ts";
import type { Debt, DebtRun, Kind, Road } from "../types.ts";
import { debtRunOf } from "../state.ts";
import { fightOf } from "./daemons.ts";

/** How many stops after a gift nobody comes for it. The owner, 31 December 2026: "a few "free" fights before coming to collect". Three is ours, and a number to turn. */
export const FREE = 3;
/** How many rows after the gift he would stand himself, the first that has room: the fifth, then those after it, then the one before it. */
const HIS_ROWS = [5, 6, 7, 4] as const;

/** No stop of an act is his: a debt of the pump room, and one the road has no room for. */
export const NO_ROAD: Road = { his: null, marks: [] };

/** Whether a stop can be a daemon's: a plain fight of the act's page. */
function takesHim(game: Game, s: MapStop): boolean {
  const does = mapRulesOf(game)?.kinds[s.kind]?.does;
  return s.kind !== LAST_STOP && s.detour !== true && does?.does === "fight" && does.tier === "normal";
}

/** Every road from a stop to the act's last row, each without the stop it starts at; the side roads' own stops are on a road only for somebody who stands down there. */
function roadsFrom(by: ReadonlyMap<StopId, MapStop>, from: MapStop | null, first: readonly MapStop[]): readonly (readonly MapStop[])[] {
  const ways = (from === null ? first : from.to.flatMap((id) => by.get(id) ?? [])).filter((s) => s.kind !== LAST_STOP && (s.detour !== true || from?.detour === true));
  return ways.length === 0 ? [[]] : ways.flatMap((s) => roadsFrom(by, s, first).map((road) => [s, ...road]));
}

/** The roads ahead of where she stands. */
function roadsAhead(map: MapState): readonly (readonly MapStop[])[] {
  const by = new Map(map.stops.map((s) => [s.id, s]));
  return roadsFrom(by, map.at === null ? null : (by.get(map.at) ?? null), map.stops.filter((s) => s.row === 0 && s.detour !== true));
}

/** The stops that are already some god's: each daemon's own, and those under a mark. */
type Held = { readonly his: readonly StopId[]; readonly marks: readonly StopId[] };
const heldOf = (owed: readonly Debt[]): Held => ({ his: owed.flatMap((d) => (d.road.his === null ? [] : [d.road.his])), marks: owed.flatMap((d) => d.road.marks) });

/** Where a debt taken now, at the stop she stands on, would have its stops, clear of those of the debts she owes. */
export function layRoad(game: Game, map: MapState, owed: readonly Debt[]): Road {
  const roads = roadsAhead(map), held = heldOf(owed), here = map.stops.find((s) => s.id === map.at)?.row ?? -1;
  const taken = new Set<StopId>([...held.his, ...held.marks]);
  const on = (road: readonly MapStop[], ids: ReadonlySet<StopId>): boolean => road.some((s) => ids.has(s.id));
  const clean = (ids: ReadonlySet<StopId>): boolean => roads.some((r) => !on(r, ids));
  /** Whether a road comes to him past no mark. */
  const reached = (him: StopId, marks: ReadonlySet<StopId>): boolean => roads.some((r) => ((i) => i >= 0 && !on(r.slice(0, i), marks))(r.findIndex((s) => s.id === him)));
  /** The stops of a row that can be his, the one most roads lead to first. */
  const inRow = (row: number): readonly MapStop[] => {
    const through = new Map<MapStop, number>();
    for (const s of roads.flat()) if (s.row === row && takesHim(game, s) && !taken.has(s.id)) through.set(s, (through.get(s) ?? 0) + 1);
    return [...through].sort(([a, n], [b, m]) => m - n || (a.id < b.id ? -1 : 1)).map(([s]) => s);
  };
  const before = held.his.filter((him) => reached(him, new Set(held.marks)));
  const his = HIS_ROWS.flatMap((n) => inRow(here + n)).find((s) => clean(new Set([...taken, s.id])) && reached(s.id, new Set(held.marks))) ?? null;
  if (his !== null) taken.add(his.id);
  const marks: StopId[] = [], last = Math.max(-1, ...roads.flat().filter((s) => takesHim(game, s)).map((s) => s.row));
  for (let row = here + FREE + 1; row <= last; row++) {
    if (row === his?.row) continue;
    const mark = inRow(row).find((s) => {
      const all = new Set([...held.marks, ...marks, s.id]);
      return clean(new Set([...taken, s.id])) && [...before, ...(his === null ? [] : [his.id])].every((him) => reached(him, all));
    });
    if (mark === undefined) continue;
    marks.push(mark.id);
    taken.add(mark.id);
  }
  return { his: his?.id ?? null, marks };
}

// ---- on the map ------------------------------------------------------------------------------------------------------

/** What a stop of the act's map is to a debt: his mark hangs there, he stands there himself, or he stands beside the act's boss. */
export type HisStop = { readonly is: "mark" | "him" | "gate"; readonly debt: number; readonly god: Kind; /** What she held as she took it (`Debt.held`). */ readonly held?: number };

/** The debts of the run as the map has them: those of its act, in the order they were taken. */
const debtsOn = (run: RunState, r: Pick<DebtRun, "owed"> | null = debtRunOf(run)): readonly Debt[] => (r?.owed ?? []).filter((d) => d.act === Number(run.act));

/** Whether she has walked past a stop, or stands on it. */
const behind = (map: MapState, id: StopId): boolean => map.taken.includes(id) || map.passed.includes(id);

/**
 * What each stop still ahead is to the debts she owes, by its id: for the map, and for a fight as it opens. The boss's stop has every one of them, the one who
 * stands beside him first, those who wait behind him after. `r`: the debts, where they are not the run's.
 */
export function hisStops(run: RunState, r?: Pick<DebtRun, "owed">): ReadonlyMap<StopId, readonly HisStop[]> {
  const map = run.map, out = new Map<StopId, readonly HisStop[]>();
  if (map === undefined || map.act !== run.act) return out;
  const put = (id: StopId, is: HisStop["is"], d: Debt): void => void out.set(id, [...(out.get(id) ?? []), { is, debt: d.id, god: d.god, ...(d.held === undefined ? {} : { held: d.held }) }]);
  const ahead = (id: StopId): boolean => id === map.at || !behind(map, id);
  for (const d of debtsOn(run, r)) {
    if (d.road.his !== null && ahead(d.road.his)) put(d.road.his, "him", d);
    for (const id of d.road.marks) if (ahead(id)) put(id, "mark", d);
    const boss = map.stops.find((s) => s.kind === LAST_STOP);
    if (boss !== undefined && Number(run.act) <= LAST_GATE) put(boss.id, "gate", d);
  }
  return out;
}
/** The last act whose boss a daemon stands beside: in the one after it Her Highness collects herself. */
export const LAST_GATE = 3;

/** What the stop she stands on is to a debt, as its fight opens: his own fight, or his mark over it; null where it is nobody's. */
export const hereOf = (run: RunState): HisStop | null => (run.map?.at == null ? null : (hisStops(run).get(run.map.at)?.find((x) => x.is !== "gate") ?? null));

/**
 * The fights dealt onto the daemons' stops, as the debts stand: each his own, and the one he drove out back where he is gone,
 * or where she has walked past him. Written anew as a gift is taken and as a fight closes; asked twice, it changes nothing.
 */
export function dealHis(game: Game, run: RunState, r: Pick<DebtRun, "owed">): void {
  const map = run.map;
  if (map === undefined) return;
  const his = new Map(debtsOn(run, r).flatMap((d) => (d.road.his === null || (behind(map, d.road.his) && d.road.his !== map.at) ? [] : [[d.road.his, fightOf(d.god, Number(run.act))] as const])));
  const kept = Object.entries(map.dealt ?? {}).filter(([id, kase]) => !isHis(kase) || (map.at === id && run.closed.includes(kase)));
  const dealt = Object.fromEntries([...kept, ...his]);
  if (Object.keys(dealt).length > 0) map.dealt = dealt;
  else delete map.dealt;
}
const isHis = (kase: CaseId): boolean => /^daemon_/.test(kase);

// ---- as the offer shows it -------------------------------------------------------------------------------------------

/** One stop of the road that is left, a sign each: nobody's, under his mark, his own, or the act's boss with whoever stands beside him. */
export type RoadSign = "free" | "mark" | "him" | "gate";

/** What a debt's road looks like from where she stands: a sign for each row ahead, the boss's the last. */
export function roadSigns(map: MapState, road: Road): readonly RoadSign[] {
  const here = map.stops.find((s) => s.id === map.at)?.row ?? -1, last = map.stops.find((s) => s.kind === LAST_STOP)?.row ?? here + 1;
  const rowOf = (id: StopId): number | undefined => map.stops.find((s) => s.id === id)?.row;
  return Array.from({ length: Math.max(1, last - here) }, (_, i): RoadSign => {
    const row = here + 1 + i;
    return row >= last ? "gate" : road.his !== null && rowOf(road.his) === row ? "him" : road.marks.some((id) => rowOf(id) === row) ? "mark" : "free";
  });
}

/** Whether the act's boss is the next fight: on no road ahead does one lie between. The owner, 31 December 2026: "it'll warn you if you're goign to take the boon right before!" */
export function bossIsNext(game: Game, map: MapState): boolean {
  const rules = mapRulesOf(game);
  return roadsAhead(map).every((road) => road.every((s) => rules?.kinds[s.kind]?.does.does !== "fight"));
}
