// WHAT AN ANSWER BETWEEN TWO FIGHTS IS WORTH TO THE RUN: a card taken, bought, made better or put out. Every answer leaves a
// deck, and the decks fight the same fights on the same luck as the deck that stays as it is, those plainly behind stopping early.
//
// Two things make such a fight speak:
//
//   the deck    is the one the run is becoming by then, with the cards it would take beside this one (becoming.ts)
//   the foe     is made as big as that deck can just match (`Sizes`), so that the fight could go either way: in Delve!'s
//               first rewards 57 of 100 trials of trial-draft.ts were lost whatever was taken (2026-12-25)
//
// A card is tried as one copy. Three of it speak louder, but of a card that makes others stronger the second says nothing: at
// Delve!'s rewards three copies agreed less with 72 fights of the whole search than one did.
//
// A kit file (kit.ts).

import type { Action, ActNo, CardId, CardInstance, Game, GameState, RunState } from "@yard/core";
import { createCard, legalActions, step } from "@yard/core";
import type { BotOptions } from "../src/bots.ts";
import { mix, mixString, publicModel, unit } from "../src/model.ts";
import type { Bigger, Pilot, Trial, TrialResult } from "../src/trials.ts";
import { runTrials, t2Pilot, trialsOf } from "../src/trials.ts";
import type { Growth } from "./becoming.ts";
import { grown, growthTo } from "./becoming.ts";
import { madeBigger } from "./bigger.ts";
import { dealtAs } from "./contest.ts";
import type { Faces } from "./faces.ts";
import { paceOf } from "./pace.ts";
import type { Foe, Tier } from "./trial-draft.ts";
import { Counted, actIsOver, foesAhead, scoreOf } from "./trial-draft.ts";

// ---------------------------------------------------------------------------
// Answers

/** An answer on a run's screen by its key, or the run as it stands (null), with the others that come to the same. */
export type Answer = { readonly key: string | null; readonly also: readonly string[] };
export type Leaves = {
  readonly answer: Answer;
  readonly action: Action | null;
  /** The card it brings, new to the deck. */
  readonly brings: CardId | null;
};

/** The cards a run keeps past the fight it may stand in. */
const kept = (run: RunState): CardInstance[] => Object.values(run.deck).filter((c) => c.lifetime !== "encounter");
/** What the fights to come read of a run between two of them. */
const standOf = ({ run }: GameState): string => JSON.stringify([kept(run).map((c) => `${c.card}+${c.tier}`).sort(), [...run.relics].sort(), run.maxHp]);

/** The answers on this screen that change what the run fights with, and the run as it stands; those that come to the same are one. */
export function answersOn(game: Game, state: GameState): Leaves[] {
  const from = publicModel(game, state).sample(0), by = new Map<string, { answer: { key: string | null; also: string[] }; action: Action | null; brings: CardId | null }>([[standOf(from), { answer: { key: null, also: [] }, action: null, brings: null }]]);
  const had = new Set(kept(from.run).map((c) => c.card));
  for (const { key, action } of legalActions(game, state)) {
    const r = step(game, from, action, { events: false });
    if (!r.ok) continue;
    const is = standOf(r.state), known = by.get(is);
    if (known === undefined) by.set(is, { answer: { key, also: [] }, action, brings: kept(r.state.run).find((c) => !had.has(c.card))?.card ?? null });
    else known.answer.also.push(key);
  }
  return [...by.values()];
}

/**
 * The run as an answer to `state` leaves it, its cards named by their places there (`dealtAs`). An answer may carry the run
 * straight on into its next fight; then that fight's own cards are dropped, and the screen is still the one it was given on.
 */
export function between(game: Game, after: GameState, state: GameState): GameState {
  const deck = Object.fromEntries(kept(after.run).map((c) => [c.uid, c]));
  return dealtAs(game, { ...after, screen: state.screen, run: { ...after.run, deck } }, state);
}

