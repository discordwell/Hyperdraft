// Whether a measure's player is the cause of what the measure read (ledger LN86, LN90; yard/notes/delve-why/WHY.md ask
// 1's check). A measure's arm is played again by a wider player, the same player searching wider (several times the
// beam and the node cap), paired by seed. Two readings come of it:
//
// - Turn by turn, on the arm's own play: at each turn the arm's player searched, the wider player searches the same
//   public sample, scored by the same leaf. A turn is beaten when the wider search's best is more than `margin` above
//   the play made. A player that misses a play a wider search finds on that leaf misses it for want of width, not for a
//   wrong leaf. A turn whose wider best stops at a draw is not judged: it is valued on a few samples, and the best of
//   more such plans is the luckiest (the first game: such turns were most of the worst).
// - The headline: the arm's own number (runs won, a fight's value) played by both, paired by seed, with its interval.
//
// The reading fails ("player") when more than `turnShare` of the turns read are beaten, or when the headline moves
// with an interval that excludes 0. Either way the arm's number is the player's as much as the game's, and is not
// trusted until the player is mended (LN90).

import type { CardUid, Game, GameState, Observation } from "@yard/core";
import { defOf, payloadsOf } from "@yard/core";
import type { Bot, Decision, SearchBot } from "./bots.ts";
import type { PublicModel } from "./model.ts";
import { applyInPlace, mix, simOf } from "./model.ts";
import { canMake, isMove, listsMoves, moveWords } from "./moves.ts";
import type { BotSpec } from "./task.ts";
import type { Plan, T2Params } from "./turn-search.ts";
import { T2_DEFAULTS, decisionCounter, resolvePending, searchTurn } from "./turn-search.ts";

/** The lines a reading is judged by. */
export type PlayerCauseLimits = {
  /** HP by which the wider search's best must beat the play made for the turn to count as beaten. */
  readonly margin: number;
  /** The share of turns read that may be beaten. */
  readonly turnShare: number;
  /** How many times the arm's player's beam and node cap the wider player searches. */
  readonly width: number;
  /** One turn in this many is read again (1: every turn), chosen by the public state. */
  readonly every?: number;
};

/** WHY.md ask 1: more than 1 HP in more than 2% of turns, at five times the beam. */
export const PLAYER_CAUSE_LIMITS: PlayerCauseLimits = { margin: 1, turnShare: 0.02, width: 5 };

/** One beaten turn: where it was, what the arm's player ended the turn on, and what the wider search found. */
export type TurnGap = {
  /** The run's seed; in an arm of fights, the fight's place in the arm. */
  readonly seed: number;
  /** The fight in the run (or the lab's fight), from 0. */
  readonly fight: number;
  readonly turn: number;
  /** The wider search's best less the play made, in HP at the leaf. */
  readonly gain: number;
  /** The plan each made, as the screen names it: its plays, then how it ended the turn. */
  readonly made: string;
  readonly wider: string;
};

/** The turn-by-turn reading. */
export type TurnsRead = {
  /** Turns the arm's player searched, each read again by the wider player. */
  readonly read: number;
  /** Turns the wider search beat by more than the margin. */
  readonly beaten: number;
  /** beaten / read; 0 when none were read. */
  readonly share: number;
  /** The mean gain over the beaten turns, in HP. */
  readonly meanGain: number;
  /** Turns not judged: the wider search's best stops at a draw, valued on samples (WatchRead.chance). */
  readonly chance: number;
  /** The largest gains, at most ten, largest first. */
  readonly worst: readonly TurnGap[];
};

/** The headline, both ways, paired by seed. */
export type HeadlineRead = {
  /** What the number is, in words: "runs won", "a fight's value". */
  readonly name: string;
  /** Pairs read. */
  readonly n: number;
  readonly base: number;
  readonly wider: number;
  /** wider less base, its 95% interval. */
  readonly diff: number;
  readonly lo: number;
  readonly hi: number;
  /** Pairs the wider player did better in, and worse in. */
  readonly gained: number;
  readonly lost: number;
  /** Runs each arm stalled (sim harness.ts endAtCap), counted apart from wins and losses; absent for fights. */
  readonly stalled?: { readonly base: number; readonly wider: number };
};

