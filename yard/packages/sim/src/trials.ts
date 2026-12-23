// Trials (player-agent paper 5.3, unit U2): what a deck is worth in fights. A trial is one fight: a case this act can put
// in front of the player, started from full health with an option taken (a card, a relic, a removal, or nothing) and
// played to its end, or to TRIAL_TURNS, by a cheap pilot. It records the HP lost before the case's heal, how it ended,
// the share of the foes' health left when it was not won, its turns, and how often each card was played.
//
// Pairing. Trial k of an act always meets the same run seed (the set's key and k), so every candidate of a decision,
// and every later decision of the act, meets the same shuffles and enemy rolls at k: core names each card in a shuffle
// by its origin (rule 129, rng.ts `rollShuffle`), so a card added leaves every other card where it was. The option is
// taken on sample k of the decision's state from the sampler (`publicModel`, whose samples between fights deal the
// map's unnamed cases again: honest-sample.ts), so its own rolls are drawn from public information only.
//
// The cache. A trial's result is a function of the run it starts from, its case and its pilot, so the key is the whole
// run (health, seed and act set as the trial sets them) and not, as the paper's plan had it, the deck as a multiset with
// relics and module state: fights read the gold (only-skating's Pay Wagon), the cases closed (last-train), the map and
// the last fight (the beast's cage), and a shuffle reads each card's origin. Anything narrower would make a cached
// decision differ from a fresh one.

import type { Action, ActNo, CardId, CardUid, CaseId, FlagId, Game, GameState, MapRules, RelicId, RunState } from "@yard/core";
import { LAST_STOP, UNKNOWN_STOP, bossCase, caseAt, caseDef, cloneState, createLog, finishEndedEncounters, kindPools, leadDef, legalAction, mapView, observe, routeCase, seed, startEncounter, step, topTier } from "@yard/core";
import { flat } from "./bot.ts";
import type { Bot, BotOptions } from "./bots.ts";
import { hpAfterFight } from "./harness.ts";
import { LOOKAHEAD_DEFAULTS, foesLeft, rolloutBot } from "./lookahead.ts";
import type { PublicModel } from "./model.ts";
import { honestSample } from "./honest-sample.ts";
import { mix, mixString, publicModel } from "./model.ts";
import type { T2Params } from "./turn-search.ts";

// ---------------------------------------------------------------------------
// The trial set

export type TrialRole = "plain" | "hard" | "boss" | "ready";

export type Trial = { readonly role: TrialRole; readonly caseId: CaseId };

/** The trials of one act: the cases its route can still meet, its boss, and readiness for the acts after it. */
export type TrialSet = {
  readonly act: ActNo;
  /** Public and fixed for the act: it draws the pools' cases and each sample's run seed. */
  readonly key: number;
  readonly trials: readonly Trial[];
};

/** Cases drawn from a pool a route can meet but does not name. */
const DRAWN = 2;
/** The most hard trials a set holds. */
const HARD = 2;

/** What the route can meet of one tier: the cases it names, and one pool for each kind of stop it does not name. */
type Met = { readonly named: readonly CaseId[]; readonly pools: readonly (readonly CaseId[])[] };

/**
 * The trial set of the act `state` stands in, read from what the player can see: the map's stops still ahead (a named
 * stop's case, else DRAWN cases from its kind's pool with the stop's marks), or on the lead board the open leads' cases
 * and DRAWN from the act's pool; up to HARD hard cases the same way; the boss its flags choose now; and readiness: the
 * last act's boss (the one the act lists first, where it has more), and from the second act on the next act's first hard
 * case. `state` may be any sample of the decision's state.
 */
