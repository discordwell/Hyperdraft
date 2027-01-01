// A run travelled on a map of branching paths, the run layer a game declares with content `map` in place of the lead
// board. The owner's golden rule (BRIEF 5.27): "you can see roughly what's ahead ... normal encounter, elite encounter,
// shop?, whatever your encounter types are. You can see that in advance and you can see the paths in advance so you can
// basically plot your way out through the act."
//
// - An act's map is rows of stops joined by paths, then the act's last fight. It is made whole as the act starts, from
//   the run's seed (rngKeys.map), and kept in the run's state, so the same seed gives the same map and a save resumes on
//   it. Every stop's kind and case are bound then.
// - The player stands on one stop (before the first row, on none) and goes on only along a path from it, one stop a row,
//   never back. The stops of a row not taken are walked past (`MapRules.passed` sets a flag for each).
// - Each stop does what its kind's `does` says: a fight, the Rest, the Study, the Fence; the last fight is the act's
//   boss. The board screen of a map run lists the stops it may go to (`travel`), and a run's day is its row.
// - What the generator promises, each held by `mapFaults` and the property tests over many seeds
//   (test/run/map.test.ts): every stop is reached from the start and reaches the last fight; paths between two rows
//   never cross (a stop left of another leads only to stops left of or at the other's), so a drawing of the rows shows
//   every path; every route meets a fork at least once every three rows and a fork whose ways on differ in kind at
//   least once (a map is never one line, nor a choice between two of the same); and the game's spacing holds.

import type { Action } from "../actions.ts";
import type { CaseId, EnemyId, FlagId, RelicId, Seed } from "../ids.ts";
import type { ActNo, EitherDoes, KindCount, MapRules, MapSpacing, RowScene, StopDoes, StopKind, StopKindDef, StopPay } from "../content.ts";
import { LAST_STOP, UNKNOWN_STOP } from "../content.ts";
import type { Content } from "../content.ts";
import { fact } from "../fact.ts";
import type { Game, Sim } from "../rules.ts";
import type { GameState, MapState, MapStop, RunState, StopId } from "../state.ts";
import { rngKeys } from "../rng-keys.ts";
import type { Words } from "../text/words.ts";
import { moneyWord, pluralOf, relicWord, sumSaid, wordsOf } from "../text/words.ts";
import { drawFrom, rollBelow, rollWeighted, shuffled } from "../rng.ts";
import { cardDef, caseDef } from "../engine/lookup.ts";
import { startEncounter } from "../engine/encounter.ts";
import { runCondition, setFlag } from "./flags.ts";
import { bossCase, endDay } from "./days.ts";
import { topUpKit } from "./kit.ts";
import { openStudy, rest, restHealOf } from "./off-duty.ts";
import { openFence } from "./fence.ts";
import type { LeadPay } from "./leads.ts";
import { rewardOf, rewardText } from "./leads.ts";
import type { EndingPanel, MapSceneShown } from "../events.ts";
import { everGiven, isLastAct, openPrize, panelsOf, rewardCards } from "./rewards.ts";
import { economyValue } from "./economy.ts";
import { isOut, namesIn, namesMet } from "./met.ts";
import { idiv, idivCeil, mulBps } from "../math.ts";
import type { HubOffer, ModulePay } from "../mechanic.ts";
import { applyHub, hubOffers, modulesOf, setOut, stopOffers, stopSays } from "../mechanic.ts";
import { andList, article, orList } from "../text/grammar.ts";
import { thingSaid } from "../text/things.ts";

/** The game's map rules, or null for a run on the lead board. */
export function mapRulesOf(game: Game): MapRules | null {
  return game.content.map ?? null;
}

/** The kinds of stop an act's one road holds, in order (content `ActDef.road`), or null for an act with a page of paths. */
export const roadOf = (game: Game, act: ActNo): readonly StopKind[] | null => game.content.acts.find((a) => a.act === act)?.road ?? null;

/**
 * The map rules one act is made by: the game's, or for an act of one road (`ActDef.road`) the game's kinds, words and
 * scenes with a row of one stop for each kind of the road. Every reader of an act's map reads its rules here.
 */
export function actRulesOf(game: Game, act: ActNo): MapRules | null {
  const rules = mapRulesOf(game);
  const road = roadOf(game, act);
  if (rules === null || road === null) return rules;
  const { counts: _counts, opens: _opens, ...rest } = rules;
  return { ...rest, rows: road.length, width: [1, 1], spacing: { first: [], beforeLast: [], notTwice: [], from: Object.fromEntries(Object.keys(rules.kinds).map((k) => [k, 0])), through: Object.fromEntries(road.map((k, r) => [r, k])) } };
}

/** Whether the game's run is travelled on a map. */
export const onMap = (game: Game): boolean => game.content.map !== undefined;

const isPlainFight = (k: StopKindDef): boolean => k.does.does === "fight" && k.does.tier === "normal" && k.does.cases === undefined;
const isHarderFight = (k: StopKindDef): boolean => k.does.does === "fight" && k.does.tier === "elite";
/** A rest, or a stop that offers one among other things (`StopDoes` either): a rest for the map's spacing. */
const isRest = (k: StopKindDef): boolean => k.does.does === "rest" || (k.does.does === "either" && k.does.of.includes("rest"));

/** The kinds of the game's map whose stops are harder fights: an elite case's tier (rule 100 pays it more). */
export function harderKinds(rules: MapRules): StopKind[] {
  return Object.entries(rules.kinds).flatMap(([k, d]) => (isHarderFight(d) ? [k] : []));
}

/** Whether a kind stands on the maps of an act (`StopKindDef.acts`; absent: every act's). */
export const kindInAct = (d: StopKindDef, act: ActNo): boolean => d.acts === undefined || d.acts.includes(act);

/**
 * The game's spacing with each part it leaves out at its default: the first row plain fights; the row before the last
 * fight a rest; no kind but the plain fight twice in a row along a path; harder fights and rests from row 2, the rest
 * from row 1 (a fight of the kind's own pool too); no row of one stop. With `act`, the spacing of that act's maps: only
 * the kinds that stand on them (`StopKindDef.acts`), so a row every path runs through of a kind the act has not is none.
 */
export function spacingOf(rules: MapRules, act?: ActNo): MapSpacing {
  const kinds = Object.entries(rules.kinds);
  if (act !== undefined) {
    const sp = spacingOf(rules);
    const here = (k: StopKind) => rules.kinds[k] === undefined || kindInAct(rules.kinds[k]!, act);
    const through: Record<number, StopKind> = {};
    for (const [r, k] of Object.entries(sp.through)) if (here(k)) through[Number(r)] = k;
    return { first: sp.first.filter(here), beforeLast: sp.beforeLast.filter(here), notTwice: sp.notTwice.filter(here), from: sp.from, through, ...(sp.lastFork !== undefined && here(sp.lastFork) ? { lastFork: sp.lastFork } : {}), ...(sp.forks === undefined ? {} : { forks: sp.forks.filter((f) => here(f.kind) && (f.acts?.includes(act) ?? true)) }) };
  }
  const plain = kinds.filter(([, d]) => isPlainFight(d)).map(([k]) => k);
  const rests = kinds.filter(([, d]) => isRest(d)).map(([k]) => k);
  const from: Record<StopKind, number> = {};
  for (const [k, d] of kinds) from[k] = isPlainFight(d) ? 0 : isHarderFight(d) || isRest(d) ? Math.min(2, rules.rows - 1) : Math.min(1, rules.rows - 1);
  const given = rules.spacing ?? {};
  return {
    first: given.first ?? plain,
    beforeLast: given.beforeLast ?? rests,
    notTwice: given.notTwice ?? kinds.filter(([, d]) => !isPlainFight(d)).map(([k]) => k),
    from: { ...from, ...given.from },
    through: given.through ?? {},
    ...(given.lastFork === undefined ? {} : { lastFork: given.lastFork }),
    ...(given.forks === undefined ? {} : { forks: given.forks }),
  };
}

/** The kind each way can turn to on a row (`MapSpacing.lastFork` on the last, `forks` on another), or undefined where none is asked for. */
const forkOn = (rules: MapRules, sp: MapSpacing, row: number): StopKind | undefined => (row === rules.rows - 1 ? sp.lastFork : sp.forks?.find((f) => f.row === row)?.kind);
/** The first row a kind may stand on where it stands: on a row that asks for it as a fork, that row. */
const fromOn = (rules: MapRules, sp: MapSpacing, kind: StopKind, row: number): number => (forkOn(rules, sp, row) === kind ? Math.min(row, sp.from[kind] ?? 0) : (sp.from[kind] ?? 0));

/** A stop's id: its row from 1 and its place in the row as a letter ("2b"). */
export const stopId = (row: number, col: number): StopId => `${row + 1}${String.fromCharCode(97 + col)}`;

// ---------------------------------------------------------------------------
// Making the map

/** The rooms of who got out (content `MapRules.meetsOnce` out), each with the flag it stands by; none in most games. */
const gotOut = (rules: MapRules): Readonly<Record<CaseId, FlagId>> => rules.meetsOnce?.out?.rooms ?? {};

type Pools = ReadonlyMap<StopKind, readonly CaseId[]>;

/** `kindPools` by act, for a content and its kinds of stop: the check of one map asks it for every fight on it, and a map is made and checked up to `MAP_ATTEMPTS` times. */
const poolsKnown = fact((_: Content) => fact((_: MapRules["kinds"]) => new Map<ActNo, { readonly out: MapRules["meetsOnce"]; readonly pools: Pools }>()));

/** The cases each kind of stop draws from in this act: its own pool, else the act's cases of its tier no kind owns and nobody who got out stands in. */
export function kindPools(game: Game, act: ActNo, rules: MapRules): Pools {
  const known = poolsKnown(game.content)(rules.kinds), had = known.get(act);
  if (had !== undefined && had.out === rules.meetsOnce) return had.pools;
  const pools = poolsIn(game, act, rules);
  known.set(act, { out: rules.meetsOnce, pools });
  return pools;
}

function poolsIn(game: Game, act: ActNo, rules: MapRules): Pools {
  const owned = new Set([...Object.values(rules.kinds).flatMap((d) => (d.does.does === "fight" ? (d.does.cases ?? []) : [])), ...(Object.keys(gotOut(rules)) as CaseId[])]);
  const cases = Object.values(game.content.cases).filter((c) => c.act === act);
  const out = new Map<StopKind, CaseId[]>();
  for (const [k, d] of Object.entries(rules.kinds)) {
    if (d.does.does !== "fight") continue;
    const tier = d.does.tier;
    const own = d.does.cases;
    out.set(k, own !== undefined ? own.filter((c) => caseDef(game.content, c).act === act) : cases.filter((c) => c.tier === tier && !owned.has(c.id)).map((c) => c.id));
  }
  return out;
}

/**
 * How many stops a row every path runs through holds in this act: one, but for the first row of an act after the first
 * where the game forks its opens (`MapRules.opens`) and the row's kind deals the act's cold opens, which holds one for
 * each of them, up to the widest row.
 */
function stopsThrough(game: Game, rules: MapRules, act: ActNo, row: number): number {
  if (rules.opens !== "fork" || row !== 0 || act === game.content.acts[0].act) return 1;
  const kind = spacingOf(rules, act).through[0];
  const opens: readonly CaseId[] = game.content.acts.find((a) => a.act === act)?.coldOpens ?? [];
  const pool = kind === undefined ? [] : (kindPools(game, act, rules).get(kind) ?? []);
  if (pool.length === 0 || !pool.every((c) => opens.includes(c))) return 1;
  return Math.max(1, Math.min(pool.length, rules.width[1]));
}

/** The kinds' counts on an act's maps (`MapRules.counts`): a kind's holds only on the maps of the acts it stands in, or of those it names (`KindCount.acts`). */
export function countsOf(rules: MapRules, act: ActNo): NonNullable<MapRules["counts"]> {
  return Object.fromEntries(Object.entries(rules.counts ?? {}).filter(([k, n]) => (n.acts?.includes(act) ?? true) && (rules.kinds[k] === undefined || kindInAct(rules.kinds[k]!, act))));
}

/** The fewest forks every route of a map of this many rows meets (the start counts): one at least every three rows. */
export const minForks = (rows: number): number => Math.max(1, idivCeil(rows, 3));