/**
 * "trusted": neither reading fails. "player": a reading fails, and `reasons` says which in words. "blind": the arm's
 * player does not search a turn (a random player, a run policy alone), so no turn could be read. "open": read on a
 * budget (discover's cause.ts), no reading fails on the runs it rests on and one is not settled there: said, never a
 * fault.
 */
export type PlayerCauseVerdict = "trusted" | "player" | "blind" | "open";

/** The reading's result: what a check binds and a measure prints beside its own number. */
export type PlayerCause = {
  readonly tool: "player-cause";
  readonly game: string;
  /** The arm read, in words: "the starter on Hard, dev seeds 0 to 199". */
  readonly arm: string;
  readonly player: BotSpec;
  readonly wider: BotSpec;
  readonly limits: PlayerCauseLimits;
  readonly turns: TurnsRead;
  readonly headline: HeadlineRead;
  /**
   * The run policy read (harness unit HY-b; ask last-train T5-cause-run-policy): where the player wins fewer runs than a
   * measure is read on, the same player taking the first card of every reward, on the same seeds. A wider fight search
   * cannot see a run policy that takes no card. Absent where the player wins enough, or in a reading before 2026-12-14.
   */
  readonly drafts?: DraftsRead;
  readonly verdict: PlayerCauseVerdict;
  readonly reasons: readonly string[];
};

/** The drafting arm's reading: who played it, runs won against the player's, and the cards each took of those offered. */
export type DraftsRead = {
  readonly spec: BotSpec;
  readonly headline: HeadlineRead;
  readonly took: { readonly player: { readonly taken: number; readonly offered: number }; readonly drafts: { readonly taken: number; readonly offered: number } };
};

/** Runs won under which the run policy is read too: `measure.least-wins` (harness targets.ts), the measures' own floor. */
export const DRAFTS_BELOW = 5;

// ---------------------------------------------------------------------------
// The wider player, and the arm's player watched by it

/** The player searching `width` times as wide: its beam, node cap and steps a decision, in the play tree and in the payload growth. */
export function widerSpec(spec: BotSpec, width: number): BotSpec {
  const t2 = { ...T2_DEFAULTS, ...spec.t2 };
  const { watch: _, ...own } = spec;
  return { ...own, t2: { ...spec.t2, beam: t2.beam * width, maxNodes: t2.maxNodes * width, ...(t2.maxSteps === undefined ? {} : { maxSteps: t2.maxSteps * width }) } };
}

/** A beaten turn as the watching bot keeps it; the runner adds the run's seed. */
export type WatchedGap = Omit<TurnGap, "seed">;

/**
 * What a watched player's run read: turns searched and read again, the beaten ones, and the turns not judged because the
 * wider search's best stops at a draw (`chance`): a plan cut at a chance play is valued on a few samples, and the best
 * of many such plans is the luckiest, so the wider search would beat the play made by its sampling alone.
 */
export type WatchRead = { readonly read: number; readonly beaten: readonly WatchedGap[]; readonly chance?: number };

/** How a plan is named in a reading: its moves in their words (moves.ts), then the turn's end as the screen names it. */
export function planWords(game: Game, sample: GameState, plan: Plan): string {
  const card = (uid: CardUid) => sample.run.deck[uid] === undefined ? `#${uid}` : defOf(game, sample.run, uid).name;
  // A module names a move by what stands as it is made (a follower an earlier move called), so the line is played along.
  const es = simOf(game, sample);
  const along = listsMoves(game);
  const plays = plan.plays.map((a) => {
    if (!isMove(a)) return a.t;
    const said = moveWords(es, a);
    if (along && canMake(es, a)) {
      applyInPlace(es, a);
      resolvePending(es, { steps: 0 });
    }
    return said;
  });
  const end = plan.end === null ? (plan.chance ? "a draw" : "the fight's end") : payloadsOf(game).name(plan.end, card);
  return [...plays, end].join(", then ");
}

/**
 * The arm's player, with each turn it searched read again by the wider search on the same public sample (model.ts
 * `sample(0)`, the one it searched). Its decisions are the arm's player's own: the watch changes no play.
 */
