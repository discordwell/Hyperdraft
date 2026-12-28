// A landing played back: the line again, trick by trick, its points and its multiplier counting up beside her, then the
// blow with the whole sum in it. One reckoning (`playbackOf`), from the landing's own steps (mechanics/line/landing.ts
// `tallyOf`), times her moves (beats.tsx) and the count (sum.tsx), so the two never part.

import type { Game, GameEvent, Observation } from "../../../packages/core/src/index.ts";
import type { Block, MotionLevel } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import { part } from "../content/keys.ts";
import { timesOf } from "../mechanics/line/bar.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { type CardLanding, type Landing, LINE, LINE_EV, type TallyStep } from "../mechanics/types.ts";
import { PACE } from "./pace.ts";
import { ROUNDS } from "./rounds.ts";
import { mechOf } from "./shape.tsx";

type Of<K extends GameEvent["e"]> = Extract<GameEvent, { readonly e: K }>;

type Entry = GameEvent | Block<GameEvent>;

/** Whether an entry of a block is the line's `landed`. */
const isLanded = (x: Entry): x is Of<"mech"> => !isBlock(x) && x.e === "mech" && x.by === LINE && x.ev === LINE_EV.landed;

/** The line's `landed` event in a turn's end (not a nested one), or null: the turn ended on a landing on one of them. One that carries its own landing (a card's, or one on the spot's thing) is played back at its event. */
export const landedIn = (block: Block<GameEvent>): Of<"mech"> | null => (block.block === "endTurn" ? (block.children.find((x): x is Of<"mech"> => isLanded(x) && cardLanding(x) === null) ?? null) : null);

/** The landing a card made in the middle of a turn, as its `landed` carries it, or null for any other event. */
export const cardLanding = (e: GameEvent): CardLanding | null => (isLanded(e) ? ((e.about?.own as unknown as CardLanding | undefined) ?? null) : null);

/** The entries of a landing among `list`, from its `landed` up to the next one: the last landing begun at or before `i`; null where none has. */
export function landingAt(list: readonly Entry[], i: number): { readonly landed: Of<"mech">; readonly from: number; readonly entries: readonly Entry[] } | null {
  const from = list.findLastIndex((x, j) => j <= i && isLanded(x));
  if (from < 0) return null;
  const next = list.findIndex((x, j) => j > from && isLanded(x));
  return { landed: list[from] as Of<"mech">, from, entries: list.slice(from, next < 0 ? undefined : next) };
}

/** How many times over what goes on past one of them counts for the next (Kicker), with these parts on her board. */
export const carries = (g: Game, parts: readonly string[]): number => (parts.includes(part("kicker")) ? lineTuning(g).parts.kicker : 1);
/** What of a landing is still there for the next of them: each before him took what felled him, and what goes on past one counts so many `times`. */
export const reachesNext = (deals: number, before: readonly { readonly amount: number }[], times: number): number => before.reduce((left, x) => (left - x.amount) * times, deals);
/** What a blow says on whoever it hits: what gets past his Block, of all that `reaches` him where that is more than he has to lose; the whole of the hit where nothing gets past. */
export function blowSays(e: Pick<Of<"hit">, "amount" | "absorbed" | "taken">, reaches: number | null): number {
  const through = e.amount - (e.taken ?? 0) - e.absorbed;
  return through > 0 ? Math.max(through, (reaches ?? 0) - e.absorbed) : e.amount;
}

/** The foe a landing's hits reach first, the one it was landed on; null for one that hits nobody. */
export function landedOn(entries: readonly Entry[]): number | null {
  for (const x of entries) if (!isBlock(x) && x.e === "hit" && x.attack && x.target.unit === "enemy") return x.target.uid as number;
  return null;
}

/** The landing a fight's observation priced for `foe`, the one it deals (promise 3); null where none is shown. */
export function landingOn(o: Observation | null | undefined, foe: number | null): Landing | null {
  const lands = mechOf(o ?? null)?.line.lands ?? [];
  return (lands.find((l) => l.foe === foe) ?? lands[0])?.landing ?? null;
}

/**
 * A trick of the line in the play-back: when it begins and how long it has, ms from the landing's start. `mark`: no trick
 * of its own but a step of the place she comes up by (the Deep End): the one she reaches, and what she lands so far, which
 * each step adds the whole landing to once more.
 */
export type PlayedStep = TallyStep & { readonly at: number; readonly ms: number; readonly mark?: { readonly on: number; readonly sum: number; readonly adds: number }; /** The hour of the Gatehouse Clock, which comes into the sum once every trick is in it. */ readonly hour?: number };

export type Playback = {
  readonly landing: Landing;
  /** The line's tricks in the order they are shown, or its rounds; a line too long to show each begins with its oldest together. */
  readonly steps: readonly PlayedStep[];
  /** What it had come to before the first of them. */
  readonly begins: Pick<TallyStep, "points" | "times" | "plain">;
  /** When the last trick is done: from there she goes up and, where there is a line to add up, nothing is said for a breath. */
  readonly counted: number;
  /** When the sum is said, when it sets out for whom it hits, and when the blow lands. */
  readonly sum: number;
  readonly leaves: number;
  readonly hit: number;
  /** How much of a landing it is, 0 to 1: how high she goes for it, how big its number is drawn and how hard it shakes the stage. */
  readonly force: number;
};