/** `after` with what it changed of `was` done so many times over, or as often as the deck has such cards to make better or put out. */
export function again(after: GameState, was: RunState, times: number): { readonly state: GameState; readonly times: number } {
  const run: RunState = structuredClone(after.run), like = (c: CardInstance) => Object.values(run.deck).filter((x) => x.card === c.card && x.tier === c.tier);
  const came = Object.values(run.deck).filter((c) => was.deck[c.uid] === undefined), gone = Object.values(was.deck).filter((c) => run.deck[c.uid] === undefined);
  const raised = Object.values(run.deck).flatMap((c) => { const old = was.deck[c.uid]; return old !== undefined && old.tier < c.tier ? [{ old, by: c.tier - old.tier }] : []; });
  let n = 1;
  for (; n < times && came.length + gone.length + raised.length > 0 && [...gone, ...raised.map((r) => r.old)].every((c) => like(c).length > 0); n++) {
    for (const c of gone) delete run.deck[like(c)[0]!.uid];
    for (const { old, by } of raised) { const c = like(old)[0]!; run.deck[c.uid] = { ...c, tier: c.tier + by }; }
    for (const [i, c] of came.entries()) {
      const uid = createCard(run, c.card, c.tier, c.lifetime, "sim/again" as Parameters<typeof createCard>[4]);
      run.deck[uid] = { ...run.deck[uid]!, origin: `trial/again/${n}/${i}` as CardInstance["origin"] };
    }
  }
  return { state: { ...after, run }, times: n };
}

// ---------------------------------------------------------------------------
// A fight that could go either way

/** One step of a foe's size, and how many steps smaller a foe is guessed to be for each act he is ahead, before a fight said so. */
const STEP = 1.12, AHEAD = 4;
/** The score of a fight that could go either way: won, and most of the health gone. */
const EVEN = 0.25;
/** The furthest a foe is made smaller or bigger, in steps: a tenth, and four times. */
const LEAST = -20, MOST = 12;

/** How big the foes of each act and rank have to be for this run's deck to just match them, as the run's trials find it out. */
export class Sizes {
  private readonly known = new Map<string, { readonly at: number; readonly n: number }>();
  /** In steps: 0 is as the game has them. */
  of(foe: Foe, now: ActNo): number {
    return Math.round(this.at(foe, now).at);
  }
  /** A fight at that size came to `score`. */
  learn(foe: Foe, now: ActNo, score: number): void {
    const { at, n } = this.at(foe, now);
    this.known.set(`${foe.act} ${foe.tier}`, { at: Math.max(LEAST, Math.min(MOST, at + (score - EVEN) * Math.max(1.5, 6 / (1 + n / 2)))), n: n + 1 });
  }
  private at(foe: Foe, now: ActNo): { readonly at: number; readonly n: number } {
    return this.known.get(`${foe.act} ${foe.tier}`) ?? { at: -AHEAD * (foe.act - now), n: 0 };
  }
}

/** Where in its act a fight of each rank stands: a boss at its end. */
export const PART: Readonly<Record<Tier, number>> = { normal: 0.5, elite: 0.5, boss: 1 };
export const steps = (size: number): Bigger => ({ health: STEP ** size, blows: STEP ** size });

/** Where these fights are fought: each deck grown until then, and the foe made as big as is asked. */
export class Ring {
  readonly game: Game;
  private readonly faces: Faces;
  private readonly o: BotOptions;
  private readonly numbers: Parameters<typeof t2Pilot>[2];
  private readonly sized = new Map<string, { readonly game: Game; readonly pilot: Pilot; readonly counted: Counted }>();

  constructor(game: Game, faces: Faces, o: BotOptions, pilot: Parameters<typeof t2Pilot>[2]) {
    this.game = game;
    this.faces = faces;
    this.o = o;
    this.numbers = pilot;
  }

  /** The work of its fights so far, in search steps. */
  get work(): number {
    let n = 0;
    for (const { counted } of this.sized.values()) n += counted.work;
    return n;
  }

  /** What the run's deck goes through before a fight `part` of the way through the act `acts` after this one. */
  growth(run: RunState, acts: number, part: number): Growth { return growthTo(this.game, run, paceOf(this.game, run.difficulty, this.o), acts, part); }

  /** The `k`th fight of each deck in `trial`, all of them grown and dealt alike by `key`. */
  fight(decks: readonly GameState[], trial: Trial, key: number, k: number): readonly TrialResult[] {
    const { game, pilot } = this.at(trial.bigger ?? steps(0)), its = trialsOf(game, { act: decks[0]!.run.act, key, trials: [] }, pilot, { cache: null });
    return decks.map((deck) => runTrials(its, trial.grows === undefined ? deck : grown(this.game, this.faces, deck, trial.grows, key), null, k, [trial])[0]!);
  }

