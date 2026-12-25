// What the page tells the room it stands in (theatre.tsx): the stage reads the scene and the beats and never the game, so how much light there
// is, how much of the night, and who sleeps here come to it this way.

import { useSyncExternalStore } from "react";

/** `left`: of the limit; `night`: what is left of it, 0 to 1; `sleeper`: whose desk stands here, by id. */
export type Night = { readonly left: number; readonly night: number; readonly sleeper: string | null };

let now: Night = { left: 10, night: 1, sleeper: null };
const heard = new Set<() => void>();

export function setNight(n: Night): void {
  if (n.left === now.left && n.night === now.night && n.sleeper === now.sleeper) return;
  now = n;
  for (const f of heard) f();
}
export const useNight = (): Night => useSyncExternalStore((f) => { heard.add(f); return () => void heard.delete(f); }, () => now, () => now);
