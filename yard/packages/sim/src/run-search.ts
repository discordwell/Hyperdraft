// `--bot rs`, run search (player-agents PAPER 5, build unit U4), route only. Fights are played by the bot it wraps (T2,
// with C3 at bosses where the spec says so), and cards, relics, the shop, the Study screen and a module's acts stay the
// run policy's. The route is the route chain's (route-chain.ts): at a map's fork, at a stop of one thing or another and
// on a lead-board day, every way is scored by W, the chain's walk of the act ahead over HP, fed by loss distributions
// the deck as it stands measures by playing the act's fight cases on honest public samples (trials.ts).
//
// The deck's trials start from one state, the anchor, while the act, the deck, the relics, the max HP and the boss the
// flags choose stand; a change to any of them moves the anchor to the decision's state. A trial's run differs at every
// stop (day, gold, map), so trials taken at each stop would be played again at each; from the anchor, the cache recalls
// them, and with the cache off they are played again and come out the same.
//
// F, the chance to win the acts after this one, is not fitted yet (unit U5). Until it is, F is read relative to the
// deck as it stands, from its readiness: the mean over the act's trials, readiness trials among them, of (1 + score)/2
// (trials.ts `trialScore`: a win the share of HP kept, else minus the foes' health left). A relic or a Study the route
// gains multiplies F by its factor, the readiness with the gain over the readiness without on the same samples, once
// for each act the gain serves (the acts after this one, and half of this one). The factors are measured once an act:
// a relic's is the mean over a few of the elite pool's relics, a Study's is for the upgrades the run policy's Study would
// make. A card reward, a shop visit, gold and an event are worth nothing yet.
//
// The readiness and not the chance to get through the act: on the Beast the cheap pilot gets through Act 1 from full HP
// about once in a thousand, so a ratio of such chances (770 for a relic, measured) priced a relic above any risk.

import type { ActNo, CardUid, CaseId, FlagId, Game, GameState, Observation, RelicId, StopKind } from "@yard/core";
import { bossCase, economyValue, kindPools, observe, relicPool } from "@yard/core";
import type { Bot, BotOptions, Decision } from "./bots.ts";
import type { PublicModel } from "./model.ts";
import { mix, mixString } from "./model.ts";
import type { ChainInputs, Choice, FightAt, FightEnd, Gains, LossDist, Passed, Walk } from "./route-chain.ts";
import { boardWalk, chainEconomy, lossDist, mapWalk, routeChain, startAt } from "./route-chain.ts";
import { runChoice } from "./run-policy.ts";
import type { Pilot, Trial, TrialOption, TrialResult, Trials } from "./trials.ts";
import { TrialCache, runTrials, t2Pilot, trialScore, trialSet, trialsOf } from "./trials.ts";

export type RunSearchParams = {
  /** Samples of each of the deck's route trials. */
  readonly samples: number;
  /** Samples of each trial of a deck with a gain, for the gains' factors (paired with the deck's first ones). */
  readonly gainSamples: number;
  /** Relics of the act's elite pool a relic's factor is the mean over. */
  readonly relics: number;
  /** Trials remembered within a run; off, every one is played (the decisions are the same either way). */
  readonly cache: boolean;
};

export const RUN_SEARCH_DEFAULTS: RunSearchParams = { samples: 8, gainSamples: 4, relics: 3, cache: true };

/**
 * What one run's route cost, for a report: decisions the chain made, those it left to the wrapped bot because no way
 * lives (every W 0), anchors taken, trial fights played and recalled from the cache.
 */
export type RunSearchTally = { chain: number; blind: number; anchors: number; fights: number; recalled: number };

/** Each case's ends, one a sample, in sample order. */
type Ends = ReadonlyMap<CaseId, readonly FightEnd[]>;

/** The state the route's trials start from, what it rests on, and its trials. */
type Anchor = { readonly key: string; readonly state: GameState; readonly trials: Trials; readonly route: readonly Trial[] };

