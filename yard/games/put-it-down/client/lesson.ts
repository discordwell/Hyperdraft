// The first lesson: the rules nobody knows from elsewhere, one in each step, on the real landing and by the player's own hand, before the
// first floor. What one is there to do comes first, how it is lost comes last, and both are seen to happen. The people plan here as they do
// in a run.

import type { Lesson } from "../../../packages/shell/src/lesson/play.ts";
import type { Step } from "../../../packages/shell/src/lesson/lead.ts";
import { rulesOf } from "../../../packages/run/src/index.ts";
import { book, game } from "../content/index.ts";
import { type End, type Fight, add, people, plan, slope } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import type { Shape } from "./engine.ts";
import { FIGHT } from "./engine.ts";

const fresh = () => game.rules.newRun({ seed: 1, difficulty: "regular" });

type One = { readonly id: string; /** 0 beside him to 8 beside her; absent: on the floor. */ readonly place?: number; readonly side?: End; readonly want?: number; readonly weight?: number };
/** The piano hanging so, with these on it, and these keys in your hand: `c1` is the first of them. */
function landing(h: readonly [number, number], who: readonly One[], hand: readonly string[] = []): Fight {
  const { health, healthMax, difficulty, artifacts } = fresh();
  const deck = hand.map((id, i) => ({ uid: `c${i + 1}`, id, level: 0 }));
  const f = door.start({ seed: 1, act: 1, rank: "fight", group: "lunch", foes: [], deck, health, healthMax, artifacts, rules: rulesOf(book, { difficulty, artifacts }) });
  for (const one of who) Object.assign(add(f, one.id, one.side ?? 1, one.want), { place: one.place ?? -1, ...(one.weight === undefined ? {} : { weight: one.weight }) });
  f.h = [...h];
  plan(f);
  return { ...f, lesson: true };
}
const gone = (f: Fight): boolean => people(f).length === 0;
/** What the one of the second step wants, before he slides: the long way, as steep as it goes. */
const FAR = 7, STEEP = 4;
/** What it slopes by, and how much less he wants it than he did. */
const slopes = (f: Fight): number => Math.abs(slope(f));
const less = (now: Fight, was: Fight): number => was.who[0]!.want - (people(now)[0]?.want ?? 0);

/** Each step, and what on the page it speaks of (a selector), which is marked until it is done. `pull`: the way that thing is dragged. */
type Told = Step<Fight> & { readonly points: string; readonly pull?: "down" | "up"; /** What the page shows in a fight and nothing has been said of yet. */ readonly hides?: string };
const steps = (): readonly Told[] => [
  {
    over: "What you are here for",
    state: landing([5, 5], [{ id: "sitter", place: 3, want: 12 }]),
    points: '[data-end="1"]', pull: "down", hides: "[data-scale]",
    moves: /^lift:1=[1-4]$/,
    given: gone,
    asks: "He wants the piano put down, and his number says how much. Drag the blue end down two rungs or more, until he slides off.",
    then: [],
    good: () => true,
    answer: "Off he goes. At 0 he wants nothing more and goes home. When nobody is left, you have won the floor.",
  },
  {
    over: "Far and steep",
    state: landing([5, 5], [{ id: "sitter", place: 2, want: FAR * STEEP }, { id: "aunt", side: 1, want: FAR * STEEP }]),
    points: "[data-end]", pull: "down", hides: "[data-scale], [data-pale]",
    moves: /^lift:[01]=[1-4]$/,
    given: (now) => gone(now) || people(now)[0]!.want < FAR * STEEP,
    asks: `Each place he slides takes off as much as the piano slopes, and whoever he lands on feels it too. The red numbers show what will be left. Which end do you let down, and how far?`,
    then: [],
    good: gone,
    answer: `${FAR} places at a slope of ${STEEP} take ${FAR * STEEP} off, and as much off her, since he landed on her. Letting an end down costs nothing.`,
    wrong: (now, was) => `${less(now, was) / slopes(now)} places at a slope of ${slopes(now)} took only ${less(now, was)} off. ${now.h[0] < now.h[1] ? "The other way is longer." : "Steeper takes more."}`,
  },
  {
    over: "Strength",
    state: landing([3, 4], [{ id: "sitter", place: 0, want: 18 }]),
    points: '[data-end="0"]', pull: "up", hides: "[data-weights], [data-sinks]",
    moves: /^lift:0=[4-8]$/,
    given: gone,
    asks: "Down is free. Up costs him 1 of his red dots for each rung. Drag the red end up, until the man slides the other way.",
    then: [],
    good: () => true,
    answer: "The dots are strength: his are red, hers are blue. Lifting and keys use them up. They are back every turn.",
  },
  {
    over: "Holding",
    state: landing([4, 4], [{ id: "sitter", place: 0, want: 30, weight: 4 }], ["brace"]),
    points: '[data-scale="0"], [data-card-uid]',
    moves: /^play:c1/,
    given: (now) => now.hold[0] > 0,
    asks: "The squares are weight. When the turn ends, every square needs a dot that is left to hold it. One is red: nobody holds it. Play BRACE.",
    then: ["Now every square has a dot. Press END TURN."],
    good: () => true,
    answer: "It stays where it is. So keep some strength back: what you spend can't hold.",
  },
  {
    over: "Too heavy",
    state: landing([5, 4], [{ id: "sitter", place: 0, want: 30, weight: 4 }, { id: "crate", place: 1 }]),
    points: '[data-scale="0"], [data-control="end-turn"]',
    moves: /^$/,
    given: () => true,
    asks: "",
    then: ["Two squares are red. Press END TURN, and watch his end."],
    good: () => true,
    answer: "It sank by 2, and the 2 top rungs broke. They stay broken on the floors that follow. The rungs are your hearts, and each end has its own.",
  },
  {
    over: "Put down",
    state: landing([1, 2], [{ id: "sitter", place: 0, want: 30, weight: 4 }]),
    points: '[data-scale="0"], [data-control="end-turn"]',
    moves: /^$/,
    given: () => true,
    asks: "",
    then: ["His end hangs one rung over the floor, and one square is red. Press END TURN, to see it once."],
    good: () => true,
    answer: "It touched the floor: it is put down, and the run is lost. So let them get on, tip them off until all go home, and keep both ends up.",
  },
];

/** What step `at` speaks of. */
export const pointsAt = (at: number): Pick<Told, "points" | "pull" | "hides"> | undefined => (all ??= steps())[at];
let all: readonly Told[] | null = null;

export const lesson: Lesson<Shape, Fight> = {
  steps,
  run: (fight) => ({ ...fresh(), asks: [], place: { at: "fight", rank: "fight", group: "lunch", then: [], fight } }),
  at: ({ page }) => ("at" in page && page.at === "fight" ? (page.fight as Fight) : null),
  order: (key) => (key.startsWith(FIGHT) ? key.slice(FIGHT.length) : null),
};
