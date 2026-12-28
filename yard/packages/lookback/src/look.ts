// A lost fight thought through (the owner, 2026-12-24, "Why did I lose?"): "replay the last fight. From the start of each of
// its turns let the quick strong player play it to its end four times, the cards still to come shuffled anew each time, so
// that the answer is fair and no hindsight. Halve the search ... The turn that decides is the one before which most are won
// and after which few are. Then that one turn: change one thing at a time ... Play on from each. Keep the smallest change
// that wins most."
//
// This is the one that thinks: it says what is to be played (`Job`) and reads how it came out, and knows nothing of who
// plays it. In the page four workers do (worker.ts), in a test one after another in Node (`answer`).
//
// The numbers a player is told are never those a change was picked by: of forty changes tried a few times each the
// luckiest looks good. The one picked is played again, and the turn as it was beside it, on shuffles neither has seen.

import type { ActionKey, GameShape, StateOf } from "../../shell/src/engine.ts";
import type { FightKept } from "../../shell/src/lookback/kept.ts";
import type { Shown, Told } from "../../shell/src/lookback/talk.ts";
import type { Change, Look } from "./changes.ts";
import { everyChange, lookAt, sizeOf, worthTrying } from "./changes.ts";
import type { Rules, Turn } from "./fight.ts";
import { keysOf, startOf, turnsOf } from "./fight.ts";
import type { Came } from "./play.ts";
import { playFrom, shortOf, taken, turnOut } from "./play.ts";
import type { Better, Count, Lines } from "./words.ts";
import { cameTo, leftOf, lines } from "./words.ts";

/** One thing to be worked out, by whoever is free: a part of a turn played with these keys and the fight then played on (`steps`: how far the player thinks, play.ts), or only looked at where the keys lead. */
export type Job =
  | { readonly t: "play"; readonly turn: number; readonly part: number; readonly keys: readonly ActionKey[]; readonly shuffle: number; readonly steps: number }
  | { readonly t: "look"; readonly turn: number; readonly part: number; readonly keys: readonly ActionKey[]; readonly shuffles: number };

/** Works a job out. `turns` are the fight's own (fight.ts `turnsOf`), the same for everyone who is asked. */
export function answer<G extends GameShape>(r: Rules<G>, turns: readonly Turn<G>[], job: Job): Came | Look {
  const part = turns[job.turn]!.parts[job.part]!;
  return job.t === "play" ? playFrom(r, part.start, job.keys, job.shuffle, job.steps) : lookAt(r, part, job.keys, job.shuffles, LOOKED);
}

/** What the thinking needs of whoever runs it. `ask`: the jobs worked out, in their order; `of` is how many this `doing` will come to, as far as is known; `first`: before all that waits. */
export type Asks = {
  readonly ask: (doing: string, of: number, jobs: readonly Job[], first?: boolean) => Promise<readonly unknown[]>;
  readonly tell: (told: Told) => void;
  /** Milliseconds, and when so many of them are over. */
  readonly now: () => number;
  readonly after: (ms: number) => Promise<unknown>;
  /** How many of them play beside one another. */
  readonly workers: number;
};
/** A play as it comes back from `ask`: `ms` is how long it took whoever played it, which stays with it where it is not played again. */
export type Played = Came & { readonly ms: number };

/** Plays from a turn's start: four, and four more where the first four leave it open (the owner's letter: "four times"). */
const FROM_START = 4;
/**
 * How many steps the player thinks ahead for an action (the owner's letter: 1500), and fewer where the whole would take this
 * device `over` times the time there is: the same player for every play of one answer. Counted on 19 lost fights of five
 * games (2026-12-28): with 600 every turn is judged as with 1500, with 300 all but one of 137, and with 150 too where a play
 * takes long, in a third of the time. Where a play is short 150 judge six in a hundred otherwise, and no device needs them.
 */