/**
 * One decision's reading of the anchor's trials: each case's ends; and as the chain asks, the boss's cost by the stops
 * walked past, and the cases played for a kind of fight whose tier the set holds no trial of (a hidden stop's).
 */
type Measured = Anchor & { readonly ends: Map<CaseId, FightEnd[]>; readonly bosses: Map<string, LossDist>; readonly kinds: Map<string, readonly CaseId[]> };

/** The act's gain factors (F's, relative to the deck as it stands) and how many acts a gain serves. */
type Worth = { readonly act: ActNo; readonly relic: number; readonly study: number; readonly serves: number };

const endOf = (r: TrialResult): FightEnd => (r.end === "won" ? r.hpLost : "lost");

/** Cases played for a kind of fight the set holds no trial of. */
const DRAWN = 2;

const passedKey = (passed: readonly Passed[]): string => passed.map((p) => `${p.kind}:${p.case ?? ""}`).join(",");

/** The acts after `act`. */
const actsAfter = (game: Game, act: ActNo): number => {
  const acts = game.content.acts;
  return acts.length - 1 - acts.findIndex((a) => a.act === act);
};

/** What the route's trials rest on: when any of it changes, the anchor moves. */
function anchorKey(game: Game, s: GameState): string {
  const run = s.run;
  const deck = Object.values(run.deck)
    .map((c) => `${c.card}:${c.tier}`)
    .sort()
    .join(",");
  return `${run.act}|${run.maxHp}|${[...run.relics].sort().join(",")}|${bossCase(game, run)}|${deck}`;
}

/**
 * A fight's cost from measured ends: its case's where the chain names one, else the trials of its tier (those of its
 * kind's pool where any is among them); the boss its own.
 */
function lossFrom(game: Game, ends: Ends, route: readonly Trial[], act: ActNo, f: FightAt): LossDist {
  const of = (c: CaseId): readonly FightEnd[] => ends.get(c) ?? [];
  if (f.tier === "boss") return lossDist(route.filter((t) => t.role === "boss").flatMap((t) => of(t.caseId)));
  if (f.case !== undefined && ends.has(f.case)) return lossDist(of(f.case));
  const role = f.tier === "normal" ? "plain" : "hard";
  const rules = game.content.map;
  const pool = new Set(rules === undefined ? [] : (kindPools(game, act, rules).get(f.kind) ?? []));
  const tier = route.filter((t) => t.role === role);
  const kind = tier.filter((t) => pool.has(t.caseId));
  return lossDist((kind.length > 0 ? kind : tier).flatMap((t) => of(t.caseId)));
}

/** Whether a walk can gain a relic, and a Study, on any way it holds. */
function gainsOn(root: Walk): { readonly relic: boolean; readonly study: boolean } {
  let relic = false;
  let study = false;
  const seen = new Set<string>();
  const todo: Walk[] = [root];
  for (let w = todo.pop(); w !== undefined; w = todo.pop()) {
    if (w.t === "boss" || seen.has(w.id)) continue;
    seen.add(w.id);
    if (w.t === "chance") {
      for (const b of w.of) todo.push(b.walk);
      continue;
    }
    for (const way of w.ways) {
      const s = way.step;
      if ((s.t === "fight" || s.t === "prize") && s.pays.relics > 0) relic = true;
      if (s.t === "study") study = true;
      todo.push(way.then);
    }
  }
  return { relic, study };
}

/** The upgrades the run policy's Study would make now, best first, as many as a Study makes. */
function studyPicks(game: Game, s: GameState, o: BotOptions): CardUid[] {
  const left = economyValue(game, s.run, "studyUpgrades");
  if (left <= 0) return [];
  const obs = observe(game, { ...s, screen: { screen: "study", left } });
  return runChoice(game, obs, o.run, o.variant)
    .flatMap((x) => (x.legal.action.t === "upgrade" && x.score >= 0 ? [x.legal.action.card] : []))
    .slice(0, left);
}

