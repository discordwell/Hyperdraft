// The way to the tutorial and back from it. While it is open the run waits in its slot. It comes only when it is asked for,
// on the title or under the "?" (the owner, 2026-12-24), and goes back to where that was.

import type { GameShape } from "../../../../packages/shell/src/game.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { writeGuide } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import { startOf } from "./engine.ts";

export type Page = Store<GameShape>;

/** It was begun in a run, which is opened again after it. */
let inRun = false;

/** The run is in its slot to come back to. */
export const isKept = (store: Page): boolean => store.deviceStore() !== null && store.getSnapshot().shell.saveError === null;

export function begin(store: Page): void {
  inRun = store.sessionMode() === "run";
  // Seen, however it is left: the title lights Regular from now on.
  writeGuide(store.deviceStore(), store.game.ns, "done");
  store.send({ kind: "start", name: startOf(1) });
}
export function leave(store: Page): void {
  store.send({ kind: "title" });
  if (inRun) store.send({ kind: "continue" });
}
