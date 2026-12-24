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
import { keysOf, markOf, startOf, turnsOf } from "./fight.ts";
import type { Came } from "./play.ts";
import { ownTurn, playFrom, shortOf } from "./play.ts";
import type { Count, Words } from "./words.ts";
import { cameTo, leftOf, lines } from "./words.ts";

/** One thing to be worked out, by whoever is free: a part of a turn played with these keys and the fight then played on (`steps`: how far the player thinks, play.ts), or only looked at where the keys lead. */
export type Job =
  | { readonly t: "play"; readonly turn: number; readonly part: number; readonly keys: readonly ActionKey[]; readonly shuffle: number; readonly steps: number }
  | { readonly t: "look"; readonly turn: number; readonly part: number; readonly keys: readonly ActionKey[]; readonly shuffles: number };

/** Works a job out. `turns` are the fight's own (fight.ts `turnsOf`), the same for everyone who is asked. */
export function answer<G extends GameShape>(r: Rules<G>, turns: readonly Turn<G>[], job: Job): Came | Look {
  const part = turns[job.turn]!.parts[job.part]!;
  return job.t === "play" ? playFrom(r, part.start, job.keys, job.shuffle, job.steps) : lookAt(r, part, job.keys, job.shuffles);
}

/** What the thinking needs of whoever runs it. `ask`: the jobs worked out, in their order; `of` is how many this `doing` will come to, as far as is known; `first`: before all that waits. */
export type Asks = {
  readonly ask: (doing: string, of: number, jobs: readonly Job[], first?: boolean) => Promise<readonly unknown[]>;
  readonly tell: (told: Told) => void;
  /** Milliseconds, to see how fast the plays go. */
  readonly now: () => number;
};

/** Plays from a turn's start: four, and four more where the first four leave it open (the owner's letter: "four times"). */
const FROM_START = 4;
/** How many steps the player thinks ahead for an action (the owner's letter: 1500), and in a fight where a turn of it takes this device longer than `slowMs`: the same player for every play of one answer. */
const STEPS = { all: 1_500, few: 600, slowMs: 1_500 };
/** Of the plays from the fight's start this share won, or less, is a fight lost when it began. */
const LOST_AT_FIRST = 0.25;
/** The turn as it was played has to win this much less often than the player does from its start, or it is not the turn's fault. */
const FAULT = 0.25;
/** Plays of the turn as it was, to see whether it was at fault. */
const AS_DONE = 8;
/** Milliseconds the whole may take (the owner's letter: "about a minute and a half"), of which the trying of changes has what is left, but some at the least; and the plays it is held between. */
const IN_ALL = 90_000;
const TRYING = { ms: 15_000, least: 24, most: 120 };
/** Plays each way that the two numbers are counted on: ten, or the letter's own six where a play is slow. */
const FIRM = { quick: 10, slow: 6, slowMs: 600 };
/** The other way has to win this share of them more often than his. */
const CLEAR = 0.4;
/** Shuffles the plays that settle it are on, apart from those the picking was done on. */
const FRESH = 1_000;
/** Shuffles a last turn is looked at on, and on how many of them a change has to live through it. */
const LAST = { looks: 4, lives: 3 };

const share = (c: Count): number => c.won / c.of;
const add = (a: Count, b: Count): Count => ({ won: a.won + b.won, of: a.of + b.of });

/** A change in the running, and how its plays came out. */
type Tried<G extends GameShape> = { readonly change: Change<G>; readonly look: Look; readonly came: Came[] };
const wins = (cs: readonly Came[]): number => cs.filter((c) => c.won).length;
const better = <G extends GameShape>(a: Tried<G>, b: Tried<G>): number =>
  wins(b.came) - wins(a.came) || b.came.reduce((n, c) => n + c.hp, 0) - a.came.reduce((n, c) => n + c.hp, 0) || b.look.looks - a.look.looks;

