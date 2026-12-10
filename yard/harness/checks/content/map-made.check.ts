// A map of branching paths is made from the game's own rules on every seed (BRIEF 5.27, the owner's golden rule: "you
// can see the paths in advance so you can basically plot your way out through the act"). The core's generator retries a
// map that breaks a promise forty times and then keeps the last try (packages/core/src/run/map.ts `makeMap`), so rules
// no map can meet are made anyway and only a test of the game's own would say so. This reads the game's content `map`
// over `map.seeds` seeds and every act, each map as a run of that seed meets it:
//
// - **Its own faults**: `mapFaults` finds nothing (the spacing, a fight with its case, the promises below).
// - **Every stop reaches the last fight**, and every stop is reached: walked here, not taken from `mapFaults`.
// - **A real choice on every route**: every route from the start to the last fight meets a fork at least once every
//   three rows, and at least one fork whose ways on differ in kind (walked here too).
// - **Every kind met**: each kind the game names stands on a map of the run (any act) in at least `map.kind-met` of
//   runs. A kind under it is one a player plans for and seldom finds; a kind that never stands is one the rules cannot
//   place (a weight of 0 with no row of its own, or a pool with no case).
//
// A game whose run has no map passes with nothing examined: the lead board asks nothing of it.

import type { Game, MapRules, MapState, MapStop } from "../../../packages/core/src/index.ts";
import { LAST_STOP, initialRun, makeMap, mapFaults, minForks, seed } from "../../../packages/core/src/index.ts";
import { LIMITS } from "../../targets.ts";
import type { Check, Fault, Verdict } from "../types.ts";

const ROW = "B5.27-map-made";

/** What the map's census found, over the seeds and acts read. */
export type MapCensus = {
  readonly maps: number;
  readonly runs: number;
  /** Maps whose own faults are not empty, with the first one's seed, act and faults. */
  readonly faulty: number;
  readonly firstFault: { readonly seed: number; readonly act: number; readonly faults: readonly string[] } | null;
  /** Maps with a stop that does not reach the last fight or is not reached, and the first such stop. */
  readonly stranded: number;
  readonly firstStranded: string | null;
  /** Maps with a route that meets too few forks or no fork between kinds, and the first. */
  readonly noChoice: number;
  readonly firstNoChoice: string | null;
  /** Each kind the game names: the share of runs whose maps hold one. */
  readonly kinds: Readonly<Record<string, number>>;
};

/** Every stop's ways on, by id. */
const onFrom = (map: MapState): Map<string, readonly MapStop[]> => {
  const byId = new Map(map.stops.map((s) => [s.id, s]));
  return new Map(map.stops.map((s) => [s.id, s.to.map((t) => byId.get(t)).filter((x): x is MapStop => x !== undefined)]));
};

/** The stops that do not reach the last fight, or that no way from the start reaches. */
export function strandedStops(map: MapState): string[] {
  const on = onFrom(map);
  const first = map.stops.filter((s) => s.row === 0);
  const reached = new Set<string>();
  const todo = [...first];
  while (todo.length > 0) {
    const s = todo.pop()!;
    if (reached.has(s.id)) continue;
    reached.add(s.id);
    todo.push(...(on.get(s.id) ?? []));
  }
  const reaches = new Map<string, boolean>();
  const toLast = (s: MapStop): boolean => {
    if (s.kind === LAST_STOP) return true;
    const known = reaches.get(s.id);
    if (known !== undefined) return known;
    reaches.set(s.id, false);
    const v = (on.get(s.id) ?? []).some(toLast);
    reaches.set(s.id, v);
    return v;
  };
  return map.stops.flatMap((s) => [...(reached.has(s.id) ? [] : [`${s.id} is reached by no way from the start`]), ...(toLast(s) ? [] : [`${s.id} does not reach the last fight`])]);
}

/** The fewest forks, and kind forks, any route meets from the start to the last fight. A fork: two or more ways on. */
export function leastChoice(map: MapState): { readonly forks: number; readonly kindForks: number } {
  const on = onFrom(map);
  const ways = (outs: readonly MapStop[]) => ({ fork: outs.length >= 2 ? 1 : 0, kind: new Set(outs.map((s) => s.kind)).size >= 2 ? 1 : 0 });
  const memo = new Map<string, { forks: number; kindForks: number }>();
  const from = (outs: readonly MapStop[]): { forks: number; kindForks: number } => {
    if (outs.length === 0) return { forks: 0, kindForks: 0 };
    const w = ways(outs);
    const after = outs.map((s) => {
      if (s.kind === LAST_STOP) return { forks: 0, kindForks: 0 };
      const known = memo.get(s.id);
      if (known !== undefined) return known;
      const v = from(on.get(s.id) ?? []);
      memo.set(s.id, v);
      return v;
    });
    return { forks: w.fork + Math.min(...after.map((x) => x.forks)), kindForks: w.kind + Math.min(...after.map((x) => x.kindForks)) };
  };
  return from(map.stops.filter((s) => s.row === 0));
}

