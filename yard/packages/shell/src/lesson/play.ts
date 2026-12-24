// Plays a game's first lesson over its run (game.ts `GameClient.lesson`): each step's position is laid on the page
// (store.ts `lay`) with only the step's orders open, and the run waits under it as it stands.

import type { Store } from "../app/store.ts";
import type { ActionKey, GameShape, Namespace, ObsOf, StateOf } from "../game.ts";
import { storageKey } from "../game.ts";
import { readGuide } from "../wiki/taught.ts";
import type { Step, Table, Turns } from "./lead.ts";
import { lead } from "./lead.ts";

/**
 * A game's first lesson: its steps, and how a position of its fight is read from the run and put into one. The end of the
 * turn is closed until the step's order is given, so a page asks whether anything is legal to know whether the player can
 * act, never whether that key is.
 */
export type Lesson<G extends GameShape = GameShape, S extends Turns = any> = {
  /** Made as the lesson begins. Each is short, and shows one thing the fight turns on, on a board with nothing else on it. */
  steps(): readonly Step<S>[];
  /** A run that stands in this position. */
  run(at: S): StateOf<G>;
  /**
   * The position the run's page shows; null where that is no fight. An order that ends the fight leads there: the page keeps
   * the last board, and the step went well where the fight was won and wrong where the run was lost (`wrong` reads the
   * position before that order). A game that says more of its end gives a position for the page after it.
   */
  at(obs: ObsOf<G>): S | null;
  /** The fight's order in an action's key, the end of a turn as `END` (lead.ts); null for an action that is none of the fight's. */
  order(key: ActionKey): string | null;
};

/** What the lesson is asked for by, on the title and in Settings. */
export const LESSON_LABEL = "PLAY THE LESSON";
export const LESSON_TIP = { title: "Play the lesson", line: "A few steps on boards of their own. Your run waits." } as const;

/** The same, where pictures of the story have gone by here, which asking for the lesson brings back (`askLesson`). */
export const lessonTip = (store: Store<GameShape>): { readonly title: string; readonly line: string } =>
  store.tells ? { ...LESSON_TIP, line: `${LESSON_TIP.line} The story's pictures come again.` } : LESSON_TIP;

/** A press on the control: the lesson, and from then on the pictures of the story's way again. */
export function askLesson(store: Store<GameShape>): void {
  store.tellAgain();
  playLesson(store);
}

/** The lesson's mark on this device: how it was left. Absent until then. */
export const lessonKey = (ns: Namespace): string => storageKey(ns, "lesson");
/** The pages it was left on, for a device that keeps nothing. */
const left = new WeakSet<object>();

/** Whether this device has finished or skipped it. */
export function lessonLeft(store: Store<GameShape>): boolean {
  try {
    return left.has(store) || (store.deviceStore()?.getItem(lessonKey(store.game.ns)) ?? null) !== null;
  } catch {
    return left.has(store);
  }
}

/** Whether somebody has played here: a run is behind him, or the guide beside a fight was left. The lesson is not laid before him unasked. */
export const hasPlayed = (store: Store<GameShape>): boolean => store.past.last.length > 0 || readGuide(store.deviceStore(), store.game.ns) === "done";

/** Whether the lesson lies itself over the fight a run stands in: once, before a browser's first one; under test hooks only when asked. */
export const lessonDue = (store: Store<GameShape>, obs: ObsOf<GameShape>): boolean => {
  const { lesson } = store.game;
  return lesson !== undefined && !("__yard" in globalThis) && !lessonLeft(store) && !hasPlayed(store) && (lesson.at(obs)?.turn ?? 2) <= 1;
};

/** Plays the lesson over whatever the page shows, and gives that back when it is over or skipped. */
export function playLesson(store: Store<GameShape>): void {
  const { lesson } = store.game;
  if (lesson === undefined) return;
  let off = (): void => {};
  const table: Table<Turns> = {
    begin(state, opens, changed, over) {
      off();
      store.lay(lesson.run(state), (obs, key) => {
        const [now, order] = [lesson.at(obs), lesson.order(key as ActionKey)];
        return now !== null && order !== null && opens(now, order);
      }, (obs) => lesson.at(obs) !== null);
      let last = store.obs();
      let waits: (() => void)[] = [];
      off = store.subscribe(() => {
        // Left for the title or a new run in the middle of it.
        if (store.lesson() === null) return off();
        const obs = store.obs(), other = obs !== last;
        // Before what comes of it is said, which tells of a change again.
        last = obs;
        if (obs !== null && other) {
          const now = lesson.at(obs), shown = new Promise<void>((done) => waits.push(done));
          if (now !== null) changed(now, shown);
          else over(store.lastStep()?.ended === "lost" ? "lost" : "won", shown);
        }
        if (store.getSnapshot().shell.busy) return;
        for (const done of waits) done();
        waits = [];
      });
    },
  };
  lead(table, lesson.steps(), (said) => store.say(said), (how) => {
    off();
    left.add(store);
    try {
      store.deviceStore()?.setItem(lessonKey(store.game.ns), how);
    } catch {
      // A store that refuses: it is not played again on this page.
    }
    store.lift();
  });
}
