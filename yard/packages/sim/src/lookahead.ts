// P4, the lookahead run policy (auto-balance rec 2: "per reward, lead or shop
// option, simulate the next few encounters with T2 on sampled seeds";
// gap-search-bot-cost rec 5). For a card reward, a relic choice, a board day,
// a Fence purchase and a module's act between fights (the second game's forge:
// which card to raise), each option is taken on `samples` resampled futures
// and the run is played on with a cheap T2 for `horizon` days; then, with
// `boss`, the act's boss case is played from there as a probe of the deck.
// An option's value is the HP left, or for a death `-death` times the share of
// the foes' health still standing, so a deck that nearly fells the boss is
// worth more than one that does nothing to it (HT-a: with a flat `-death`, a
// player that dies in every probe sees every option alike). The money that passing
// a card pays on the way (core `passPay`) is added in health, at the run policy's
// rate; the health it pays is in the HP left.
//
// Every option plays the same futures: sample k is the same state for each
// (common random numbers), so the comparison between options is paired. The
// samples come from the PublicModel, so the futures are drawn from public
// information only, as for every other bot. The cheap scorer (run-policy.ts)
// still makes the decisions inside a rollout, and picks which Fence removals
// are worth a rollout.

import type { Action, ActionKey, Game, GameState, Observation } from "@yard/core";
import { NEVER_WORTH, actionKey, bossCase, cloneState, createLog, finishEndedEncounters, isAsking, legalAction, observe, passPay, startEncounter, step } from "@yard/core";
import type { Bot, BotOptions, Decision } from "./bots.ts";
import { SearchBot } from "./bots.ts";
import { lastingOver } from "./lasting.ts";
import type { PublicModel } from "./model.ts";
import { publicModel, simIn } from "./model.ts";
import { moneyInHealth } from "./policy.ts";
import type { Scored } from "./run-policy.ts";
import { hubLeave, offerWorth, runChoice, stopActs } from "./run-policy.ts";
import { watchStep, watching } from "./step-watch.ts";
import type { T2Params } from "./turn-search.ts";

/** The run decisions P4 makes by lookahead. */
export type RunKind = "card" | "relic" | "board" | "fence" | "hub";

export const RUN_KINDS: readonly RunKind[] = ["card", "relic", "board", "fence", "hub"];

export type LookaheadParams = {
  /** Resampled futures per option. */
  readonly samples: number;
  /** Days played after the option: each an encounter or an off-duty action. */
  readonly horizon: number;
  /** Then play the act's boss case from where the horizon stops. */
  readonly boss: boolean;
  /** A death's value, in HP. */
  readonly death: number;
  /** The rollouts' T2 search numbers (its weights are the bot's). */
  readonly rollout: Partial<Omit<T2Params, "weights">>;
  /** Fence removals that get a rollout: the cheap scorer's best this many. */
  readonly removals: number;
  /** Options that get a rollout: the cheap scorer's best this many (a card reward has 4). */
  readonly options: number;
  /** A module's acts between fights that get a rollout: the first this many it lists (the cheap scorer has no features for them). */
  readonly hubOptions: number;
  readonly kinds: readonly RunKind[];
  /**
   * Player turns a rollout's fight may last (ROLLOUT_FIGHT_TURNS when absent). A test hook: the harness's stuck-chunk
   * fixture raises it to plant the second game's rollout that could not end (discover/test/stuck-chunk.test.ts).
   */
  readonly fightTurns?: number;
  /**
   * Actions a rollout may take (ROLLOUT_CAP when absent). A test hook beside `fightTurns`: with the fight cut raised
   * alone, the planted rollout still ended at the action cap, and on a loaded machine that came before the fence over
   * its slowed fellows stopped it, so the measure passed and the stuck-chunk test failed at another game's stage end
   * (2026-12-13). A plant raises both, so its rollout never ends by itself whatever the machine's speed.
   */
  readonly actions?: number;
};

/**
 * Sized for a run under 6 s on one thread: P4 cost 5.9 times T2 with every
 * option rolled out, and board days, with up to 8 options, cost the most; the
 * best 4 by the cheap scorer now get rollouts. (The run policy is no longer
 * fitted to these labels: `pnpm sim:fit` plays each option to the act's end.)
 */
export const LOOKAHEAD_DEFAULTS: LookaheadParams = {
  samples: 3,
  horizon: 1,
  boss: true,
  death: 100,
  rollout: { beam: 2, maxNodes: 6, chanceSamples: 0 },
  removals: 1,
  options: 4,
  hubOptions: 12,
  kinds: RUN_KINDS,
};

/** Actions a rollout may take before it is cut off (a whole act is a few thousand). */
const ROLLOUT_CAP = 20_000;

