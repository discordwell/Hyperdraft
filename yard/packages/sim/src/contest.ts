// Several decks fight the same fights, and the ones plainly behind drop out: how deck-trials.ts answers every question.
//
// In a round every deck still in it meets the same foe on the same rolls and shuffles (`dealtAs`), played by a quick pilot.
// The foes, the score of a fight and what is luck in it are trial-draft.ts's.
//
// A kit file (kit.ts).

import type { ActNo, CardId, CardOrigin, CardUid, Game, GameState, RunState } from "@yard/core";
import type { BotOptions } from "../src/bots.ts";
import { mix, mixString, unit } from "../src/model.ts";
import type { Pilot } from "../src/trials.ts";
import { runTrials, t2Pilot, trialsOf } from "../src/trials.ts";
import { atHome } from "./lineup.ts";
import type { Foe, Tier, TrialDraftNumbers } from "./trial-draft.ts";
import { Counted, Hardness, Luck, scoreOf, tells } from "./trial-draft.ts";

/** One round: the foe, how many cards more the deck holds by then, and `k`, which names its rolls. */
export type Round = { readonly foe: Foe; readonly more: number; readonly k: number };

/**
 * A deck in the contest: how it stands in a round, and what it is worth beside its fights. `change`: how it differs from
 * the first of the contest, where that says what its cards are worth by themselves. `behind`: this one drops out so many
 * standard errors behind, whatever holds for the others.
 */
export type Rival = { readonly name: string; readonly stands: (r: Round) => GameState; readonly pays: number; readonly change?: (r: Round) => Change; readonly behind?: number; readonly scores: number[] };

export const mean = (xs: readonly number[]): number => xs.reduce((a, x) => a + x, 0) / xs.length;

/** `a` less `b`, round for round over the rounds both fought. */
export const less = (a: Rival, b: Rival): number[] => a.scores.slice(0, Math.min(a.scores.length, b.scores.length)).map((x, i) => x - b.scores[i]!);

/** What a deck has more of than another, and what it has less of, by kind of card: one card in for another is one more of the one and one less of the other. */
export type Change = ReadonlyMap<string, number>;

/** A kind of card: its id and how good it has been made. */
export const kindOf = (state: GameState, card: CardUid): string => `${state.run.deck[card]!.card}+${state.run.deck[card]!.tier}`;

export function changeOf(game: Game, state: GameState, first: GameState): Change {
  const out = new Map<string, number>();
  for (const [s, by] of [[state, 1], [first, -1]] as const) for (const c of downOf(game, s.run)) out.set(kindOf(s, c), (out.get(kindOf(s, c)) ?? 0) + by);
  return new Map([...out].filter(([, n]) => n !== 0));
}

/**
 * What the run's trials say of a card of each kind: its worth in a fight beside an average card of the deck, a mean and how
 * unsure it is (a variance).
 */
export class Worths {
  private readonly known = new Map<string, { readonly mean: number; readonly unsure: number }>();
  private readonly before: number;
  /** `spread`: how far cards lie apart before any trial, a standard deviation. */
  constructor(spread: number) {
    this.before = spread ** 2;
  }

  of(kind: string): { readonly mean: number; readonly unsure: number } {
    return this.known.get(kind) ?? { mean: 0, unsure: this.before };
  }

  /** A deck so changed was worth `d` more, give or take `se`: what was not foreseen is shared out by how unsure each kind was. */
  learn(change: Change, d: number, se: number): void {
    const parts = [...change].map(([kind, by]) => ({ kind, by, ...this.of(kind) }));
    const all = parts.reduce((n, p) => n + p.by ** 2 * p.unsure, se ** 2);
    const news = d - parts.reduce((n, p) => n + p.by * p.mean, 0);
    for (const p of parts) this.known.set(p.kind, { mean: p.mean + ((p.by * p.unsure) / all) * news, unsure: p.unsure * (1 - (p.by ** 2 * p.unsure) / all) });
  }

  /** All is less sure by `part` of what it was before any trial: a fight on the deck is another, an act on so are the foes. */
  age(part: number): void {
    for (const [k, w] of this.known) this.known.set(k, { mean: w.mean, unsure: Math.min(this.before, w.unsure + part * this.before) });
  }

  /** Whether no trial has said anything of it since it was last wholly unsure. */
  unknown(kind: string): boolean {
    return this.of(kind).unsure > 0.95 * this.before;
  }
}

/** The best mean; of equals the first. */
export const leader = <R extends Rival>(rs: readonly R[]): R => rs.reduce((a, r) => (mean(r.scores) > mean(a.scores) ? r : a));

/** The run's own cards that fight, by their numbers. */
export function downOf(game: Game, run: RunState): CardUid[] {
  const home = atHome(game, run);
  return Object.values(run.deck).filter((c) => c.lifetime === "run" && !home.has(c.uid)).map((c) => c.uid).sort((a, b) => a - b);
}

/**
 * `state` with each card's place in every shuffle told by where it stands beside the deck of `first`, and not by what it
 * is: a card that is not in that deck lies where the one lies that it came in for. So two decks that differ in one card are
 * dealt alike but for that card, and a card by another name is dealt alike. (Core rolls a card's place by its `origin`,
 * which has the card's id in it.)
 */
