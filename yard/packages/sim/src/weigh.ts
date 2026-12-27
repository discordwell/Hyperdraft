// TRYING A CHOICE (BRIEF 5.172, 2026-12-25): the deck as each answer would leave it, a card taken, bought, made better or
// put out, played against what is still to come. Every answer fights the same fights with the same luck, one after the
// other, and none is fought longer than it takes to tell: whoever is plainly behind stops, and where two come to the same
// it says so. For a program and for a language model alike.
//
// The plain fights are fought as they are, by the deck as it is. The hard ones, the boss and those of later acts are fought as
// a draft fights them (worth.ts): by the deck as it will be by then, against foes made as big as it can just match, or it
// comes to nothing whatever is chosen.
//
// It knows what the page and the wiki tell: the deck, the cards a run is offered, and who can still come (trials.ts
// `trialSet`). Which of them this seed holds it never reads. A fight begins at full health, so what a rest gives is not in it.

import type { ActNo, Game, GameState } from "@yard/core";
import { caseDef, step } from "@yard/core";
import { defaultsFor } from "./bots.ts";
import { Faces } from "./faces.ts";
import { mix, publicModel } from "./model.ts";
import { sparing } from "./saved.ts";
import type { Foe } from "./trial-draft.ts";
import type { Trial, TrialResult } from "./trials.ts";
import type { T2Params } from "./turn-search.ts";
import { trialScore, trialSet } from "./trials.ts";
import type { Answer } from "./worth.ts";
import { PART, Ring, Sizes, answersOn, between, steps } from "./worth.ts";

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

/** So many answers go on past the first fights, and after so many fights only the best two. */
const MANY = 4, TWO = 24;

const mean = (of: readonly number[]): number => of.reduce((n, x) => n + x, 0) / of.length;
/** How far `b` lies behind `a` over the fights that both have had. */
function apart(a: readonly number[], b: readonly number[]): { readonly behind: number; readonly sure: number } {
  const n = Math.min(a.length, b.length), by = Array.from({ length: n }, (_, i) => a[i]! - b[i]!), m = mean(by);
  return { behind: m, sure: n < 2 ? Infinity : Math.sqrt(by.reduce((v, x) => v + (x - m) ** 2, 0) / (n - 1) / n) };
}

/** Fights `from` up to `to`, that one left out, of answer `which`. */
export type Stretch = { readonly which: number; readonly from: number; readonly to: number };

/**
 * `count` answers against each other: asks for fights, is given their scores in the order asked, 1 to -1, and gives back what they come to.
 * `at`: rounds fought before it looks again who is out, once each answer has had its `least`.
 */
function* weighing(count: number, ask: Partial<Weighing>, at: number): Generator<readonly Stretch[], readonly Weighed[], readonly (readonly number[])[]> {
  const o = { ...WEIGHING, ...ask }, scores: number[][] = Array.from({ length: count }, () => []);
  let left = scores.map((_, i) => i), best = 0;
  const cut = new Set<number>();
  const verdictOf = (i: number): Verdict => {
    if (i === best) return "best";
    const { behind, sure } = apart(scores[best]!, scores[i]!);
    return behind > o.behind * sure && behind > 0 ? "less" : Math.abs(behind) + 2 * sure < o.close ? "same" : "open";
  };
  for (let from = 0; from < o.most; ) {
    const to = Math.min(o.most, from + (from < o.least ? o.least : at)), got = yield left.map((which) => ({ which, from, to }));
    left.forEach((which, i) => scores[which]!.push(...got[i]!));
    from = to;
    best = left.reduce((a, i) => (mean(scores[i]!) > mean(scores[a]!) ? i : a), left[0]!);
    left = left.filter((i) => verdictOf(i) !== "less");
    // A shop has twenty answers: only the better half of so many goes on, or a choice takes minutes (a language model at Mothlight, 2026-12-25).
    if (left.length > 2 && (from >= TWO || (left.length > MANY && from % o.least === 0))) {
      const by = [...left].sort((a, b) => mean(scores[b]!) - mean(scores[a]!)), on = new Set(by.slice(0, from >= TWO ? 2 : Math.max(MANY, Math.ceil(by.length / 2))));
      for (const i of left) if (!on.has(i)) cut.add(i);
      left = left.filter((i) => on.has(i));
    }
    if (left.every((i) => verdictOf(i) !== "open")) break;
  }
  return scores.map((its, i) => ({ verdict: left.includes(i) || cut.has(i) ? verdictOf(i) : "less", fights: its.length, score: mean(its), ...apart(scores[best]!, its) }));
}