/**
 * Player turns a rollout's fight may last before the rollout is cut off, as a stall. Without it a rollout met a fight
 * its cheap player could neither win nor lose (the second game, dev seed 1001200 by the random drafter: one King's Folk
 * at 99 health behind a Drystone Wall grown to 113,127, at turn 183 and going on), and spent the action cap one search
 * at a time: one decision between fights ran for more than five hours and held the stage's gate (2026-12-13). The run
 * census cuts a fight at the same count (discover's CENSUS_FIGHT_TURNS).
 */
const ROLLOUT_FIGHT_TURNS = 100;

export function runKind(obs: Observation): RunKind | null {
  const s = obs.screen;
  // A module's act between fights is listed beside the screen's own choices (a reward's, the board's) and costs no day.
  const acts = s.view === "encounter" ? [] : obs.legal.filter((l) => l.action.t === "mech");
  // At a Fence, acts that say what they are worth stand among its own buys, which the run policy ranks together.
  if (acts.length > 0 && !(s.view === "fence" && acts.every((l) => offerWorth(obs, l.key) !== undefined))) return "hub";
  if (s.view === "reward") return s.choice.choice === "card" ? "card" : "relic";
  if (s.view === "board") return "board";
  if (s.view === "fence") return "fence";
  return null;
}

/** An option's value on each sample, and their mean. */
export type OptionValue = { readonly key: ActionKey; readonly action: Action; readonly values: readonly number[]; readonly mean: number };

const quiet = createLog(false);

/** The share of the room's foes' health still standing, 0 to 1 (1 when the state is not a fight). */
export function foesLeft(s: GameState): number {
  if (s.screen.screen !== "encounter") return 1;
  const foes = s.screen.enc.enemies;
  const max = foes.reduce((a, e) => a + e.maxHp, 0);
  return max <= 0 ? 1 : Math.min(1, foes.reduce((a, e) => a + Math.max(0, e.hp), 0) / max);
}

/** What a rollout that ended in a death is worth: `-death`, less as the foes it died to stood lower (`lastFight` is its last fight's state). */
const deathValue = (p: LookaheadParams, lastFight: GameState | null): number => -p.death * (lastFight === null ? 1 : foesLeft(lastFight));

/** Plays on with `bot` until `done` holds or the run is over; null when the cap is hit. `on.state` hears each state before it is played from, `on.action` each action with the state it is taken from and the state it leads to. */
function playOn(game: Game, start: GameState, bot: Bot, done: (s: GameState) => boolean, on: { readonly state: (s: GameState) => void; readonly action?: (s: GameState, a: Action, to: GameState) => void }, fightTurns = ROLLOUT_FIGHT_TURNS, actions = ROLLOUT_CAP): GameState | null {
  let s = start;
  for (let i = 0; i < actions; i++) {
    if (s.screen.screen === "over" || done(s)) return s;
    on.state(s);
    if (s.screen.screen === "encounter" && s.screen.enc.turn > fightTurns) return null;
    const obs = observe(game, s);
    const t0 = watching ? performance.now() : 0;
    const d = bot.decide(obs, publicModel(game, s));
    if (watching) watchStep("rollout", i, s, performance.now() - t0);
    const legal = legalAction(game, s, d.key);
    if (legal === null) throw new Error(`rollout chose ${d.key}, which is not legal`);
    const r = step(game, s, legal.action, { events: false });
    if (!r.ok) throw new Error(`rollout action ${d.key} was rejected`);
    on.action?.(s, legal.action, r.state);
    s = r.state;
  }
  return null;
}

/**
 * The act's boss case played from a state between encounters; the HP left, or -death. It starts as the run's own step
 * into the boss's stop starts it (core run/map.ts `travel`), and a fight that ends as it starts is closed as `step`
 * closes one (core `finishEndedEncounters`): the beast's dare lands a forfeit the last fight booked at the boss's first
 * turn, which can fell him there (runs-that-broke.test.ts).
 */
function bossProbe(game: Game, from: GameState, bot: Bot, p: LookaheadParams): number {
  const state = cloneState(from, game);
  const sim = { game, state, log: quiet };
  startEncounter(sim, { caseId: bossCase(game, state.run), soured: false, street: null });
  finishEndedEncounters(sim);
  let last: GameState | null = null;
  const end = playOn(game, state, bot, (s) => s.screen.screen !== "encounter", { state: (s) => void (last = s) }, p.fightTurns, p.actions);
  if (end === null) return deathValue(p, last);
  return end.run.lastEncounter?.result === "victory" ? end.run.hp : deathValue(p, last);
}

/** The money that taking `a` from `s` pays for a passed card (core `passPay`); 0 for every other action. */
function passMoney(game: Game, s: GameState, a: Action): number {
  const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
  return a.t === "skipCard" && head !== undefined ? (passPay(game, s.run, head)?.gold ?? 0) : 0;
}