/** The route only: map stops, hard fights, rest or study by the route chain; every other decision the wrapped bot's. */
export class RunSearchBot implements Bot {
  readonly name = "rs";
  readonly tally: RunSearchTally = { chain: 0, blind: 0, anchors: 0, fights: 0, recalled: 0 };
  /** The ways of the last route decision with their W, and the act's gain factors it read; null after any other decision. */
  last: { readonly ways: readonly { readonly key: string; readonly w: number }[]; readonly relic: number; readonly study: number } | null = null;
  private readonly game: Game;
  private readonly fights: Bot;
  private readonly o: BotOptions;
  private readonly p: RunSearchParams;
  private readonly pilot: Pilot;
  private cache: TrialCache | null;
  private anchor: Anchor | null = null;
  private worth: Worth | null = null;
  /** The lead board's days seen this act, and those that showed a harder lead (the menu's hard share). */
  private board = { act: 0, days: new Set<number>(), harder: 0 };

  constructor(game: Game, fights: Bot, o: BotOptions, p: RunSearchParams = RUN_SEARCH_DEFAULTS) {
    this.game = game;
    this.fights = fights;
    this.o = o;
    this.p = p;
    this.pilot = t2Pilot(game, o);
    this.cache = p.cache ? new TrialCache() : null;
  }

  reset(): void {
    this.fights.reset();
    this.cache = this.p.cache ? new TrialCache() : null;
    this.anchor = null;
    this.worth = null;
    this.board = { act: 0, days: new Set(), harder: 0 };
    Object.assign(this.tally, { chain: 0, blind: 0, anchors: 0, fights: 0, recalled: 0 });
  }

  decide(obs: Observation, model: PublicModel): Decision {
    this.seeBoard(obs);
    this.last = null;
    const walk = this.routeWalk(obs);
    if (walk === null) return this.fights.decide(obs, model);
    const a = this.anchorAt(model.sample(0));
    const m: Measured = { ...a, ends: this.ends(a.trials, a.state, null, a.route, this.p.samples), bosses: new Map(), kinds: new Map() };
    const worth = this.worthOf(obs, m, walk);
    const chain = routeChain(this.inputs(obs, (f) => this.loss(m, f), (g) => worth.relic ** (g.relics * worth.serves) * worth.study ** (g.studies * worth.serves)));
    const at = startAt(obs.run.hp);
    const best = chain.best(walk, at);
    this.last = { ways: chain.ways(walk, at).map((p) => ({ key: p.way.key, w: p.w })), relic: worth.relic, study: worth.study };
    if (best.w <= 0) {
      this.tally.blind++;
      return this.fights.decide(obs, model);
    }
    this.tally.chain++;
    return { key: obs.legal.find((l) => l.key === best.way.key)!.key, steps: 0, search: null };
  }

  /** The act's route as the chain walks it, when this decision is one of its ways: a board whose every legal action the walk prices, and only those. */
  private routeWalk(obs: Observation): Choice | null {
    if (obs.screen.view !== "board" || obs.legal.length < 2 || obs.legal.some((l) => l.action.t === "mech")) return null;
    const walk = obs.run.map !== undefined ? mapWalk(this.game, obs) : boardWalk(this.game, obs, { hardShare: this.hardShare() });
    if (walk === null || walk.t !== "choose") return null;
    const legal = new Set<string>(obs.legal.map((l) => l.key));
    const ways = walk.ways.filter((w) => legal.has(w.key));
    return ways.length === legal.size && new Set(ways.map((w) => w.key)).size === legal.size ? { ...walk, ways } : null;
  }

  private seeBoard(obs: Observation): void {
    const s = obs.screen;
    if (s.view !== "board" || obs.run.map !== undefined) return;
    if (this.board.act !== obs.run.act) this.board = { act: obs.run.act, days: new Set(), harder: 0 };
    if (this.board.days.has(obs.run.day)) return;
    this.board.days.add(obs.run.day);
    if (s.leads.some((l) => l.harder === true)) this.board.harder++;
  }

