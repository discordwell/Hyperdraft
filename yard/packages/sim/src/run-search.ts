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

import type { ActNo, CardUid, Game, GameState, Observation, RelicId } from "@yard/core";
import { bossCase, economyValue, observe, relicPool } from "@yard/core";
import type { Bot, BotOptions, Decision } from "./bots.ts";
import type { PublicModel } from "./model.ts";
import { mix, mixString } from "./model.ts";
import type { ChainInputs, Choice, Gains, Walk } from "./route-chain.ts";
import { boardWalk, chainEconomy, mapWalk, routeChain, startAt } from "./route-chain.ts";
import { RouteLoss } from "./route-loss.ts";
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

/** The state the route's trials start from, what it rests on, and its trials. */
type Anchor = { readonly key: string; readonly state: GameState; readonly trials: Trials };

/** The act's gain factors (F's, relative to the deck as it stands) and how many acts a gain serves. */
type Worth = { readonly act: ActNo; readonly relic: number; readonly study: number; readonly serves: number };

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
    const loss = new RouteLoss(this.game, { state: a.state, set: a.trials.set, samples: this.p.samples, play: (option, k, trials) => this.play(a.trials, a.state, option, k, trials) });
    const worth = this.worthOf(obs, a, walk);
    const chain = routeChain(this.inputs(obs, (f) => loss.of(f), (g) => worth.relic ** (g.relics * worth.serves) * worth.study ** (g.studies * worth.serves)));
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

  /** The anchor while what it rests on stands, else this state, with the act's trial set as it reads it. */
  private anchorAt(state: GameState): Anchor {
    const key = anchorKey(this.game, state);
    if (this.anchor?.key === key) return this.anchor;
    const set = trialSet(this.game, state);
    this.tally.anchors++;
    this.anchor = { key, state, trials: trialsOf(this.game, set, this.pilot, { cache: this.cache }) };
    return this.anchor;
  }

  /**
   * The act's gain factors, measured at its first route decision: a relic's, the mean over a few of the elite pool's
   * relics; a Study's, for the upgrades the run policy would make. Each is the deck's readiness with the gain over its
   * readiness without, on the same samples; 1 where the walk ahead cannot gain it.
   */
  private worthOf(obs: Observation, m: Anchor, walk: Walk): Worth {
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
  private eliteRelics(m: Anchor): RelicId[] {
    const key = m.trials.set.key;
    return relicPool(this.game, m.state.run, ["common", "uncommon", "rare"])
      .map((r) => ({ r, x: mix(key, 0x7e11c, mixString(r)) }))
      .sort((a, b) => a.x - b.x || (a.r < b.r ? -1 : 1))
      .slice(0, this.p.relics)
      .map((x) => x.r);
  }
}
