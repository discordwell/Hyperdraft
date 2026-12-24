// A page goes on standing for a moment after one left it, while the next one comes in its place (turn.ts). What it says is
// what it said then: the run just begun is none of the title's.

import { useRef } from "react";
import { useStore } from "./context.tsx";

/** What a page is drawn by, as it stood when one left it. */
export function useAsLeft<T>(now: () => T): T {
  const store = useStore(), left = useRef<{ readonly it: T } | null>(null);
  if (left.current === null || store.turning !== "goes") left.current = { it: now() };
  return left.current.it;
}