  /** The game with its foes so much bigger, and who plays it. */
  private at(by: Bigger): { readonly game: Game; readonly pilot: Pilot; readonly counted: Counted } {
    const id = `${by.health} ${by.blows}`;
    let its = this.sized.get(id);
    if (its === undefined) {
      const game = madeBigger(this.game, by), { key, bot } = t2Pilot(game, this.o, this.numbers), counted = new Counted(bot);
      this.sized.set(id, (its = { game, pilot: { key, bot: counted }, counted }));
    }
    return its;
  }
}

// ---------------------------------------------------------------------------
// The contest

export type WorthNumbers = {
  /** Who plays the fights. */
  readonly pilot: Parameters<typeof t2Pilot>[2];
  /** The rounds before any answer is put out. */
  readonly least: number;
  /** An answer this many standard errors behind the best one fights no more. */
  readonly behind: number;
  /** How many bouts what was guessed of an answer beforehand counts for. At ten rewards of Delve! four tenths of what 24 bouts said was true, which makes it 30. */
  readonly guess: number;
  /** So much of what an earlier question said of the same change still holds at the next one, for the deck is another by then. */
  readonly holds: number;
  /** How much a fight is wanted, by the foe's rank and by the acts he is ahead; the last number holds for all after it. */
  readonly tiers: Readonly<Record<Tier, number>>;
  readonly acts: readonly number[];
};

export const WORTH: WorthNumbers = {
  pilot: { beam: 4, maxNodes: 40, chanceSamples: 0, probes: false, habitSamples: 1, maxSteps: 2000 },
  least: 3,
  behind: 1.5,
  guess: 30,
  holds: 0.7,
  tiers: { normal: 0, elite: 1, boss: 2 },
  acts: [1, 1, 0.7],
};

/**
 * An answer in the contest: what it changes, by a name that is the same at every question; the run after it; what it is
 * guessed to be worth, and what it pays beside its fights, both as a share of full health a fight.
 */
export type Rival = { readonly name: string; readonly after: GameState; readonly guess: number; readonly pays: number };
export type Question = { readonly most: number; readonly times: number };
/**
 * What the contest says of it: its worth, a share of full health a fight over the deck as it stands, and its bouts, each against that deck.
 * `played`: how often a fight the card it brings was played, null where it brings none new to the deck or the game's cards are not played one by one.
 */
export type Said<R extends Rival> = { readonly rival: R; readonly worth: number; readonly bouts: readonly number[]; readonly played: number | null };

/** The variance of the difference between two decks in one bout: at a reward they lay 0.6 of full health apart from bout to bout. */
const LUCK = 0.36;
/** Bouts against the deck as it stands: the sum of what they said of a change, and how many bouts of the change made once they are worth. */
type Known = { readonly sum: number; readonly n: number };
type Entry<R> = { readonly rival: R; readonly state: GameState; readonly times: number; readonly was: Known; sum: number; n: number; readonly bouts: number[]; readonly brings: CardId | null; plays: number | null };

export class Contest {
  private readonly game: Game;
  private readonly ring: Ring;
  private readonly n: WorthNumbers;
  private sizes = new Sizes();
  /** What the questions so far said of each change. */
  private said = new Map<string, Known>();
  /** How many rounds the game broke off by a fault of its own. */
  broken = 0;

  constructor(game: Game, faces: Faces, o: BotOptions, n: WorthNumbers = WORTH) {
    this.game = game;
    this.ring = new Ring(game, faces, o, n.pilot);
    this.n = n;
  }

  /** The work of its fights so far, in search steps. */
  get work(): number { return this.ring.work; }

  reset(): void {
    this.sizes = new Sizes();
    this.said = new Map();
    this.broken = 0;
  }