  private hardShare(): number {
    return this.board.days.size === 0 ? 0 : this.board.harder / this.board.days.size;
  }

  private inputs(obs: Observation, loss: ChainInputs["loss"], after: (g: Gains) => number): ChainInputs {
    return { ...chainEconomy(this.game, obs), loss, after: (leave) => after(leave.gains) };
  }

  private play(t: Trials, state: GameState, option: TrialOption, k: number, trials: readonly Trial[]): TrialResult[] {
    const hits = this.cache?.hits ?? 0;
    const out = runTrials(t, state, option, k, trials);
    const recalled = (this.cache?.hits ?? 0) - hits;
    this.tally.recalled += recalled;
    this.tally.fights += trials.length - recalled;
    return out;
  }

  /** Each of `trials`' ends over the first `n` samples, with `option` taken. */
  private ends(t: Trials, state: GameState, option: TrialOption, trials: readonly Trial[], n: number): Map<CaseId, FightEnd[]> {
    const out = new Map<CaseId, FightEnd[]>(trials.map((x) => [x.caseId, []]));
    for (let k = 0; k < n; k++) this.play(t, state, option, k, trials).forEach((r, i) => out.get(trials[i]!.caseId)!.push(endOf(r)));
    return out;
  }

  /** The anchor while what it rests on stands, else this state, with the act's trial set as it reads it. */
  private anchorAt(state: GameState): Anchor {
    const key = anchorKey(this.game, state);
    if (this.anchor?.key === key) return this.anchor;
    const set = trialSet(this.game, state);
    this.tally.anchors++;
    this.anchor = { key, state, trials: trialsOf(this.game, set, this.pilot, { cache: this.cache }), route: set.trials.filter((t) => t.role !== "ready") };
    return this.anchor;
  }

  /**
   * A fight's cost to the deck. Played as asked: a case not among the trials, the boss with walked-past stops' flags, and
   * a kind of fight whose tier the set holds no trial of (a hidden stop's, the only fights ahead), on DRAWN of its pool.
   */
  private loss(m: Measured, f: FightAt): LossDist {
    if (f.tier === "boss") return f.passed.length > 0 ? this.passedBoss(m, f.passed) : lossFrom(this.game, m.ends, m.route, m.state.run.act, f);
    const role = f.tier === "normal" ? "plain" : "hard";
    if (f.case !== undefined && !m.ends.has(f.case)) m.ends.set(f.case, this.ends(m.trials, m.state, null, [{ role, caseId: f.case }], this.p.samples).get(f.case)!);
    if (f.case !== undefined || m.route.some((t) => t.role === role)) return lossFrom(this.game, m.ends, m.route, m.state.run.act, f);
    let cases = m.kinds.get(f.kind);
    if (cases === undefined) {
      cases = this.drawnFor(m, f.kind, f.tier);
      const trials = cases.map((caseId): Trial => ({ role, caseId }));
      for (const [c, e] of this.ends(m.trials, m.state, null, trials, this.p.samples)) m.ends.set(c, e);
      m.kinds.set(f.kind, cases);
    }
    return lossDist(cases.flatMap((c) => m.ends.get(c)!));
  }

  /** DRAWN cases of a kind of fight, by the set's key: its pool on a map, else the act's cases of its tier. */
  private drawnFor(m: Measured, kind: string, tier: "normal" | "elite"): CaseId[] {
    const act = m.state.run.act;
    const rules = this.game.content.map;
    const pool = rules === undefined ? [] : (kindPools(this.game, act, rules).get(kind) ?? []);
    const from = pool.length > 0 ? pool : Object.values(this.game.content.cases).filter((c) => c.act === act && c.tier === tier).map((c) => c.id);
    if (from.length === 0) throw new Error(`the route meets a ${tier} fight (${kind}) with no case to try`);
    const key = m.trials.set.key;
    return [...from]
      .sort((a, b) => mix(key, mixString(a)) - mix(key, mixString(b)) || (a < b ? -1 : 1))
      .slice(0, DRAWN);
  }

