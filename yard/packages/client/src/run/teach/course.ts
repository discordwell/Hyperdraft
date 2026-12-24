// The way through the tutorial's six positions (content-noir lessons.ts): each is a fight of its own, loaded beside the
// save and never written to it. It opens where it is asked for, on the title and in Settings, and nowhere by itself. Which
// position he stands at is kept with the settings (`Settings.lessonAt`), so a page loaded again goes on from there.

import type { Observation } from "@yard/core";
import { actionKey } from "@yard/core";
import type { Lesson } from "@yard/content-noir";
import { learnt, lessonEnd, lessonOver, lessonsOf } from "@yard/content-noir";
import type { Snapshot, Store } from "../../shared/app/store.ts";
import { NEW_CLIENT_PROFILE } from "../../shared/session/profile.ts";
import { Session } from "../../shared/session/session.ts";

/** Where it leads, taken to its end or left: to the title, or back to the run it was asked for in. */
export type Onward = "title" | "run";

type Course = {
  readonly lessons: readonly Lesson[];
  readonly at: number;
  /** How often this position has come out wrong. */
  readonly wrong: number;
  readonly was: Observation;
  readonly onward: Onward;
};

const courses = new WeakMap<Store, Course>();

function stand(store: Store, c: Omit<Course, "was">): void {
  const l = c.lessons[c.at]!;
  const { game, state } = l.start();
  // How a thing is done is shown the first time; the rest of the ways only to somebody who has gone wrong.
  const guide = l.shows === true || c.wrong > 0 ? l.way.map(actionKey) : [];
  const session = new Session(game, state, { mode: "guided", store: null, profile: NEW_CLIENT_PROFILE, guide });
  courses.set(store, { ...c, was: session.obs() });
  store.setSettings({ lessonAt: c.at });
  store.load(session);
}

/**
 * From the first position, or from the one the page was closed or loaded again at. Regression (a first half hour, 2026-12-24):
 * a page loaded again in the lesson had forgotten it, and the title offered a run as if it had been taken.
 */
export function startLessons(store: Store, onward: Onward): void {
  const lessons = lessonsOf(store.pageGame);
  const kept = store.getSnapshot().settings.lessonAt ?? 0;
  stand(store, { lessons, at: lessons[kept] === undefined ? 0 : kept, wrong: 0, onward });
}

/** The position as it stands: its words, and once its turn has been played, whether it came out right. */
export function lessonNow(store: Store, s: Snapshot): { readonly at: number; readonly of: number; readonly lesson: Lesson; readonly right: boolean | null } | null {
  const c = courses.get(store);
  if (s.mode !== "guided" || s.obs === null || c === undefined) return null;
  const lesson = c.lessons[c.at]!;
  const right = lessonOver(c.was, s.obs) ? learnt(lesson, lessonEnd(c.was, s.obs)) : null;
  return { at: c.at, of: c.lessons.length, lesson, right };
}

/** The same position again, its way marked. */
export function again(store: Store): void {
  const c = courses.get(store);
  if (c !== undefined) stand(store, { ...c, wrong: c.wrong + 1 });
}

/** Where the tutorial on the page leads. */
export const onwardOf = (store: Store): Onward => courses.get(store)?.onward ?? "title";

/** The next position; after the last, where it leads. */
export function next(store: Store): void {
  const c = courses.get(store);
  if (c === undefined) return;
  if (c.at + 1 < c.lessons.length) return stand(store, { ...c, at: c.at + 1, wrong: 0 });
  finish(store, c.onward);
}

/** Taken to its end: what it showed is known (run/hub/teaching.ts). */
export function finish(store: Store, onward: Onward): void {
  store.setSettings({ lessons: "learnt" });
  leave(store, onward);
}

/** Left by his own press, it is met, and begins at its first position the next time. */
export function leave(store: Store, onward: Onward = onwardOf(store)): void {
  courses.delete(store);
  store.setSettings({ lessonAt: null, ...(store.getSnapshot().settings.lessons === "none" ? { lessons: "met" as const } : {}) });
  store.toTitle();
  if (onward === "run") store.continueRun();
}
