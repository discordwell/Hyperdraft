// Whoever comes later (asked for so, 2026-12-23): its place among the ships is kept from the start, and there stands its
// outline, far back, small and without a light, its engine a point; with each turn it is nearer, and it has a dot for each
// turn it still needs. As it comes it is here in half a second, with all its light, and only then its signs come up.

import type { Fight, Foe } from "./seam.ts";

/** What its outline is called, by the place that is kept for it. */
export const lateAs = (slot: number): string => `late${slot}`;
/** The place of an outline; null: this is none. */
export const lateSlot = (id: string): number | null => (/^late\d+$/.test(id) ? Number(id.slice(4)) : null);
/** They have their places among the ships as if they were there. */
export const lateFoes = (f: Fight): readonly Foe[] => (f.comes ?? []).map(({ kind, slot }) => ({ id: lateAs(slot), kind, slot, hull: 1, max: 1, rib: null, tame: false, acts: [] }));

/** How large it is seen in its last turn away, in the one before that, and earlier, as a part of how large it will be. */
const BACK = [0.52, 0.38, 0.28] as const;
export const farSize = (turns: number): number => BACK[Math.max(0, Math.min(BACK.length - 1, turns - 1))]!;

/** Seconds after it set out in which it is in its place; its wake strikes her 0.6 s after. */
const LANDS = 0.5, READ = { from: 0.5, runs: 0.2 } as const;
const share = (x: number): number => Math.max(0, Math.min(1, x));
/** `size`: as a part of its own, from `from` on, a little too large as it stops. `dark`: how far it is still without its light. `flash`: it is brighter than it will be. `read`: how far what is written of it is there. `way`: how far it has come. */
export function lands(t: number, from: number): { readonly size: number; readonly dark: number; readonly flash: number; readonly read: number; readonly way: number; readonly over: boolean } {
  const u = share(t / LANDS), way = 1 - (1 - u) ** 3, past = share((t - 0.6 * LANDS) / (0.9 * LANDS));
  return { way, size: from + (1 - from) * way + 0.14 * Math.sin(Math.PI * past), dark: 1 - share(t / (0.6 * LANDS)), flash: share(t / (0.7 * LANDS)) * (1 - share((t - LANDS) / 0.5)), read: share((t - READ.from) / READ.runs), over: t > READ.from + Math.max(READ.runs, 0.5) };
}