export function dealtAs(game: Game, state: GameState, first: GameState): GameState {
  const was = downOf(game, first.run);
  const is = new Set(downOf(game, state.run));
  const gone = was.filter((c) => !is.has(c));
  const came = [...is].filter((c) => !was.includes(c));
  const deck = Object.fromEntries(
    Object.entries(state.run.deck).map(([uid, c]) => {
      const at = came.indexOf(c.uid);
      const place = !is.has(c.uid) ? `home/${uid}` : at < 0 ? uid : at < gone.length ? `${gone[at]}` : `new/${at - gone.length}`;
      return [uid, c.lifetime === "run" ? { ...c, origin: `trial/${place}` as CardOrigin } : c];
    }),
  );
  return { ...state, run: { ...state.run, deck } };
}

export type Terms = {
  /** The rolls' key, and the number of the first round's. */
  readonly key: number;
  readonly from: number;
  readonly now: ActNo;
  readonly foes: readonly Foe[];
  readonly least: number;
  readonly most: number;
  /** The work it may take past its least, in search steps. */
  readonly work: number;
  /** Whether the decks still in it say enough, asked after each round from the least on. */
  readonly enough?: (left: readonly Rival[]) => boolean;
} & Pick<TrialDraftNumbers, "weigh" | "more" | "behind">;

/** What a contest came to: the decks still in it, the rounds that counted, and all it took. */
export type Fought<R extends Rival> = { readonly left: readonly R[]; readonly rounds: readonly Round[]; readonly fights: number; readonly work: number };

export class Contests {
  /** The pilot's plays of each card by its id, and the copies of it in the decks it played. */
  private readonly played = new Map<CardId, { plays: number; copies: number }>();
  private readonly game: Game;
  private readonly pilot: Pilot;
  private readonly counted: Counted;
  private hardness = new Hardness();
  private luck = new Luck();

  constructor(game: Game, o: BotOptions, numbers: TrialDraftNumbers["pilot"]) {
    this.game = game;
    const p = t2Pilot(game, o, numbers);
    this.counted = new Counted(p.bot);
    this.pilot = { key: p.key, bot: this.counted };
  }

  reset(): void {
    this.played.clear();
    this.hardness = new Hardness();
    this.luck = new Luck();
  }

  /** How far `a` is ahead of `b`, and the standard error of that. */
  ahead(a: Rival, b: Rival): { readonly mean: number; readonly se: number } {
    return this.luck.of(less(a, b));
  }

  /** How often a fight's pilot plays a card of this id, for each copy in the deck; 1 before it had any. */
  playsOf(card: CardId): number {
    const p = this.played.get(card);
    return p === undefined ? 1 : p.plays / p.copies;
  }

  /** Fights on until one deck is left, the most rounds are fought or the work is spent; no round where there is no foe. */
  fight<R extends Rival>(rivals: readonly R[], t: Terms): Fought<R> {
    const begun = this.counted.work;
    const used = new Map<Foe, number>();
    const rounds: Round[] = [];
    let left = [...rivals];
    let fights = 0;
    for (let i = 0; t.foes.length > 0 && left.length > 1 && i < t.most && (i < t.least || this.counted.work - begun < t.work); i++) {
      const foe = this.nextFoe(used, t);
      used.set(foe, (used.get(foe) ?? 0) + 1);
      const round: Round = { foe, more: t.more[foe.act - t.now] ?? 0, k: t.from + i };
      const scores = left.map((r) => this.one(r, round, t.key));
      fights += left.length;
      // A fight the game itself broke off, by a fault of its own, says nothing of a deck: the round counts for none.
      if (scores.some((x) => x === null)) continue;
      rounds.push(round);
      left.forEach((r, j) => {
        this.hardness.add(foe, scores[j]!);
        r.scores.push(scores[j]! + r.pays);
      });
      if (rounds.length < t.least) continue;
      const lead = leader(left);
      left = left.filter((r) => {
        if (r === lead) return true;
        const d = this.ahead(lead, r);
        return d.mean < (r.behind ?? t.behind) * d.se;
      });
      if (t.enough?.(left) === true) break;
    }
    if (rounds.length > 0) for (const r of rivals.slice(1)) this.luck.add(less(r, rivals[0]!));
    return { left, rounds, fights, work: this.counted.work - begun };
  }

  private one(rival: Rival, round: Round, key: number): number | null {
    try {
      const state = rival.stands(round);
      const [r] = runTrials(trialsOf(this.game, { act: round.foe.act, key, trials: [] }, this.pilot, { cache: null }), state, null, round.k, [{ role: "ready", caseId: round.foe.case }]);
      const cards = downOf(this.game, state.run).map((c) => state.run.deck[c]!.card);
      for (const card of new Set(cards)) {
        const p = this.played.get(card) ?? { plays: 0, copies: 0 };
        this.played.set(card, { plays: p.plays + (r!.plays[card] ?? 0), copies: p.copies + cards.filter((c) => c === card).length });
      }
      return scoreOf(r!);
    } catch {
      return null;
    }
  }

  /** The foe of the next round: the one whose fight tells most, each round it was fought making it less wanted. */
  private nextFoe(used: ReadonlyMap<Foe, number>, t: Terms): Foe {
    let best: { readonly foe: Foe; readonly want: number } | null = null;
    for (const foe of t.foes) {
      const want = (tells(this.hardness.of(foe, t.now)) * t.weigh[foe.tier as Tier]) / (1 + (used.get(foe) ?? 0)) + 1e-3 * unit(mix(t.key, mixString(foe.case)));
      if (best === null || want > best.want) best = { foe, want };
    }
    return best!.foe;
  }
}
