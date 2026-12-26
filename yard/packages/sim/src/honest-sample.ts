// Honest samples (player agents, unit U1, 2026-12-21). Core's publicSample draws again what a fight hides (the seed, the
// unseen pile, hidden intents) and keeps the act's map as it was made. A map binds every stop's case as the act starts
// (core run/map.ts `makeMap`) but names it only where its kind is named, the player has been there, or a module dealt it
// there (`mapView`). So a lookahead that walked the map on publicSample's copy met the true case of every unnamed stop
// ahead, and so did every label fitted on such lookaheads.
//
// Here each case the map does not name is dealt again as a map made on the sample's seed would deal it: the kind's pool
// in that seed's order for the kind, row by row, each case once a round, never below its own row (`caseRows`), first a
// case no road to the stop has met where the game asks it (`once`), and only a case that would look on the map just as
// the hidden one does (its marks, what it pays). A deal is kept only if the sample still looks to the player as it did:
// a module may show what it draws from the whole map (delve's events are drawn by a hash of every stop's case), and the
// event on the screen must not change under a search. What a sample holds is then a function of what the player sees.

import type { CaseId, Game, GameState, MapRules, MapState, MapStop, RngKey, RunState, Seed, StopId } from "@yard/core";
import { hash32, kindPools, mapRulesOf, mapView, observe, publicSample, rngKeys, seed, shuffled } from "@yard/core";

/** The roll a deal after the first is seeded by. */
const REDEAL = "sim/honest-sample/redeal" as RngKey;

/**
 * Deals tried before a sample keeps the map as it stands. Delve's event stops, the one place a deal is refused today,
 * kept 16% to 47% of deals (6 stops in 40 Hard runs, 400 deals each; 2026-12-21), so at the worst 64 tries all miss about
 * once in 70,000 samples.
 */
const DEALS = 64;

/**
 * Seeds tried before a sample keeps the run's own. A module may work out from the seed what stands at a stop: Last Train
 * offers two riders of three, in an order, or two of the Devil's offers.
 */
const SEEDS = 256;

/**
 * Core's publicSample, with the map's unnamed cases dealt again from `sampleSeed` between fights, and looking to the
 * player as the page does: what a module works out from the run's seed and shows is the same in every sample, for the
 * player chooses among just that. A fight's sample keeps the map as it stands: a fight's search ends with the fight, and
 * it samples at every play, where the deal tripled a sample's cost (the beast, 2026-12-21: 70 us to 192 us).
 */
export function honestSample(game: Game, state: GameState, sampleSeed: Seed): GameState {
  if (state.screen.screen === "encounter") return publicSample(game, state, sampleSeed);
  const page = JSON.stringify(observe(game, state));
  const looks = (s: GameState): boolean => JSON.stringify(observe(game, s)) === page;
  const at = (t: number): Seed => (t === 0 ? sampleSeed : seed(hash32(sampleSeed, REDEAL, t)));
  let s = publicSample(game, state, sampleSeed);
  for (let t = 1; !looks(s); t++) {
    if (t === SEEDS) s = { ...s, run: { ...s.run, seed: state.run.seed } };
    if (t >= SEEDS) break;
    s = publicSample(game, state, at(t));
  }
  const rules = mapRulesOf(game);
  const map = s.run.map;
  const hidden = new Set(unnamedStops(game, s.run).map((x) => x.id));
  if (rules === null || map === undefined || hidden.size === 0) return s;
  for (let t = 0; t < DEALS; t++) {
    const dealt: GameState = { ...s, run: { ...s.run, map: redealt(game, rules, s.run, map, hidden, at(t)) } };
    if (looks(dealt)) return dealt;
  }
  return s;
}

/** The stops whose case the map holds but does not name. */
export function unnamedStops(game: Game, run: RunState): MapStop[] {
  const view = mapView(game, run);
  if (view === null || run.map === undefined) return [];
  const named = new Set(view.stops.flatMap((v) => (v.name === undefined ? [] : [v.id])));
  return run.map.stops.filter((s) => s.case !== null && !named.has(s.id));
}

/** `map` with the cases of the `hidden` stops dealt again from `dealSeed`. */
function redealt(game: Game, rules: MapRules, run: RunState, map: MapState, hidden: ReadonlySet<StopId>, dealSeed: Seed): MapState {
  const orders = new Map([...kindPools(game, map.act, rules)].map(([k, pool]) => [k, shuffled(dealSeed, rngKeys.mapCases(map.act, k), pool)]));
  const looks = new Map<string, string>();
  /** What the map shows of a stop of `s`'s kind holding `c`, wherever it stands. */
  const look = (s: MapStop, c: CaseId): string => {
    const key = `${s.kind}\n${c}`;
    let shown = looks.get(key);
    if (shown === undefined) {
      const one: MapState = { act: map.act, stops: [{ ...s, case: c }], at: null, taken: [], passed: [] };
      const { id: _id, row: _row, col: _col, ...rest } = mapView(game, { ...run, map: one })!.stops[0]!;
      shown = JSON.stringify(rest);
      looks.set(key, shown);
    }
    return shown;
  };
  const left = new Map<string, CaseId[]>();
  const met = new Map<StopId, ReadonlySet<CaseId>>();
  const dealt = new Map<StopId, CaseId>();
  for (const s of [...map.stops].sort((a, b) => a.row - b.row || a.col - b.col)) {
    const behind = met.get(s.id) ?? new Set<CaseId>();
    let kase = s.case;
    const order = orders.get(s.kind);
    if (kase !== null && order !== undefined) {
      const fits = (c: CaseId) => (rules.caseRows?.[c] ?? 0) <= s.row;
      let now = left.get(s.kind) ?? [];
      if (!now.some(fits)) now = [...order];
      if (hidden.has(s.id)) {
        const shown = look(s, kase);
        const like = (c: CaseId) => fits(c) && look(s, c) === shown;
        const fresh = (c: CaseId) => like(c) && !behind.has(c);
        const pick = (rules.once === true ? (now.find(fresh) ?? order.find(fresh)) : undefined) ?? now.find(like) ?? order.find(like);
        if (pick === undefined) throw new Error(`${s.id} holds a case its kind's pool (${s.kind}) does not`);
        kase = pick;
        dealt.set(s.id, pick);
      }
      const at = now.indexOf(kase);
      left.set(s.kind, at < 0 ? now : now.filter((_, i) => i !== at));
    }
    if (rules.once === true) for (const t of s.to) met.set(t, new Set([...(met.get(t) ?? []), ...behind, ...(kase === null ? [] : [kase])]));
  }
  return { ...map, stops: map.stops.map((s) => (dealt.has(s.id) ? { ...s, case: dealt.get(s.id)! } : s)) };
}
