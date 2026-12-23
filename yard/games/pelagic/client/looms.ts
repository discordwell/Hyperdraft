// How a boss comes into its hunt (point 5 of the lead's list of 2026-12-23): light and music sink, its shape goes by behind
// Maren, and then it is there, each in the way its body asks for, and light and music with it. The same in the picture
// (board/looms.ts), in the time it takes (beats.tsx) and in its sound (audio/cues.ts). A press goes past all of it.

import type { SoundAsk } from "../../../packages/shell/src/game.ts";
import type { LoomSound } from "../audio/cues.ts";

/** Broadbill is one line; Gloves is in no hurry; of Auntie Glim there is a light first; Mother Holdfast hauls herself up; Carmine shoots past. */
export type Way = "darts" | "cruises" | "lamp" | "unfolds" | "jets";
/** `comes`: when it comes in, and `secs` how long that takes it, both in seconds of the page; `named`: how much of that is behind it as its name comes up, and all that is written of it; `light`: the side the light comes back from. */
export type Coming = { readonly way: Way; readonly comes: number; readonly secs: number; readonly named: number; readonly light: "left" | "right" | "all" };

const COMINGS: Readonly<Record<string, Coming>> = {
  hunter_boss_1: { way: "darts", comes: 1.5, secs: 0.75, named: 0.35, light: "right" },
  hunter_boss_1b: { way: "cruises", comes: 1.45, secs: 1.05, named: 0.4, light: "right" },
  hunter_boss_2: { way: "lamp", comes: 1.55, secs: 0.7, named: 0.4, light: "all" },
  hunter_boss_2b: { way: "unfolds", comes: 1.45, secs: 1, named: 0.62, light: "right" },
  hunter_boss_3: { way: "jets", comes: 1.35, secs: 0.75, named: 0.4, light: "left" },
};
/** How the boss with this key of the engine's comes in. */
export const comingOf = (foe: string): Coming => COMINGS[foe] ?? COMINGS["hunter_boss_1"]!;

/** How long the light and the music take to go, and when the shape sets out behind her, s. */
export const SINKS = 0.6;
export const SHOWS = 0.5;
/** Its name stands large for so long, and is small in so long, s. */
export const NAMED = { secs: 1.2, shrinks: 0.32 } as const;

/** What the page holds its first turn back for, ms: till it is as good as there. */
export const loomsMs = (c: Coming): number => Math.round(1000 * (c.comes + 0.6 * c.secs));

/** What is heard of it: nothing, for as long as the light sinks; the water it pushes as it goes by; and itself. */
export function loomsHeard(c: Coming): readonly (SoundAsk & { readonly sound: LoomSound })[] {
  // The shell's dip lets go at once, so it is asked for again for as long as the dark lasts.
  const quiet = Array.from({ length: Math.floor((1000 * c.comes) / HUSH) }, (_, i) => ({ sound: "boss.hush", dip: 46, after: HUSH * i }) as const);
  return [...quiet, { sound: "boss.nears", after: 1000 * SHOWS }, { sound: `boss.${c.way}`, after: 1000 * c.comes, dip: 10 }];
}
const HUSH = 110;
