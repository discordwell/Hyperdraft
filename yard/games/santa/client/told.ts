// What the page tells the room it stands in (theatre.tsx): the stage reads the scene and the beats and never the game, so how much light there
// is, how much of the night, and who sleeps here come to it this way.

import { useSyncExternalStore } from "react";
import type { FigureId, StageApi } from "../../../packages/shell/src/game.ts";

/** `left`: of the limit; `night`: what is left of it, 0 to 1; `sleeper`: whose desk stands here, by id; `held`: where a present is taken up, and how wide it is there. */
export type Night = { readonly left: number; readonly night: number; readonly sleeper: string | null; readonly held: { readonly x: number; readonly y: number; readonly w: number } };

let now: Night = { left: 10, night: 1, sleeper: null, held: { x: 380, y: 116, w: 210 } };
const heard = new Set<() => void>();

export function setNight(n: Night): void {
  if (n.left === now.left && n.night === now.night && n.sleeper === now.sleeper && n.held.x === now.held.x && n.held.w === now.held.w) return;
  now = n;
  for (const f of heard) f();
}
export const useNight = (): Night => useSyncExternalStore((f) => { heard.add(f); return () => void heard.delete(f); }, () => now, () => now);
/** As it stands now, for what is drawn outside the page's own tree. */
export const nightNow = (): Night => now;

/** How high each stands, by its id: a blow's number lands on the body. */
let tall: ReadonlyMap<string, number> = new Map();
export const setTall = (of: ReadonlyMap<string, number>): void => void (tall = of);
export const tallOf = (who: string): number => tall.get(who) ?? 200;

/** The stage, while there is one, for what is drawn on a figure (carried.tsx): whether it stands as it does at rest. */
let stage: StageApi | null = null;
export const setStage = (a: StageApi | null): void => void (stage = a);
export const rests = (who: FigureId): boolean => { const f = stage?.probe().figures.find((r) => r.id === who); return f === undefined || f.pose === "idle"; };