/** `count` answers against each other, one fight after the other: `play` fights the `round`th fight as answer `which` leaves the deck. */
export function weigh(count: number, play: (which: number, round: number) => number, ask: Partial<Weighing> = {}): readonly Weighed[] {
  const its = weighing(count, ask, 1);
  for (let next = its.next(); ; ) {
    if (next.done === true) return next.value;
    next = its.next(next.value.map(({ which, from, to }) => Array.from({ length: to - from }, (_, i) => play(which, from + i))));
  }
}

/** The same with `fight` for as many at once as that likes: it is asked for some of each answer's and gives their scores. It looks who is out after every `at` rounds. */
export async function weighBy(count: number, fight: (asked: readonly Stretch[]) => Promise<readonly (readonly number[])[]>, ask: Partial<Weighing>, at: number): Promise<readonly Weighed[]> {
  const its = weighing(count, ask, at);
  for (let next = its.next(); ; ) {
    if (next.done === true) return next.value;
    next = its.next(await fight(next.value));
  }
}

/**
 * Who plays these fights. The quickest (a beam of 1, 10 nodes) did not see what cards do for one another, and lost so many fights that its
 * luck hid the rest: at one offer of Mothlight's act 2 it was sure to 8 of 100 health, this one to 3 for 27% more fights and 65% more
 * time, and the whole turn search to 3 for twice the time (2026-12-25).
 */
const PILOT = { beam: 4, maxNodes: 40, chanceSamples: 0, probes: false, habitSamples: 1, maxSteps: 2000, finish: 0.6 } as const;
/** How often a fight of each kind is fought before all come again: what can end a run is asked most. */
const TIMES: Readonly<Record<Trial["role"], number>> = { plain: 1, hard: 2, boss: 4, ready: 1 };

export type Tried = Answer & Weighed & {
  /** Against the best in the fights of one kind alone, where that is certain (two standard errors): a card may be for the boss and for nobody else. */
  readonly apart: readonly { readonly role: Trial["role"]; readonly behind: number; readonly sure: number }[];
  /** How often a fight the card that this answer brings was played; null where it brings none that is new to the deck, or where the game's cards are not played one by one. Hardly played is not tried. */
  readonly played: number | null;
};

const ringOf = (game: Game, pilot: Partial<T2Params>): Ring => new Ring(sparing(game), new Faces(game), defaultsFor(game), { ...PILOT, ...pilot });

/** Fights by which a foe is sized to the deck. */
const SIZING = 6;
/**
 * The fights an answer is tried in, those still ahead (all that can come, or `shown`) with their foes made as big as the deck can just
 * match by then. `shown` are the fights of somebody who knows this run's pages alone: his deck stays as it is, for what it
 * would become is rolled from cards and counted in acts that no page has shown him.
 */
export function evenFights(game: Game, state: GameState, shown?: readonly Trial[], pilot: Partial<T2Params> = {}): readonly Trial[] {
  const ring = ringOf(game, pilot), { run } = state, { key } = trialSet(game, state), stays = between(game, publicModel(game, state).sample(0), state);
  return (shown ?? trialSet(game, state).trials).map((trial, i) => {
    if (trial.role === "plain") return trial;
    const { act, tier } = caseDef(game.content, trial.caseId), rank = trial.role === "ready" ? tier : trial.role === "boss" ? "boss" : "elite";
    const foe: Foe = { case: trial.caseId, act: (trial.role === "ready" ? Math.max(run.act + 1, act) : run.act) as ActNo, tier: rank };
    const sizes = new Sizes(), was = trial.bigger ?? steps(0), grown = shown === undefined ? { grows: ring.growth(run, foe.act - run.act, PART[rank]) } : {};
    const asked = (): Trial => { const { health, blows } = steps(sizes.of(foe, run.act)); return { ...trial, bigger: { health: was.health * health, blows: was.blows * blows }, ...grown }; };
    for (let k = 0; k < SIZING; k++) sizes.learn(foe, run.act, trialScore(ring.fight([stays], asked(), mix(key, i, k), k)[0]!));
    return asked();
  });
}