  /**
   * What the answers on `state` are worth, the best first. Each fights beside the deck as it stands until it is plainly
   * behind; all of it ends when one answer is left, or after `most` fights. `times`: a change is made so often over, where the deck lets it.
   */
  fight<R extends Rival>(state: GameState, rivals: readonly R[], key: number, { most, times }: Question): readonly Said<R>[] {
    const { n } = this, { run } = state, now = run.act, over = actIsOver(this.game, run), stays = between(this.game, state, state);
    const foes = foesAhead(this.game, run).filter((f) => this.wanted(f, now) > 0 && !(over && f.act === now));
    const had = new Set(kept(run).map((c) => c.card));
    const its = rivals.map((rival): Entry<R> => ({ rival, ...again(between(this.game, rival.after, state), run, times), was: this.said.get(rival.name) ?? { sum: 0, n: 0 }, sum: 0, n: 0, bouts: [], brings: kept(rival.after.run).find((c) => !had.has(c.card))?.card ?? null, plays: null }));
    // An answer that leaves the deck as it is needs no fight: it is worth what it pays.
    const same = new Set(its.filter((e) => standOf(e.state) === standOf(stays)));
    const count = (e: Entry<R>): number => e.n + e.was.n + n.guess;
    const worth = (e: Entry<R>): number => e.rival.pays + (same.has(e) ? 0 : (e.sum + e.was.sum + n.guess * e.rival.guess) / count(e));
    const unsure = (e: Entry<R>): number => (same.has(e) ? 0 : LUCK / count(e));
    const best = (of: readonly Entry<R>[]): Entry<R>[] => [...of].sort((a, b) => worth(b) - worth(a));
    const used = new Map<string, number>();
    let left = best(its);
    for (let k = 0, fights = 0; foes.length > 0 && left.length > 1; k++) {
      const fighting = left.filter((e) => !same.has(e));
      fights += 1 + fighting.length;
      if (fights > most || fighting.length === 0) break;
      const got = this.round(state, [stays, ...fighting.map((e) => e.state)], this.next(foes, used, now, mix(key, k)), mix(key, k), k);
      // A round the game itself broke off, by a fault of its own, says nothing of anybody.
      if (got === null) continue;
      for (const [i, e] of fighting.entries()) {
        const bout = scoreOf(got[i + 1]!) - scoreOf(got[0]!), { plays } = got[i + 1]!;
        if (e.brings !== null && Object.keys(plays).length > 0) e.plays = (e.plays ?? 0) + (plays[e.brings] ?? 0);
        e.bouts.push(bout);
        e.sum += bout * e.times;
        e.n += e.times ** 2;
      }
      if (k + 1 < n.least) continue;
      left = best(left);
      const lead = left[0]!;
      // Two that fought beside the same deck share its luck: half of what is unsure in each.
      left = left.filter((e) => e === lead || worth(lead) - worth(e) <= n.behind * Math.sqrt((unsure(lead) + unsure(e)) / (same.has(lead) || same.has(e) ? 1 : 2)));
    }
    for (const e of its) if (e.n > 0) this.said.set(e.rival.name, { sum: n.holds * (e.was.sum + e.sum), n: n.holds * (e.was.n + e.n) });
    return [...best(left), ...best(its.filter((e) => !left.includes(e)))].map((e) => ({ rival: e.rival, worth: worth(e), bouts: e.bouts, played: e.plays === null ? null : e.plays / e.bouts.length }));
  }

  private wanted(f: Foe, now: ActNo): number {
    return this.n.tiers[f.tier] * this.n.acts[Math.min(f.act - now, this.n.acts.length - 1)]!;
  }

  /** The kinds of foe by turns, each as often as it is wanted; which of its kind, by `key`. */
  private next(foes: readonly Foe[], used: Map<string, number>, now: ActNo, key: number): Foe {
    const kinds = new Map<string, Foe[]>();
    for (const f of foes) kinds.set(`${f.act} ${f.tier}`, [...(kinds.get(`${f.act} ${f.tier}`) ?? []), f]);
    const [kind, its] = [...kinds].reduce((a, b) => (this.wanted(b[1][0]!, now) / (1 + (used.get(b[0]) ?? 0)) > this.wanted(a[1][0]!, now) / (1 + (used.get(a[0]) ?? 0)) ? b : a));
    used.set(kind, (used.get(kind) ?? 0) + 1);
    return its[Math.floor(unit(mix(key, FOE)) * its.length)]!;
  }

  /** One fight of each deck; the first is the deck as it stands, and the foe is sized by it. */
  private round({ run }: GameState, decks: readonly GameState[], foe: Foe, key: number, k: number): readonly TrialResult[] | null {
    try {
      const got = this.ring.fight(decks, { role: "ready", caseId: foe.case, bigger: steps(this.sizes.of(foe, run.act)), grows: this.ring.growth(run, foe.act - run.act, PART[foe.tier]) }, key, k);
      this.sizes.learn(foe, run.act, scoreOf(got[0]!));
      return got;
    } catch {
      this.broken++;
      return null;
    }
  }
}
const FOE = mixString("worth/foe");