/**
 * One option on one sample: take it, play `horizon` days, then the boss probe. `money`: what one of the run's money is
 * worth in health, for the money the cards passed on the way paid. What the days' fights did to the deck for good counts too.
 */
function rolloutValue(game: Game, sample: GameState, action: Action, bot: Bot, p: LookaheadParams, money: number): number {
  const r = step(game, sample, action, { events: false });
  if (!r.ok) throw new Error(`lookahead option ${action.t} was rejected`);
  const act = sample.run.act;
  // The option's own day ends first (a reward or the Fence closes it; a lead plays its case), then `horizon` more.
  const stopDay = sample.run.day + 1 + p.horizon;
  bot.reset();
  let last: GameState | null = null;
  let gold = passMoney(game, sample, action);
  // What each fight on the way did to the deck for good (lasting.ts), in health.
  let lasting = 0;
  const on = {
    state: (s: GameState) => void (last = s.screen.screen === "encounter" ? s : last),
    action: (s: GameState, a: Action, to: GameState) => {
      gold += passMoney(game, s, a);
      if (s.screen.screen === "encounter" && !(to.screen.screen === "encounter" && to.screen.enc.key === s.screen.enc.key)) lasting += lastingOver(simIn(game, s), to.run);
    },
  };
  const end = playOn(game, r.state, bot, (s) => s.run.act !== act || (s.screen.screen === "board" && s.run.day >= stopDay), on, p.fightTurns, p.actions);
  if (end === null) return deathValue(p, last);
  if (end.screen.screen === "over") return end.screen.result === "won" ? end.run.hp : deathValue(p, last);
  const kept = gold * money + lasting;
  if (!p.boss || end.run.act !== act) return end.run.hp + kept;
  return bossProbe(game, end, bot, p) + kept;
}

/** The options worth a rollout, best scored first: the cheap scorer's best `options`, with at most `removals` Fence removals among them and one trade for each card on a trade shelf. */
export function lookaheadOptions(ranked: readonly Scored[], p: LookaheadParams): Scored[] {
  let removals = 0;
  const traded = new Set<string>();
  return ranked
    .filter(({ legal: { action: a } }) => {
      if (a.t === "removeCard") return removals++ < p.removals;
      return a.t !== "tradeCard" || (!traded.has(a.card) && traded.add(a.card) !== undefined);
    })
    .slice(0, p.options);
}

/** The bot rollouts are played with: the cheap T2, the bot's weights and variant. */
export function rolloutBot(game: Game, o: BotOptions, p: LookaheadParams): Bot {
  return new SearchBot(game, { ...o, t2: { ...o.t2, ...p.rollout, ahead: undefined } });
}

/**
 * Each option's value on the same `p.samples` resampled futures, the ones from `first` on; `money`, one of the run's
 * money in health (policy.ts `moneyInHealth`).
 */
export function optionValues(game: Game, model: PublicModel, options: readonly Action[], bot: Bot, p: LookaheadParams, money = 0, first = 1000): OptionValue[] {
  const samples = Array.from({ length: p.samples }, (_, k) => model.sample(first + k));
  return options.map((action) => {
    const values = samples.map((s) => rolloutValue(game, s, action, bot, p, money));
    return { key: actionKey(action), action, values, mean: values.reduce((a, b) => a + b, 0) / values.length };
  });
}

/**
 * P4: T2 in encounters (and the cheap scorer on the Study screen); lookahead
 * for the run decisions in `kinds`. The variant still binds: an omitted card
 * or relic is never an option, and a preferred one is taken when offered.
 */
export class LookaheadBot implements Bot {
  readonly name = "p4";
  private readonly inner: SearchBot;
  private readonly rollouts: Bot;
  private readonly game: Game;
  private readonly o: BotOptions;
  private readonly p: LookaheadParams;
  constructor(game: Game, o: BotOptions, p: LookaheadParams = LOOKAHEAD_DEFAULTS) {
    this.game = game;
    this.o = o;
    this.p = p;
    this.inner = new SearchBot(game, o);
    this.rollouts = rolloutBot(game, o, p);
  }

  reset(): void {
    this.inner.reset();
  }

  /** The plan its fights' search chose last and the sample it searched (player-cause.ts reads it, as a SearchBot's). */
  get last(): SearchBot["last"] {
    return this.inner.last;
  }