/**
 * The tries `makeMap` makes before the best of them stands. Each try is keyed by the seed, the act and its place, so a map met
 * within fewer tries is the same map at any budget, and a larger budget changes only a map that failed every try of a
 * smaller one. Beast's A1 (2026-12-17): 40 left beast's seeds 1 and 466 faulty, met first at tries 40 and 52; about
 * one beast try in six meets its rules.
 */
export const MAP_ATTEMPTS = 120;

/**
 * The act's map, made from the run's seed: row widths, paths that never cross, then each stop's kind by the spacing
 * and its case by its kind's pool. A try that breaks a promise (`mapFaults`) is made again on the next key; after
 * `attempts` tries the best of them stands, the first of those that break the fewest promises of its roads and stops,
 * then of its fights' being `apart`, and `mapFaults` names what it breaks (a game whose rules no map can meet, or not on
 * every seed: Pelagic's three plain fights an act, kept apart).
 */
export function makeMap(game: Game, run: RunState, act: ActNo = run.act, attempts: number = MAP_ATTEMPTS): MapState {
  const rules = actRulesOf(game, act);
  if (rules === null) throw new Error("the game's run has no map");
  let best: { readonly map: MapState; readonly shape: number; readonly together: number } | null = null;
  for (let attempt = 0; attempt < Math.max(1, attempts); attempt++) {
    const map = attemptMap(game, run, act, rules, attempt);
    const faults = mapFaults(game, map).length;
    if (faults === 0) return map;
    const together = togetherFaults(game, map, rules).length;
    const shape = faults - together;
    if (best === null || shape < best.shape || (shape === best.shape && together < best.together)) best = { map, shape, together };
  }
  return best!.map;
}

/** What `MapRules.apart` tells two fights apart by: a case's foes as its room opens, in no order, or its id where the room opens empty. */
function foesOf(game: Game, c: CaseId): string {
  const foes = game.content.cases[c]?.enemies ?? [];
  return foes.length === 0 ? c : foes.map((e) => e.enemy as string).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)).join(" ");
}

/** What a fight leaves on the road that the next must not have (`MapRules.apart`): its foes together, or under "foe" each of them. */
function leftBy(game: Game, rules: MapRules, c: CaseId): readonly string[] {
  const foes = game.content.cases[c]?.enemies ?? [];
  return rules.apart === "foe" && foes.length > 0 ? foes.map((e) => e.enemy) : [foesOf(game, c)];
}

function attemptMap(game: Game, run: RunState, act: ActNo, rules: MapRules, attempt: number): MapState {
  const key = rngKeys.map(act, attempt);
  let n = 0;
  const roll = (bound: number) => rollBelow(run.seed, key, n++, bound);
  const sp = spacingOf(rules, act);
  const [fewest, most] = rules.width;
  const widths = Array.from({ length: rules.rows }, (_, r) => (sp.through[r] !== undefined ? stopsThrough(game, rules, act, r) : fewest + roll(Math.max(1, most - fewest + 1))));
  // Paths between row r and r+1: a walk from the left stops to the right stops, a step at a time on one row or both, each
  // place it stands a path. The walk never goes back on either row, so no two paths cross.
  const to: number[][][] = widths.map((w) => Array.from({ length: w }, () => []));
  for (let r = 0; r + 1 < rules.rows; r++) {
    const a = widths[r]!;
    const b = widths[r + 1]!;
    let i = 0;
    let j = 0;
    // Shared out, every other row is walked from the right: the stops left with one way on stood in one column, one after another.
    const from = (x: number) => to[r]![rules.shared === true && r % 2 === 1 ? a - 1 - x : x]!, way = (y: number) => (rules.shared === true && r % 2 === 1 ? b - 1 - y : y);
    from(0).push(way(0));
    while (i < a - 1 || j < b - 1) {
      // A step on both rows is a path straight on; a step on one is a fork or a join.
      const forked = from(i).length > 1, turns = rules.shared !== true ? [2, 2, 1] : forked ? [12, 1, 0] : [1, 12, 0];
      const step = i === a - 1 ? 1 : j === b - 1 ? 0 : rollWeighted(run.seed, key, n++, turns);
      if (step !== 1) i++;
      if (step !== 0) j++;
      from(i).push(way(j));
    }
    for (const outs of to[r]!) outs.sort((x, y) => x - y);
  }
  // Kinds, row by row: allowed by the spacing, a kind no sibling of the stop holds where one is left.
  const kinds: StopKind[][] = widths.map((w) => Array.from({ length: w }, () => ""));
  const pools = kindPools(game, act, rules);
  const usable = Object.keys(rules.kinds).filter((k) => {
    const d = rules.kinds[k]!;
    return d.weight > 0 && kindInAct(d, act) && (d.does.does !== "fight" || (pools.get(k)?.length ?? 0) > 0);
  });
  const fallback = usable.find((k) => isPlainFight(rules.kinds[k]!)) ?? usable[0];
  if (fallback === undefined) throw new Error("the map has no kind of stop with anything behind it");
  const rowSet = (r: number): readonly StopKind[] | null => {
    if (sp.through[r] !== undefined) return [sp.through[r]!];
    if (r === 0 && sp.first.length > 0) return sp.first;
    if (r === rules.rows - 1 && sp.beforeLast.length > 0) return sp.beforeLast;
    return null;
  };
  for (let r = 0; r < rules.rows; r++) {
    const parentsOf = (c: number): number[] => (r === 0 ? [] : to[r - 1]!.flatMap((outs, p) => (outs.includes(c) ? [p] : [])));
    const next = rowSet(r + 1);
    const fork = forkOn(rules, sp, r), ahead = r + 1 < rules.rows ? forkOn(rules, sp, r + 1) : undefined;
    for (let c = 0; c < widths[r]!; c++) {
      const parents = parentsOf(c);
      const parentKinds = new Set(parents.map((p) => kinds[r - 1]![p]!));
      const set = rowSet(r);
      let options = usable.filter(
        (k) =>
          (set === null || set.includes(k)) &&
          fromOn(rules, sp, k, r) <= r &&
          !(sp.notTwice.includes(k) && parentKinds.has(k)) &&
          // A kind the next row must hold and may not meet twice is kept off this row.
          !(((next?.length === 1 && next[0] === k) || k === ahead) && sp.notTwice.includes(k)),
      );
      if (set !== null && set.length > 0 && options.length === 0) options = set.filter((k) => !(sp.notTwice.includes(k) && parentKinds.has(k)));
      const siblings = new Set(parents.flatMap((p) => to[r - 1]!.at(p)!.filter((x) => x < c).map((x) => kinds[r]![x]!)));
      if (r === 0) for (let x = 0; x < c; x++) siblings.add(kinds[0]![x]!);
      const fresh = options.filter((k) => !siblings.has(k));
      // The last stop a way here leads to, with none of the fork's kind before it, is that kind.
      const owed = fork !== undefined && options.includes(fork) && parents.some((p) => to[r - 1]![p]!.at(-1) === c && !to[r - 1]![p]!.some((x) => x < c && kinds[r]![x] === fork));
      const pick = owed ? [fork] : fresh.length > 0 ? fresh : options;
      // A kind drawn nowhere else (weight 0) still stands where its row's spacing names it alone: evenly among such.
      const weights = pick.map((k) => rules.kinds[k]?.weight ?? 1);
      kinds[r]![c] = pick.length === 0 ? fallback : pick[rollWeighted(run.seed, key, n++, weights.every((w) => w === 0) ? weights.map(() => 1) : weights)]!;
    }
  }
  if (rules.counts !== undefined) meetCounts(rules, countsOf(rules, act), sp, usable, fallback, widths, to, kinds, rowSet, (bound) => rollBelow(run.seed, key, n++, bound));
  // Cases: each kind's pool in a shuffled order, row by row, again from the top once it runs out; a case no lower than
  // its own row (`caseRows`). A kind dealt as the player enters is dealt then (`dealOnEntry`).
  const left = new Map<StopKind, CaseId[]>();
  // A kind whose pool is the act's cold opens deals the run's own cold open first (ask beast T7-cold-open-plan: the run
  // opened on the plan's deal while `run.coldOpen`, which the profile records and a replay names, said another).
  const opens: readonly CaseId[] = game.content.acts.find((a) => a.act === act)?.coldOpens ?? [];
  const firstRun = game.content.acts.find((a) => a.act === act)?.firstRun;
  const opening = (pool: readonly CaseId[]) => pool.length > 0 && pool.every((c) => opens.includes(c)) && (pool.includes(run.coldOpen) || run.coldOpen === firstRun);
  // What the player's last run met comes after the rest of its pool (deal.ts), so two runs in a row meet other fights.
  const last = new Set(run.deal?.last ?? []);
  const orders = new Map(
    [...pools].map(([k, pool]) => {
      const dealt = shuffled(run.seed, rngKeys.mapCases(act, k), pool);
      const order = [...dealt.filter((c) => !last.has(c)), ...dealt.filter((c) => last.has(c))];
      return [k, opening(pool) ? [run.coldOpen, ...order.filter((c) => c !== run.coldOpen)] : order];
    }),
  );
  const stops: MapStop[] = [];
  // With `once`, the cases bound on the stops with a path to each stop, row by row (a road meets each case once).
  const bound: (CaseId | null)[][] = widths.map((w) => Array.from({ length: w }, () => null));
  const behind: Set<CaseId>[][] = widths.map((w) => Array.from({ length: w }, () => new Set<CaseId>()));
  // With `apart`, what the last fight on each road to a stop left there (`leftBy`), itself included once its case is bound.
  const lastFoes: ReadonlySet<string>[][] = widths.map((w) => Array.from({ length: w }, () => new Set<string>()));
  // With `meetsOnce`, whom the run has met, and with each case bound whoever stands there: no two stops of a map hold one name.
  const known = new Set(namesMet(game, run));
  for (let r = 0; r < rules.rows; r++) {
    for (let c = 0; c < widths[r]!; c++) {
      const kind = kinds[r]![c]!;
      const order = orders.get(kind);
      const met = behind[r]![c]!;
      if (rules.once === true && r > 0)
        for (let p = 0; p < widths[r - 1]!; p++) {
          if (!to[r - 1]![p]!.includes(c)) continue;
          for (const x of behind[r - 1]![p]!) met.add(x);
          const b = bound[r - 1]![p]!;
          if (b !== null) met.add(b);
        }
      const before = new Set(r === 0 ? [] : to[r - 1]!.flatMap((outs, p) => (outs.includes(c) ? [...lastFoes[r - 1]![p]!] : [])));
      let kase: CaseId | null = null;
      if (order !== undefined && order.length > 0 && rules.kinds[kind]?.dealt === undefined) {
        const beside = new Set(bound[r]!.slice(0, c).flatMap((x) => (x === null ? [] : [foesOf(game, x)])));
        const apart = (x: CaseId) => rules.apart === undefined || (!leftBy(game, rules, x).some((f) => before.has(f)) && !beside.has(foesOf(game, x)));
        const stands = (x: CaseId) => (rules.caseRows?.[x] ?? 0) <= r;
        const fits = (x: CaseId) => stands(x) && !openedLast(rules, run, x, r) && !isOut(rules, run, known, x);
        const fresh = (x: CaseId) => fits(x) && !met.has(x);
        const best = (x: CaseId) => fresh(x) && apart(x);
        let now = left.get(kind) ?? [];
        if (!now.some(fits)) now = [...order];
        // A case no road to here has met: the first left in the pool's order, else the first of the whole order (the rest
        // of the round stays as it is); only where the pool holds none does the round's next case stand again.
        const pick = rules.once !== true ? (now.find((x) => fits(x) && apart(x)) ?? now.find(fits)) : (now.find(best) ?? order.find(best) ?? now.find(fresh) ?? order.find(fresh) ?? now.find(fits));
        kase = pick ?? order.find(stands) ?? null;
        const at = pick === undefined ? -1 : now.indexOf(pick);
        left.set(kind, at < 0 ? now : now.filter((_, i) => i !== at));
      }
      bound[r]![c] = kase;
      if (kase !== null) for (const name of namesIn(rules, kase)) known.add(name);
      lastFoes[r]![c] = kase === null ? before : new Set(leftBy(game, rules, kase));
      const outs = r + 1 < rules.rows ? to[r]![c]!.map((j) => stopId(r + 1, j)) : [stopId(rules.rows, 0)];
      stops.push({ id: stopId(r, c), row: r, col: c, kind, case: kase, to: outs });
    }
  }
  stops.push({ id: stopId(rules.rows, 0), row: rules.rows, col: 0, kind: LAST_STOP, case: null, to: [] });
  return { act, stops: withDetours(game, act, run.seed, rules, stops, orders), at: null, taken: [], passed: [] };
}

