// TRYING A CHOICE (BRIEF 5.172, 2026-12-25): the deck as each answer would leave it, a card taken, bought, made better or
// put out, played against what is still to come. Every answer fights the same fights with the same luck, one after the
// other, and none is fought longer than it takes to tell: whoever is plainly behind stops, and where two come to the same
// it says so. For a program and for a language model alike.
//
// It knows what the page and the wiki tell: the deck, and who can still come (trials.ts `trialSet`). Which of them this
// seed holds it never reads. A fight begins at full health, so what a rest gives is not in it.

import type { Action, CardId, Game, GameState } from "@yard/core";
import { legalActions, step } from "@yard/core";
import { defaultsFor } from "./bots.ts";
import { publicModel } from "./model.ts";
import type { Trial, TrialResult } from "./trials.ts";
import type { T2Params } from "./turn-search.ts";
import { runTrials, t2Pilot, trialScore, trialSet, trialsOf } from "./trials.ts";

export type Weighing = {
  /** Fights every answer has, and the most any gets. */
  readonly least: number;
  readonly most: number;
  /** An answer so many standard errors behind the best one is out. It is asked again and again, so two would let luck decide. */
  readonly behind: number;
  /** Two answers whose fights lie no further apart than this, a share of full health, come to the same. */
  readonly close: number;
};
export const WEIGHING: Weighing = { least: 12, most: 72, behind: 2.6, close: 0.02 };

/** `best`: the one the others are held against. `same`: as good, and that is certain. `open`: nobody can say after the most fights. */
export type Verdict = "best" | "same" | "less" | "open";
export type Weighed = { readonly verdict: Verdict; readonly fights: number; /** 1: won with all the health kept; 0 and below: lost. */ readonly score: number; /** Against the best, fight by fight, and one standard error of that. */ readonly behind: number; readonly sure: number };

/** So many answers may be fought to the end. */
const MANY = 4;

const mean = (of: readonly number[]): number => of.reduce((n, x) => n + x, 0) / of.length;
/** How far `b` lies behind `a` over the fights that both have had. */
function apart(a: readonly number[], b: readonly number[]): { readonly behind: number; readonly sure: number } {
  const n = Math.min(a.length, b.length), by = Array.from({ length: n }, (_, i) => a[i]! - b[i]!), m = mean(by);
  return { behind: m, sure: n < 2 ? Infinity : Math.sqrt(by.reduce((v, x) => v + (x - m) ** 2, 0) / (n - 1) / n) };
}

/** `count` answers against each other: `play` fights the `round`th fight as answer `which` leaves the deck, 1 to -1. */
export function weigh(count: number, play: (which: number, round: number) => number, ask: Partial<Weighing> = {}): readonly Weighed[] {
  const o = { ...WEIGHING, ...ask }, scores: number[][] = Array.from({ length: count }, () => []);
  let left = scores.map((_, i) => i), best = 0;
  const cut = new Set<number>();
  const verdictOf = (i: number): Verdict => {
    if (i === best) return "best";
    const { behind, sure } = apart(scores[best]!, scores[i]!);
    return behind > o.behind * sure && behind > 0 ? "less" : Math.abs(behind) + 2 * sure < o.close ? "same" : "open";
  };
  for (let round = 0; round < o.most; round++) {
    for (const i of left) scores[i]!.push(play(i, round));
    if (round + 1 < o.least) continue;
    best = left.reduce((a, i) => (mean(scores[i]!) > mean(scores[a]!) ? i : a), left[0]!);
    left = left.filter((i) => verdictOf(i) !== "less");
    // A shop has twenty answers: only the better half of so many goes on, or a choice takes minutes (a language model at Mothlight, 2026-12-25).
    if (left.length > MANY && (round + 1) % o.least === 0) {
      const by = [...left].sort((a, b) => mean(scores[b]!) - mean(scores[a]!)), on = new Set(by.slice(0, Math.max(MANY, Math.ceil(by.length / 2))));
      for (const i of left) if (!on.has(i)) cut.add(i);
      left = left.filter((i) => on.has(i));
    }
    if (left.every((i) => verdictOf(i) !== "open")) break;
  }
  return scores.map((its, i) => ({ verdict: left.includes(i) || cut.has(i) ? verdictOf(i) : "less", fights: its.length, score: mean(its), ...apart(scores[best]!, its) }));
}

/**
 * Who plays these fights. The quickest (a beam of 1, 10 nodes) did not see what cards do for one another, and lost so many fights that its
 * luck hid the rest: at one offer of Mothlight's act 2 it was sure to 8 of 100 health, this one to 3 for 27% more fights and 65% more
 * time, and the whole turn search to 3 for twice the time (2026-12-25).
 */
const PILOT = { beam: 4, maxNodes: 40, chanceSamples: 0, probes: false, habitSamples: 1, maxSteps: 2000, finish: 0.6 } as const;
/** How often a fight of each kind is fought before all come again: what can end a run is asked most. */
const TIMES: Readonly<Record<Trial["role"], number>> = { plain: 1, hard: 2, boss: 4, ready: 1 };

/** An answer on a run's screen by its key, or the run as it stands (null). */
export type Answer = { readonly key: string | null; readonly also: readonly string[] };
export type Tried = Answer & Weighed & {
  /** Against the best in the fights of one kind alone, where that is certain (two standard errors): a card may be for the boss and for nobody else. */
  readonly apart: readonly { readonly role: Trial["role"]; readonly behind: number; readonly sure: number }[];
  /** How often a fight the card that this answer brings was played; null where it brings none that is new to the deck. Hardly played is not tried. */
  readonly played: number | null;
};