const STEPS = [{ steps: 1_500, over: 0 }, { steps: 600, over: 1 }, { steps: 300, over: 1.5 }, { steps: 150, over: 3 }] as const;
/** Plays an answer comes to, as a rule, for a guess at how long the whole takes. */
const PLAYS = 100;
/** And where it only brings a turn that is looked at to its end: enough to put the changes in the order 1500 would, at a tenth of the time. */
const LOOKED = 60;
/** A turn from which this share is won is one the fight could be won from, whatever came before it. */
const HALF = 0.5;
/** Of the plays from the fight's start this share won, or less, is a fight the game does not win from its start either. */
const LOST_AT_FIRST = 0.25;
/** The turn as it was played has to win this much less often than the player does from its start, or it is not the turn's fault. */
const FAULT = 0.25;
/** Plays of the turn as it was, to see whether it was at fault. */
const AS_DONE = 8;
/** Milliseconds the whole may take (the owner's letter: "about a minute and a half"), of which the trying of changes has what is left; and the plays that is held between. */
export const IN_ALL = 90_000;
const TRYING = { least: 24, most: 120 };
/** Plays each way that the two numbers are counted on: ten, or the letter's own six where a play is slow. */
const FIRM = { quick: 10, slow: 6, slowMs: 600 };
/** The other way has to win this share of them more often than his. */
const CLEAR = 0.4;
/** Two turns whose better plays gain this near to each other are both named: another asking, on the same fight, would name the other. */
const CLOSE = 0.3;
/** Shuffles the plays that settle it are on, apart from those the picking was done on. */
const FRESH = 1_000;
/** Shuffles a last turn is looked at on, and on how many of them a change has to live through it. */
const LAST = { looks: 4, lives: 3 };

const share = (c: Count): number => c.won / c.of;
const add = (a: Count, b: Count): Count => ({ won: a.won + b.won, of: a.of + b.of });

/** What would have done it in a turn, and the turn's keys with it; how often each way won on the same fresh shuffles, and how much more often that is. */
type Found<G extends GameShape> = Better<G> & { readonly turn: number; readonly keys: readonly ActionKey[]; readonly was: Count; readonly now: Count; readonly gain: number };

/** A change in the running, and how its plays came out. */
type Tried<G extends GameShape> = { readonly change: Change<G>; readonly look: Look; readonly came: Came[] };
const wins = (cs: readonly Came[]): number => cs.filter((c) => c.won).length;
const better = <G extends GameShape>(a: Tried<G>, b: Tried<G>): number =>
  wins(b.came) - wins(a.came) || b.came.reduce((n, c) => n + c.hp, 0) - a.came.reduce((n, c) => n + c.hp, 0) || b.look.looks - a.look.looks;

/**
 * The turn's keys with a change in them, and on to the turn's end on the cards as they really lay: what "Show me" plays, and
 * what the change came to that turn. After the change comes what he did after it, as far as it can still be done. From where
 * the change shows something he never saw, and where the turn is not over with his own keys, the strong player has the rest (`goesOn`),
 * as in the plays it was counted on.
 */
function playedOut<G extends GameShape>(r: Rules<G>, turn: Turn<G>, change: Change<G>): { readonly keys: readonly ActionKey[]; readonly end: StateOf<G>; readonly goesOn: boolean } {
  const did = turn.parts.map((p) => p.taken.map((x) => x.key)), keys: ActionKey[] = [];
  let on = startOf(turn);
  for (const part of [...did.slice(0, change.part), change.keys, ...did.slice(change.part + 1), [keysOf(turn).at(-1)!]]) {
    const t = taken(r, on, part);
    on = t.state;
    keys.push(...t.keys);
    if (t.came === "ended") return { keys, end: on, goesOn: false };
    if (t.early) break;
  }
  const rest = turnOut(r, on);
  // More than the turn's end was the strong player's.
  return { keys: [...keys, ...rest.keys], end: rest.end, goesOn: rest.keys.length > 1 };
}

/**
 * Why a fight was lost, told as it is found, and in a minute and a half at most: where the time is over first, what is known by
 * then is the last word. Regression (a player by hand in a slow browser, 2026-12-28): the time held for the trying of other cards
 * alone, not for the plays that look for the turn, and after ten minutes the page still said that it was looking.
 */
