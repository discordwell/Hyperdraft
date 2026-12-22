// A map of branching paths is made from the game's own rules on every seed (BRIEF 5.27, the owner's golden rule: "you
// can see the paths in advance so you can basically plot your way out through the act"). The core's generator retries a
// map that breaks a promise forty times and then keeps the last try (packages/core/src/run/map.ts `makeMap`), so rules
// no map can meet are made anyway and only a test of the game's own would say so. This reads the game's content `map`
// over `map.seeds` seeds and every act, each map as a run of that seed meets it:
//
// - **Its own faults**: `mapFaults` finds nothing (the spacing, a fight with its case, the promises below).
// - **Every stop reaches the last fight**, and every stop is reached: walked here, not taken from `mapFaults`.
// - **A real choice on every route**: every route from the start to the last fight meets a fork at least once every
//   three rows, and at least one fork whose ways on differ in kind (walked here too). An act of one road (core
//   `ActDef.road`) has none to offer, and is not asked.
// - **Every kind met**: each kind the game names stands on a map of the run (any act) in at least `map.kind-met` of
//   runs. A kind under it is one a player plans for and seldom finds; a kind that never stands is one the rules cannot
//   place (a weight of 0 with no row of its own, or a pool with no case).
//
// - **Rules a run can meet**: a scene plays in an act the game has, on a row a run of it reaches (the first row to the
//   last fight's); a follow-up stands in a kind dealt as the player enters, after a first piece some stop deals; a
//   piece's own row is a row of stops; a kind's count names a kind of the map and asks no more than it allows. No map
//   shows these, so the census above passes them (HP check). A count no map can hold is each map's own fault.
//
// A game whose run has no map passes with nothing examined: the lead board asks nothing of it.

import type { Game, MapRules, MapState, MapStop } from "../../../packages/core/src/index.ts";
import { LAST_STOP, actRulesOf, initialRun, kindPools, makeMap, mapFaults, minForks, roadOf, seed } from "../../../packages/core/src/index.ts";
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

/**
 * What the game's map rules ask that no run can ever meet, one line each: a scene in an act the game has not or on a
 * row no run of its act reaches; a follow-up whose first piece no stop of any act deals (nor any act's boss), or that
 * stands in no kind dealt as the player enters; a piece whose own row is past the last row of stops.
 */
export function unmetRules(game: Game): string[] {
  const rules = game.content.map;
  if (rules === undefined) return [];
  const out: string[] = [];
  // A kind the map draws with no word a player reads (`screen.map-shows-ahead` read it first at T7, from the page; ask
  // delve T7-pay-order): the content's, held here.
  for (const [k, d] of Object.entries(rules.kinds)) if (d.word.trim() === "") out.push(`the kind ${k} has no word a player reads`);
  if (rules.last.word.trim() === "") out.push("the act's last fight has no word a player reads");
  const acts = game.content.acts.map((a) => a.act);
  for (const x of rules.scenes ?? []) {
    if (!acts.includes(x.act)) out.push(`the scene ${x.id} plays in act ${x.act}, which the game has not`);
    else {
      const { rows } = actRulesOf(game, x.act)!;
      if (!Number.isInteger(x.row) || x.row < 0 || x.row > rows) out.push(`the scene ${x.id} is on row ${x.row + 1}, and a run of act ${x.act} reaches rows 1 to ${rows + 1}`);
    }
  }
  const dealt = new Set<string>();
  const entered = new Set<string>();
  for (const a of game.content.acts) {
    for (const [k, pool] of kindPools(game, a.act, rules)) for (const c of pool) (rules.kinds[k]?.dealt === "entered" ? entered : dealt).add(c);
    dealt.add(a.boss.fallback);
    for (const v of a.boss.variants) dealt.add(v.case);
  }
  for (const [after, first] of Object.entries(rules.follows ?? {})) {
    if (!dealt.has(first) && !entered.has(first)) out.push(`${after} follows ${first}, which no stop of any act deals`);
    if (!entered.has(after)) out.push(`the follow-up ${after} stands in no kind dealt as the player enters, so it is never dealt`);
  }
  for (const [c, row] of Object.entries(rules.caseRows ?? {})) if ((dealt.has(c) || entered.has(c)) && row > rules.rows - 1) out.push(`${c}'s own row ${row + 1} is past the last row of stops (${rules.rows})`);
  // A kind's count (`counts`): of a kind the game names, and a least no higher than its most. Whether a map can hold it
  // is the census's (each map's own faults name a count it misses).
  for (const [k, n] of Object.entries(rules.counts ?? {})) {
    if (rules.kinds[k] === undefined) out.push(`a count is set for ${k}, a kind the map does not name`);
    else if ((n.least ?? 0) > (n.most ?? Infinity)) out.push(`${k}'s count asks at least ${n.least} and at most ${n.most}`);
  }
  return out;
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
      // An act of one road (core `ActDef.road`) offers no choice on purpose.
      const asks = roadOf(game, act.act) === null;
      if (asks && (choice.forks < want || choice.kindForks < 1)) {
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
  holds: { stage: false, why: "the map's shape; core's walk joins every stop" },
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
    const unmet = unmetRules(game);
    if (unmet.length > 0) fault("content.map-unmet", where, `the map's rules ask what no run can meet: ${unmet.join("; ")}`, "put each scene on a row of an act the game has (rows count from 0 as the spacing does; the last fight's row is \`rows\`), deal each follow-up's first piece at a stop, put each follow-up in a kind dealt as the player enters, and keep each piece's row on the map");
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