/** What the fights to come read of a run between two of them. */
const stand = ({ run }: GameState): string => JSON.stringify([Object.values(run.deck).map((c) => `${c.card}+${c.tier}`).sort(), [...run.relics].sort(), run.maxHp]);

/** The answers on this screen that change what the run fights with, and the run as it stands; those that come to the same are one. */
export function answersOn(game: Game, state: GameState): { readonly answer: Answer; readonly action: Action | null; /** The card it brings, new to the deck. */ readonly brings: CardId | null }[] {
  const from = publicModel(game, state).sample(0), by = new Map<string, { answer: Answer & { also: string[] }; action: Action | null; brings: CardId | null }>([[stand(from), { answer: { key: null, also: [] }, action: null, brings: null }]]);
  const had = new Set(Object.values(from.run.deck).map((c) => c.card));
  for (const { key, action } of legalActions(game, state)) {
    const r = step(game, from, action, { events: false });
    if (!r.ok) continue;
    const is = stand(r.state), known = by.get(is);
    if (known === undefined) by.set(is, { answer: { key, also: [] }, action, brings: Object.values(r.state.run.deck).find((c) => !had.has(c.card))?.card ?? null });
    else known.answer.also.push(key);
  }
  return [...by.values()];
}

/** Every answer on a run's screen, tried against what is to come. */
export function weighChoice(game: Game, state: GameState, ask: Partial<Weighing> = {}, pilot: Partial<T2Params> = {}): readonly Tried[] {
  if (state.screen.screen === "encounter") throw new Error("in a fight there is nothing to weigh: look ahead instead (ahead.ts)");
  const set = trialSet(game, state), t = trialsOf(game, set, t2Pilot(game, defaultsFor(game), { ...PILOT, ...pilot })), answers = answersOn(game, state);
  // One of each first: what is soon settled was still settled over all of them.
  const fights = Array.from({ length: Math.max(...Object.values(TIMES)) }, (_, i) => i).flatMap((i) => set.trials.filter((x) => TIMES[x.role] > i).map((trial) => ({ trial, i })));
  const seen: TrialResult[][] = answers.map(() => []), at = (round: number) => fights[round % fights.length]!;
  const its = weigh(answers.length, (which, round) => {
    const r = runTrials(t, state, answers[which]!.action, 10 * Math.floor(round / fights.length) + at(round).i, [at(round).trial])[0]!;
    seen[which]!.push(r);
    return trialScore(r);
  }, { least: fights.length, ...ask });
  const best = its.findIndex((x) => x.verdict === "best"), roles = [...new Set(set.trials.map((x) => x.role))];
  return its.map((x, i) => {
    const { answer, brings } = answers[i]!, of = (role: Trial["role"], which: number): number[] => seen[which]!.slice(0, x.fights).flatMap((r, n) => (at(n).trial.role === role ? [trialScore(r)] : []));
    const by = roles.map((role) => ({ role, n: of(role, i).length, ...apart(of(role, best), of(role, i)) })).filter((a) => i !== best && a.n >= PLENTY && Math.abs(a.behind) > 2 * a.sure);
    return { ...answer, ...x, apart: by.map(({ role, behind, sure }) => ({ role, behind, sure })), played: brings === null ? null : mean(seen[i]!.map((r) => r.plays[brings] ?? 0)) };
  });
}

/** Fights of one kind before anything is said of them alone. */
const PLENTY = 8;
/** Plays a fight under which a card counts as hardly tried. */
const RARE = 0.5;
const KIND: Readonly<Record<Trial["role"], string>> = { plain: "in plain fights", hard: "in hard fights", boss: "against the boss", ready: "in what comes after this act" };
/** So many answers are told one by one. */
const SAID = 8;
/** What was tried, in words, the best first. `names` has the words of a key. */
export function tellWeighed(tried: readonly Tried[], names: (key: string) => string): string[] {
  const by = (n: number): string => `${Math.round(100 * n)}`;
  // What the mean of all fights hides: a kind of fight where it is certainly otherwise, and a card that was hardly played.
  const also = (x: Tried): string => [
    ...x.apart.filter((a) => x.verdict === "open" || x.verdict === "same" || a.behind < 0).map((a) => `${KIND[a.role]} alone ${by(Math.abs(a.behind))} ${a.behind < 0 ? "ahead" : "behind"}, give or take ${by(2 * a.sure)}`),
    ...(x.played !== null && x.played < RARE ? [`the card was played ${x.played.toFixed(1)} times a fight, so this says little of it`] : []),
  ].map((said) => `; ${said}`).join("");
  const nameOf = ({ key, also }: Answer): string => (key === null ? `as it is now${also.length > 0 ? ` (${also.map(names).join("; ")})` : ""}` : [key, ...also].map(names).join(", or "));
  // By how far each lies behind: `score` is over the fights each had, and not all had the same.
  const its = [...tried].sort((a, b) => a.behind - b.behind), rest = its.slice(SAID);
  return [...its.slice(0, SAID).map((x) => {
    const than = `${by(x.behind)} of 100 health a fight behind the best, give or take ${by(2 * x.sure)}`;
    return `${nameOf(x)}: ${x.verdict === "best" ? "the best" : x.verdict === "same" ? "no difference to the best" : x.verdict === "open" ? `not to be told from the best (${than})` : than}; ${x.fights} fights${also(x)}`;
  }), ...(rest.length === 0 ? [] : [`further behind: ${rest.map(nameOf).join("; ")}`])];
}