export async function lookBack<G extends GameShape>(r: Rules<G>, fight: FightKept<G>, asks: Asks): Promise<void> {
  const say = lines(r), turns = turnsOf(r, fight), last = turns?.at(-1);
  if (fight.keys.length === 0 && leftOf(r, fight.base).lost) return asks.tell({ lines: [say.atOnce, ...onTheWay(say, fight)], end: "nothing" });
  if (turns === null || last === undefined || !leftOf(r, last.after).lost) return asks.tell({ lines: [say.cannot], end: "cannot" });
  let done = false, late: Told | null = null;
  const tell = (told: Told): void => {
    if (done) return;
    done = told.end !== null;
    asks.tell(told);
  };
  const over = asks.after(IN_ALL);
  await Promise.race([over, thinks(r, fight, turns, say, { ...asks, tell }, (told) => (late = told))]);
  if (late !== null) tell(late);
}

/** Which fight before this one cost the most health; nothing where none cost any. */
function onTheWay<G extends GameShape>(say: Lines<G>, fight: FightKept<G>): readonly string[] {
  const most = [...(fight.before ?? [])].sort((x, y) => y.cost - x.cost)[0];
  return most === undefined || most.cost <= 0 ? [] : [say.cost(most)];
}

/** `late`: is given the last word as it would be now, each time more is known. */
async function thinks<G extends GameShape>(r: Rules<G>, fight: FightKept<G>, turns: readonly Turn<G>[], say: Lines<G>, { ask, tell, now, workers }: Asks, late: (told: Told) => void): Promise<void> {
  const began = now();
  const plays = async (doing: string, of: number, jobs: readonly Omit<Extract<Job, { t: "play" }>, "t" | "steps">[], first = false): Promise<readonly Played[]> => (await ask(doing, of, jobs.map((j) => ({ t: "play", steps, ...j })), first)) as readonly Played[];
  const shuffles = (n: number, from = 0): readonly number[] => Array.from({ length: n }, (_, k) => from + k);
  const counted = (cs: readonly Came[]): Count => ({ won: wins(cs), of: cs.length });

  /** The end where nothing is found that wins: what is known, and `why` it is no more; or that, and where the health went. */
  const ends = (known: readonly string[], why: string): Told => ({ lines: known.length > 0 ? [...known, why] : [why, ...onTheWay(say, fight)], end: "nothing" });
  /** What is known so far, and what the last word says is `missing` should the time be over before there is more. */
  const soFar = (known: readonly string[], missing: string): void => {
    late(ends(known, missing));
    if (known.length > 0) tell({ lines: known, end: null });
  };

  // The last turn is not played on from, only looked at: its line is there in a second or two. Beside it one play says how
  // long a turn of the player's takes here.
  soFar([], say.late.turn);
  const n = turns.length;
  let steps: number = STEPS[0].steps;
  const one = plays("Looking at your last turn", 0, [{ turn: Math.max(0, n - 2), part: 0, keys: [], shuffle: 0 }]);
  const lived = await lastTurn();
  soFar(lived, say.late.turn);
  const [timed] = await one, over = (PLAYS * (n / 2 + 1) * timed!.ms) / Math.max(1, timed!.turns) / workers / IN_ALL;
  if (r.full !== true) steps = STEPS.findLast((s) => over >= s.over)!.steps;

  // 1. Which turn. Each place in the fight is played on from by the player alone. The search is not halved but quartered: the
  // workers play three places as fast as one, for of four plays the longest is waited for.
  const again = "Playing it again";
  const inAll = FROM_START * (4 + (n > 4 ? 2 : 0)) + AS_DONE;
  const before = new Map<number, Count>();
  // Four more of a place, which settle whether there is anything to look for, go before those that wait.
  const from = async (turn: number, times: number, more = 0): Promise<Count> => {
    const c = counted(await plays(again, inAll, shuffles(times, more).map((shuffle) => ({ turn, part: 0, keys: [], shuffle })), more > 0));
    before.set(turn, before.has(turn) ? add(before.get(turn)!, c) : c);
    return before.get(turn)!;
  };
  const between = (lo: number, hi: number): readonly number[] => [...new Set([1, 2, 3].map((k) => lo + Math.round(((hi - lo) * k) / 4)))].filter((t) => t > lo && t < hi);
  // Where no change of a turn wins the fight: what he could have done first, and then why it was lost.
  const nothing = (why: string): void => tell(ends(lived, why));
  // From the last two turns first, for a fight played on from there is a short one. Where one of them is won half the time or
  // more, no turn before it is asked about.
  let decides = -1, half = HALF;
  const back = [n - 1, n - 2].filter((t) => t >= 0);
  await Promise.all(back.map((t) => from(t, FROM_START)));
  for (const t of back) if (decides < 0 && share(before.get(t)!) >= half) decides = t;
  if (decides < 0) {
    if (n > 2) soFar([...lived, say.gone(turns[n - 2]!.n, before.get(n - 2)!)], say.late.turn);
    const starting = before.has(0) ? Promise.resolve(before.get(0)!) : from(0, FROM_START), ahead = Promise.all(between(0, n - 2).map((t) => from(t, FROM_START)));
    let start = await starting;
    if (share(start) <= HALF) start = await from(0, FROM_START, FROM_START);
    if (share(start) <= LOST_AT_FIRST) return nothing(say.began(turns[0]!.n, fight.whole, start));
    soFar([...lived, say.couldWin(turns[0]!.n, fight.whole)], say.late.turn);

    await ahead;
    half = share(start) / 2;
    decides = 0;
    for (let lost = back.filter((t) => t > 0 && share(before.get(t)!) < half).at(-1) ?? n; lost - decides > 1; ) {
      const places = between(decides, lost);
      await Promise.all(places.filter((t) => !before.has(t)).map((t) => from(t, FROM_START)));
      const fails = places.find((t) => share(before.get(t)!) < half) ?? lost;
      decides = places.filter((t) => t < fails).at(-1) ?? decides;
      lost = fails;
      if (lost < n && lost - decides > 1) soFar([...lived, say.couldWin(turns[decides]!.n, fight.whole && decides === 0, turns[lost]!.n)], say.late.turn);
    }
  }

  // 2. Whether it was the turn as he played it, or what came after it: his own keys on other shuffles, beside the player's.
  // Of a turn in several parts, for something hidden came to light in it, the part he lost most by.
  type Judged = { readonly turn: number; readonly part: number; /** Won his way from there, and the player's own. */ readonly own: Count; readonly game: Count };
  const fault = (j: Judged): number => share(j.game) - share(j.own);
  let took = 0, judgings = 0;
  const done = new Set<number>();
  const judged = async (turn: number): Promise<Judged> => {
    done.add(turn);
    const parts = turns[turn]!.parts, each = parts.length === 1 ? AS_DONE : FROM_START;
    const jobs = parts.flatMap((p, part) => [...(part === 0 ? [] : [[] as readonly ActionKey[]]), p.taken.map((x) => x.key)].flatMap((keys) => shuffles(each).map((shuffle) => ({ turn, part, keys, shuffle }))));
    const came = await plays(again, inAll, jobs);
    judgings += jobs.length;
    took += came.reduce((ms, c) => ms + c.ms, 0);
    const of = (part: number, own: boolean): Count => counted(came.filter((_, i) => jobs[i]!.part === part && jobs[i]!.keys.length > 0 === own));
    const all = parts.map((_, part): Judged => ({ turn, part, own: of(part, true), game: part === 0 ? before.get(turn)! : of(part, false) }));
    return [...all].sort((a, b) => fault(b) - fault(a))[0]!;
  };
  /** The same on more plays each way, on shuffles not seen before. */
  const surer = async ({ turn, part, own, game }: Judged): Promise<Judged> => {
    const keys = turns[turn]!.parts[part]!.taken.map((x) => x.key), more = pace > FIRM.slowMs ? FIRM.slow : FIRM.quick, fresh = shuffles(more, own.of + game.of);
    const came = await plays("Making sure of it", 2 * more, [keys, []].flatMap((ks) => fresh.map((shuffle) => ({ turn, part, keys: ks, shuffle }))));
    const x = { turn, part, own: add(own, counted(came.slice(0, more))), game: add(game, counted(came.slice(more))) };
    if (part === 0) before.set(turn, x.game);
    return x;
  };
  const first = await judged(decides);
  const pace = took / judgings / workers;
  let worst = first;
  // The turn it broke at was played well enough: another may have been the worse for him before the cards settled it.
  for (const other of turns.map((_, i) => i).filter((i) => i !== decides && i <= decides + 1).reverse().slice(0, 3)) {
    if (fault(worst) >= FAULT) break;
    if (!before.has(other)) await from(other, FROM_START);
    if (share(before.get(other)!) >= half) worst = await judged(other);
  }
  const numbered = (at: readonly number[]): readonly number[] => at.map((t) => turns[t]!.n);
  if (fault(worst) < FAULT) {
    // Where few of them were won his way more plays are made before it says that it was not the turn; and where the player wins
    // from there more than twice as often as he, it does not say it at all, but looks for what it was.
    const well = share(first.own) < 0.5 ? await surer(first) : first;
    if (fault(well) < FAULT && 2 * share(well.own) >= share(well.game)) return nothing(say.luck(turns[decides]!.n, well.own));
    worst = well;
  }
  soFar([...lived, say.turned(numbered([worst.turn]))], say.late.change);

  // Where the fight was lost by two turns, about as much by each, four plays from a place name now the one and now the
  // other: both are gone into, and what each better play gains says which comes first. On a slow device the first has all the
  // time that is left.
  const other = now() - began < IN_ALL / 2 ? await alsoLost() : null;
  const blamed = other === null ? [worst] : [worst, other];
  const decided = blamed.map((x) => x.turn).sort((x, y) => x - y);
  if (other !== null) soFar([...lived, say.turned(numbered(decided))], say.late.change);

  // 3. That turn with one thing of it changed at a time.
  const found: Found<G>[] = [];
  const foundIn = (named: readonly number[], f: Found<G>): readonly string[] => [...say.found(numbered(named), f, f.was, f.now), ...(named.includes(n - 1) ? [] : lived)];
  for (const [i, x] of blamed.entries()) {
    const f = await changed(x.turn, x.part, blamed.length - i);
    if (f === null) continue;
    found.push(f);
    if (i === blamed.length - 1) continue;
    late({ lines: foundIn([f.turn], f), end: "found", show: shown(f) });
    tell({ lines: foundIn([f.turn], f), end: null });
  }
  const [best, next] = found.sort((x, y) => y.gain - x.gain);
  if (best === undefined) return nothing(say.none(numbered(decided)));
  const named = next !== undefined && best.gain - next.gain <= CLOSE ? [best.turn, next.turn] : [best.turn];
  tell({ lines: foundIn(named, best), end: "found", show: shown(best) });

  /** Of the turns not judged yet the one the fight was most lost by, as the player's plays from place to place show it, where his own keys bear it out; null for none. */
  async function alsoLost(): Promise<Judged | null> {
    const lost = (a: number, b: number): number => share(before.get(a)!) - (b === n ? 0 : share(before.get(b)!));
    for (;;) {
      const at = [...before.keys()].sort((x, y) => x - y);
      const gap = at.map((a, i) => [a, at[i + 1] ?? n] as const).filter(([a, b]) => b - a > 1 || !done.has(a)).sort((x, y) => lost(...y) - lost(...x))[0];
      if (gap === undefined || lost(...gap) < FAULT) return null;
      const [a, b] = gap;
      if (b - a === 1) {
        const x = await judged(a);
        return fault(x) < FAULT ? null : x;
      }
      await Promise.all(between(a, b).map((t) => from(t, FROM_START)));
    }
  }

  /** The change of a turn that wins most, or null; `turnsLeft`: how many turns, this one among them, share the time there is. */
  async function changed(at: number, partAt: number, turnsLeft: number): Promise<Found<G> | null> {
    const turn = turns[at]!, part = turn.parts[partAt]!, own = part.taken.map((x) => x.key), trying = `Trying turn ${turn.n} other ways`;
    const all = everyChange(r, part, partAt);
    // The plays that settle it come after, and twice where the first pick does not hold.
    const firm = pace > FIRM.slowMs ? FIRM.slow : FIRM.quick, left = (IN_ALL - (now() - began)) / turnsLeft - 4 * firm * pace;
    const most = Math.max(TRYING.least, Math.min(TRYING.most, pace === 0 ? TRYING.most : Math.floor(left / pace)));
    const [did, ...looks] = (await ask(trying, all.length + 1 + most, [own, ...all.map((c) => c.keys)].map((keys): Job => ({ t: "look", turn: at, part: partAt, keys, shuffles: 2 })))) as readonly Look[];
    let running: Tried<G>[] = worthTrying(all, looks, did!, Math.floor(most / 4)).map((x) => ({ ...x, came: [] }));
    // Every one of them twice, the better of them again, and the best of those once more, each round on the same shuffles.
    let played = 0;
    for (const [keep, n] of [[1, 2], [3, 3], [8, 5]] as const) {
      running = [...running].sort(better).slice(0, Math.max(3, Math.ceil(running.length / keep)));
      const came = await plays(trying, 0, running.flatMap(({ change: c }) => shuffles(n, played).map((shuffle) => ({ turn: at, part: partAt, keys: c.keys, shuffle }))));
      running.forEach((x, i) => x.came.push(...came.slice(i * n, (i + 1) * n)));
      played += n;
    }
    running.sort(better);

    // 4. The smallest of those that win about as much as the best, on fresh shuffles; where it does not hold, the best of the others.
    const top = wins(running[0]?.came ?? []);
    const picks = [...running.filter((x) => wins(x.came) >= top - 1).sort((a, b) => sizeOf(a.change) - sizeOf(b.change) || better(a, b)), ...running].filter((x, i, xs) => xs.indexOf(x) === i);
    for (const [i, { change }] of picks.slice(0, 2).entries()) {
      const fresh = shuffles(firm, FRESH * (i + 1));
      const came = await plays("Making sure of it", 2 * firm, [own, change.keys].flatMap((keys) => fresh.map((shuffle) => ({ turn: at, part: partAt, keys, shuffle }))));
      const was = counted(came.slice(0, firm)), other = counted(came.slice(firm));
      if (share(other) - share(was) < CLEAR) continue;
      const { keys, end, goesOn } = playedOut(r, turn, change);
      const comes = cameTo(leftOf(r, turn.after), leftOf(r, end), leftOf(r, startOf(turn)));
      return { turn: at, change, stood: part.taken.at(-1)!.on, keys, goesOn, comes, was, now: other, gain: share(other) - share(was) };
    }
    return null;
  }

  function shown(f: Found<G>): Shown {
    const turn = turns[f.turn]!, [his, its] = say.ways(turn.n, f);
    return { state: startOf(turn), ways: [{ ...his, keys: keysOf(turn) }, { ...its, keys: f.keys }] };
  }

  /** The line of the last turn, where it could have been lived through: "what it lacked, and what in the hand would have given it". */
  async function lastTurn(): Promise<readonly string[]> {
    const at = turns.length - 1, turn = turns[at]!;
    const part = turn.parts.length - 1, did = turn.parts[part]!.taken.map((x) => x.key);
    const all = everyChange(r, turn.parts[part]!, part);
    const [own, ...looks] = (await ask("Looking at your last turn", 0, [did, ...all.map((c) => c.keys)].map((keys): Job => ({ t: "look", turn: at, part, keys, shuffles: LAST.looks })))) as readonly Look[];
    if (own!.lives > LAST.looks - LAST.lives) return [];
    const lives = all.map((change, i) => ({ change, look: looks[i]! })).filter((x) => x.look.lives >= LAST.lives);
    // The smallest of them that lives through it on the cards as they really lay too.
    for (const { change } of lives.sort((a, b) => sizeOf(a.change) - sizeOf(b.change) || b.look.lives - a.look.lives || b.look.looks - a.look.looks)) {
      const out = playedOut(r, turn, change);
      if (leftOf(r, out.end).lost) continue;
      const said = say.last(shortOf(r, turn.parts[part]!.start, did), change, out.goesOn);
      return said === null ? [] : [said];
    }
    return [];
  }
}
