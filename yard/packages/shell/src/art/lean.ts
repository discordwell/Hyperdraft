// A tune is two or three megabytes, half a minute of a slow line, and is wanted while the first pictures are. There a game
// plays a lean copy of it first (tools/audio/lean.ts makes one: a minute of it that goes round, 200 KB), and brings the
// whole one behind what is to be seen. Which whole tunes this browser has is kept by their files' addresses, which name
// what is in them: whoever has one never hears its lean copy again, however slow his line.

import { slowLine } from "./line.ts";

const KEY = "yard.whole-tunes";
/** So many addresses are kept, the newest: a tune made anew has another. */
const KEPT = 24;

function had(): readonly string[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Whether the tune in this file is to be heard in its lean copy: the line is slow, and this browser has not had it whole. */
export const leanFirst = (whole: string): boolean => slowLine() && !had().includes(whole);

/** The page plays the whole one now. */
export function hasWhole(whole: string): void {
  const list = had();
  if (list.includes(whole)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify([...list, whole].slice(-KEPT)));
  } catch {
    // No storage: he hears the lean copy first next time too.
  }
}