/**
 * The act's side roads (`MapRules.detours`) laid beside a page already made, so the page is the same one: each a line of
 * stops right of its rows, its fights each kind's pool in the pool's own order.
 */
function withDetours(game: Game, act: ActNo, seed: Seed, rules: MapRules, page: readonly MapStop[], orders: ReadonlyMap<StopKind, readonly CaseId[]>): MapStop[] {
  const stops = [...page];
  const dealt = new Set<CaseId>();
  for (const d of (rules.detours ?? []).filter((x) => x.act === act)) {
    const id = (row: number): StopId => stopId(row, rowOf({ stops }, row).length);
    const way = d.road.map((kind, i): MapStop => {
      const row = d.from + i;
      const pool = orders.get(kind) ?? [];
      const fits = (c: CaseId) => !dealt.has(c) && (rules.caseRows?.[c] ?? 0) <= row;
      const kase = rules.kinds[kind]?.dealt !== undefined ? null : (pool.find(fits) ?? pool[0] ?? null);
      if (kase !== null) dealt.add(kase);
      // Out to the page: its last stop on the next row, one of another kind where the row has one (no two Stashes on end).
      const page = rowOf({ stops }, row + 1);
      const up = (page.filter((s) => s.kind !== kind).at(-1) ?? page.at(-1))?.id;
      const last = i + 1 === d.road.length;
      const to = [...(last || d.ways?.includes(i) === true ? [up] : []), ...(last ? [] : [id(row + 1)])].filter((x) => x !== undefined);
      return { id: id(row), row, col: rowOf({ stops }, row).length, kind, case: kase, to, detour: true };
    });
    const holds = drawFrom(seed, rngKeys.road(act, d.from), 0, (d.holds ?? []).filter((h) => h.met === undefined || way.some((s) => s.case === h.met)), (h) => h.relic);
    if (holds !== undefined) way.push({ ...way.pop()!, holds: holds.relic });
    const before = rowOf({ stops }, d.from - 1);
    for (const door of d.mouths === "row" ? before : before.slice(-1)) stops[stops.indexOf(door)] = { ...door, to: [...door.to, way[0]!.id] };
    stops.push(...way);
  }
  return stops.sort((a, b) => a.row - b.row || a.col - b.col);
}

/** The act's page with no side road: its stops and the paths between them. */
const pageOf = (map: Pick<MapState, "stops">): Pick<MapState, "stops"> => {
  const aside = new Set(map.stops.filter((s) => s.detour).map((s) => s.id));
  return aside.size === 0 ? map : { stops: map.stops.filter((s) => !aside.has(s.id)).map((s) => ({ ...s, to: s.to.filter((t) => !aside.has(t)) })) };
};

/**
 * The kinds' counts (`MapRules.counts`), met where the spacing lets them stand: a counted kind's stop reached by too few
 * routes becomes another kind; one too many becomes another kind; one too few is placed on a stop the spacing allows it
 * on, the plain fights first, never taking a stop from another counted kind; and what must follow it (`KindCount.then`)
 * is placed on a way on in the same manner. Each choice is rolled, so the map stays the seed's. What cannot be met is
 * left for `mapFaults` to name (and `makeMap` to try again).
 */
function meetCounts(
  rules: MapRules,
  counts: NonNullable<MapRules["counts"]>,
  sp: MapSpacing,
  usable: readonly StopKind[],
  fallback: StopKind,
  widths: readonly number[],
  to: readonly (readonly (readonly number[])[])[],
  kinds: StopKind[][],
  rowSet: (r: number) => readonly StopKind[] | null,
  roll: (bound: number) => number,
): void {
  const counted = new Set(Object.keys(counts));
  const parents = (r: number, c: number): number[] => (r === 0 ? [] : to[r - 1]!.flatMap((outs, p) => (outs.includes(c) ? [p] : [])));
  const children = (r: number, c: number): readonly number[] => (r + 1 < rules.rows ? to[r]![c]! : []);
  // Routes from the start into each stop.
  const ways: number[][] = widths.map((w) => Array.from({ length: w }, () => 0));
  for (let r = 0; r < rules.rows; r++) for (let c = 0; c < widths[r]!; c++) ways[r]![c] = r === 0 ? 1 : parents(r, c).reduce((t, p) => t + ways[r - 1]![p]!, 0);
  const at = (k: StopKind): [number, number][] => kinds.flatMap((row, r) => row.flatMap((x, c): [number, number][] => (x === k ? [[r, c]] : [])));
  const fits = (k: StopKind, r: number, c: number): boolean => {
    if (sp.through[r] !== undefined || forkOn(rules, sp, r) !== undefined) return false;
    const set = rowSet(r);
    if (set !== null && !set.includes(k)) return false;
    if ((sp.from[k] ?? 0) > r || !usable.includes(k)) return false;
    if (sp.notTwice.includes(k) && (parents(r, c).some((p) => kinds[r - 1]![p] === k) || children(r, c).some((x) => kinds[r + 1]![x] === k))) return false;
    // A kind another must follow before a row (`KindCount.then`) stands no later than two rows before it.
    if (r + 1 >= (counts[k]?.then?.before ?? Infinity)) return false;
    if (counts[k]?.chosen === true && !byChoice(k, r, c)) return false;
    return ways[r]![c]! >= (counts[k]?.ways ?? 0);
  };
  /** Whether every stop with a path to it has another way on, to another kind (`KindCount.chosen`). */
  const byChoice = (k: StopKind, r: number, c: number): boolean => parents(r, c).every((p) => to[r - 1]![p]!.some((x) => x !== c && kinds[r]![x] !== k));
  const pick = <T>(xs: readonly T[]): T => xs[roll(xs.length)]!;
  /** What a counted stop becomes: the plain fight where it fits, else a kind no count names that fits. */
  const other = (r: number, c: number): StopKind | null => {
    const not = usable.filter((k) => !counted.has(k) && k !== kinds[r]![c] && fits(k, r, c));
    return not.includes(fallback) ? fallback : not.length > 0 ? pick(not) : null;
  };
  const leave = (r: number, c: number): void => {
    const k = other(r, c);
    if (k !== null) kinds[r]![c] = k;
  };
  for (const [k, n] of Object.entries(counts).sort(([a], [b]) => a.localeCompare(b))) {
    for (const [r, c] of at(k)) if (ways[r]![c]! < (n.ways ?? 0) || r + 1 >= (n.then?.before ?? Infinity) || (n.chosen === true && !byChoice(k, r, c))) leave(r, c);
    // The rows the count is met on: the whole map, or with `before` the rows before its row and the rows from it, each
    // with its own share of the count.
    for (const zone of countZones(n, rules.rows)) {
      const inZone = (): [number, number][] => at(k).filter(([r]) => r >= zone.from && r < zone.to);
      for (let extra = inZone().length - zone.most; extra > 0; extra--) {
        const [r, c] = pick(inZone());
        leave(r, c);
        if (kinds[r]![c] === k) break;
      }
      for (let short = zone.least - inZone().length; short > 0; short--) {
        const free = kinds.flatMap((row, r) => row.flatMap((x, c): [number, number][] => (r >= zone.from && r < zone.to && !counted.has(x) && fits(k, r, c) ? [[r, c]] : [])));
        const plain = free.filter(([r, c]) => kinds[r]![c] === fallback);
        if (free.length === 0) break;
        const [r, c] = pick(plain.length > 0 ? plain : free);
        kinds[r]![c] = k;
      }
    }
    // What must follow it: where no way on meets one, one stop on a way on becomes it, the plain fights first.
    if (n.then === undefined) continue;
    const { kind: next, before } = n.then;
    for (const [r, c] of at(k)) {
      const on: [number, number][] = [];
      let row = [...children(r, c)];
      for (let q = r + 1; q < before && row.length > 0; q++) {
        on.push(...row.map((x): [number, number] => [q, x]));
        row = [...new Set(row.flatMap((x) => children(q, x)))];
      }
      if (on.some(([q, x]) => kinds[q]![x] === next)) continue;
      const free = on.filter(([q, x]) => !counted.has(kinds[q]![x]!) && fits(next, q, x));
      const plain = free.filter(([q, x]) => kinds[q]![x] === fallback);
      if (free.length === 0) continue;
      const [q, x] = pick(plain.length > 0 ? plain : free);
      kinds[q]![x] = next;
    }
  }
}

/**
 * The rows a kind's count is met on, each with its share (`KindCount.before`): the rows before `before.row` hold from
 * `before.least` to `before.most` of the kind, and the rows from it the rest of the count; with no `before`, the whole
 * map holds the count.
 */
function countZones(n: KindCount, rows: number): readonly { readonly from: number; readonly to: number; readonly least: number; readonly most: number }[] {
  const b = n.before;
  if (b === undefined) return [{ from: 0, to: rows, least: n.least ?? 0, most: n.most ?? Infinity }];
  return [
    { from: 0, to: b.row, least: b.least ?? 0, most: b.most ?? Infinity },
    { from: b.row, to: rows, least: Math.max(0, (n.least ?? 0) - (b.most ?? Infinity)), most: (n.most ?? Infinity) - (b.least ?? 0) },
  ];
}

// ---------------------------------------------------------------------------
// The generator's promises

/** The stops of a row, left to right. */
export const rowOf = (map: Pick<MapState, "stops">, row: number): MapStop[] => map.stops.filter((s) => s.row === row).sort((a, b) => a.col - b.col);

/** The stops the player may go to from where it stands: the first row's before any, else the paths on from its stop, or with `any` the whole of the next row. */
export function nextStops(map: Pick<MapState, "stops" | "at">, any = false): MapStop[] {
  if (map.at === null) return rowOf(map, 0);
  const here = map.stops.find((s) => s.id === map.at);
  if (here === undefined) return [];
  return any ? rowOf(map, here.row + 1) : here.to.map((id) => map.stops.find((s) => s.id === id)!);
}

/** Whether a relic opens the whole of every next row (`Economy` "anyStop"). */
const anyStop = (game: Game, run: RunState): boolean => economyValue(game, run, "anyStop") > 0;

/** The stops this run may go to now (`nextStops`, with what its relics open); none for a run with no map. */
export const openStops = (game: Game, run: RunState): MapStop[] => (run.map === undefined ? [] : nextStops(run.map, run.map.open === true || anyStop(game, run)));

/** How the map's routes go: how many there are, the fewest forks and kind forks one meets. A route is a way from the start to the last fight. */
function routeMeasure(map: Pick<MapState, "stops">): { readonly routes: number; readonly forks: number; readonly kindForks: number } {
  const byId = new Map(map.stops.map((s) => [s.id, s]));
  const last = map.stops.reduce((a, b) => (b.row > a.row ? b : a));
  const memo = new Map<string, { routes: number; forks: number; kindForks: number }>();
  const ways = (outs: readonly MapStop[]) => ({ fork: outs.length >= 2 ? 1 : 0, kind: new Set(outs.map((s) => s.kind)).size >= 2 ? 1 : 0 });
  const from = (s: MapStop): { routes: number; forks: number; kindForks: number } => {
    if (s.id === last.id) return { routes: 1, forks: 0, kindForks: 0 };
    const known = memo.get(s.id);
    if (known !== undefined) return known;
    const outs = s.to.map((id) => byId.get(id)!);
    const w = ways(outs);
    const after = outs.map(from);
    const out = { routes: after.reduce((t, x) => t + x.routes, 0), forks: w.fork + Math.min(...after.map((x) => x.forks)), kindForks: w.kind + Math.min(...after.map((x) => x.kindForks)) };
    memo.set(s.id, out);
    return out;
  };
  const first = rowOf(map, 0);
  const w = ways(first);
  const after = first.map(from);
  return { routes: after.reduce((t, x) => t + x.routes, 0), forks: w.fork + Math.min(...after.map((x) => x.forks)), kindForks: w.kind + Math.min(...after.map((x) => x.kindForks)) };
}

