// A landing played back: the line again, trick by trick, its points and its multiplier counting up beside her, then the
// blow with the whole sum in it. One reckoning (`playbackOf`), from the landing's own steps (mechanics/line/landing.ts
// `tallyOf`), times her moves (beats.tsx) and the count (sum.tsx), so the two never part.

import type { GameEvent, Observation } from "../../../packages/core/src/index.ts";
import type { Block, MotionLevel } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import { type CardLanding, type Landing, LINE, LINE_EV, type TallyStep } from "../mechanics/types.ts";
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

/** A trick of the line in the play-back: when it begins and how long it has, ms from the landing's start. */
export type PlayedStep = TallyStep & { readonly at: number; readonly ms: number };

export type Playback = {
  readonly landing: Landing;
  /** The line's tricks in the order they are shown; a line too long to show each begins with its oldest together. */
  readonly steps: readonly PlayedStep[];
  /** When the count is over and the sum is said, and when the blow lands. */
  readonly sum: number;
  readonly hit: number;
  /** How much of a landing it is, 0 to 1: how high she goes for it, how big its number is drawn and how hard it shakes the stage. */
  readonly force: number;
};

/** One trick's time, the whole line's at most, and the least a trick is seen in. */
const STEP_MS = 280;
const LINE_MS = 1500;
const LEAST_MS = 115;
/** From the sum said to the blow: a small landing's, and what the biggest adds. */
const WIND_MS = 300;
const WIND_MORE_MS = 280;
/** The finished sum's time to be read where nothing moves (motion off). */
export const STILL_SUM_MS = 1100;

/** A landing of `SMALL` is the plainest there is; one of `HUGE` or more, the most. Between them each doubling counts the same. */
const SMALL = 8;
const HUGE = 400;
export const forceOf = (deals: number): number => (deals <= SMALL ? 0 : Math.min(1, Math.log(deals / SMALL) / Math.log(HUGE / SMALL)));

/** How a landing plays back at a motion level. */
export function playbackOf(landing: Landing, level: MotionLevel = "light"): Playback {
  const force = forceOf(landing.deals);
  const all = landing.tally;
  if (level === "off") return { landing, steps: [], sum: 0, hit: STILL_SUM_MS, force };
  const shown = all.slice(Math.max(0, all.length - Math.floor(LINE_MS / LEAST_MS)));
  const ms = shown.length === 0 ? 0 : Math.min(STEP_MS, LINE_MS / shown.length);
  const sum = Math.round(ms * shown.length);
  return { landing, steps: shown.map((s, i) => ({ ...s, at: Math.round(i * ms), ms: Math.round(ms) })), sum, hit: Math.round(sum + WIND_MS + WIND_MORE_MS * force), force };
}

/** The step under way `t` ms in, or null once the count is over. */
export const stepAt = (p: Playback, t: number): number | null => (t >= p.sum ? null : Math.max(0, p.steps.findLastIndex((s) => s.at <= t)));