/** What is weighed on a run's screen: its answers, and the fights each of them is tried in. */
function tableOf(game: Game, state: GameState, pilot: Partial<T2Params>, by: readonly Trial[]) {
  if (state.screen.screen === "encounter") throw new Error("in a fight there is nothing to weigh: look ahead instead (ahead.ts)");
  const { key } = trialSet(game, state), answers = answersOn(game, state), ring = ringOf(game, pilot), from = publicModel(game, state).sample(0);
  const decks = answers.map(({ action }) => {
    if (action === null) return between(game, from, state);
    const r = step(game, from, action, { events: false });
    if (!r.ok) throw new Error(`the answer ${action.t} was refused`);
    return between(game, r.state, state);
  });
  // One of each first: what is soon settled was still settled over all of them.
  const fights = Array.from({ length: Math.max(...Object.values(TIMES)) }, (_, i) => i).flatMap((i) => by.filter((x) => TIMES[x.role] > i).map((trial) => ({ trial, i }))), at = (round: number) => fights[round % fights.length]!;
  return { answers, roles: [...new Set(by.map((x) => x.role))], least: fights.length, roleAt: (round: number): Trial["role"] => at(round).trial.role, fight: (which: number, round: number): TrialResult => {
    const { trial, i } = at(round);
    return ring.fight([decks[which]!], trial, mix(key, round), 10 * Math.floor(round / fights.length) + i)[0]!;
  } };
}
type Table = ReturnType<typeof tableOf>;

/** Some fights of one answer on a run's screen: what a worker is asked for. */
export function weighStretch(game: Game, state: GameState, { which, from, to }: Stretch, by: readonly Trial[]): readonly TrialResult[] {
  const { fight } = tableOf(game, state, {}, by);
  return Array.from({ length: to - from }, (_, i) => fight(which, from + i));
}

/** For each answer the kinds of fight in which it is certainly ahead of the best or behind it, those alone. `scores`: of all its fights, by round. */
export function apartIn(its: readonly Weighed[], scores: readonly (readonly number[])[], roles: readonly Trial["role"][], roleAt: (round: number) => Trial["role"]): readonly Tried["apart"][] {
  const best = its.findIndex((x) => x.verdict === "best"), of = (role: Trial["role"], which: number): number[] => scores[which]!.slice(0, its[which]!.fights).filter((_, n) => roleAt(n) === role);
  return its.map((_, i) => roles.map((role) => ({ role, n: of(role, i).length, ...apart(of(role, best), of(role, i)) })).filter((a) => i !== best && a.n >= PLENTY && Math.abs(a.behind) > 2 * a.sure).map(({ role, behind, sure }) => ({ role, behind, sure })));
}

function triedOf({ answers, roles, roleAt }: Table, its: readonly Weighed[], seen: readonly (readonly TrialResult[])[]): readonly Tried[] {
  const by = apartIn(its, seen.map((rs) => rs.map(trialScore)), roles, roleAt);
  return its.map((x, i) => {
    const { answer, brings } = answers[i]!;
    // In a game whose cards are not played one by one (Delve! lays them as the turn ends) nothing is known of it.
    const counted = seen[i]!.some((r) => Object.keys(r.plays).length > 0);
    return { ...answer, ...x, apart: by[i]!, played: brings === null || !counted ? null : mean(seen[i]!.map((r) => r.plays[brings] ?? 0)) };
  });
}

/** Whether two answers on a run's screen leave the deck or the relics otherwise: a map has none, and is not to wait for fights to be made ready. */
export const canWeigh = (game: Game, state: GameState): boolean => answersOn(game, state).length > 1;

/** Every answer on a run's screen, tried against what is to come; none where there is nothing to weigh. */
export function weighChoice(game: Game, state: GameState, ask: Partial<Weighing> = {}, pilot: Partial<T2Params> = {}, by?: readonly Trial[]): readonly Tried[] {
  if (!canWeigh(game, state)) return [];
  const table = tableOf(game, state, pilot, evenFights(game, state, by, pilot)), seen: TrialResult[][] = table.answers.map(() => []);
  const its = weigh(table.answers.length, (which, round) => trialScore((seen[which]![round] = table.fight(which, round))), { least: table.least, ...ask });
  return triedOf(table, its, seen);
}