/** Every stop some way on from this one meets, itself aside. */
export function aheadOf(map: Pick<MapState, "stops">, from: StopId): ReadonlySet<StopId> {
  const on = new Set<StopId>([from]);
  for (const s of [...map.stops].sort((a, b) => a.row - b.row)) if (on.has(s.id)) for (const t of s.to) on.add(t);
  on.delete(from);
  return on;
}

/** What a map breaks of the generator's promises and the game's spacing, one line each; empty when it keeps them all. */
export function mapFaults(game: Game, map: Pick<MapState, "stops"> & Partial<Pick<MapState, "act">>): string[] {
  const act = map.act ?? game.content.acts[0].act;
  const rules = actRulesOf(game, act);
  if (rules === null) return ["the game's run has no map"];
  const out: string[] = [];
  const sp = spacingOf(rules, act);
  const byId = new Map(map.stops.map((s) => [s.id, s]));
  const last = map.stops.filter((s) => s.kind === LAST_STOP);
  if (last.length !== 1 || last[0]!.row !== rules.rows || last[0]!.to.length !== 0) out.push("the map does not end on one last fight after its last row");
  for (const s of map.stops) for (const t of s.to) if (byId.get(t)?.row !== s.row + 1) out.push(`the path ${s.id}>${t} does not go to the next row`);
  // Reached: from the start (every stop of the first row) along paths; and reaching the last fight.
  const reached = new Set(rowOf(map, 0).map((s) => s.id));
  for (const s of [...map.stops].sort((a, b) => a.row - b.row)) if (reached.has(s.id)) for (const t of s.to) reached.add(t);
  const reaches = new Set(last.map((s) => s.id));
  for (const s of [...map.stops].sort((a, b) => b.row - a.row)) if (s.to.some((t) => reaches.has(t))) reaches.add(s.id);
  for (const s of map.stops) {
    if (!reached.has(s.id)) out.push(`${s.id} cannot be reached`);
    if (!reaches.has(s.id)) out.push(`${s.id} does not reach the last fight`);
  }
  // No crossing: between two rows, a stop left of another leads only to stops at or left of every stop the other leads to.
  // A side road comes up under the page, so its ways out cross nothing.
  for (let r = 0; r < rules.rows; r++) {
    const row = rowOf(pageOf(map), r);
    for (let i = 0; i < row.length; i++)
      for (let k = i + 1; k < row.length; k++) {
        const left = Math.max(...row[i]!.to.map((t) => byId.get(t)?.col ?? 0));
        const right = Math.min(...row[k]!.to.map((t) => byId.get(t)?.col ?? 0));
        if (left > right) out.push(`paths from ${row[i]!.id} and ${row[k]!.id} cross`);
      }
  }
  // The side roads: each stands whole, and its stops keep their own order of kinds and nothing of the page's spacing.
  for (const d of (rules.detours ?? []).filter((x) => x.act === act)) {
    const way = map.stops.filter((s) => s.detour === true && s.row >= d.from && s.row < d.from + d.road.length).sort((a, b) => a.row - b.row);
    if (way.map((s) => s.kind).join(" ") !== d.road.join(" ")) out.push(`the side road from row ${d.from + 1} holds ${way.map((s) => s.kind).join(", ") || "nothing"}, and is ${d.road.join(", ")}`);
  }
  // The spacing.
  const page = pageOf(map);
  for (const s of map.stops) {
    if (s.kind === LAST_STOP) continue;
    const r = s.row;
    const held = sp.through[r] === undefined ? 0 : stopsThrough(game, rules, act, r);
    if (s.detour === true) {
      // Its kinds are the side road's.
    } else if (sp.through[r] !== undefined && (s.kind !== sp.through[r] || rowOf(page, r).length !== held)) out.push(`row ${r + 1} is ${held === 1 ? "one" : held} ${sp.through[r]} every path runs through, and holds ${rowOf(page, r).map((x) => x.kind).join(", ")}`);
    else if (r === 0 && sp.through[0] === undefined && sp.first.length > 0 && !sp.first.includes(s.kind)) out.push(`${s.id} is a ${s.kind} in the first row (${sp.first.join(", ")} only)`);
    else if (r === rules.rows - 1 && sp.through[r] === undefined && sp.beforeLast.length > 0 && !sp.beforeLast.includes(s.kind)) out.push(`${s.id} is a ${s.kind} before the last fight (${sp.beforeLast.join(", ")} only)`);
    if (s.detour !== true && fromOn(rules, sp, s.kind, r) > r && sp.through[r] === undefined) out.push(`${s.id} is a ${s.kind} before row ${(sp.from[s.kind] ?? 0) + 1}`);
    for (const t of s.to) if (s.detour !== true && sp.notTwice.includes(s.kind) && byId.get(t)?.kind === s.kind) out.push(`${s.id} and ${t} are both ${s.kind}, two in a row`);
    const d = rules.kinds[s.kind];
    if (d === undefined) out.push(`${s.id} is of no kind the game names (${s.kind})`);
    else if (!kindInAct(d, act)) out.push(`${s.id} is a ${s.kind}, which stands only on the maps of act${d.acts!.length === 1 ? "" : "s"} ${d.acts!.join(", ")}`);
    else if (d.does.does === "fight" && d.dealt === undefined && s.case === null) out.push(`${s.id} is a fight with no case`);
    else if (d.does.does === "fight" && d.dealt !== undefined && !entryCases(game, rules, s.kind, act).some((c) => (rules.caseRows?.[c] ?? 0) <= r && rules.follows?.[c] === undefined))
      out.push(`${s.id} is a ${s.kind} with no case of its pool that may stand on row ${r + 1} on any route`);
    if (s.case !== null && (rules.caseRows?.[s.case] ?? 0) > r) out.push(`${s.id} holds ${s.case} below its row ${(rules.caseRows?.[s.case] ?? 0) + 1}`);
    if (s.case !== null && rules.follows?.[s.case] !== undefined) out.push(`${s.id} holds the follow-up ${s.case} as the map is made, before any route has met ${rules.follows[s.case]}`);
    if (d?.does.does === "prize") for (const r of d.does.relicsOf ?? []) if (game.content.relics[r] === undefined) out.push(`${s.id} is a ${s.kind} that draws from ${r}, which is not a relic of the game`);
    if (d?.does.does === "prize") for (const c of d.does.cards ?? []) if (game.content.cards[c] === undefined) out.push(`${s.id} is a ${s.kind} that offers ${c}, which is not a card of the game`);
  }
  // The rows every way can turn to one kind on (`MapSpacing.lastFork`, `forks`).
  for (let r = 1; r < rules.rows; r++) {
    const fork = forkOn(rules, sp, r), where = r === rules.rows - 1 ? "before the last fight" : `on row ${r + 1}`;
    if (fork === undefined) continue;
    for (const s of rowOf(page, r - 1)) {
      const ends = s.to.map((t) => byId.get(t)?.kind);
      if (!ends.includes(fork)) out.push(`${s.id} leads to no ${fork} ${where}`);
      else if (ends.length > 1 && ends.every((k) => k === fork)) out.push(`${s.id} leads to nothing but ${fork} ${where}`);
    }
  }
  // The kinds' counts (`MapRules.counts`): how many, and by how many routes each is reached.
  if (rules.counts !== undefined) {
    const into = new Map<string, number>();
    for (const s of [...map.stops].sort((a, b) => a.row - b.row)) {
      if (s.row === 0) into.set(s.id, 1);
      for (const t of s.to) into.set(t, (into.get(t) ?? 0) + (into.get(s.id) ?? 0));
    }
    for (const [k, n] of Object.entries(countsOf(rules, act))) {
      const of = map.stops.filter((s) => s.kind === k);
      if (n.least !== undefined && of.length < n.least) out.push(`the map holds ${of.length} ${k}, fewer than ${n.least}`);
      if (n.most !== undefined && of.length > n.most) out.push(`the map holds ${of.length} ${k}, more than ${n.most}`);
      if (n.chosen === true) for (const s of map.stops) if (s.to.length > 0 && s.to.every((t) => byId.get(t)?.kind === k)) out.push(`${s.id} leads to a ${k} and nowhere else`);
      if (n.ahead !== undefined) for (const s of rowOf(page, n.ahead)) if (![...aheadOf(map, s.id)].some((t) => byId.get(t)?.kind === k)) out.push(`${s.id} has no ${k} on any way on`);
      const b = n.before;
      const early = b === undefined ? 0 : of.filter((s) => s.row < b.row).length;
      if (b?.least !== undefined && early < b.least) out.push(`the map holds ${early} ${k} before row ${b.row + 1}, fewer than ${b.least}`);
      if (b?.most !== undefined && early > b.most) out.push(`the map holds ${early} ${k} before row ${b.row + 1}, more than ${b.most}`);
      for (const s of of) {
        const w = into.get(s.id) ?? 0;
        if (n.ways !== undefined && w < n.ways) out.push(`${s.id} is a ${k}, reached by ${w} way${w === 1 ? "" : "s"}, fewer than ${n.ways}`);
        const then = n.then;
        const meets = (id: StopId): boolean => {
          const x = byId.get(id);
          return x !== undefined && then !== undefined && x.row < then.before && (x.kind === then.kind || x.to.some(meets));
        };
        if (then !== undefined && !s.to.some(meets)) out.push(`${s.id} is a ${k} with no ${then.kind} on any way on before row ${then.before + 1}`);
      }
    }
  }
  // Real choices: never one line, never a choice of the same; an act of one road (`ActDef.road`) is one line on purpose.
  if (roadOf(game, act) === null) {
    // A side road is one line on purpose: the page beside it is what must fork.
    const m = routeMeasure(page);
    if (m.forks < minForks(rules.rows)) out.push(`a route meets ${m.forks} forks, fewer than ${minForks(rules.rows)} (one every three rows)`);
    if (m.kindForks < 1) out.push("a route meets no fork whose ways on differ in kind");
  }
  // A road meets each fight once (`MapRules.once`): no stop holds a case a stop with a path to it holds.
  if (rules.once === true) {
    const behind = new Map<StopId, Set<CaseId>>();
    for (const s of [...map.stops].sort((a, b) => a.row - b.row)) {
      const met = behind.get(s.id) ?? new Set<CaseId>();
      if (s.case !== null && met.has(s.case)) out.push(`${s.id} holds ${s.case}, which a road to it has met already`);
      for (const t of s.to) behind.set(t, new Set([...(behind.get(t) ?? []), ...met, ...(s.case === null ? [] : [s.case])]));
    }
  }
  return [...out, ...togetherFaults(game, map, rules)];
}

/** The fights beside or right after one with the same foes, which `MapRules.apart` forbids. */
function togetherFaults(game: Game, map: Pick<MapState, "stops">, rules: MapRules): string[] {
  const out: string[] = [];
  if (rules.apart === undefined) return out;
  const lastOn = new Map<StopId, Set<string>>();
  for (const s of [...map.stops].sort((a, b) => a.row - b.row || a.col - b.col)) {
    const own = s.case === null ? null : leftBy(game, rules, s.case);
    const before = lastOn.get(s.id) ?? new Set<string>();
    if (own?.some((f) => before.has(f)) === true) out.push(`${s.id} holds ${s.case}, whose foes a road to it has just fought`);
    if (s.case !== null && map.stops.some((x) => x.row === s.row && x.col < s.col && x.case !== null && foesOf(game, x.case) === foesOf(game, s.case!))) out.push(`${s.id} holds ${s.case}, whose foes stand beside it on its row`);
    for (const t of s.to) lastOn.set(t, new Set([...(lastOn.get(t) ?? []), ...(own ?? before)]));
  }
  return out;
}

// ---------------------------------------------------------------------------
// Travelling

/** The act's map of the run, made for the act now if it has none yet (an act's start). */
export function ensureMap(sim: Sim): MapState {
  const run = sim.state.run;
  if (run.map === undefined || run.map.act !== run.act) run.map = makeMap(sim.game, run);
  return run.map;
}

/**
 * What the stop the player stands on still offers, where it offers one thing or another (`StopDoes` either) and none is
 * taken yet: its day is the stop's row's (a stop's own act ends the day). Null anywhere else.
 */
export function choosingAt(game: Game, run: RunState): readonly EitherDoes[] | null {
  const map = run.map;
  const rules = mapRulesOf(game);
  if (map === undefined || rules === null) return null;
  const here = stopAt(map);
  if (here === null || here.kind === LAST_STOP) return null;
  const d = rules.kinds[here.kind]?.does;
  return d?.does === "either" && run.day === here.row + 1 ? eitherOf(game, run, d.of) : null;
}

