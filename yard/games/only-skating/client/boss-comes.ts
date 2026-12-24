// How a boss who is part of his place comes into his fight: he stands in its first picture already, dark, and one thing he
// does lights him, is heard and shakes the place, all on one frame. Everything else of him comes with that: his name
// (boss-name.tsx), his plate, what he means to do. A row for each of them, so that the next one is a row and not a scene.

import type { SkateSound } from "../audio/patches.ts";

export interface Lit {
  /** From the place's first frame, ms at Normal: he begins to lift what he strikes with, and how that is heard. */
  readonly lifts: number;
  readonly lift: { readonly sound: SkateSound; readonly rate: number; readonly gain: number };
  /** And it lands: he is lit, he is heard, and the picture drops so many px. */
  readonly lands: number;
  readonly land: { readonly sound: SkateSound; readonly rate: number };
  readonly drops: number;
  /** What the place's light falls to on him until then, of what it is: 1 for one whose own drawing darkens him. */
  readonly dark: number;
}

const LIT: Readonly<Record<string, Lit>> = {
  town_clock: { lifts: 400, lift: { sound: "foe.breech", rate: 0.5, gain: -8 }, lands: 620, land: { sound: "clock.strikes", rate: 1 }, drops: 8, dark: 1 },
  giant: { lifts: 400, lift: { sound: "foe.breech", rate: 0.4, gain: -9 }, lands: 620, land: { sound: "boss.step", rate: 0.7 }, drops: 10, dark: 0.16 },
};
/** How `enemy` is lit, or null for one who walks or rolls in. */
export const litBy = (enemy: string): Lit | null => LIT[enemy] ?? null;

/** What a boss waiting in the dark is told by the stage (`StageFigure.mood`), and the move by which he lifts his hammer and brings it down: down at its end. */
export const DARK = "dark", STRIKES_LIT = "strikes-lit";
/** What his coming into the fight is called on the stage: no move of his, since he has stood there all along. */
export const COMES_LIT = "comes-lit";

/** His light over him, ms from the blow that lights him: his face at once, and then down all of him. */
export const RUNS = { face: 40, down: 250 } as const;