export function trialSet(game: Game, state: GameState): TrialSet {
  const run = state.run;
  const rules = game.content.map;
  const map = rules === undefined || run.map?.act !== run.act ? undefined : run.map;
  const met = rules === undefined ? boardMet(game, run) : map === undefined ? poolsMet(game, run.act, rules) : mapMet(game, run, rules);
  const key = mix(0x7e1a15, run.act, mixString(map === undefined ? run.coldOpen : map.stops.map((s) => `${s.id}>${s.to.join(",")}`).join(";")));
  // A lead to a case already closed is never dealt; a map's stops are bound as the act starts, a case met before among them.
  const closed = new Set(rules === undefined ? run.closed : []);
  const drawn = (pool: readonly CaseId[], n: number, taken: ReadonlySet<CaseId>): CaseId[] =>
    pool
      .filter((c) => !closed.has(c) && !taken.has(c))
      .map((c) => ({ c, r: mix(key, mixString(c)) }))
      .sort((a, b) => a.r - b.r || (a.c < b.c ? -1 : 1))
      .slice(0, n)
      .map((x) => x.c);
  const cases = (m: Met, n: number): CaseId[] => {
    const out = new Set(m.named.filter((c) => !closed.has(c)));
    for (const pool of m.pools) for (const c of drawn(pool, n, out)) out.add(c);
    return [...out];
  };
  const hard = (() => {
    const named = [...new Set(met.elite.named.filter((c) => !closed.has(c)))].slice(0, HARD);
    return [...named, ...drawn([...new Set(met.elite.pools.flat())], HARD - named.length, new Set(named))];
  })();
  const acts = game.content.acts;
  const at = acts.findIndex((a) => a.act === run.act);
  const next = acts[at + 1];
  const last = acts[acts.length - 1]!;
  const ready: CaseId[] = next === undefined ? [] : [last.boss.fallback];
  const nextHard = next === undefined || at === 0 ? undefined : firstHard(game, next.act);
  if (nextHard !== undefined) ready.push(nextHard);
  const all: Trial[] = [
    ...cases(met.normal, DRAWN).map((caseId) => ({ role: "plain" as const, caseId })),
    ...hard.map((caseId) => ({ role: "hard" as const, caseId })),
    { role: "boss", caseId: bossCase(game, run) },
    ...ready.map((caseId) => ({ role: "ready" as const, caseId })),
  ];
  const seen = new Set<CaseId>();
  return { act: run.act, key, trials: all.filter((t) => !seen.has(t.caseId) && seen.add(t.caseId)) };
}

/** The stops still ahead on the act's map, by what the map shows of them. */
function mapMet(game: Game, run: RunState, rules: MapRules): Record<"normal" | "elite", Met> {
  const view = mapView(game, run)!;
  const map = run.map!;
  const on = new Map<string, string[]>();
  for (const [a, b] of view.paths) on.set(a, [...(on.get(a) ?? []), b]);
  const ahead = new Set<string>();
  const todo = view.at === null ? view.stops.filter((s) => s.row === 0).map((s) => s.id) : [...(on.get(view.at) ?? [])];
  while (todo.length > 0) {
    const id = todo.pop()!;
    if (ahead.has(id)) continue;
    ahead.add(id);
    todo.push(...(on.get(id) ?? []));
  }
  const pools = kindPools(game, run.act, rules);
  const named = { normal: [] as CaseId[], elite: [] as CaseId[] };
  const unnamed = { normal: new Map<string, Set<CaseId>>(), elite: new Map<string, Set<CaseId>>() };
  for (const v of view.stops) {
    if (!ahead.has(v.id) || v.kind === LAST_STOP || v.kind === UNKNOWN_STOP) continue;
    const kind = rules.kinds[v.kind];
    const does = kind?.does;
    if (does?.does !== "fight") continue;
    if (v.name !== undefined) {
      const c = caseAt(map, map.stops.find((s) => s.id === v.id)!);
      if (c !== null) named[does.tier].push(c);
      continue;
    }
    // A stop dealt as it is entered has no case yet, so no marks to show: its whole pool.
    const marks = [...(v.marks ?? [])].sort().join(",");
    const fits = (pools.get(v.kind) ?? []).filter((c) => kind?.dealt === "entered" || [...(caseDef(game.content, c).marks ?? [])].sort().join(",") === marks);
    const pool = unnamed[does.tier].get(v.kind) ?? new Set<CaseId>();
    for (const c of fits) pool.add(c);
    unnamed[does.tier].set(v.kind, pool);
  }
  return {
    normal: { named: named.normal, pools: [...unnamed.normal.values()].map((p) => [...p]) },
    elite: { named: named.elite, pools: [...unnamed.elite.values()].map((p) => [...p]) },
  };
}