/** What a stop of one thing or another offers this run: a relic that keeps it from resting (`Economy` "noRest"), or a game whose rest heals nothing, takes the rest out, where the stop has anything else. */
function eitherOf(game: Game, run: RunState, of: readonly EitherDoes[]): readonly EitherDoes[] {
  const left = economyValue(game, run, "noRest") > 0 || economyValue(game, run, "restHeal") === 0 ? of.filter((x) => x !== "rest") : of;
  return left.length > 0 ? left : of;
}

/** A prize stop that pays nothing: no gold, no relic, no card (content `StopDoes` prize). It is an event stop (`eventAt`). */
export const paysNothing = (p: Extract<StopDoes, { does: "prize" }>): boolean =>
  (p.gold ?? 0) <= 0 && (p.relics ?? 0) <= 0 && p.oneOf === undefined && p.card === undefined && p.cards === undefined;

/**
 * The event stop the player stands on with its day not yet ended, or null (ask T3-ways in its smallest form; LN2066 (4)).
 * An event stop is an `event` one that waits (content `StopDoes`), or a prize stop that pays nothing (`paysNothing`): it
 * does nothing of the chassis's own, and its ways are the modules' forced acts between fights (`HubOffer.forced`), which a
 * module lists while it reads the stop here. On entering it, the board waits on the stop's own day while any forced act is
 * listed, offering only those (days.ts `boardActions`); once none is listed, the day ends (`settleEvent`), a prize that
 * pays nothing as that prize ends it. With no forced act listed on entering, it ends at once. A way may start a fight
 * (mechanic.ts `HubActs.starts`): the day ends as that fight's rewards do.
 */
export function eventAt(game: Game, run: RunState): { readonly stop: MapStop; readonly prize: Extract<StopDoes, { does: "prize" }> | null } | null {
  const map = run.map;
  const rules = mapRulesOf(game);
  if (map === undefined || rules === null) return null;
  const here = stopAt(map);
  if (here === null || here.kind === LAST_STOP || run.day !== here.row + 1) return null;
  const d = rules.kinds[here.kind]?.does;
  if (d?.does === "event") return d.waits === true ? { stop: here, prize: null } : null;
  return d?.does === "prize" && paysNothing(d) ? { stop: here, prize: d } : null;
}

/** Whether a module lists a forced act now, on the board: an event stop's ways (`eventAt`). */
const waysListed = (game: Game, run: RunState): boolean => hubOffers(game, run).some((h) => h.offer.forced === true);

/**
 * At an event stop (`eventAt`) on the board, its day ends once no way is listed, as a prize that pays nothing ends it
 * (`openPrize`). Whether the player stood on one: a step that took a way, or a setting, goes no further then.
 */
export function settleEvent(sim: Sim): boolean {
  const { game, state } = sim;
  if (state.screen.screen !== "board") return false;
  const event = eventAt(game, state.run);
  if (event === null) return false;
  if (waysListed(game, state.run)) return true;
  if (event.prize === null) endDay(sim);
  else openPrize(sim, event.prize, event.stop.id);
  return true;
}

/** The board's moves on a map: a stop of the next row along a path; none while the stop stood on waits on a choice or its event's ways. */
export function travelActions(game: Game, state: GameState): Action[] {
  const map = state.run.map;
  if (!onMap(game) || map === undefined || choosingAt(game, state.run) !== null || eventAt(game, state.run) !== null) return [];
  return openStops(game, state.run).map((s) => ({ t: "travel", stop: s.id }));
}

/**
 * Whether a stop that is the one way on waits for the player's press (content `MapRules.waits`): the act's last fight,
 * a rest that would mend nothing, any stop after the act's first, or a new act's first, where the game says so. Every
 * other one-way stop is taken as the row comes.
 */
export function waitsAt(game: Game, run: RunState, stop: MapStop): boolean {
  const waits = mapRulesOf(game)?.waits ?? [];
  const setOut = (run.map?.at ?? null) !== null;
  // A run comes to a new act with fights behind it. One that a game opens in a later act, on a fight of its own, has none.
  if (setOut ? waits.includes("rooms") : waits.includes("acts") && run.closed.length > 0) return true;
  if (stop.kind === LAST_STOP) return waits.includes("last");
  return waits.includes("idle") && mapRulesOf(game)?.kinds[stop.kind]?.does.does === "rest" && restHealOf(game, run) === 0;
}

/** The stop the player stands on, or null before the first row. */
export function stopAt(map: Pick<MapState, "stops" | "at">): MapStop | null {
  return map.at === null ? null : (map.stops.find((s) => s.id === map.at) ?? null);
}

/** The act's scenes that play as the run comes to its day's row (content `MapRules.scenes`), in the order listed: the first choice's own plays with it (`playOpening`). */
export const rowScenes = (game: Game, run: RunState): RowScene[] =>
  (mapRulesOf(game)?.scenes ?? []).filter((x) => x.act === run.act && x.row === run.day - 1 && x.id !== game.content.firstChoice?.scene && (x.when ?? []).every((c) => runCondition(game, run, c)));

/**
 * The scenes of the row a day comes to (its row is the day less one), whatever stop is then taken: each one's pictures
 * as the flags choose them once the act's calendar has set the day's (`flags`), for the day's event. One with no picture
 * for this run (another boss's, condition "boss") does not play.
 */
export function dayScenes(game: Game, run: RunState, flags: readonly FlagId[]): MapSceneShown[] {
  const held: RunState = { ...run, flags: [...run.flags, ...flags.filter((f) => !run.flags.includes(f))] };
  return rowScenes(game, held).flatMap((x) => {
    const panels = panelsOf(game, held, x.panels);
    return panels.length === 0 ? [] : [{ scene: x.id, panels }];
  });
}

/** The scene of the run's first choice plays as the choice opens (content `FirstChoice.scene`), until the player's next action. */
export function playOpening(sim: Sim): void {
  const id = sim.game.content.firstChoice?.scene;
  if (id === undefined) return;
  const scene = mapRulesOf(sim.game)?.scenes?.find((x) => x.id === id);
  if (scene === undefined) throw new Error(`firstChoice plays ${id}, which is no scene of the map's`);
  ensureMap(sim).scenes = [id];
  playSceneAct(sim, scene);
}

/** The scenes the modules have play as their acts come to stand on the board (mechanic.ts `HubActs.opens`), until the player's next action. */
export function playHubScenes(sim: Sim): void {
  const { run } = sim.state;
  const shows = modulesOf(sim.game).flatMap((m) => m.hub?.opens?.(sim.game, run, run.mech?.[m.id] ?? null) ?? []);
  if (shows.length === 0) return;
  const map = ensureMap(sim);
  map.scenes = [...(map.scenes ?? []), ...shows];
}

/** The player acts, wherever: the scenes showing since the step before have been seen (engine/step.ts). */
export function passRowScenes(state: GameState): void {
  if (state.run.map?.scenes !== undefined) delete state.run.map.scenes;
}

/** The cases a kind dealt after the map is made may be dealt in an act: its pool. */
const entryCases = (game: Game, rules: MapRules, kind: StopKind, act: ActNo): readonly CaseId[] => kindPools(game, act, rules).get(kind) ?? [];

/**
 * The act's cases dealt so far: `met`, those that count as met, and `next`, those shown on stops still to choose from. A
 * case dealt from beside its stop is the one while he may still go there, the other once he has, and neither once he has
 * walked past.
 */
function dealtSoFar(rules: MapRules, map: MapState): { readonly met: readonly CaseId[]; readonly next: readonly CaseId[] } {
  const seen = new Set(map.stops.flatMap((s) => (rules.kinds[s.kind]?.dealt === "beside" && !map.taken.includes(s.id) ? [s.id] : [])));
  const all = Object.entries(map.dealt ?? {});
  return { met: all.flatMap(([id, c]) => (seen.has(id) ? [] : [c])), next: all.flatMap(([id, c]) => (seen.has(id) && !map.passed.includes(id) ? [c] : [])) };
}

/**
 * The part of a kind's pool this stop is dealt from (content `MapRules.some`): the rooms on its list, by the stop's own
 * roll or, under `apart`, because the last stop of the kind held none; or the rest. Of the listed rooms, one the run has
 * met in no act; with none such, one this act has not dealt; with none of those either, the rest of the pool. One shown on
 * a stop beside this one comes last of them, and stands on both where the list has no other: he walks into one.
 */
function ofItsList(run: RunState, rules: MapRules, map: MapState, s: MapStop, pool: readonly CaseId[], out: (c: CaseId) => boolean): readonly CaseId[] {
  const some = rules.some?.[s.kind];
  if (some === undefined) return pool;
  const listed = some.rooms.flat();
  const rest = pool.filter((c) => !listed.includes(c));
  const dealt = dealtSoFar(rules, map), met = [...run.closed, ...dealt.met];
  const here = pool.filter((c) => listed.includes(c) && !met.includes(c) && !out(c) && (rules.caseRows?.[c] ?? 0) <= s.row);
  if (here.length === 0) return rest;
  const fresh = here.filter((c) => !some.rooms.some((room) => room.includes(c) && room.some((x) => met.includes(x))));
  // The case of the kind's last stop he took: this act's by its deal, and at the act's first, the last one closed before it.
  const kinds = new Map(map.stops.map((x) => [x.id, x.kind]));
  const before = map.taken.filter((id) => id !== s.id && kinds.get(id) === s.kind).at(-1);
  const does = rules.kinds[s.kind]?.does;
  const cases = does?.does === "fight" ? (does.cases ?? []) : [];
  const last = before === undefined ? run.closed.filter((c) => cases.includes(c)).at(-1) : map.dealt?.[before];
  // With `meetsOnce` the rest may hold nobody the run could still meet, and then the stop holds a listed one.
  const owed = (some.apart === true && (last === undefined || !listed.includes(last))) || (rules.meetsOnce !== undefined && !rest.some((c) => !out(c) && (rules.caseRows?.[c] ?? 0) <= s.row));
  if (!owed && rollBelow(run.seed, rngKeys.mapCases(map.act, `${s.kind}/${s.id}`), 0, 10000) >= some.bps) return rest;
  const from = fresh.length > 0 ? fresh : here, other = from.filter((c) => !dealt.next.includes(c));
  return other.length > 0 ? other : from;
}

/**
 * The rooms this stop deals first (content `MapRules.early`), in the order this run was dealt them; none where it is none of theirs. A run saved before
 * there was a list goes on without it.
 */
function earlyOnes(run: RunState, rules: MapRules, map: MapState, s: MapStop): readonly CaseId[] {
  const e = rules.early?.find((x) => x.act === map.act && x.kind === s.kind), order = run.deal?.places[map.act]?.early;
  if (e === undefined || order === undefined) return [];
  const byId = new Map(map.stops.map((x) => [x.id, x]));
  const met = map.taken.filter((id) => id !== s.id && e.rooms.includes((map.dealt?.[id] ?? byId.get(id)?.case) as CaseId)).length;
  // A road that came to the row without its least, by rooms of other kinds, is still owed them.
  if (met >= (s.row < e.before ? e.most : e.least)) return [];
  /** The fewest stops of the kind a way on from here still comes to before the row. */
  const ahead = (id: StopId): number => {
    const on = byId.get(id);
    return on === undefined || on.row >= e.before ? 0 : (on.kind === e.kind ? 1 : 0) + Math.min(...(on.to.length === 0 ? [0] : on.to.map(ahead)));
  };
  const left = Math.min(...(s.to.length === 0 ? [0] : s.to.map(ahead)));
  return e.least - met > left || rollBelow(run.seed, rngKeys.mapCases(map.act, `early/${s.id}`), 0, 10000) < e.bps ? order.filter((c) => e.rooms.includes(c)) : [];
}

/** Everybody who comes onto the board of a case at this run's difficulty: as it opens, in its waves, and at its door on Hard. */
const allIn = (game: Game, run: RunState, c: CaseId): readonly EnemyId[] => {
  const def = game.content.cases[c];
  return def === undefined ? [] : [...def.enemies, ...[...def.waves, ...(run.difficulty === "hard" ? (def.hardWaves ?? []) : [])].flatMap((w) => w.enemies)].map((e) => e.enemy);
};

