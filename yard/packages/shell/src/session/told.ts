// What of a game's story this browser has been told, so its pictures come at the first run and later only when somebody
// asks: the introduction (game.ts `Intro.once`) and whatever pictures a game names, by names
// of its own, kept beside its settings under `yard.<ns>.told`. Asking for the guide or the lesson again forgets it all, so
// the next run tells it again. A store that refuses keeps it for the page alone.

import type { Namespace } from "../game.ts";
import { KEY, storageKey } from "../game.ts";
import type { KeyValueStore } from "./save.ts";

/** The name the run's introduction goes by. */
export const INTRO_TOLD = "intro";

export function readTold(store: KeyValueStore | null, ns: Namespace): ReadonlySet<string> {
  try {
    const raw: unknown = JSON.parse(store?.getItem(storageKey(ns, KEY.told)) ?? "[]");
    return new Set(Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : []);
  } catch {
    return new Set();
  }
}

export function writeTold(store: KeyValueStore | null, ns: Namespace, told: ReadonlySet<string>): void {
  try {
    if (told.size === 0) store?.removeItem(storageKey(ns, KEY.told));
    else store?.setItem(storageKey(ns, KEY.told), JSON.stringify([...told]));
  } catch {
    // Kept by the page (app/store.ts `told`).
  }
}
