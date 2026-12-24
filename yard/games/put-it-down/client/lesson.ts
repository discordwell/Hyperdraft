// The first lesson: the rules nobody knows from elsewhere, one in each step, on the real landing and by the player's own hand, before the
// first floor. What one is there to do comes first, how it is lost comes last, and both are seen to happen. The people plan here as they do
// in a run.

import type { Lesson } from "../../../packages/shell/src/lesson/play.ts";
import type { Step } from "../../../packages/shell/src/lesson/lead.ts";
import { rulesOf } from "../../../packages/run/src/index.ts";
import { book, game } from "../content/index.ts";
import { type End, type Fight, add, people, plan } from "../fight/beam.ts";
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
/** How much less he wants it than he did, if he is still there. */
const less = (now: Fight, was: Fight): number => was.who[0]!.want - (people(now)[0]?.want ?? 0);

/** Each step, and what on the page it speaks of (a selector), which is marked until it is done. `pull`: the way that thing is dragged. */
type Told = Step<Fight> & { readonly points: string; readonly pull?: "down" | "up"; /** What the page shows in a fight and nothing has been said of yet. */ readonly hides?: string };
const steps = (): readonly Told[] => [
  {
    over: "What you are here for",
    state: landing([5, 5], [{ id: "sitter", place: 5, want: 16 }]),
    points: '[data-end="1"]', pull: "down", hides: "[data-scale], [data-breath]",
    moves: /^lift:1=4$/,
    given: gone,
    asks: "He wants the piano put down, and his number says how much. Pull the blue end down, and he slides off.",
    then: [],
    good: () => true,
    answer: "4 places at a slope of 4 took 16 off him, and he goes home. When nobody is left, you have won the floor.",
  },
  {
    over: "The long way",
    state: landing([5, 5], [{ id: "aunt", place: 2, want: 14 }]),
    points: "[data-end]", pull: "down", hides: "[data-scale], [data-pale], [data-breath]",
    moves: /^lift:[01]=4$/,
    given: (now) => now.tips === 0,
    asks: "Each place somebody slides takes off as much as the piano slopes. You tip it once a turn, to one side or the other. Which way do you send her?",
    then: [],
    good: gone,
    answer: "7 places at a slope of 2 took 14 off her. The other way is steeper, and only 3 places long.",
    wrong: (now, was) => `3 places at a slope of 3 took only ${less(now, was)} off her. The other way is longer.`,
  },
  {
    over: "First a key, then the piano",
    state: landing([5, 5], [{ id: "aunt", place: 2, want: 28 }], ["shove"]),
    points: "[data-card-uid], [data-end]", hides: "[data-scale], [data-pale], [data-breath]",
    moves: /^(?:play:c1.*|lift:[01]=4)$/,
    given: (now) => now.tips === 0,
    asks: "She stands at the red end, so it hardly comes up. SHOVE her along first. Then pull the blue end down.",
    then: [],
    good: gone,
    answer: "The shove took 12 off her. Without her weight the red end came up 3, and the slide took 16. That is what keys are for: get them where you want them, then tip it.",
    wrong: (now, was) => `That took ${less(now, was)} off her. SHOVE her first, then pull the blue end down.`,
  },
  {
    over: "Carrying",
    state: landing([5, 5], [{ id: "sitter", place: 1, want: 60, weight: 4 }], ["brace"]),
    points: '[data-scale="0"], [data-breath="0"], [data-card-uid]',
    moves: /^play:c1/,
    given: (now) => now.hold[0] > 0,
    asks: "The squares are weight, the dots are what he can carry. When the turn ends, a square without a dot breaks a rung. Play BRACE: it costs one of the 2 black keys he has each turn.",
    then: ["Now every square has a dot. Press END TURN."],
    good: () => true,
    answer: "Nothing broke. Rungs are your health, and a broken one stays broken on the next floors. Whoever fell off gets on again when the turn ends, and weighs there. Throw them until they have all gone home.",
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