/** The first trick's time and how much of it each next one keeps, so a long count gathers speed; the least a trick is seen in, and the whole line's at most. */
const FIRST_MS = 320;
const CLOSES = 0.88;
const LEAST_MS = 110;
const LINE_MS = 1500;
/** A step of the place on the way up, and all of them at most; of a very deep one the last are shown. */
const MARK_MS = 190;
const MARKS_MS = 950;
/** The Gatehouse Clock's hour on its way off the dial into the sum, and how long the sum then stands with it. */
export const HOUR = { flies: 300, stands: 260 } as const;
/** From so many tricks on there is a sum to wait for. */
const BREATH_FROM = 3;
/** From the sum said to the blow: a small landing's, and what the biggest adds. The number flies with her for the last of it. */
const WIND_MS = 220;
const WIND_MORE_MS = 280;
const FLIES_MS = 160;
/** The finished sum's time to be read where nothing moves (motion off). */
export const STILL_SUM_MS = 1100;

/** A landing of `SMALL` is the plainest there is; one of `HUGE` or more, the most. Between them each doubling counts the same. */
const SMALL = 8;
const HUGE = 400;
export const forceOf = (deals: number): number => (deals <= SMALL ? 0 : Math.min(1, Math.log(deals / SMALL) / Math.log(HUGE / SMALL)));

/** What a landing is counted up to, however much of it whatever it was landed on gives of it: a pot holds its heat and no more. */
export const madeOf = (l: Pick<Landing, "deals" | "comes">): number => l.comes ?? l.deals;

/** How long each of `n` tricks has: the first the longest, and a line that would run over begins shorter. */
function lengths(n: number, begins = FIRST_MS, most = LINE_MS): readonly number[] {
  const from = (first: number): number[] => Array.from({ length: n }, (_, i) => Math.max(LEAST_MS, first * CLOSES ** i));
  let first = begins;
  while (first > LEAST_MS && from(first).reduce((a, b) => a + b, 0) > most) first -= 2;
  return from(first).map(Math.round);
}

/** How long nothing is said before the sum of a line of `n` tricks; of one that went round, her wheel stands still for as long. */
export const breathOf = (n: number, rounds = 0): number => (rounds > 0 ? ROUNDS.stands : n < BREATH_FROM ? 0 : PACE.breath);

/** What is counted one after another: each trick of a line, or of one that went round each of its rounds, up to the trick that closed it, and what she laid after the last of them trick by trick where that is not much. */
function countedBy(all: readonly TallyStep[]): readonly TallyStep[] {
  const last = all.findLastIndex((s) => s.round !== undefined), after = all.slice(last + 1);
  return last < 0 ? all : [...all.filter((s) => s.round !== undefined), ...(after.length > FEW ? after.slice(-1) : after)];
}
/** So many tricks after her last round are still seen one by one. */
const FEW = 3;

/** How many times over the place it is made in counts a landing whole (landing.ts): 1 where it doesn't. */
export const placeTimes = (l: Pick<Landing, "items">): number => l.items.find((x) => x.what === "place")?.n ?? 1;

/** How a landing plays back at a motion level. */
export function playbackOf(landing: Landing, level: MotionLevel = "light"): Playback {
  const force = forceOf(madeOf(landing));
  const all = landing.tally;
  const begins = { points: 0, times: landing.from ?? 1, plain: 0 };
  if (level === "off") return { landing, steps: [], begins, counted: 0, sum: 0, leaves: STILL_SUM_MS, hit: STILL_SUM_MS, force };
  const rounds = landing.rounds ?? 0, most = rounds > 0 ? ROUNDS.count : LINE_MS, by = countedBy(all);
  const shown = by.slice(Math.max(0, by.length - Math.floor(most / LEAST_MS)));
  const each = lengths(shown.length, rounds > 0 ? ROUNDS.first : FIRST_MS, most);
  let counted = 0;
  const steps = shown.map((s, i): PlayedStep => {
    const at = counted;
    counted += each[i]!;
    return { ...s, at, ms: each[i]! };
  });
  // What the place adds is seen to come in by itself: up to there the last trick has the sum without it.
  const own = shown.at(-1), hour = own?.parts.find((x) => x.what === "hour")?.n;
  if (own !== undefined && hour !== undefined) {
    const parts = own.parts.filter((x) => x.what !== "hour"), before = steps.pop()!, ms = before.ms + HOUR.flies;
    counted = before.at + ms;
    steps.push({ ...before, ms, parts, times: Math.min(own.times, timesOf(parts)) }, { ...own, at: counted, ms: HOUR.stands, hour });
    counted += HOUR.stands;
  }
  // Up out of a place that counts it whole again for each step she is down: one step after another, and at each the same is added.
  const n = placeTimes(landing), last = all.at(-1), once = madeOf(landing) / n, first = Math.max(1, n - Math.floor(MARKS_MS / LEAST_MS));
  for (let k = first; last !== undefined && k < n; k++) {
    const ms = Math.round(Math.min(MARK_MS, MARKS_MS / (n - first)));
    steps.push({ ...last, at: counted, ms, mark: { on: n - k, sum: once * (k + 1), adds: k === first ? once * k : once } });
    counted += ms;
  }
  const sum = counted + breathOf(Math.max(all.length, steps.length), rounds), hit = Math.round(sum + WIND_MS + WIND_MORE_MS * force);
  return { landing, steps, begins: by[by.length - shown.length - 1] ?? begins, counted, sum, leaves: hit - FLIES_MS, hit, force };
}

/** The step under way `t` ms in, the last of them through the breath after it; null once the sum is said. */
export const stepAt = (p: Playback, t: number): number | null => (t >= p.sum ? null : Math.max(0, p.steps.findLastIndex((s) => s.at <= t)));