/** How far a case is from what the road should hold next (content `MapRules.again`), over `met`, the road's cases in order, and `ahead`, those every way still goes through: 0 where it keeps all of it. */
function comesAgain(game: Game, run: RunState, rules: MapRules, met: readonly CaseId[], ahead: readonly CaseId[]): (c: CaseId) => number {
  const { again } = rules;
  if (again === undefined) return () => 0;
  const rooms = [...met, ...ahead].map((c) => allIn(game, run, c)), last = new Set(met.slice(-again.gap).flatMap((c) => allIn(game, run, c)));
  const few = new Set(again.few), many = rooms.flat(), part = many.filter((e) => few.has(e)).length;
  return (c) => {
    const here = allIn(game, run, c), kinds = [...new Set(here)], some = here.filter((e) => few.has(e)).length;
    const over = some > 0 && (part + some) * 10000 > again.share * (many.length + here.length);
    const often = kinds.some((e) => rooms.filter((r) => r.includes(e)).length >= (again.own?.[e] ?? again.rooms));
    return (over ? 4 : 0) + (often ? 2 : 0) + (kinds.some((e) => last.has(e)) ? 1 : 0);
  };
}

/** The cases on this map from a stop on, its own among them: bound as the map was made, or told ahead (`MapState.dealt`). Before the first row, every one. */
function casesOn(map: Pick<MapState, "stops" | "dealt">, from: StopId | null): readonly CaseId[] {
  const on = from === null ? null : aheadOf(map, from);
  return map.stops.flatMap((x) => (on === null || x.id === from || on.has(x.id) ? [caseAt(map, x)] : [])).filter((c) => c !== null);
}

/** Everybody who is out for this run from a stop of its map on (content `MapRules.meetsOnce`): met already, or still to be met on the way. */
const namesOut = (game: Game, run: RunState, map: MapState | undefined, from: StopId | null): ReadonlySet<string> =>
  new Set([...namesMet(game, run), ...(map === undefined ? [] : casesOn(map, from).flatMap((c) => namesIn(mapRulesOf(game) ?? undefined, c)))]);

/** The same from where the player stands: whom no relic offered now may be (`RelicDef.is`). */
export const namesOff = (game: Game, run: RunState): ReadonlySet<string> => namesOut(game, run, run.map, run.map?.at ?? null);

/**
 * The room of somebody who got out that a plain fight's stop holds (content `MapRules.meetsOnce` out), or null: one whose
 * flag was set on a row before this, `others` the fights that may stand here beside them.
 */
function outRoom(game: Game, run: RunState, rules: MapRules, map: MapState, s: MapStop, others: number, may: (c: CaseId) => boolean): CaseId | null {
  const out = rules.meetsOnce?.out;
  if (out === undefined || !isPlainFight(rules.kinds[s.kind]!)) return null;
  const rooms = Object.keys(out.rooms) as CaseId[];
  if (map.taken.filter((id) => id !== s.id && rooms.includes(map.dealt?.[id] as CaseId)).length >= out.most) return null;
  const beside = rowOf(map, s.row).flatMap((x) => (x.case === null ? [] : [rules.passed?.[x.case]]));
  const here = rooms.filter((c) => caseDef(game.content, c).act === map.act && run.flags.includes(out.rooms[c]!) && !beside.includes(out.rooms[c]) && may(c));
  const roll = rollBelow(run.seed, rngKeys.mapCases(map.act, `out/${s.id}`), 0, Math.max(1, here.length * out.likelier + others));
  return here[idiv(roll, out.likelier)] ?? null;
}

/**
 * A fight's case dealt as the player enters its stop (content `StopKindDef.dealt`): its kind's pool in the map's own
 * order for the kind, the first that may stand on the stop's row (`caseRows`) and whose first piece, for a follow-up
 * (`follows`), has been closed this run, and that this act's road has not met (dealt as entered, or bound on a stop it
 * took) nor holds on a stop still ahead of it; with none such, the first not met on the road; with none new, the one
 * met longest ago. Under `apart`, each of these is asked first without the foes just fought or the next. A
 * kind whose pool no other kind's holds meets only its own deals: the first not yet dealt. Under `meetsOnce`, none of
 * them holds anybody who is out, and a kind with no such case left deals one of the plain fights'.
 */
export function dealOnEntry(game: Game, run: RunState, map: MapState, s: MapStop): CaseId | null {
  const rules = mapRulesOf(game);
  if (rules === null) return null;
  const names = namesOut(game, run, map, map.at), out = (c: CaseId) => isOut(rules, run, names, c);
  const poolOf = (kind: StopKind) => shuffled(run.seed, rngKeys.mapCases(map.act, kind), [...entryCases(game, rules, kind, map.act)]);
  const byId = new Map(map.stops.map((x) => [x.id, x]));
  const bound = (id: StopId): CaseId[] => {
    const c = byId.get(id)?.case;
    return c === undefined || c === null ? [] : [c];
  };
  const been = map.taken.flatMap((id) => (id === s.id ? [] : (map.dealt?.[id] ?? bound(id))));
  const through = map.stops.filter((x) => x.row > s.row && rowOf(map, x.row).length === 1).flatMap((x) => bound(x.id));
  const far = comesAgain(game, run, rules, been, through), nearest = (cases: readonly CaseId[]): readonly CaseId[] => (rules.again === undefined ? cases : [...cases].sort((a, b) => far(a) - far(b)));
  const pool = nearest(ofItsList(run, rules, map, s, poolOf(s.kind), out));
  const first = nearest(earlyOnes(run, rules, map, s).filter((c) => pool.includes(c))), order = first.length === 0 ? pool : [...first, ...pool.filter((c) => !first.includes(c))];
  // Met on the road: dealt as entered this act, or bound on a stop taken (only-skating T4 fixer, 2026-12-13: its
  // follow-ups' kind deals the plain pieces its fights hold, and dealt one a road had already fought).
  const dealt = dealtSoFar(rules, map);
  const behind = new Set([...dealt.met, ...map.taken.flatMap(bound)]), met = new Set([...behind, ...dealt.next]);
  const ahead = new Set<CaseId>();
  const seen = new Set<StopId>();
  const todo = [...s.to];
  for (let id = todo.pop(); id !== undefined; id = todo.pop()) {
    if (seen.has(id)) continue;
    seen.add(id);
    for (const c of bound(id)) ahead.add(c);
    todo.push(...(byId.get(id)?.to ?? []));
  }
  // Named on the map's page anywhere (bound on any stop): a stop dealt as entered deals one of those last, since the page
  // told the player that fight stands elsewhere (only-skating T5 r2, looker-screen S11: 15 of 16 unnamed fights entered
  // dealt a fight the same map named at another stop).
  const named = new Set(map.stops.flatMap((x) => bound(x.id)));
  const stands = (c: CaseId) => (rules.caseRows?.[c] ?? 0) <= s.row && (rules.follows?.[c] === undefined || run.closed.includes(rules.follows[c]!));
  const may = (c: CaseId) => stands(c) && !openedLast(rules, run, c, s.row) && !out(c);
  // With `apart`: not the foes just fought, nor those of the next on a road from it; and, while one is left, none on the page
  // beside this stop, which she has walked past by now.
  const road = been;
  const fought = road.slice(-1);
  const beside = rowOf(map, s.row).flatMap((x) => (x.id === s.id ? [] : bound(x.id)));
  const next = (id: StopId): CaseId[] => (bound(id).length > 0 ? bound(id) : (byId.get(id)?.to ?? []).flatMap(next));
  const clearOf = (cases: readonly CaseId[], by: (c: CaseId) => readonly string[]): ((c: CaseId) => boolean) => {
    const foes = new Set(cases.flatMap(by));
    return (c) => rules.apart === undefined || !by(c).some((f) => foes.has(f));
  };
  const longestAgo = (cases: readonly CaseId[]): CaseId | undefined => cases.reduce<CaseId | undefined>((best, c) => (best === undefined || road.lastIndexOf(c) < road.lastIndexOf(best) ? c : best), undefined);
  const apart = clearOf([...fought, ...s.to.flatMap(next)], (c) => leftBy(game, rules, c));
  const alone = clearOf(beside, (c) => [foesOf(game, c)]);
  const plain = rules.meetsOnce === undefined || order.some((c) => may(c) && !behind.has(c)) ? [] : nearest(Object.keys(rules.kinds).filter((k) => isPlainFight(rules.kinds[k]!)).flatMap(poolOf));
  return (
    outRoom(game, run, rules, map, s, order.filter((c) => may(c) && !met.has(c)).length, may) ??
    order.find((c) => may(c) && !met.has(c) && !named.has(c) && apart(c) && alone(c)) ??
    order.find((c) => may(c) && !met.has(c) && !named.has(c) && apart(c)) ??
    order.find((c) => may(c) && !met.has(c) && !ahead.has(c) && apart(c)) ??
    order.find((c) => may(c) && !met.has(c) && apart(c)) ??
    order.find((c) => may(c) && !met.has(c) && !named.has(c)) ??
    order.find((c) => may(c) && !met.has(c) && !ahead.has(c)) ??
    order.find((c) => may(c) && !met.has(c)) ??
    // One shown on a stop beside this one stands on both before its kind gives way to a plain fight: he walks into one.
    order.find((c) => may(c) && !behind.has(c)) ??
    plain.find((c) => may(c) && !met.has(c)) ??
    longestAgo(order.filter(may)) ??
    longestAgo(order.filter(stands)) ??
    null
  );
}

/**
 * Each stop the player could go to from here, of a kind dealt from beside (content `StopKindDef.dealt`), is dealt what it
 * would be on entering it: the case of the stop stood on counts as closed, as it is by then. One dealt already keeps its
 * case. Called at the end of every step and as a run begins; a save from before stands dealt after its next step, and a
 * stop it goes straight into is dealt there (`travel`).
 */
export function dealBeside(game: Game, run: RunState): void {
  const map = run.map;
  const rules = mapRulesOf(game);
  if (map === undefined || rules === null || !Object.values(rules.kinds).some((d) => d.dealt === "beside")) return;
  const due = openStops(game, run).filter((s) => rules.kinds[s.kind]?.dealt === "beside" && s.case === null && map.dealt?.[s.id] === undefined);
  if (due.length === 0) return;
  const here = stopAt(map);
  const kase = here === null ? null : caseAt(map, here);
  const then = kase === null || run.closed.includes(kase) ? run : { ...run, closed: [...run.closed, kase] };
  for (const s of due) {
    const dealt = dealOnEntry(game, then, map, s);
    if (dealt !== null) map.dealt = { ...map.dealt, [s.id]: dealt };
  }
}

/** Whether the player's last run opened with this fight and the row is one of those that hold none of them (content `MapRules.unlikeLast`). */
const openedLast = (rules: MapRules, run: Pick<RunState, "deal">, c: CaseId, row: number): boolean => row < (rules.unlikeLast ?? 0) && run.deal?.opened?.includes(c) === true;

/** The case at a stop: one dealt onto it since the map was made, which drives out the one bound there (only-skating, 2027-01-01: a god's daemon stands where somebody else did), else that one. */
export const caseAt = (map: Pick<MapState, "dealt">, s: MapStop): CaseId | null => map.dealt?.[s.id] ?? s.case ?? null;

/** What the fight at the stop the player stands on pays in its tier's place (content `StopPay`); undefined at any other. */
export function stopPay(game: Game, run: RunState): StopPay | undefined {
  const here = run.map === undefined ? null : stopAt(run.map);
  const does = here === null ? undefined : mapRulesOf(game)?.kinds[here.kind]?.does;
  return does?.does === "fight" ? does.pays : undefined;
}

/** How many times over the fight at a stop pays its coin, by what the game's modules say of it (`Mechanic.run.coinTimes`). */
function coinTimesAt(game: Game, run: RunState, s: MapStop): number {
  return modulesOf(game).reduce((n, m) => n * (run.mech?.[m.id] === undefined ? 1 : (m.run?.coinTimes?.(game, run.mech[m.id] as never, run).get(s.id) ?? 1)), 1);
}

