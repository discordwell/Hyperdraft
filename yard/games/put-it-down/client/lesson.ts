// The first lesson: the rules nobody knows from elsewhere, one in each step, on the real landing and by the player's own hand, before the
// first floor. What one is there to do comes first, how it is lost comes last, and both are seen to happen. The people plan here as they do
// in a run.

import type { Lesson } from "../../../packages/shell/src/lesson/play.ts";
import type { Step } from "../../../packages/shell/src/lesson/lead.ts";
import { rulesOf } from "../../../packages/run/src/index.ts";
import { book, game } from "../content/index.ts";
import { type End, type Fight, START, add, health, people, plan } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import type { Shape } from "./engine.ts";
import { FIGHT } from "./engine.ts";

const fresh = () => game.rules.newRun({ seed: 1, difficulty: "regular" });

type One = { readonly id: string; /** 0 beside him to 8 beside her; absent: on the floor. */ readonly place?: number; readonly side?: End; readonly want?: number; readonly weight?: number };
/** The piano with these on it, and these keys in your hand: `c1` is the first of them. */
function landing(who: readonly One[], hand: readonly string[] = []): Fight {
  const { health, healthMax, difficulty, artifacts } = fresh();
  const deck = hand.map((id, i) => ({ uid: `c${i + 1}`, id, level: 0 }));
  const f = door.start({ seed: 1, act: 1, rank: "fight", group: "lunch", foes: [], deck, health, healthMax, artifacts, rules: rulesOf(book, { difficulty, artifacts }) });
  for (const one of who) Object.assign(add(f, one.id, one.side ?? 1, one.want), { place: one.place ?? -1, ...(one.weight === undefined ? {} : { weight: one.weight }) });
  plan(f);
  return { ...f, lesson: true };
}
const gone = (f: Fight): boolean => people(f).length === 0;
/** How much less he wants it than he did, if he is still there. */
const less = (now: Fight, was: Fight): number => was.who[0]!.want - (people(now)[0]?.want ?? 0);

/** Each step, and what on the page it speaks of (a selector), which is marked until it is done. `pull`: the way that thing is dragged. */
type Told = Step<Fight> & { readonly points: string; readonly pull?: "down" | "up"; /** What the page shows in a fight and nothing has been said of yet. */ readonly hides?: string };
/** The ladders are first spoken of in the last step: before it a new player asked twice what the bars are, and why some turn gold, and red (12-28). */
const LADDERS = "[data-ladder-ground], [data-rung], [data-rungs-of]";
const steps = (): readonly Told[] => [
  {
    over: "What you are here for",
    state: landing([{ id: "sitter", place: 5, want: 8 }]),
    points: '[data-end="1"]', pull: "down", hides: `[data-scale], [data-breath], ${LADDERS}, [data-slides], [data-how]`,
    // Either end: a pull that shows him going home and then does nothing is a trap (12-24).
    moves: /^lift:[01]=[1-7]$/,
    given: gone,
    asks: "He wants the piano put down, and his number says how much. Pull the blue end down until he can't hold on.",
    then: [],
    good: () => true,
    answer: "He slid off, and goes home. When nobody is left, you have won the floor.",
  },
  {
    over: "The long way",
    state: landing([{ id: "sitter", place: 2, want: 28 }]),
    points: "[data-end]", pull: "down", hides: `[data-scale], [data-pale], [data-breath], ${LADDERS}`,
    moves: /^lift:[01]=[1-7]$/,
    given: (now) => now.tips === 0,
    // On a phone the rungs carry no numbers: "Each rung says what a pull to it takes" sent a new player to look for them (12-28).
    // The dots and the sum stood there from the first step on, and two new players of two wrote down that nothing says what they are (12-28).
    asks: "Each place he slides takes off as much as the slope. The dots over his number say how steep it has to be. Before you let go, you see what the pull will take.",
    then: [],
    good: gone,
    answer: "7 places, and steep enough: he goes home. The other way is only 3 places long.",
    wrong: (now, was) => (now.who[0]?.side === 0 ? `3 places took only ${less(now, was)} off him, however steep. The other way is longer.` : `7 places are far enough, but that took only ${less(now, was)} off him. Pull it further down.`),
  },
  {
    over: "First a key, then the piano",
    state: landing([{ id: "sitter", place: 3, want: 40 }], ["shove"]),
    points: "[data-card-uid], [data-end]", hides: `[data-scale], [data-pale], [data-breath], ${LADDERS}`,
    moves: /^(?:play:c1.*|lift:[01]=[1-7])$/,
    given: (now) => now.tips === 0,
    asks: "From the middle no way is long. SHOVE him along to her end first. Then pull the red end down.",
    then: [],
    good: gone,
    answer: "The shove took 12 off him, and then he came the whole way back. That is what keys are for.",
    wrong: (now, was) => `That took ${less(now, was)} off him. SHOVE him first, then pull the red end down.`,
  },
  {
    over: "Carrying",
    state: landing([{ id: "sitter", place: 7, want: 90 }], ["brace"]),
    // Only the red end is open here, so only that one has a grip.
    points: '[data-scale="0"], [data-end="0"], [data-breath="0"], [data-card-uid]', hides: '[data-end="1"], [data-does^="1-"]',
    moves: /^(?:play:c1|lift:0=[1-7])/,
    given: (now) => now.hold[0] > 0 && now.tips === 0,
    // "Each square and each arrow" was said before there was an arrow, and somebody looked for one (12-28).
    asks: "Each square under an end needs a dot, or a rung of the ladder breaks. Pull the red end down 4 rungs: that adds 4 arrows, and each needs a dot too. Then play BRACE.",
    then: [(now) => (START - now.h[0] > 4 ? "An arrow without a dot breaks a rung. Press END TURN and see." : "The black key on BRACE is what it cost him: he has 2 each turn. Now all of it has a dot. Press END TURN.")],
    good: (now, was) => health(now) === health(was),
    answer: "Nothing broke: rungs are your health. Whoever fell off gets on again. Throw them until they all go home.",
    wrong: () => "It hung too low for his strength, and that broke a rung. Pull it down 4 rungs at most.",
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