/** The turn's keys with a change in them, and on to the turn's end on the cards as they really lay: what "Show me" plays, and what the change came to that turn. */
function playedOut<G extends GameShape>(r: Rules<G>, turn: Turn<G>, change: Change<G>): { readonly keys: readonly ActionKey[]; readonly end: StateOf<G> } {
  const keys: ActionKey[] = [], from = startOf(turn), { turn: n } = markOf(r, from);
  let on = from;
  const take = (next: readonly ActionKey[]) => {
    for (const key of next) {
      if (markOf(r, on).turn !== n) return;
      const s = r.engine.step(on, key);
      if (!s.ok) continue;
      on = s.state;
      keys.push(key);
    }
  };
  for (const p of turn.parts.slice(0, change.part)) take(p.taken.map((x) => x.key));
  take(change.keys);
  // What he did after it, as far as it can still be done; the last of it ends the turn.
  for (const p of turn.parts.slice(change.part + 1)) take(p.taken.map((x) => x.key));
  if (markOf(r, on).turn === n) take([keysOf(turn).at(-1)!]);
  return { keys, end: on };
}

export async function lookBack<G extends GameShape>(r: Rules<G>, fight: FightKept<G>, words: Words<G>, { ask, tell, now }: Asks): Promise<void> {
  const say = lines(r, words);
  const turns = turnsOf(r, fight), last = turns?.at(-1);
  if (turns === null || last === undefined || !leftOf(r, last.after).lost) return tell({ lines: [say.cannot], end: "cannot" });

  const began = now();
  const plays = async (doing: string, of: number, jobs: readonly Omit<Extract<Job, { t: "play" }>, "t" | "steps">[], first = false): Promise<readonly Came[]> => (await ask(doing, of, jobs.map((j) => ({ t: "play", steps, ...j })), first)) as readonly Came[];
  const shuffles = (n: number, from = 0): readonly number[] => Array.from({ length: n }, (_, k) => from + k);
  const counted = (cs: readonly Came[]): Count => ({ won: wins(cs), of: cs.length });

  // The last turn is not played on from, only looked at: its line is there in a second or two, and stands under every other.
  const lived = await lastTurn();
  const under = (decided: number | null): readonly string[] => (decided === turns.length - 1 ? [] : lived);
  if (lived.length > 0) tell({ lines: lived, end: null });

  const quick = now();
  if (r.full !== true) ownTurn(r, startOf(turns[0]!));
  const steps = now() - quick > STEPS.slowMs ? STEPS.few : STEPS.all;

  // 1. Which turn. Each place in the fight is played on from by the player alone. The search is not halved but quartered: the
  // workers play three places as fast as one, for of four plays the longest is waited for.
  const again = "Playing it again", n = turns.length;
  const inAll = FROM_START * (4 + (n > 4 ? 2 : 0)) + AS_DONE;
  const before = new Map<number, Count>();
  // Four more of a place, which settle whether there is anything to look for, go before those that wait.
  const from = async (turn: number, times: number, more = 0): Promise<Count> => {
    const c = counted(await plays(again, inAll, shuffles(times, more).map((shuffle) => ({ turn, part: 0, keys: [], shuffle })), more > 0));
    before.set(turn, before.has(turn) ? add(before.get(turn)!, c) : c);
    return before.get(turn)!;
  };
  const between = (lo: number, hi: number): readonly number[] => [...new Set([1, 2, 3].map((k) => lo + Math.round(((hi - lo) * k) / 4)))].filter((t) => t > lo && t < hi);
  const starting = from(0, FROM_START), ahead = Promise.all(between(0, n).map((t) => from(t, FROM_START)));
  let start = await starting;
  if (share(start) <= 0.5) start = await from(0, FROM_START, FROM_START);
  const costly = [...(fight.before ?? [])].sort((x, y) => y.cost - x.cost)[0];
  const cost = costly === undefined || costly.cost <= 0 ? [] : [say.cost(costly)];
  if (share(start) <= LOST_AT_FIRST) return tell({ lines: [say.began(turns[0]!.n, fight.whole, start), ...cost, ...under(null)], end: "nothing" });
  tell({ lines: [say.couldWin(turns[0]!.n, fight.whole, start), ...lived], end: null });

  await ahead;
  let decides = 0;
  for (let lost = n; lost - decides > 1; ) {
    const places = between(decides, lost);
    await Promise.all(places.filter((t) => !before.has(t)).map((t) => from(t, FROM_START)));
    const fails = places.find((t) => share(before.get(t)!) < share(start) / 2) ?? lost;
    decides = places.filter((t) => t < fails).at(-1) ?? decides;
    lost = fails;
  }

  // 2. Whether it was the turn as he played it, or what came after it: his own keys on other shuffles, beside the player's.
  // Of a turn in several parts, for something hidden came to light in it, the part he lost most by.
  type Judged = { readonly turn: number; readonly part: number; readonly fault: number; readonly done: Count };
  const t0 = now();
  let judgings = 0;
  const judged = async (turn: number): Promise<Judged> => {
    const parts = turns[turn]!.parts, each = parts.length === 1 ? AS_DONE : FROM_START;
    const jobs = parts.flatMap((p, part) => [...(part === 0 ? [] : [[] as readonly ActionKey[]]), p.taken.map((x) => x.key)].flatMap((keys) => shuffles(each).map((shuffle) => ({ turn, part, keys, shuffle }))));
    const came = await plays(again, inAll, jobs);
    judgings += jobs.length;
    const of = (part: number, own: boolean): Count => counted(came.filter((_, i) => jobs[i]!.part === part && jobs[i]!.keys.length > 0 === own));
    const all = parts.map((_, part): Judged => ({ turn, part, done: of(part, true), fault: share(part === 0 ? before.get(turn)! : of(part, false)) - share(of(part, true)) }));
    return [...all].sort((a, b) => b.fault - a.fault)[0]!;
  };
  const first = await judged(decides);
  const pace = (now() - t0) / judgings;
  let worst = first;
  // The turn it broke at was played well enough: another may have been the worse for him before the cards settled it.
  for (const other of turns.map((_, i) => i).filter((i) => i !== decides && i <= decides + 1).reverse().slice(0, 3)) {
    if (worst.fault >= FAULT) break;
    if (!before.has(other)) await from(other, FROM_START);
    if (share(before.get(other)!) >= share(start) / 2) worst = await judged(other);
  }
  if (worst.fault < FAULT) return tell({ lines: [say.turned(turns[decides]!.n, before.get(decides)!, before.get(decides + 1) ?? null), say.luck(first.done), ...cost, ...under(decides)], end: "nothing" });
  const fault = say.fault(turns[worst.turn]!.n, before.get(worst.turn)!, worst.done);
  tell({ lines: [fault, ...under(worst.turn)], end: null });

  // 3. That turn with one thing of it changed at a time.
  const found = await changed(worst.turn, worst.part);
  if (found === null) return tell({ lines: [fault, say.none, ...cost, ...under(worst.turn)], end: "nothing" });
  tell({ lines: [...found.lines, ...under(worst.turn)], end: "found", show: found.show });

  async function changed(at: number, partAt: number): Promise<{ readonly lines: readonly string[]; readonly show: Shown } | null> {
    const turn = turns![at]!, part = turn.parts[partAt]!, own = part.taken.map((x) => x.key), trying = `Trying turn ${turn.n} other ways`;
    const all = everyChange(r, part, partAt);
    const firm = pace > FIRM.slowMs ? FIRM.slow : FIRM.quick, left = Math.max(TRYING.ms, IN_ALL - (now() - began) - 2 * firm * pace);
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
      const out = playedOut(r, turn, change);
      const comes = cameTo(leftOf(r, turn.after), leftOf(r, out.end), leftOf(r, startOf(turn)));
      const stood = part.taken.at(-1)!.on, [his, its] = say.ways(turn.n, change, stood, comes);
      return { lines: say.found(turn.n, change, stood, comes, was, other), show: { state: startOf(turn), ways: [{ ...his, keys: keysOf(turn) }, { ...its, keys: out.keys }] } };
    }
    return null;
  }

  /** The line of the last turn, where it could have been lived through: "what it lacked, and what in the hand would have given it". It is left out where that turn is the one that decided. */
  async function lastTurn(): Promise<readonly string[]> {
    const at = turns!.length - 1, turn = turns![at]!;
    const part = turn.parts.length - 1, did = turn.parts[part]!.taken.map((x) => x.key);
    const all = everyChange(r, turn.parts[part]!, part);
    const [own, ...looks] = (await ask("Looking at your last turn", 0, [did, ...all.map((c) => c.keys)].map((keys): Job => ({ t: "look", turn: at, part, keys, shuffles: LAST.looks })))) as readonly Look[];
    if (own!.lives > LAST.looks - LAST.lives) return [];
    const lives = all.map((change, i) => ({ change, look: looks[i]! })).filter((x) => x.look.lives >= LAST.lives);
    const best = lives.sort((a, b) => sizeOf(a.change) - sizeOf(b.change) || b.look.lives - a.look.lives || b.look.looks - a.look.looks)[0];
    const said = best === undefined ? null : say.last(shortOf(r, turn.parts[part]!.start, did), best.change);
    return said === null ? [] : [said];
  }
}