/** Before the act's map is made: every fight kind's pool, none named. */
function poolsMet(game: Game, act: ActNo, rules: MapRules): Record<"normal" | "elite", Met> {
  const pools = kindPools(game, act, rules);
  const of = (tier: "normal" | "elite"): Met => ({ named: [], pools: Object.entries(rules.kinds).flatMap(([k, d]) => (d.does.does === "fight" && d.does.tier === tier ? [pools.get(k) ?? []] : [])) });
  return { normal: of("normal"), elite: of("elite") };
}

/** On the lead board: the open leads' cases, and the act's pool of each tier for the leads still to come. */
function boardMet(game: Game, run: RunState): Record<"normal" | "elite", Met> {
  const open = run.leads.flatMap((l) => {
    const def = leadDef(game.content, l.lead);
    return def.target.kind === "case" ? [routeCase(def, null)] : [routeCase(def, 0), routeCase(def, 1)];
  });
  const of = (tier: "normal" | "elite"): Met => {
    const pool = Object.values(game.content.cases).filter((c) => c.act === run.act && c.tier === tier && !c.street).map((c) => c.id);
    return { named: open.filter((c) => caseDef(game.content, c).tier === tier), pools: pool.length === 0 ? [] : [pool] };
  };
  return { normal: of("normal"), elite: of("elite") };
}

/** The first hard case of `act`, in the content's order: its hard kinds' pools on a map, its elite cases on the board. */
function firstHard(game: Game, act: ActNo): CaseId | undefined {
  const rules = game.content.map;
  return rules === undefined ? Object.values(game.content.cases).find((c) => c.act === act && c.tier === "elite")?.id : poolsMet(game, act, rules).elite.pools.flat()[0];
}

// ---------------------------------------------------------------------------
// Pilots and samplers

/** Who plays the trials' fights, and a key that names every number it plays by (the cache reads it). */
export type Pilot = { readonly key: string; readonly bot: Bot };

/**
 * The cheap T2 of P4's rollouts (beam 2, 6 nodes, no chance samples), with the player's own weights: the default
 * pilot. Which pilot ranks options best is the paper's probe U0-1.
 */
export function t2Pilot(game: Game, o: BotOptions, numbers: Partial<Omit<T2Params, "weights">> = LOOKAHEAD_DEFAULTS.rollout): Pilot {
  return { key: `t2:${digest(canonical({ ...o.t2, ...numbers }))}`, bot: rolloutBot(game, o, { ...LOOKAHEAD_DEFAULTS, rollout: numbers }) };
}

/** Where samples come from: a public model of a state, `publicModel` unless a test gives another. */
export type Sampler = (game: Game, state: GameState) => PublicModel;

// ---------------------------------------------------------------------------
// Results

/** Plays a fight, by card id. */
export type Plays = Readonly<Record<CardId, number>>;

type Fought = {
  /** From full health, before the case's heal (rule 96); a loss loses all of it. */
  readonly hpLost: number;
  readonly maxHp: number;
  readonly turns: number;
  readonly plays: Plays;
};

/** One trial: won, lost, or cut at TRIAL_TURNS (or TRIAL_ACTIONS) still standing. */
export type TrialResult = (Fought & { readonly end: "won" }) | (Fought & { readonly end: "lost" | "cut"; readonly foesLeft: number });

/** A trial's value on the scale of search probe S3: a win is the share of health kept, any other end minus the share of the foes' health left. */
export function trialScore(r: TrialResult): number {
  return r.end === "won" ? 1 - r.hpLost / r.maxHp : -r.foesLeft;
}

export function meanScore(rs: readonly TrialResult[]): number {
  return rs.length === 0 ? 0 : rs.reduce((a, r) => a + trialScore(r), 0) / rs.length;
}

/** Plays by card id over many trials. */
export function sumPlays(rs: readonly TrialResult[]): Map<CardId, number> {
  const out = new Map<CardId, number>();
  for (const r of rs) for (const [c, n] of Object.entries(r.plays) as [CardId, number][]) out.set(c, (out.get(c) ?? 0) + n);
  return out;
}

// ---------------------------------------------------------------------------
// Running trials

/** Results by trial; `hits` and `misses` count what it saved and what it played. */
export class TrialCache {
  readonly results = new Map<string, TrialResult>();
  hits = 0;
  misses = 0;
}

