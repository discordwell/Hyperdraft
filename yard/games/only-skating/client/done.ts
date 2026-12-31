// Which endings this browser has seen: over.tsx puts them in as their pictures come up, and the title reads them.

import type { EndingKey } from "./shape.tsx";

/** What this browser has seen him win, by id; it held more once, and those stay in it unread. */
const DONE_KEY = "yard.only-skating.done";
export const ENDING_ID: Readonly<Record<EndingKey, string>> = { "a4-free": "free", "a4-down": "down" };
export function readDone(): readonly string[] {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(DONE_KEY) ?? "[]");
    return Array.isArray(x) ? x.filter((i): i is string => typeof i === "string") : [];
  } catch {
    return [];
  }
}
export function writeDone(ids: readonly string[]): void {
  try {
    localStorage.setItem(DONE_KEY, JSON.stringify(ids));
  } catch {
    // No storage: the pictures say it from this run alone.
  }
}

/** Whether it has seen the good one: from then on she rides the golden board on the title (cover.tsx). */
export const hasBeenFree = (): boolean => readDone().includes(ENDING_ID["a4-free"]);