/** The census over `seeds` runs: each act's map as a run of that seed makes it. */
export function mapCensus(game: Game, seeds: number): MapCensus {
  const rules: MapRules | undefined = game.content.map;
  const kinds = Object.keys(rules?.kinds ?? {});
  const runsWith = new Map(kinds.map((k) => [k, 0]));
  let maps = 0;
  let faulty = 0;
  let firstFault: MapCensus["firstFault"] = null;
  let stranded = 0;
  let firstStranded: string | null = null;
  let noChoice = 0;
  let firstNoChoice: string | null = null;
  if (rules === undefined) return { maps, runs: 0, faulty, firstFault, stranded, firstStranded, noChoice, firstNoChoice, kinds: {} };
  for (let s = 1; s <= seeds; s++) {
    const run = initialRun(game, { seed: seed(s), difficulty: "regular" });
    const met = new Set<string>();
    for (const act of game.content.acts) {
      const map = makeMap(game, { ...run, act: act.act }, act.act);
      maps++;
      const faults = mapFaults(game, map);
      if (faults.length > 0) {
        faulty++;
        firstFault ??= { seed: s, act: act.act, faults };
      }
      const lost = strandedStops(map);
      if (lost.length > 0) {
        stranded++;
        firstStranded ??= `seed ${s}, act ${act.act}: ${lost[0]}`;
      }
      const choice = leastChoice(map);
      const want = minForks(rules.rows);
      if (choice.forks < want || choice.kindForks < 1) {
        noChoice++;
        firstNoChoice ??= `seed ${s}, act ${act.act}: a route meets ${choice.forks} forks (fewer than ${want} is no plan) and ${choice.kindForks} between kinds`;
      }
      for (const x of map.stops) met.add(x.kind);
    }
    for (const k of kinds) if (met.has(k)) runsWith.set(k, runsWith.get(k)! + 1);
  }
  return { maps, runs: seeds, faulty, firstFault, stranded, firstStranded, noChoice, firstNoChoice, kinds: Object.fromEntries([...runsWith].map(([k, n]) => [k, n / seeds])) };
}

const check: Check = {
  id: "content.map-made",
  rows: [ROW],
  level: "data",
  cls: "gate",
  stages: ["T4", "A1", "A3", "A4", "F1", "F6"],
  plants: ["content.map-cannot-be-met", "content.map-kind-never-met"],
  needs: "Where the run is travelled on a map: the content's `map` (yard/packages/core/src/content.ts `MapRules`; the worked examples are yard/games/stub-map/content/index.ts and plan.ts), made on many seeds with no fault of its own.",
  async run(game, ctx): Promise<Verdict> {
    const seeds = LIMITS["map.seeds"].value;
    const line = LIMITS["map.kind-met"].value;
    const c = mapCensus(game, seeds);
    const faults: Fault[] = [];
    const fault = (code: string, path: string, message: string, fix: string): void => void faults.push({ code, path, message, row: ROW, fix });
    const where = "content map";
    if (c.faulty > 0) fault("content.map-fault", where, `${c.faulty} of ${c.maps} maps break the game's own rules after the generator's tries; the first (seed ${c.firstFault!.seed}, act ${c.firstFault!.act}): ${c.firstFault!.faults.slice(0, 3).join("; ")}`, "loosen the spacing or the widths until every seed's map meets them (core run/map.ts mapFaults names each part)");
    if (c.stranded > 0) fault("content.map-stranded", where, `${c.stranded} of ${c.maps} maps hold a stop off every way to the last fight; the first: ${c.firstStranded}`, "every stop must be on a way from the start to the last fight: a row's spacing that leaves a stop no path is the rules' fault");
    if (c.noChoice > 0) fault("content.map-no-choice", where, `${c.noChoice} of ${c.maps} maps have a route with no real choice; the first: ${c.firstNoChoice}`, "widen the rows, or have fewer rows of one stop, so every route forks at least once every three rows and once between kinds");
    for (const [k, share] of Object.entries(c.kinds))
      if (share < line) fault("content.map-kind-rare", `${where}.kinds.${k}`, `${k} (${game.content.map!.kinds[k]!.word}) stands on the maps of ${Math.round(share * 100)}% of runs, under ${Math.round(line * 100)}%`, "raise its weight, let it stand on more rows (spacing.from), give it a row of its own (spacing.through) or cases in every act, or drop the kind");
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      value: c.faulty,
      examined: c.maps,
      stamp: { ...ctx.stamp, seeds: `1-${seeds}`, acts: `${game.content.acts.length}` },
      faults,
      evidence:
        c.maps === 0
          ? "the run has no map"
          : `${c.maps} maps of ${c.runs} runs: ${c.faulty} with faults of their own, ${c.stranded} with a stop off the way to the last fight, ${c.noChoice} with a route of no real choice; each kind on the maps of ${Object.entries(c.kinds).map(([k, v]) => `${k} ${Math.round(v * 100)}%`).join(", ")} of runs (line ${Math.round(line * 100)}%)`,
    };
  },
};

export default check;