export type Trials = {
  readonly game: Game;
  readonly set: TrialSet;
  readonly pilot: Pilot;
  readonly sampler: Sampler;
  /** Null plays every trial. */
  readonly cache: TrialCache | null;
};

export function trialsOf(game: Game, set: TrialSet, pilot: Pilot, o: { readonly sampler?: Sampler; readonly cache?: TrialCache | null } = {}): Trials {
  return { game, set, pilot, sampler: o.sampler ?? publicModel, cache: o.cache === undefined ? new TrialCache() : o.cache };
}

/** Player turns a trial's fight may last: the paper's 60. */
export const TRIAL_TURNS = 60;
/** Actions a trial may take before it is cut, as a stall. */
const TRIAL_ACTIONS = 20_000;
/** The decision's samples an option is taken on: `TRIAL_SAMPLES + k`, apart from P4's. */
const TRIAL_SAMPLES = 3000;

const quiet = createLog(false);

/**
 * What the route ahead gives that no action on this screen takes, for pricing it: relics, cards a tier up (as a Study
 * raises them), and the flags its walked-past stops set.
 */
export type Gain = { readonly t: "gain"; readonly relics?: readonly RelicId[]; readonly tiers?: readonly CardUid[]; readonly flags?: readonly FlagId[] };

/** What a trial's run is taken with: nothing (the state as it stands), an action on the decision's screen, or a gain. */
export type TrialOption = Action | Gain | null;

/** Every trial of `trials` (the set's, unless given) at sample k with `option` taken, in their order. */
export function runTrials(t: Trials, state: GameState, option: TrialOption, k: number, trials: readonly Trial[] = t.set.trials): TrialResult[] {
  const after = taken(t, state, option, k);
  return trials.map((trial) => {
    const ready = prepared(t, after, trial, k);
    if (t.cache === null) return fight(t, begin(t.game, ready, trial));
    const key = `${digest(canonical(ready.run))}|${trial.caseId}|${t.pilot.key}`;
    const known = t.cache.results.get(key);
    if (known !== undefined) {
      t.cache.hits++;
      return known;
    }
    t.cache.misses++;
    const r = fight(t, begin(t.game, ready, trial));
    t.cache.results.set(key, r);
    return r;
  });
}

/** The state trial `trial` of sample k starts its fight from. */
export function trialStart(t: Trials, state: GameState, option: TrialOption, k: number, trial: Trial): GameState {
  return begin(t.game, prepared(t, taken(t, state, option, k), trial, k), trial);
}

/**
 * Sample k of the decision's state with the option taken. Between fights the map's unnamed cases are then dealt again by
 * the set's key and k, as its seed is (`prepared`), so the trials of two decisions of the act that leave the same run
 * start alike: the decision's own samples deal them by its public key, which moves with the screen. A step that carries
 * the run on into its next fight (a stop with one way on goes straight on, core run/days.ts `startDay`) leaves the run
 * as it entered that fight: that fight's own cards are dropped, and the trial's fight takes its place.
 */
function taken(t: Trials, state: GameState, option: TrialOption, k: number): GameState {
  let after = t.sampler(t.game, state).sample(TRIAL_SAMPLES + k);
  if (option !== null && option.t === "gain") after = { ...after, run: gained(t.game, after.run, option) };
  else if (option !== null) {
    const r = step(t.game, after, option, { events: false });
    if (!r.ok) throw new Error(`trial option ${option.t} was rejected`);
    after = r.state;
  }
  if (after.screen.screen !== "encounter") return honestSample(t.game, after, seed(mix(t.set.key, k, 0xdea1)));
  const deck = Object.fromEntries(Object.entries(after.run.deck).filter(([, c]) => c.lifetime !== "encounter"));
  return { ...after, run: { ...after.run, deck } };
}

function gained(game: Game, run: RunState, g: Gain): RunState {
  const deck = { ...run.deck };
  for (const uid of g.tiers ?? []) {
    const c = deck[uid];
    if (c !== undefined && c.tier < topTier(game)) deck[uid] = { ...c, tier: c.tier + 1 };
  }
  const relics = [...run.relics, ...(g.relics ?? []).filter((r) => !run.relics.includes(r))];
  const flags = [...run.flags, ...(g.flags ?? []).filter((f) => !run.flags.includes(f))];
  return { ...run, deck, relics, flags };
}

