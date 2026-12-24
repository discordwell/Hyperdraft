// How hard the last run was that was begun in this browser, for the title to light that way first (title.tsx): null for somebody who has never
// begun one and has never been in the tutorial. The shell keeps it on the device with every run (index.tsx, `slice`), and tells it to
// the title that stands before the script. The tutorial is no run, so what it leaves is written here.

import type { Difficulty, Namespace, Slice } from "../../../packages/shell/src/game.ts";
import { KEY, namespaceOf, storageKey } from "../../../packages/shell/src/game.ts";
import { readLast } from "../../../packages/shell/src/session/save.ts";
import type { Shape } from "./engine.ts";

export type Last = Difficulty | null;

const read = (raw: unknown): Last => {
  const last = (raw as { readonly last?: unknown } | null)?.last;
  return last === "hard" || last === "regular" ? last : null;
};
const write = (last: Last) => ({ last });

export const device: NonNullable<Slice<Shape>["device"]> = {
  write,
  read: (raw, local) => read(raw) ?? local,
  titles: (["hard", "regular"] as const).map((last) => ({ has: [`"${last}"`], as: write(last) })),
};

const NS: Namespace = namespaceOf("broadside");
const AT = storageKey(NS, KEY.device);

/** What stands in this browser now. One that began a run before this was kept (until 24 December 2026) is asked how hard that was, and it is kept from then on. */
export function lastHere(): Last {
  try {
    const store = window.localStorage;
    const kept = read(JSON.parse(store.getItem(AT) ?? "null"));
    if (kept !== null || [KEY.last, KEY.save].every((k) => store.getItem(storageKey(NS, k)) === null)) return kept;
    const last = readLast(store, NS);
    store.setItem(AT, JSON.stringify(write(last)));
    return last;
  } catch {
    return null;
  }
}

/** The tutorial was begun: when it is over, or was left, Regular is lit, where no run says otherwise. */
export function learned(): void {
  try {
    if (lastHere() === null) window.localStorage.setItem(AT, JSON.stringify(write("regular")));
  } catch {
    // A browser that keeps nothing lights the tutorial again.
  }
}
