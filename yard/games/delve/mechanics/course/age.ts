// Which of Wren's things has stood longest (2026-12-22, the Root Gnawer's question).

import type { Built, CourseState } from "../types.ts";
import { onCourse } from "./ops/counts.ts";

/** A thing is set on the course: it is the newest now. */
export function setOn(c: CourseState, uid: number): void {
  c.setOrder = [...(c.setOrder ?? []).filter((u) => u !== uid && c.built.some((b) => b.uid === u)), uid];
}

/** What stands on her blocks and not flat, by when each was set, the oldest first; of two set in one Work the one further left. A thing of a fight saved before the order was kept is older than any set since. */
export function byAge(c: CourseState): Built[] {
  const age = (b: Built): number => c.setOrder?.indexOf(b.uid) ?? -1;
  return c.built.filter(onCourse).sort((a, b) => age(a) - age(b) || a.at - b.at);
}