/** The run a trial's fight starts from: full health, the act its case is in, the set's seed for sample k, no forced roll. */
function prepared(t: Trials, after: GameState, trial: Trial, k: number): GameState {
  const run = { ...after.run, act: caseDef(t.game.content, trial.caseId).act, hp: after.run.maxHp, seed: seed(mix(t.set.key, k, 0x5eed)), forced: {} };
  return { ...after, run };
}

/** The trial's fight begun on a copy of `ready`, as the run's own step into it begins it, and closed if it ended at once. */
function begin(game: Game, ready: GameState, trial: Trial): GameState {
  const state = cloneState(ready);
  const sim = { game, state, log: quiet };
  const street = caseDef(game.content, trial.caseId).street ? { act: state.run.act, day: state.run.day } : null;
  startEncounter(sim, { caseId: trial.caseId, soured: false, street });
  finishEndedEncounters(sim);
  return state;
}

function fight(t: Trials, start: GameState): TrialResult {
  const { game, pilot } = t;
  const maxHp = start.run.maxHp;
  const plays: Record<CardId, number> = {};
  pilot.bot.reset();
  let s = start;
  for (let i = 0; i < TRIAL_ACTIONS; i++) {
    if (s.screen.screen !== "encounter") return closedAtOnce(s, maxHp, plays);
    const enc = s.screen.enc;
    if (enc.turn > TRIAL_TURNS) break;
    const d = pilot.bot.decide(observe(game, s), t.sampler(game, s));
    const legal = legalAction(game, s, d.key);
    if (legal === null) throw new Error(`trial pilot chose ${d.key}, which is not legal`);
    const a = legal.action;
    if (a.t === "play") {
      const card = s.run.deck[a.card]?.card;
      if (card !== undefined) plays[card] = (plays[card] ?? 0) + 1;
    }
    const r = step(game, s, a, { events: false });
    if (!r.ok) throw new Error(`trial action ${d.key} was rejected`);
    if (r.state.screen.screen === "encounter") {
      s = r.state;
      continue;
    }
    const turns = r.state.run.lastEncounter?.turns ?? enc.turn;
    if (r.state.run.lastEncounter?.result !== "victory") return { end: "lost", hpLost: maxHp, maxHp, foesLeft: foesLeft(s), turns, plays };
    const again = step(game, s, a, { events: true });
    const hp = again.ok ? hpAfterFight(flat(again.events), s.run.hp) : r.state.run.hp;
    return { end: "won", hpLost: Math.max(0, maxHp - hp), maxHp, turns, plays };
  }
  const enc = s.screen.screen === "encounter" ? s.screen.enc : null;
  return { end: "cut", hpLost: Math.max(0, maxHp - s.run.hp), maxHp, foesLeft: foesLeft(s), turns: enc?.turn ?? 0, plays };
}

/** A fight that ended as it began (a forfeit booked earlier landing at its first turn): read from the run it left. */
function closedAtOnce(s: GameState, maxHp: number, plays: Plays): TrialResult {
  const turns = s.run.lastEncounter?.turns ?? 0;
  if (s.run.lastEncounter?.result === "victory") return { end: "won", hpLost: Math.max(0, maxHp - s.run.hp), maxHp, turns, plays };
  return { end: "lost", hpLost: maxHp, maxHp, foesLeft: 1, turns, plays };
}

// ---------------------------------------------------------------------------
// Keys

/** JSON with every object's keys in order, so equal states read alike whatever order their fields were made in. */
function canonical(v: unknown): string {
  return JSON.stringify(v, (_k, x: unknown) => (x !== null && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) : x));
}

/** Two independent 32-bit hashes of a text: a key no two of a run's trials share by chance. */
function digest(s: string): string {
  let a = 0x811c9dc5;
  let b = 0x9747b28c;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193);
    b = Math.imul(b ^ c, 0x5bd1e995);
    b ^= b >>> 15;
  }
  return `${mix(a).toString(36)}.${mix(b, 1).toString(36)}`;
}
