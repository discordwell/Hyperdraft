// The four ways to begin that stand on every game's title (2026-12-24, the owner: "every game should have a "Regular" and
// a "Hard" difficulty options, as well as a tutorial that you can click on"): Continue where a run is saved, Regular,
// Hard, Tutorial. Each is one press: the next thing on the screen is the run. What they are called, what stands under them
// and what a press asks first is here; app/Starts.tsx hangs it on a page's buttons.
//
// Only a press that gives up a saved run is asked about, in the button's own place, and the second press is the answer.

import type { Difficulty, GameShape, GameWords } from "../game.ts";
import type { GivenUp } from "../session/past.ts";
import { DIFFICULTY_NAME } from "../session/past.ts";
import type { HeldKey } from "../ui/click.ts";
import type { Store } from "./store.ts";

export type StartId = "continue" | "regular" | "hard" | "tutorial";

/** Their words, the same in every game (2026-12-24, the owner; his "Regular" and "Hard" by name). */
export const START_WORD: Readonly<Record<StartId, string>> = { continue: "Continue", regular: DIFFICULTY_NAME.regular, hard: DIFFICULTY_NAME.hard, tutorial: "Tutorial" };

/** Their names on the page (page.ts `data-control`). */
export const START_CONTROL = { continue: "continue", regular: "new-regular", hard: "new-hard", tutorial: "lesson" } as const satisfies Readonly<Record<StartId, string>>;

/** What Hard does, where the game does not say (GameWords.hard). */
export const HARD_LINE = "Harder fights and less healing.";

/** What Regular is, where the game does not say (GameWords.regular). */
export const REGULAR_LINE = "Easier fights. Good for a first run.";

/** How far back UNDO goes on Regular: the owner's clause, 2026-12-24, word for word ("undo as far back as the last boss"). It stands in every game where Regular is chosen, and nowhere else. */
export const REGULAR_UNDO = "Undo as far back as the last boss.";

/** What a difficulty does, in the game's words where it has them; what it gives stands on a line of its own. */
export function difficultyLine(words: Pick<GameWords, "regular" | "hard">, d: Difficulty): string {
  return d === "hard" ? beside(words, d) : `${beside(words, d)}\n${REGULAR_UNDO}`;
}

/** What a difficulty does, said when its button is pointed at. */
export const beside = (words: Pick<GameWords, "regular" | "hard">, d: Difficulty): string => (d === "hard" ? (words.hard ?? HARD_LINE) : (words.regular ?? REGULAR_LINE));

/** What stands under a difficulty's word on the title, at rest: the game's own line where it has one, and under Regular the owner's clause. */
export function underIt(words: Pick<GameWords, "starts">, d: Difficulty): string | null {
  const own = words.starts?.[d] ?? null;
  return d === "hard" ? own : own === null ? REGULAR_UNDO : `${own} ${REGULAR_UNDO}`;
}

/** The Tutorial, wherever it is opened from: it lies over what stands, and gives that back. */
export const TUTORIAL_TIP = { title: START_WORD.tutorial, line: "How the game is played, by playing it. A run you are in waits where it is." } as const;
const TUTORIAL_ALONE = { ...TUTORIAL_TIP, line: "How the game is played, by playing it." } as const;
/** Its words on this page. That a run waits is said only where there is one (a stranger's first look, 2026-12-24: it stood on the button that is lit for a newcomer). */
export const tutorialTip = (store: Pick<Store<GameShape>, "givesUp">): { readonly title: string; readonly line: string } => (store.givesUp() === null ? TUTORIAL_ALONE : TUTORIAL_TIP);

/** A press sooner than this after the one before it answers nothing: a double click never throws a run away. */
export const SURE_MS = 500;

/** The way the page asks about, and when it was last pressed (ms, by the page's own clock of events). */
export type Asking<W extends string = Difficulty> = { readonly on: W; readonly at: number };

/**
 * What a press on a way to begin does: it begins the run, or the page asks. `gives`: a saved run would be given up. `held`: the
 * key whose holding down made the press, whose repeat changes nothing: it begins no run, asks nothing and answers nothing. A
 * Space held long is one press, and may ask.
 */
export function pressOn<W extends string>(asking: Asking<W> | null, on: W, at: number, gives: boolean, held: HeldKey = null): "begin" | Asking<W> | null {
  if (held === "Enter" || (held !== null && asking?.on === on)) return asking;
  return !gives || (asking?.on === on && at - asking.at >= SURE_MS) ? "begin" : { on, at };
}

/** The question (2026-12-24, the owner, word for word: "You have a run in act 2 on Hard. Press again to give it up"), and the row of wins that ends with the run. */
export function givesUpQuestion(g: GivenUp): string {
  const has = `You have a run ${g.where === null ? "" : `${g.where} `}on ${DIFFICULTY_NAME[g.difficulty]}. Press again to give it up`;
  return g.ends >= 2 ? `${has}, and your ${g.ends} in a row` : has;
}

/** Whether the game's title starts its runs itself. One that has a new-run page of its own still leads there (game.ts `Views.newRun`). */
export const startsHere = (store: Pick<Store<GameShape>, "game">): boolean => store.game.views.newRun === undefined;

/** Which of them is lit, as the one to press: the run that waits, the Tutorial for a browser that never played, else what he started last. */
export function litOf(store: Store<GameShape>, goesOn: boolean): StartId {
  return goesOn ? "continue" : !store.played && store.tutorial !== null ? "tutorial" : store.lastDifficulty;
}

/** Whether deals are laid out for whoever begins on this difficulty: their page is the first of the run. */
export const dealsFirst = (store: Store<GameShape>, difficulty: Difficulty): boolean => difficulty === "hard" && (store.dealsNow()?.offered.length ?? 0) > 0;

/**
 * Begins a run on a difficulty, now: on Hard, for one who is laid out deals there, on the page they lie on, which is the
 * first of the run (his saved one is safe until he takes one). `again`: from an ending, which shows no introduction.
 */
export function beginOn(store: Store<GameShape>, difficulty: Difficulty, again = false): void {
  if (dealsFirst(store, difficulty)) store.send({ kind: "newRunPage", difficulty });
  else store.send({ kind: "newRun", difficulty, variant: store.withoutDeal(difficulty), ...(again ? { again } : {}) });
}
