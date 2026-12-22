// What each fight of the act ahead costs one deck, for the route chain (route-chain.ts): the act's trials (trials.ts) from
// one state, and the cases the chain asks about that the act's trial set does not hold, played as they are asked for. The
// run search (run-search.ts) and the reading of a deck (deck-score.ts) price their routes by it.

import type { CaseId, FlagId, Game, GameState, StopKind } from "@yard/core";
import { bossCase, kindPools } from "@yard/core";
import { mix, mixString } from "./model.ts";
import type { FightAt, FightEnd, LossDist, Passed } from "./route-chain.ts";
import { lossDist } from "./route-chain.ts";
import type { Trial, TrialOption, TrialResult, TrialSet } from "./trials.ts";

/** Cases played for a kind of fight the set holds no trial of. */
const DRAWN = 2;

export type RouteLossFrom = {
  /** The state the trials start from. */
  readonly state: GameState;
  readonly set: TrialSet;
  /** Samples of each trial. */
  readonly samples: number;
  /** Plays `trials` from the state at sample k with `option` taken (trials.ts `runTrials`), in their order. */
  readonly play: (option: TrialOption, k: number, trials: readonly Trial[]) => readonly TrialResult[];
  /** What a trial's end costs the chain; absent, the health a won fight cost, and any other end is the fight lost. */
  readonly endOf?: (r: TrialResult) => FightEnd;
};

const endOf = (r: TrialResult): FightEnd => (r.end === "won" ? r.hpLost : "lost");

const passedKey = (passed: readonly Passed[]): string => passed.map((p) => `${p.kind}:${p.case ?? ""}`).join(",");

export class RouteLoss {
  /** Every trial played, by case, one result a sample in sample order: the set's (its readiness trials aside) at once, any other as the chain asks. */
  readonly results = new Map<CaseId, readonly TrialResult[]>();
  private readonly game: Game;
  private readonly from: RouteLossFrom;
  private readonly route: readonly Trial[];
  private readonly end: (r: TrialResult) => FightEnd;
  /** The boss's cost by the stops walked past. */
  private readonly bosses = new Map<string, LossDist>();
  /** The cases played for a kind of fight whose tier the set holds no trial of (a hidden stop's). */
  private readonly kinds = new Map<string, readonly CaseId[]>();

  constructor(game: Game, from: RouteLossFrom) {
    this.game = game;
    this.from = from;
    this.route = from.set.trials.filter((t) => t.role !== "ready");
    this.end = from.endOf ?? endOf;
    this.playAll(this.route);
  }

  /**
   * A fight's cost to the deck: its case's where the chain names one, else the trials of its tier (those of its kind's
   * pool where any is among them); the boss its own, by the flags of the stops walked past. Played as asked: a case not
   * among the trials, the boss with walked-past stops' flags, and a kind of fight whose tier the set holds no trial of (a
   * hidden stop's, the only fights ahead), on DRAWN of its pool.
   */
  of(f: FightAt): LossDist {
    if (f.tier === "boss") return f.passed.length > 0 ? this.passedBoss(f.passed) : this.dist(this.route.filter((t) => t.role === "boss").map((t) => t.caseId));
    const role = f.tier === "normal" ? "plain" : "hard";
    if (f.case !== undefined) {
      if (!this.results.has(f.case)) this.playAll([{ role, caseId: f.case }]);
      return this.dist([f.case]);
    }
    const tier = this.route.filter((t) => t.role === role).map((t) => t.caseId);
    if (tier.length === 0) {
      let cases = this.kinds.get(f.kind);
      if (cases === undefined) {
        cases = this.drawnFor(f.kind, f.tier);
        this.playAll(cases.map((caseId): Trial => ({ role, caseId })));
        this.kinds.set(f.kind, cases);
      }
      return this.dist(cases);
    }
    const rules = this.game.content.map;
    const pool = new Set(rules === undefined ? [] : (kindPools(this.game, this.from.set.act, rules).get(f.kind) ?? []));
    const kind = tier.filter((c) => pool.has(c));
    return this.dist(kind.length > 0 ? kind : tier);
  }

  private dist(cases: readonly CaseId[]): LossDist {
    return lossDist(cases.flatMap((c) => (this.results.get(c) ?? []).map(this.end)));
  }

  /** Plays each of `trials` on every sample. */
  private playAll(trials: readonly Trial[]): void {
    const out = trials.map((): TrialResult[] => []);
    for (let k = 0; k < this.from.samples; k++) this.from.play(null, k, trials).forEach((r, i) => out[i]!.push(r));
    trials.forEach((t, i) => this.results.set(t.caseId, out[i]!));
  }

  /** DRAWN cases of a kind of fight, by the set's key: its pool on a map, else the act's cases of its tier. */
  private drawnFor(kind: string, tier: "normal" | "elite"): CaseId[] {
    const { act, key } = this.from.set;
    const rules = this.game.content.map;
    const pool = rules === undefined ? [] : (kindPools(this.game, act, rules).get(kind) ?? []);
    const from = pool.length > 0 ? pool : Object.values(this.game.content.cases).filter((c) => c.act === act && c.tier === tier).map((c) => c.id);
    if (from.length === 0) throw new Error(`the route meets a ${tier} fight (${kind}) with no case to try`);
    return [...from].sort((a, b) => mix(key, mixString(a)) - mix(key, mixString(b)) || (a < b ? -1 : 1)).slice(0, DRAWN);
  }

  /**
   * The boss after the route walks past flagged stops: at each sample, each stop's flag set (a stop the map does not name
   * takes one of its kind's flagged cases, drawn without repeat for the sample), and the boss those flags choose.
   */
  private passedBoss(passed: readonly Passed[]): LossDist {
    const known = this.bosses.get(passedKey(passed));
    if (known !== undefined) return known;
    const { state, set, samples, play } = this.from;
    const rules = this.game.content.map;
    const flagOf = rules?.passed ?? {};
    const pools = rules === undefined ? new Map<StopKind, readonly CaseId[]>() : kindPools(this.game, set.act, rules);
    const named = new Set(passed.flatMap((p) => (p.case === undefined ? [] : [p.case])));
    const ends: FightEnd[] = [];
    for (let k = 0; k < samples; k++) {
      const drawn = new Map<StopKind, CaseId[]>();
      const flags = passed.flatMap((p): FlagId[] => {
        if (p.case !== undefined) return flagOf[p.case] === undefined ? [] : [flagOf[p.case]!];
        let left = drawn.get(p.kind);
        if (left === undefined) {
          left = (pools.get(p.kind) ?? [])
            .filter((c) => flagOf[c] !== undefined && !named.has(c))
            .sort((a, b) => mix(set.key, k, mixString(a)) - mix(set.key, k, mixString(b)) || (a < b ? -1 : 1));
          drawn.set(p.kind, left);
        }
        const c = left.shift();
        return c === undefined ? [] : [flagOf[c]!];
      });
      const run = { ...state.run, flags: [...state.run.flags, ...flags] };
      ends.push(this.end(play({ t: "gain", flags }, k, [{ role: "boss", caseId: bossCase(this.game, run) }])[0]!));
    }
    const d = lossDist(ends);
    this.bosses.set(passedKey(passed), d);
    return d;
  }
}
