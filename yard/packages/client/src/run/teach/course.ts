// The way through the lesson's six positions (content-noir lessons.ts): each is a fight of its own, loaded beside the save
// and never written to it. A new player's NEW RUN comes by here once; the title and Settings bring it back.

import type { Observation } from "@yard/core";
import { actionKey } from "@yard/core";
import type { Lesson } from "@yard/content-noir";
import { learnt, lessonEnd, lessonOver, lessonsOf } from "@yard/content-noir";
import type { Snapshot, Store } from "../../shared/app/store.ts";
import { NEW_CLIENT_PROFILE } from "../../shared/session/profile.ts";
import { Session } from "../../shared/session/session.ts";

/** Where SKIP leads: on to the new run it stood before, back to the run it was asked for in, or to the title. */
export type Onward = "title" | "newRun" | "run";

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
  store.load(session);
}

/** Whether NEW RUN goes by the lesson first: a browser that has never played, once. A page a test drives says for itself (`?teach=0`, `?hooks`). */
export function lessonsOwed(s: Pick<Snapshot, "settings" | "save" | "past" | "profile">): boolean {
  const q = new URLSearchParams(globalThis.location?.search ?? "");
  const played = s.save.kind !== "none" || s.profile.runsPlayed > 0 || s.profile.taught.length > 0 || Object.values(s.past.streaks).some((x) => x.runs > 0);
  return s.settings.lessons === "none" && !played && !q.has("hooks") && !q.has("frozen") && q.get("teach") !== "0";
}

export function startLessons(store: Store, onward: Onward): void {
  if (store.getSnapshot().settings.lessons === "none") store.setSettings({ lessons: "met" });
  stand(store, { lessons: lessonsOf(store.pageGame), at: 0, wrong: 0, onward });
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

/** Whether what follows the last position is a new run, and not the run the lesson was asked for in. */
export const endsInNewRun = (store: Store): boolean => courses.get(store)?.onward !== "run";

/** The next position; after the last, one press more stands in a run. */
export function next(store: Store): void {
  const c = courses.get(store);
  if (c === undefined) return;
  if (c.at + 1 < c.lessons.length) return stand(store, { ...c, at: c.at + 1, wrong: 0 });
  finish(store, c.onward === "run" ? "run" : "title");
  if (c.onward === "run") return;
  const { save, past } = store.getSnapshot();
  // A run that a new one would throw away: the new-run page says so and asks.
  if (save.kind === "none" || (save.kind === "ok" && save.envelope.state.screen.screen === "over")) store.startRun(past.last[0]?.difficulty ?? "regular");
  else store.openNewRun();
}

/** Taken to its end: what it showed is known (run/hub/teaching.ts). */
export function finish(store: Store, onward: Onward): void {
  store.setSettings({ lessons: "learnt" });
  leave(store, onward);
}

export function leave(store: Store, onward: Onward = courses.get(store)?.onward ?? "title"): void {
  courses.delete(store);
  store.toTitle();
  if (onward === "newRun") store.openNewRun();
  else if (onward === "run") store.continueRun();
}
