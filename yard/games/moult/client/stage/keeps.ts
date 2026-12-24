// A pose whose picture is not here yet. Whoever stands on the leaf already is drawn in the picture they were last drawn in until it
// is: Loy was gone from the leaf for the length of the first blow, while the picture of it was still being unpacked (2026-12-24).

import type { Look } from "./company.ts";

/** One for each stage: it remembers who was last drawn as what. */
export function keepsUp(ready: (pic: string) => boolean): (looks: readonly Look[]) => readonly Look[] {
  const last = new Map<string, string>();
  return (looks) => looks.map((l) => {
    if (ready(l.pic)) { last.set(l.who, l.pic); return l; }
    const before = last.get(l.who);
    return before !== undefined && ready(before) ? { ...l, pic: before } : l;
  });
}