  decide(all: Observation, model: PublicModel): Decision {
    // Whom one can ask for a kind of card is asked by a player with a deck in mind (genre-draft.ts, count's goes.ts). This one
    // weighs what lies there, and ten words a day more to play on from would only make it slower.
    const obs = all.legal.some((l) => isAsking(l.action)) ? { ...all, legal: all.legal.filter((l) => !isAsking(l.action)) } : all;
    const kind = runKind(obs);
    if (kind === null || !this.p.kinds.includes(kind)) return this.inner.decide(obs, model);
    // A drafter given takes the cards (drafter.ts): the run policy's decision, where it sits.
    if (kind === "card" && this.o.draft !== null) return this.inner.decide(obs, model);
    if (kind === "hub") return this.hub(obs, model);
    const ranked = runChoice(this.game, obs, this.o.run, this.o.variant).filter((s) => s.score > -1000);
    const forced = ranked.find((s) => s.score >= 1000);
    if (forced !== undefined) return { key: forced.legal.key, steps: 0, search: null };
    const options = lookaheadOptions(ranked, this.p);
    if (options.length < 2) return { key: (options[0] ?? ranked[0])!.legal.key, steps: 0, search: null };
    const values = optionValues(this.game, model, options.map((s) => s.legal.action), this.rollouts, this.p, moneyInHealth(this.o.run.weights, obs.run.maxHp));
    // Best mean first; equal means keep the cheap scorer's order.
    const order = values.map((v, i) => ({ v, i })).sort((a, b) => b.v.mean - a.v.mean || a.i - b.i);
    return { key: order[0]!.v.key, steps: 0, search: null };
  }

  /**
   * A module's acts between fights: one is taken while any is listed (as the run policy takes the first, HUB_FIRST),
   * and which one by its rollouts: the first `hubOptions` listed, each on the same futures, the best mean taken, the
   * module's own order between equals.
   */
  private hub(obs: Observation, model: PublicModel): Decision {
    const own = stopActs(obs);
    const beside = obs.legal.filter((l) => l.action.t === "mech" && !own.includes(l));
    if (beside.length === 0) return this.stop(obs, model, own);
    // What is to be taken comes before what may be left: an offer to leave waits until nothing else is listed.
    const due = beside.filter((l) => hubLeave(this.game, obs, l) === null && offerWorth(obs, l.key) === undefined);
    if (due.length > 0) return { key: this.best(due.slice(0, this.p.hubOptions), obs, model).key, steps: 0, search: null };
    // Those that say what they are worth to this run, best first, so the ones left out of the look are the least of them.
    const worth = (l: Observation["legal"][number]): number => offerWorth(obs, l.key) ?? 0;
    const acts = beside.filter((l) => worth(l) > NEVER_WORTH).sort((a, b) => worth(b) - worth(a)).slice(0, this.p.hubOptions);
    // Offers a player may leave (core HubActs.leave, HubOffer.leave; ask T3-hub-refuse) are weighed against leaving them:
    // what the player does without them is one more option on the same futures.
    const away = acts.some((l) => hubLeave(this.game, obs, l) !== null) ? this.away(obs, model) : undefined;
    if (away !== undefined) acts.push(away);
    return { key: this.best(acts, obs, model).key, steps: 0, search: null };
  }

  /** What the player does with no module's act listed: the run policy's best, or its drafter's card where it has one. */
  private away(obs: Observation, model: PublicModel): Observation["legal"][number] | undefined {
    const rest = obs.legal.filter((l) => l.action.t !== "mech");
    if (this.o.draft === null || rest.length === 0) return runChoice(this.game, obs, this.o.run, this.o.variant).find((s) => s.legal.action.t !== "mech")?.legal;
    const { key } = this.inner.decide({ ...obs, legal: rest }, model);
    return rest.find((l) => l.key === key);
  }

  /**
   * A stop's one choice, a module's acts against what the chassis gives there (`stopActs`; delve's bunk: a night up with
   * Keld or a card burned, against the sleep). The best act by its rollouts, then that act against the chassis's own on
   * other futures: the best of ten acts on three futures is partly the luckiest on them, which would count against the sleep.
   */
  private stop(obs: Observation, model: PublicModel, own: Observation["legal"]): Decision {
    const act = this.best(own.slice(0, this.p.hubOptions), obs, model);
    const rest = obs.legal.filter((l) => l.action.t !== "mech");
    return { key: this.best([...rest, act], obs, model, 2000).key, steps: 0, search: null };
  }

  /** The act with the best mean over its rollouts, on the futures from `first` on; the earlier listed between equals. */
  private best(acts: Observation["legal"], obs: Observation, model: PublicModel, first?: number): Observation["legal"][number] {
    if (acts.length < 2) return acts[0]!;
    const values = optionValues(this.game, model, acts.map((l) => l.action), this.rollouts, this.p, moneyInHealth(this.o.run.weights, obs.run.maxHp), first);
    return acts[values.map((v, i) => ({ v, i })).sort((a, b) => b.v.mean - a.v.mean || a.i - b.i)[0]!.i]!;
  }
}