  /**
   * The boss after the route walks past flagged stops: at each sample, each stop's flag set (a stop the map does not name
   * takes one of its kind's flagged cases, drawn without repeat for the sample), and the boss those flags choose.
   */
  private passedBoss(m: Measured, passed: readonly Passed[]): LossDist {
    const key = passedKey(passed);
    const known = m.bosses.get(key);
    if (known !== undefined) return known;
    const rules = this.game.content.map;
    const flagOf = rules?.passed ?? {};
    const pools = rules === undefined ? new Map<StopKind, readonly CaseId[]>() : kindPools(this.game, m.state.run.act, rules);
    const named = new Set(passed.flatMap((p) => (p.case === undefined ? [] : [p.case])));
    const ends: FightEnd[] = [];
    for (let k = 0; k < this.p.samples; k++) {
      const drawn = new Map<StopKind, CaseId[]>();
      const flags = passed.flatMap((p): FlagId[] => {
        if (p.case !== undefined) return flagOf[p.case] === undefined ? [] : [flagOf[p.case]!];
        let left = drawn.get(p.kind);
        if (left === undefined) {
          left = (pools.get(p.kind) ?? [])
            .filter((c) => flagOf[c] !== undefined && !named.has(c))
            .sort((a, b) => mix(m.trials.set.key, k, mixString(a)) - mix(m.trials.set.key, k, mixString(b)) || (a < b ? -1 : 1));
          drawn.set(p.kind, left);
        }
        const c = left.shift();
        return c === undefined ? [] : [flagOf[c]!];
      });
      const run = { ...m.state.run, flags: [...m.state.run.flags, ...flags] };
      const trial: Trial = { role: "boss", caseId: bossCase(this.game, run) };
      ends.push(endOf(this.play(m.trials, m.state, { t: "gain", flags }, k, [trial])[0]!));
    }
    const d = lossDist(ends);
    m.bosses.set(key, d);
    return d;
  }

  /**
   * The act's gain factors, measured at its first route decision: a relic's, the mean over a few of the elite pool's
   * relics; a Study's, for the upgrades the run policy would make. Each is the deck's readiness with the gain over its
   * readiness without, on the same samples; 1 where the walk ahead cannot gain it.
   */
  private worthOf(obs: Observation, m: Measured, walk: Walk): Worth {
    if (this.worth?.act === obs.run.act) return this.worth;
    const n = Math.min(this.p.gainSamples, this.p.samples);
    const all = m.trials.set.trials;
    const readiness = (option: TrialOption): number => {
      let sum = 0;
      for (let k = 0; k < n; k++) for (const r of this.play(m.trials, m.state, option, k, all)) sum += (1 + trialScore(r)) / 2;
      return sum / (n * all.length);
    };
    const base = readiness(null);
    const factor = (option: TrialOption): number => (base <= 0 ? 1 : readiness(option) / base);
    const can = gainsOn(walk);
    const relics = can.relic ? this.eliteRelics(m) : [];
    const picks = can.study ? studyPicks(this.game, m.state, this.o) : [];
    const relic = relics.length === 0 ? 1 : relics.reduce((a, r) => a + factor({ t: "gain", relics: [r] }), 0) / relics.length;
    const study = picks.length === 0 ? 1 : factor({ t: "gain", tiers: picks });
    this.worth = { act: obs.run.act, relic, study, serves: actsAfter(this.game, m.state.run.act) + 0.5 };
    return this.worth;
  }

  /** A few relics of the elite pool the run does not hold, drawn by the act's public key. */
  private eliteRelics(m: Measured): RelicId[] {
    const key = m.trials.set.key;
    return relicPool(this.game, m.state.run, ["common", "uncommon", "rare"])
      .map((r) => ({ r, x: mix(key, 0x7e11c, mixString(r)) }))
      .sort((a, b) => a.x - b.x || (a.r < b.r ? -1 : 1))
      .slice(0, this.p.relics)
      .map((x) => x.r);
  }
}
