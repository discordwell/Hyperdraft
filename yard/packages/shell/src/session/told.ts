// What of a game's story this browser has been told on a run's way, so its pictures come at the first run and later only
// when somebody asks: whatever pictures a game names, by names of its own, kept beside its settings under
// `yard.<ns>.told`. Asking for the guide or the lesson again forgets it all, so it is told again. The introduction is not
// among them: a run behind the player says that he had it (app/store.ts `story`). A store that refuses keeps it for the
// page alone.

import type { Namespace } from "../game.ts";
import { KEY, storageKey } from "../game.ts";
import type { KeyValueStore } from "./save.ts";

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
    // Kept by the page (app/store.ts `pictures`).
  }
}
