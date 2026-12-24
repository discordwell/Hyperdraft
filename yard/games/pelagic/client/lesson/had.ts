// Whoever finished or left the guide of the first hunt, which the lesson took the place of (2026-12-23), has had the
// lesson: the browser's mark of the one becomes the mark of the other. The shell knows only its own (lesson/play.ts).

import type { Namespace } from "../../../../packages/shell/src/game.ts";
import { lessonKey } from "../../../../packages/shell/src/lesson/play.ts";
import { guideKey } from "../../../../packages/shell/src/wiki/Tutorial.tsx";

export function hadTheGuide(ns: Namespace, kept: () => Pick<Storage, "getItem" | "setItem" | "removeItem"> | undefined): void {
  try {
    const storage = kept();
    if (storage === undefined || storage.getItem(guideKey(ns)) === null) return;
    if (storage.getItem(lessonKey(ns)) === null) storage.setItem(lessonKey(ns), "skipped");
    storage.removeItem(guideKey(ns));
  } catch {
    // A browser that keeps nothing has no mark to turn into another.
  }
}