export class WatchedBot implements Bot {
  readonly name: string;
  private read = 0;
  private chance = 0;
  private beaten: WatchedGap[] = [];
  private fight = -1;
  private last: { readonly caseId: string; readonly turn: number } | null = null;
  private readonly game: Game;
  private readonly inner: Bot & Pick<SearchBot, "last">;
  private readonly wider: T2Params;
  private readonly margin: number;
  private readonly every: number;
  /** `inner`: a player whose fights are a SearchBot's (T2, G1, or P4, whose `last` is its fights' search). */
  constructor(game: Game, inner: Bot & Pick<SearchBot, "last">, wider: T2Params, margin: number, every = 1) {
    this.game = game;
    this.inner = inner;
    this.wider = wider;
    this.margin = margin;
    this.every = Math.max(1, Math.floor(every));
    this.name = inner.name;
  }

  reset(): void {
    this.inner.reset();
    this.read = 0;
    this.chance = 0;
    this.beaten = [];
    this.fight = -1;
    this.last = null;
  }

  /** What the run so far read. */
  watch(): WatchRead {
    return { read: this.read, beaten: [...this.beaten], chance: this.chance };
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const d = this.inner.decide(obs, model);
    if (obs.screen.view !== "encounter") {
      this.last = null;
      return d;
    }
    const sample = model.sample(0);
    if (sample.screen.screen !== "encounter") return d;
    const enc = sample.screen.enc;
    if (this.last === null || this.last.caseId !== enc.caseId || enc.turn < this.last.turn) this.fight++;
    this.last = { caseId: enc.caseId, turn: enc.turn };
    const made = this.inner.last;
    if (d.search === null || !d.search.turnStart || made === null) return d;
    if (this.every > 1 && mix(model.key, 0x5eed) % this.every !== 0) return d;
    const best = searchTurn(this.game, sample, this.wider, decisionCounter(this.wider)).plans[0]!;
    if (best.chance) {
      this.chance++;
      return d;
    }
    this.read++;
    const gain = best.value - made.plan.value;
    if (gain > this.margin) this.beaten.push({ fight: this.fight, turn: enc.turn, gain: Math.round(gain * 100) / 100, made: planWords(this.game, made.sample, made.plan), wider: planWords(this.game, sample, best) });
    return d;
  }
}

// ---------------------------------------------------------------------------
// The judgement, a pure function of the readings

/** The paired headline: wider less base, seed by seed, with a 95% interval (normal, as the routes measure's). */
export function pairedHeadline(name: string, base: readonly number[], wider: readonly number[]): HeadlineRead {
  if (base.length !== wider.length) throw new Error(`the headline's arms differ in length: ${base.length} and ${wider.length}`);
  const n = base.length;
  const d = base.map((b, i) => wider[i]! - b);
  const mean = (xs: readonly number[]) => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
  const diff = mean(d);
  const sd = n < 2 ? 0 : Math.sqrt(d.reduce((a, x) => a + (x - diff) ** 2, 0) / (n - 1));
  const half = n < 2 ? 0 : (1.96 * sd) / Math.sqrt(n);
  return { name, n, base: mean(base), wider: mean(wider), diff, lo: diff - half, hi: diff + half, gained: d.filter((x) => x > 0).length, lost: d.filter((x) => x < 0).length };
}

/** The turn-by-turn reading from each run's watch, the worst ten kept. */
export function turnsRead(runs: readonly { readonly seed: number; readonly watch?: WatchRead | undefined }[]): TurnsRead {
  let read = 0;
  let chance = 0;
  const all: TurnGap[] = [];
  for (const r of runs) {
    if (r.watch === undefined) continue;
    read += r.watch.read;
    chance += r.watch.chance ?? 0;
    for (const g of r.watch.beaten) all.push({ seed: r.seed, ...g });
  }
  all.sort((a, b) => b.gain - a.gain || a.seed - b.seed);
  const meanGain = all.length === 0 ? 0 : all.reduce((a, g) => a + g.gain, 0) / all.length;
  return { read, beaten: all.length, share: read === 0 ? 0 : all.length / read, meanGain: Math.round(meanGain * 100) / 100, chance, worst: all.slice(0, 10) };
}

