// How a boss comes into its hunt (point 5 of the lead's list of 2026-12-23): it goes by over Maren, so its shadow falls on
// her at once and the music with it, and what is heard in the dark is the water it pushes, for as long as it goes by (the
// critic of the same day: six games had one silence before a boss); and then it is there, each in the way its body asks for, and light and music with it. The same in the picture
// (board/looms.ts), in the time it takes (beats.tsx) and in its sound (audio/cues.ts). A press goes past all of it.

import type { LoomSound } from "../audio/cues.ts";

/** Broadbill is one line; Gloves is in no hurry; of Auntie Glim there is a light first; Mother Holdfast hauls herself up; Carmine shoots past; the Bull Sea Lion rolls over in front of her and barks; of the Flasher there is her flash, and then another; the Man o' War sets her sail and is blown in; the Fire Body lights up from its mouth to its tail. */
export type Way = "darts" | "cruises" | "lamp" | "unfolds" | "jets" | "rolls" | "flashes" | "sails" | "kindles";
/** `comes`: when it comes in, and `secs` how long that takes it, both in seconds of the page; `named`: how much of that is behind it as all that is written of it comes up; `light`: the side the light comes back from. */
export type Coming = { readonly way: Way; readonly comes: number; readonly secs: number; readonly named: number; readonly light: "left" | "right" | "all" };

const COMINGS: Readonly<Record<string, Coming>> = {
  hunter_boss_1: { way: "darts", comes: 1.3, secs: 0.75, named: 0.35, light: "right" },
  hunter_boss_1b: { way: "cruises", comes: 1.35, secs: 1.05, named: 0.4, light: "right" },
  hunter_boss_1c: { way: "rolls", comes: 1.25, secs: 1.15, named: 0.55, light: "right" },
  hunter_boss_1d: { way: "sails", comes: 1.3, secs: 1.2, named: 0.5, light: "right" },
  hunter_boss_2: { way: "lamp", comes: 1.4, secs: 0.7, named: 0.4, light: "all" },
  hunter_boss_2b: { way: "unfolds", comes: 1.3, secs: 1, named: 0.62, light: "right" },
  hunter_boss_2c: { way: "flashes", comes: 1.35, secs: 0.95, named: 0.5, light: "all" },
  hunter_boss_2d: { way: "kindles", comes: 1.4, secs: 1.1, named: 0.5, light: "right" },
  hunter_boss_3: { way: "jets", comes: 1.2, secs: 0.75, named: 0.4, light: "left" },
  hunter_boss_3b: { way: "jets", comes: 1.2, secs: 0.75, named: 0.4, light: "left" },
  hunter_boss_3c: { way: "jets", comes: 1.2, secs: 0.75, named: 0.4, light: "left" },
};
/** How the boss with this key of the engine's comes in. */
export const comingOf = (foe: string): Coming => COMINGS[foe] ?? COMINGS["hunter_boss_1"]!;

/** How long its shadow takes to fall, from the side it comes from, and when the shape sets out under it, s. */
export const SINKS = 0.25;
export const SHOWS = 0.06;

/** What the page holds its first turn back for, ms: till it is as good as there. */
export const loomsMs = (c: Coming): number => Math.round(1000 * (c.comes + 0.6 * c.secs));

/** What is heard of it, and when, s: the water it pushes, from its shadow on till it is there; and itself. */
export const loomsHeard = (c: Coming): readonly { readonly at: number; readonly sound: LoomSound | `${LoomSound}@ready` }[] => [
  { at: 0, sound: `boss.${c.way}@ready` } as const,
  // The shell's dip lets go at once, so it is asked for again for as long as the dark lasts.
  ...Array.from({ length: Math.floor(c.comes / HUSH) }, (_, i) => ({ at: HUSH * i, sound: "boss.hush" }) as const),
  { at: 0, sound: "boss.nears" } as const,
  { at: c.comes, sound: `boss.${c.way}` } as const,
].sort((a, b) => a.at - b.at);
const HUSH = 0.1;