/** Goes to a stop of the next row: the rest of its row is walked past (its flags set), then what is there starts. */
export function travel(sim: Sim, stop: StopId): void {
  const { game, state } = sim;
  const run = state.run;
  const map = run.map;
  const rules = mapRulesOf(game);
  if (map === undefined || rules === null) throw new Error("the run has no map");
  const s = openStops(game, run).find((x) => x.id === stop);
  if (s === undefined) throw new Error(`no path to ${stop}`);
  map.at = s.id;
  delete map.open;
  map.taken.push(s.id);
  setOut(sim, s);
  for (const o of rowOf(map, s.row)) {
    if (o.id === s.id) continue;
    map.passed.push(o.id);
    const flag = o.case === null ? undefined : rules.passed?.[o.case];
    if (flag !== undefined) setFlag(sim, flag);
  }
  if (s.kind === LAST_STOP) {
    // Rule 192 on a map: a thin kit is topped up as the last act's last fight starts, before its form is chosen.
    topUpKit(sim);
    return startEncounter(sim, { caseId: bossCase(game, run), soured: false, street: null });
  }
  const d = rules.kinds[s.kind];
  if (d === undefined) throw new Error(`${s.id} is of no kind the game names (${s.kind})`);
  switch (d.does.does) {
    case "fight": {
      // A fight dealt onto the stop before it was entered (from beside it, or by a module: beast's tip, A4 r1) stays the one the plan named.
      if (d.dealt !== undefined && s.case === null && map.dealt?.[s.id] === undefined) {
        const dealt = dealOnEntry(game, run, map, s);
        if (dealt !== null) map.dealt = { ...map.dealt, [s.id]: dealt };
      }
      const kase = caseAt(map, s);
      if (kase === null) throw new Error(`${s.id} is a fight with no case`);
      // Keyed by the act and the row, so a case met twice in an act rolls afresh (rule 129).
      const times = coinTimesAt(game, run, s);
      startEncounter(sim, { caseId: kase, soured: false, street: { act: run.act, day: run.day } });
      if (times !== 1 && state.screen.screen === "encounter") state.screen.enc.coinTimes = times;
      return;
    }
    case "rest":
      return rest(sim);
    case "study":
      return openStudy(sim);
    case "fence":
      return openFence(sim);
    case "prize":
      // An event stop (eventAt): the board waits on its ways while the modules list any; with none, it ends as before.
      if (paysNothing(d.does) && waysListed(game, run)) return;
      return openPrize(sim, d.does, s.id);
    case "event":
      // Nothing of the chassis's: the day ends, and the board lists the modules' acts given here (delve's events); one that
      // waits keeps its own day while they list any (eventAt), and shows the scenes they name.
      if (d.does.waits === true && waysListed(game, run)) {
        const shows = modulesOf(game).flatMap((m) => m.hub?.scenes?.(game, run, run.mech?.[m.id] ?? null, s) ?? []);
        if (shows.length > 0) map.scenes = shows;
        return;
      }
      return endDay(sim);
    case "either":
      // The board waits on the choice (choosingAt): its actions are the stop's, and the one taken ends the day.
      return playHubScenes(sim);
    case "mech":
      return enterMechStop(sim, s, d.does);
  }
}

// ---------------------------------------------------------------------------
// A module's act at a stop, and a row scene's (last-train A1; content `StopDoes` mech, `RowScene.does`; asks
// T2-herd-count and T2-scene-stop). What the stop stood on offers is mechanic.ts `stopActHere`, which the board's
// `hubOffers` lists; the act taken there marks the stop acted (run/days.ts boardAction).

/** The stop's one act is taken: it lists nothing more. */
export function markActed(map: MapState, stop: StopId): void {
  if (map.acted?.includes(stop) !== true) map.acted = [...(map.acted ?? []), stop];
}

/**
 * Entering a stop of a module's act (travel's case): the module's offers there (`stopOffers`). One forced offer and
 * nothing else is taken at once, logged as the board's action is (`applyHub`), and the stop is acted (last-train's
 * Pick-up: those waiting always climb aboard). The stop's day then ends, as a rest's does: the next day's board lists
 * the offers still to take beside the next row (a forced one alone, until it is taken), or goes on as any board does.
 */
export function enterMechStop(sim: Sim, s: MapStop, does: Extract<StopDoes, { does: "mech" }>): void {
  const map = sim.state.run.map;
  if (map === undefined) throw new Error("the run has no map");
  const offers = stopOffers(sim.game, sim.state.run, { id: does.id, act: does.act, stop: s.id });
  const only = offers.length === 1 ? offers[0]! : null;
  if (only?.forced === true) {
    sim.log.open("day", "mech");
    applyHub(sim, does.id, only.payload);
    sim.log.close();
    markActed(map, s.id);
  }
  endDay(sim);
}

/**
 * A row scene's module act (`RowScene.does`), done as the scene plays (days.ts startDay, with `dayScenes`, once a run as
 * its row's day starts): the module's `hub.apply` on its payload, logged in a block of its own. Nothing for a scene that
 * only shows.
 */
export function playSceneAct(sim: Sim, scene: RowScene): void {
  if (scene.does === undefined) return;
  sim.log.open("day", `scene:${scene.id}`);
  applyHub(sim, scene.does.id, scene.does.payload);
  sim.log.close();
}

/**
 * For an example (examples/run.ts, the `stop` action): the run on the act's map, standing on the first stop of `kind`
 * in row order on its row's day, entered as travel enters it (`enterMechStop` for a module's act, the kind's own for
 * any other). The way there is each row's first stop with a path on to it, taken; the rest of those rows walked past,
 * with no flag set; the screen the example's fight left (its reward) is left with them. Throws where the act's map holds
 * no stop of that kind.
 */
export function standOnStop(sim: Sim, kind: StopKind): void {
  const map = ensureMap(sim);
  const s = [...map.stops].sort((a, b) => a.row - b.row || a.col - b.col).find((x) => x.kind === kind);
  if (s === undefined) throw new Error(`act ${map.act}'s map holds no stop of the kind ${kind}`);
  const way: MapStop[] = [];
  for (let to = s; to.row > 0; ) {
    const from = rowOf(map, to.row - 1).find((x) => x.to.includes(to.id))!;
    way.unshift(from);
    to = from;
  }
  const on = new Set(way.map((x) => x.id));
  map.taken = way.map((x) => x.id);
  map.passed = map.stops.filter((x) => x.row < s.row && !on.has(x.id)).map((x) => x.id);
  map.at = way.at(-1)?.id ?? null;
  sim.state.run.day = s.row + 1;
  sim.state.screen = { screen: "board" };
  travel(sim, s.id);
}

// ---------------------------------------------------------------------------
// What the map shows

/** What a stop costs beyond what its kind does, in health: `more`, there; `last`, what winning there takes off the act's last fight. */
export type StopCost = { readonly more: number; readonly last: number };

/** A stop as the map shows it (the shell's page.ts `MapFacts`'s stop, and more). */
export type MapStopView = {
  readonly id: StopId;
  /** Its kind, by the game's id; `UNKNOWN_STOP` for a stop hidden on purpose and neither reached nor dealt from beside it. */
  readonly kind: StopKind;
  readonly row: number;
  readonly col: number;
  /** Taken: stood on. Passed: walked past. Absent: not yet behind the player. */
  readonly been?: "taken" | "passed";
  /** The case behind it, by name, where its kind names it (`StopKindDef.named`), a module sees it (`Mechanic.sees`) or it is behind the player; what a module says stands at an event stop (`HubActs.stands`). */
  readonly name?: string;
  /** The last fight's case, where the game tells who waits (content `MapRules.last` told): two ways one boss fights have his one name. And that of a stop dealt from beside it (content `StopKindDef.dealt`). */
  readonly case?: CaseId;
  /** What a fight there pays, as data (rules 100, 118): the last fight's by the boss its flags choose now. */
  readonly pays?: LeadPay;
  /** How many times over it pays its coin, where a module says so (`Mechanic.run.coinTimes`): in `says` and `pays` already. */
  readonly coinTimes?: number;
  /** The marks of the case standing there (content `CaseDef.marks`), shown before the stop is chosen; absent where it has none. */
  readonly marks?: readonly string[];
  /**
   * What the game's modules pay for a fight there beyond the chassis's pay (`modulePays`: delve's harder fight's ore), each
   * in its own words, which `says` also carries; absent when no module pays there (LN46, LN117, LN118: the harder way
   * shows what it pays before it is chosen).
   */
  readonly modules?: readonly ModulePay[];
  /** It stands on a side road (content `MapRules.detours`). */
  readonly detour?: true;
  /** What the side road holds, for whoever wins at this stop, its last (content `Detour.holds`). */
  readonly holds?: RelicId;
  /**
   * What a stop of a module's act still ahead offers, as its module lists it now (`stopOffers`; content `StopDoes` mech):
   * what the sim's players price a route by. Absent on any other stop, a hidden one, and one behind the player.
   */
  readonly offers?: readonly HubOffer[];
  /** What it costs by the game's modules (`Mechanic.run.costs`), for the sim's players alone: no screen says it. */
  readonly costs?: StopCost;
  /** What is there and what it pays, in a line: its tooltip's ("30 gold, a relic and a card"); empty for a hidden stop. */
  readonly says: string;
};

/** The act's map as a player sees it, from any screen (observe's `RunView.map`): a superset of the shell's `MapFacts`. */
export type MapView = {
  readonly stops: readonly MapStopView[];
  /** Every path, from a stop to one of the next row, by ids. */
  readonly paths: readonly (readonly [StopId, StopId])[];
  /** The game's word for each kind on the map, by kind ("Elite fight"), the last fight's and the hidden one's among them. */
  readonly kinds: Readonly<Record<StopKind, string>>;
  /** Where the player stands; null before the first row. */
  readonly at: StopId | null;
  /** The stops the player may go to next. */
  readonly next: readonly StopId[];
  /** The stops open once the choice of the stop she stands on is made, while it waits on that and `next` is empty: to be seen on the map, and gone to by nobody yet. */
  readonly after?: readonly StopId[];
  /** Rows of stops before the last fight. */
  readonly rows: number;
  /** Stops hidden on purpose, still unknown and still reachable from where the player stands: one walked past, or on a branch left behind, is not counted (beast T5 r1, F8; T5-unknown-passed). */
  readonly hidden: number;
  /**
   * The scenes played as the run came to its row, or to its first choice (state.ts `MapState.scenes`), each with its pictures, on whatever
   * screen the step left, until the player's next action; absent when none shows.
   */
  readonly scenes?: readonly { readonly id: string; readonly panels: readonly EndingPanel[] }[];
  /** Who this run was dealt at the end of the acts still to come that the game tells ahead (content `MapRules.last` told), nearest first. */
  readonly bosses?: readonly { readonly act: ActNo; readonly case: CaseId; readonly name: string }[];
  /** What the run owes or is owed up the line, each in a sentence of its module's (mechanic.ts `HubActs.owes`); absent when nothing. */
  readonly owes?: readonly string[];
};

/**
 * What a prize stop gives, as data and in words as a fight's pay is said: "40 gold, a relic and a card"; its stated
 * cards by name, one of which is taken: "a Cairn, a Drystone Wall or a Hone".
 */
function prizePay(game: Game, prize: Extract<StopDoes, { does: "prize" }>): { readonly says: string; readonly pays: LeadPay } {
  const relics = prize.relics ?? 0;
  const stated = (prize.cards ?? []).map((c) => article(cardDef(game.content, c).name));
  const card = prize.card !== undefined ? ["a card"] : stated.length > 0 ? [orList(stated)] : [];
  // The game's own words for its money and its relic (ask beast T4-money-words: its map said "40 gold" of prize money).
  const w = wordsOf(game);
  const things = (prize.oneOf?.of ?? []).filter((t) => everGiven(game, t)).map((t) => thingSaid(t, w));
  // It lies there with fewer than it names (played by thumb, 2026-12-24: "One of 3:" stood before five things).
  const shows = prize.oneOf?.shows ?? 0;
  const says = andList([...((prize.gold ?? 0) > 0 ? [sumSaid(w, prize.gold ?? 0)] : []), ...(relics > 0 ? [article(relicWord(w))] : []), ...(prize.oneOf === undefined ? [] : [shows < things.length ? `a choice of ${shows} of these: ${orList(things)}` : `one of ${things.length}: ${orList(things)}`]), ...card]);
  return { says, pays: { gold: prize.gold ?? 0, relic: relics > 0, card: card.length > 0, takes: [] } };
}

/** What the game's modules pay for winning a case's fight beyond the chassis's pay (`Mechanic.pays`), none at 0. */
export function modulePays(game: Game, kase: CaseId): ModulePay[] {
  return modulesOf(game).flatMap((m) => m.pays?.(game, kase) ?? []).filter((o) => o.n > 0);
}