/**
 * How far a reading's sample went, where it is read on a budget (discover's cause.ts): its runs of the full sample's, and
 * where its interval lies against its line. On the full sample a reading is judged as it always was; on fewer runs it
 * fails only where its interval says so.
 */
export type CauseSample = { readonly runs: number; readonly of: number; readonly full: boolean; readonly settled: "above" | "below" | "open" };

const pct = (x: number) => `${(100 * x).toFixed(1)}%`;
const signed = (x: number, digits = 3) => `${x >= 0 ? "+" : ""}${x.toFixed(digits)}`;

/** The verdict and its reasons, from the two readings and the lines. */
export function judgePlayerCause(turns: TurnsRead, headline: HeadlineRead, limits: PlayerCauseLimits = PLAYER_CAUSE_LIMITS, drafts: DraftsRead | null = null, sample?: { readonly base: CauseSample; readonly wider: CauseSample; readonly drafts?: CauseSample }): { verdict: PlayerCauseVerdict; reasons: string[] } {
  if (turns.read === 0) return { verdict: "blind", reasons: ["the arm's player searched no turn, so no turn could be read again by a wider search"] };
  const reasons: string[] = [];
  // On fewer runs than the full sample a reading fails only where its interval settles it (harness unit ID).
  const part = (s: CauseSample | undefined): s is CauseSample => s !== undefined && !s.full;
  const turnsFail = part(sample?.base) ? sample.base.settled === "above" : turns.share > limits.turnShare;
  const moves = headline.n > 1 && (headline.lo > 0 || headline.hi < 0) && (!part(sample?.wider) || sample.wider.settled !== "open");
  if (turnsFail)
    reasons.push(
      `a search ${limits.width} times as wide, scored by the same leaf, beat the play made by more than ${limits.margin} HP in ${turns.beaten} of ${turns.read} turns (${pct(turns.share)}, over the line of ${pct(limits.turnShare)}), by ${turns.meanGain} HP on average`,
    );
  if (moves)
    reasons.push(
      `${headline.name} moves from ${headline.base.toFixed(3)} to ${headline.wider.toFixed(3)} with the wider player, ${signed(headline.diff)} [${signed(headline.lo)}, ${signed(headline.hi)}] (${headline.gained} pairs gained, ${headline.lost} lost)`,
    );
  if (drafts !== null) {
    const d = drafts.headline;
    const took = (t: { readonly taken: number; readonly offered: number }) => `${t.taken} of the ${t.offered} cards offered`;
    if (d.n > 1 && d.lo > 0 && (!part(sample?.drafts) || sample.drafts.settled === "above"))
      reasons.push(
        `the run policy: the same player taking the first card of every reward wins ${d.name} ${d.wider.toFixed(3)} against ${d.base.toFixed(3)}, ${signed(d.diff)} [${signed(d.lo)}, ${signed(d.hi)}] (the player took ${took(drafts.took.player)}, the drafting arm ${took(drafts.took.drafts)})`,
      );
    // Nobody wins in any arm: on the full sample no arm tells; on fewer runs, more may (below: not settled).
    else if (reasons.length === 0 && d.base === 0 && d.wider === 0 && headline.name === "runs won" && headline.wider === 0 && !part(sample?.wider) && !part(sample?.drafts))
      return {
        verdict: "blind",
        reasons: [`neither the player, one ${limits.width} times as wide, nor one that takes the first card of every reward wins a run (the player took ${took(drafts.took.player)}): no arm here tells whether the player is the cause`],
      };
  }
  if (reasons.length > 0) return { verdict: "player", reasons };
  // A reading on fewer runs than its full sample that is not settled there: said, faulted nowhere.
  const open = (["base", "wider", "drafts"] as const).flatMap((k) => {
    const s = sample?.[k];
    return part(s) && s.settled === "open" ? [`${k === "base" ? "the turns beaten" : k === "wider" ? headline.name : "the run policy's runs won"} on ${s.runs} of ${s.of} runs`] : [];
  });
  if (open.length > 0) return { verdict: "open", reasons: [`not settled on the runs read, so faulted nowhere: ${open.join("; ")}`] };
  return { verdict: "trusted", reasons };
}
