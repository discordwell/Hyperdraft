// Which of the title's ways to start was pressed: from the press until the title is gone (asked for so, 2026-12-24: on a slow line the light went back from Regular to Tutorial while the run that was asked for was on its way).
import { useEffect, useSyncExternalStore } from "react";

let control: string | null = null;
const hears = new Set<() => void>(), now = (): string | null => control;
export function take(to: string | null): void { control = to; for (const h of [...hears]) h(); }
export function useTaken(): string | null {
  useEffect(() => () => take(null), []);
  return useSyncExternalStore((h) => (hears.add(h), () => void hears.delete(h)), now, now);
}