/**
 * What the modules pay at a fight stop: its case's; for a case dealt as it is entered and not dealt yet, what every case
 * of its pool that may stand on its row pays alike, and nothing where they differ.
 */
function stopModulePays(game: Game, rules: MapRules, act: ActNo, s: MapStop, kase: CaseId | null): ModulePay[] {
  if (kase !== null) return modulePays(game, kase);
  const each = entryCases(game, rules, s.kind, act)
    .filter((c) => (rules.caseRows?.[c] ?? 0) <= s.row)
    .map((c) => modulePays(game, c));
  const first = each[0] ?? [];
  return each.every((p) => JSON.stringify(p) === JSON.stringify(first)) ? first : [];
}

/** What a stop holds and pays, in words; for a stop of a module's act still ahead, what it offers. */
function saysOf(game: Game, run: RunState, s: MapStop, rules: MapRules): Pick<MapStopView, "says" | "pays" | "coinTimes" | "modules" | "offers"> {
  if (s.kind === LAST_STOP) {
    const boss = caseDef(game.content, bossCase(game, run));
    const modules = modulePays(game, boss.id);
    // Rule 102 (LN541, 2026-12-19): the last act's boss wins the run and pays none of the chassis's rewards (rewards.ts
    // `closeCase`), as Spire's Act 3 boss gives nothing; its stop promises none. It had said its tier's gold, relic and
    // card. A module's pay is still paid (encounter.ts runs `runFightClose` before the case closes), so it is still said.
    if (isLastAct(game, { ...run, act: run.map?.act ?? run.act }))
      return { says: andList(modules.map((m) => m.words)), pays: { gold: 0, relic: false, card: false, takes: [] }, ...(modules.length === 0 ? {} : { modules }) };
    return { says: rewardText(game, run, boss, false, modules.map((m) => m.words)), pays: rewardOf(game, run, boss, false), ...(modules.length === 0 ? {} : { modules }) };
  }
  const d = rules.kinds[s.kind]!;
  switch (d.does.does) {
    case "fight": {
      const kase = caseAt(run.map ?? {}, s);
      // A fight not yet dealt pays what its tier pays (rule 100) until then.
      const c = kase === null ? (d.dealt !== undefined ? { tier: d.does.tier, onClose: [] } : null) : caseDef(game.content, kase);
      if (c === null) return { says: "" };
      const modules = stopModulePays(game, rules, run.map?.act ?? run.act, s, kase);
      const times = coinTimesAt(game, run, s), paid = times === 1 ? c : { ...c, goldTimes: (("goldTimes" in c ? c.goldTimes : undefined) ?? 1) * times };
      return { says: rewardText(game, run, paid, false, modules.map((m) => m.words), d.does.pays), pays: rewardOf(game, run, paid, false, d.does.pays), ...(times === 1 ? {} : { coinTimes: times }), ...(modules.length === 0 ? {} : { modules }) };
    }
    case "rest":
      // What a rest heals from empty: what it heals is no more than is missing when it is reached (rule 110).
      return { says: `heal ${mulBps(run.maxHp, economyValue(game, run, "restHeal"))} at most` };
    case "study":
    case "fence":
      return { says: doesSays(game, run, d.does.does) };
    case "prize":
      return prizePay(game, d.does);
    case "event":
      return { says: d.does.says };
    case "either":
      return { says: [...eitherOf(game, run, d.does.of).map((x) => doesSays(game, run, x)), ...(d.does.acts === undefined ? [] : [d.does.acts])].join(", or ") };
    case "mech": {
      // What its module says such a stop holds (HubActs.says), and, until it is reached, what it offers now.
      const says = stopSays(game, run, d.does.id, d.does.act);
      const ahead = run.map?.taken.includes(s.id) !== true && run.map?.passed.includes(s.id) !== true;
      const offers = ahead ? stopOffers(game, run, { id: d.does.id, act: d.does.act, stop: s.id }) : [];
      return { says, ...(offers.length === 0 ? {} : { offers }) };
    }
  }
}

/** Whether gold can still be spent on this run's road: some way on from here meets a shop, or a later act has one. True where no map is walked. */
export function shopAhead(game: Game, run: RunState): boolean {
  if (run.map === undefined) return true;
  const sells = (rules: MapRules | null, k: StopKind): boolean => {
    const does = rules?.kinds[k]?.does;
    return does?.does === "fence" || (does?.does === "either" && does.of.includes("fence"));
  };
  const here = actRulesOf(game, run.act);
  const on = reachable(run.map, anyStop(game, run));
  if (run.map.stops.some((s) => on.has(s.id) && sells(here, s.kind))) return true;
  return game.content.acts.some((a) => {
    if (a.act <= run.act) return false;
    const rules = actRulesOf(game, a.act);
    return rules !== null && (roadOf(game, a.act) ?? Object.keys(rules.kinds)).some((k) => sells(rules, k) && kindInAct(rules.kinds[k]!, a.act));
  });
}

/** What a rest, a study or a shop offers, in the map's words (saysOf's), for a stop of one or the other. */
function doesSays(game: Game, run: RunState, does: EitherDoes): string {
  if (does === "rest") return `heal ${mulBps(run.maxHp, economyValue(game, run, "restHeal"))} at most`;
  if (does === "study") {
    const n = economyValue(game, run, "studyUpgrades");
    return `make ${n} ${n === 1 ? "card" : "cards"} better`;
  }
  const w = wordsOf(game);
  return `spend ${moneyWord(w)} on ${rewardCards(game).length > 0 ? "cards" : pluralOf(relicWord(w))}${game.content.economy.fence.removal === "none" ? "" : ", or pay to remove one"}`;
}

/** Every stop the player can still reach from where it stands, by the map's paths (ask beast T5-unknown-passed). */
function reachable(map: Pick<MapState, "stops" | "at" | "open">, any: boolean): Set<StopId> {
  if (any) {
    const from = stopAt(map)?.row ?? -1;
    return new Set(map.stops.filter((s) => s.row > from).map((s) => s.id));
  }
  const byId = new Map(map.stops.map((s) => [s.id, s]));
  const seen = new Set<StopId>();
  const todo = [...nextStops(map, map.open)];
  while (todo.length > 0) {
    const s = todo.pop()!;
    if (seen.has(s.id)) continue;
    seen.add(s.id);
    for (const t of s.to) {
      const next = byId.get(t);
      if (next !== undefined) todo.push(next);
    }
  }
  return seen;
}

/** The map's paths, with the ways walked and the ways open now that no path makes (a relic that opens the whole row). */
function pathsOf(map: MapState, next: readonly StopId[]): (readonly [StopId, StopId])[] {
  const made = map.stops.flatMap((s) => s.to.map((t) => [s.id, t] as const));
  const known = new Set(made.map(([a, b]) => `${a}>${b}`));
  const walked = map.taken.slice(1).map((b, i) => [map.taken[i]!, b] as const);
  const open = map.at === null ? [] : next.map((b) => [map.at!, b] as const);
  return [...made, ...[...walked, ...open].filter(([a, b]) => !known.has(`${a}>${b}`))];
}

/** Who this run was dealt at the end of an act, by the form his flags choose now. */
const lastOf = (game: Game, run: RunState, act: ActNo): { readonly case: CaseId; readonly name: string } => {
  const kase = bossCase(game, { ...run, act });
  return { case: kase, name: caseDef(game.content, kase).name };
};

/** What a module says stands at a stop (`HubActs.stands`): at an event in place of the kind's own words, at a fight after `says`, what it pays, or in its place. */
function stoodAt(game: Game, run: RunState, does: StopDoes | undefined, s: MapStop, says: string): Partial<Pick<MapStopView, "name" | "says">> {
  if (does?.does !== "event" && does?.does !== "fight" && s.kind !== LAST_STOP) return {};
  for (const m of modulesOf(game)) {
    const it = m.hub?.stands?.(game, run, run.mech?.[m.id] ?? null, s);
    if (it !== undefined && it !== null) return does?.does === "event" ? it : { ...(it.name === undefined ? {} : { name: it.name }), says: [...(it.instead === true ? [] : [says]), it.says].filter((x) => x !== "").join("; ") };
  }
  return {};
}

/** The run's map as the player sees it, or null for a run with none. */
export function mapView(game: Game, run: RunState): MapView | null {
  const map = run.map;
  const rules = actRulesOf(game, map?.act ?? run.act);
  if (map === undefined || rules === null) return null;
  const taken = new Set(map.taken);
  const passed = new Set(map.passed);
  const any = anyStop(game, run);
  const ahead = reachable(map, any);
  const waits = choosingAt(game, run) !== null || eventAt(game, run) !== null;
  const on = openStops(game, run).map((s) => s.id);
  const modules = modulesOf(game);
  const costs = modules.flatMap((m) => ((of) => (of === undefined || run.mech?.[m.id] === undefined ? [] : [of(game, run.mech[m.id] as never, run)]))(m.run?.costs));
  const kinds: Record<StopKind, string> = {};
  let hidden = 0;
  const stops = map.stops.map((s): MapStopView => {
    const been = taken.has(s.id) ? ("taken" as const) : passed.has(s.id) ? ("passed" as const) : undefined;
    const d = rules.kinds[s.kind];
    // Dealt from beside it, a hidden stop is known from then on, and by its case.
    const known = d?.dealt === "beside" ? map.dealt?.[s.id] : undefined;
    const secret = d?.hidden === true && been !== "taken" && known === undefined;
    const seen = modules.some((m) => m.sees?.(game, run, run.mech?.[m.id] ?? null, s) === true);
    const kind = secret && !seen ? UNKNOWN_STOP : s.kind;
    kinds[kind] = kind === LAST_STOP ? rules.last.word : kind === UNKNOWN_STOP ? (rules.unknown ?? "Unknown") : d!.word;
    if (secret && !seen) {
      if (been === undefined && ahead.has(s.id)) hidden += 1;
      const said = saysOf(game, run, s, rules);
    return { id: s.id, kind, row: s.row, col: s.col, ...(been === undefined ? {} : { been }), says: "" };
    }
    const kase = caseAt(map, s);
    // A fight dealt onto a stop still ahead (a module's tip: beast A4 r1, synthesis 12) is named as a stop behind is.
    const told = been === undefined && map.dealt?.[s.id] !== undefined;
    const named = s.kind === LAST_STOP && rules.last.told !== undefined ? lastOf(game, run, map.act) : kase !== null && (d?.named === true || been !== undefined || told || seen) ? { name: caseDef(game.content, kase).name } : {};
    const marks = kase === null ? undefined : caseDef(game.content, kase).marks;
    const said = saysOf(game, run, s, rules), cost = costs.flatMap((of) => of.get(s.id) ?? [])[0];
    return { id: s.id, kind, row: s.row, col: s.col, ...(cost === undefined ? {} : { costs: cost }), ...(s.detour === true ? { detour: true as const } : {}), ...(s.holds === undefined ? {} : { holds: s.holds }), ...(been === undefined ? {} : { been }), ...(known === undefined ? {} : { case: known }), ...named, ...(marks === undefined || marks.length === 0 ? {} : { marks }), ...said, ...stoodAt(game, run, d?.does, s, said.says) };
  });
  const scenes = (map.scenes ?? []).flatMap((id) => {
    const panels = rules.stopScenes?.[id] ?? (rules.scenes ?? []).find((y) => y.id === id && y.act === map.act)?.panels;
    const shows = panels === undefined ? [] : panelsOf(game, run, panels);
    return shows.length === 0 ? [] : [{ id, panels: shows }];
  });
  const owes = modules.flatMap((m) => m.hub?.owes?.(game, run, run.mech?.[m.id] ?? null) ?? []);
  const bosses = (rules.last.told?.ahead ?? []).filter((act) => act > map.act).map((act) => ({ act, ...lastOf(game, run, act) }));
  return {
    stops,
    paths: pathsOf(map, on),
    kinds,
    at: map.at,
    next: waits ? [] : on,
    ...(waits && on.length > 0 ? { after: on } : {}),
    rows: rules.rows,
    hidden,
    ...(scenes.length === 0 ? {} : { scenes }),
    ...(owes.length === 0 ? {} : { owes }),
    ...(bosses.length === 0 ? {} : { bosses }),
  };
}
