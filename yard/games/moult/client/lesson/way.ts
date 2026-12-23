// The way to the lesson and back from it. While it is open the run waits in its slot, and is opened from there again.

import type { GameShape } from "../../../../packages/shell/src/game.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { readGuide, writeGuide } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import type { Observation } from "../../../../packages/core/src/index.ts";
import { startOf } from "./engine.ts";

export type Page = Store<GameShape>;

/** Where the lesson was begun, which is where it goes back to. Not known after a reload: then to the run, where there is one. */
let begun: "run" | "title" | null = null;

/** The run is in its slot to come back to. */
export const isKept = (store: Page): boolean => store.deviceStore() !== null && store.getSnapshot().shell.saveError === null;

export function begin(store: Page): void {
  begun = store.sessionMode() === "run" ? "run" : "title";
  store.send({ kind: "start", name: startOf(1) });
}
export function leave(store: Page): void {
  store.send({ kind: "title" });
  if (begun !== "title") store.send({ kind: "continue" });
  begun = null;
}

/** Nobody on this browser has a run behind them, this one has not taken a step, and the lesson was never met. A page that is driven (`?hooks=1`) goes on to the road. */
export const isDue = (store: Page): boolean => !store.getSnapshot().shell.intro && isNext(store);
/** As it is due, or will be once the opening is over. */
export function isNext(store: Page): boolean {
  const { shell, obs } = store.getSnapshot(), map = (obs as Observation | null)?.run.map;
  return shell.mode === "run" && map !== undefined && map.at === null && isKept(store)
    && store.past.last.length === 0 && readGuide(store.deviceStore(), store.game.ns) === null && !("__yard" in globalThis);
}
/** It comes by itself: once. */
export function comes(store: Page): void {
  writeGuide(store.deviceStore(), store.game.ns, "done");
  begin(store);
}