/** The same in the fights `by` (`evenFights`), fought by `fight` as many at once as that likes, so it looks who is out only after each round of all of them. */
export async function weighChoiceBy(game: Game, state: GameState, by: readonly Trial[], fight: (asked: readonly Stretch[]) => Promise<readonly (readonly TrialResult[])[]>, ask: Partial<Weighing> = {}): Promise<readonly Tried[]> {
  const table = tableOf(game, state, {}, by), seen: TrialResult[][] = table.answers.map(() => []), least = ask.least ?? table.least;
  const its = await weighBy(table.answers.length, async (asked) => {
    const got = await fight(asked);
    asked.forEach(({ which }, i) => seen[which]!.push(...got[i]!));
    return got.map((rs) => rs.map(trialScore));
  }, { ...ask, least }, least);
  return triedOf(table, its, seen);
}

/** Fights of one kind before anything is said of them alone. */
const PLENTY = 8;
/** Plays a fight under which a card counts as hardly tried. */
const RARE = 0.5;
const KIND: Readonly<Record<Trial["role"], string>> = { plain: "in plain fights", hard: "in hard fights", boss: "against the boss", ready: "in what comes after this act" };
/** So many answers are told one by one. */
const SAID = 8;
/** So much of full health a fight, and nobody need ask what else speaks for the other. */
const CLEAR = 0.1;
/**
 * What was tried, in words, the best first and by name, for somebody has to choose. "no difference" is said only where every fight went
 * the same: after forty fights the error is still 3 of 100 health, and a reader took "not to be told apart" for "alike" (SEARCH.md 3, 2026-12-25).
 * `names` has the words of a key.
 */
export function tellWeighed(tried: readonly Tried[], names: (key: string) => string): string[] {
  const by = (n: number): string => `${Math.round(100 * n)}`;
  // What the mean of all fights hides: a kind of fight where it is certainly otherwise, and a card that was hardly played.
  const also = (x: Tried): string => [
    ...x.apart.filter((a) => x.verdict === "open" || x.verdict === "same" || a.behind < 0).map((a) => `${KIND[a.role]} alone ${by(Math.abs(a.behind))} ${a.behind < 0 ? "ahead" : "behind"}, give or take ${by(2 * a.sure)}`),
    ...(x.played !== null && x.played < RARE ? [`the card was played ${x.played.toFixed(1)} times a fight, so it was hardly tried`] : []),
  ].map((said) => `; ${said}`).join("");
  const nameOf = ({ key, also }: Answer): string => (key === null ? `as it is now${also.length > 0 ? ` (${also.map(names).join("; ")})` : ""}` : [key, ...also].map(names).join(", or "));
  const alike = (x: Tried): boolean => x.behind === 0 && x.sure === 0;
  // By how far each lies behind: `score` is over the fights each had, and not all had the same.
  const [best, ...its] = [...tried].sort((a, b) => Number(b.verdict === "best") - Number(a.verdict === "best") || a.behind - b.behind), rest = its.slice(SAID - 1), close = its.filter((x) => x.verdict !== "less" && !alike(x));
  return [
    `${nameOf(best!)}: ahead${close.length > 0 ? `, but too close for ${best!.fights} fights to tell from ${close.length === 1 ? "the next" : `the next ${close.length}`}` : its.every(alike) ? "" : its.every((x) => alike(x) || x.behind >= CLEAR) ? ", and clearly" : ", if by little"}${also(best!)}`,
    ...its.slice(0, SAID - 1).map((x) => {
      const than = `${by(x.behind)} of 100 health a fight behind, give or take ${by(2 * x.sure)}`;
      // Put out by one that was ahead then: against the best of them its few fights may be too few for "worse".
      const worse = x.behind <= 2 * x.sure ? "fell behind early and was left out" : x.behind >= CLEAR ? "clearly worse" : "a little worse";
      return `${nameOf(x)}: ${alike(x) ? "no difference, every fight went the same" : `${x.verdict !== "less" ? "too close to tell" : worse} (${than})`}; ${x.fights} fights${also(x)}`;
    }),
    ...(rest.length === 0 ? [] : [`further behind: ${rest.map(nameOf).join("; ")}`]),
  ];
}
