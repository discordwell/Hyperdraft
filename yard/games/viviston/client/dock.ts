// How the slips of a dock lie: four in a row, two rows, and what is left in the bay of each for the thing it sells. The
// craft are pictures of one build (`art/dock.mjs`), so all of it is reckoned from the slip they were made round.

import type { Written } from "./fit.ts";
import { letters, lettersSlim } from "./fit.ts";

export const COLS = 4;
export type Slips = { readonly phone: boolean; /** Between two of a row, and between the rows. */ readonly gap: readonly [across: number, down: number]; /** Where the first row begins. */ readonly rest: number; readonly w: number; readonly h: number; /** How high the plate is on which the seller's name stands. */ readonly head: number; /** The middle of the bay, down from the slip's top. */ readonly bay: number; readonly cardW: number; readonly cardH: number };
/** On a page of `w` by `h`. */
export function slipsOf(w: number, h: number, phone: boolean): Slips {
  const tight = phone || w < 1500;
  const gap = phone ? ([8, 8] as const) : tight ? ([28, 28] as const) : ([46, 30] as const);
  const slipW = Math.floor((w - (phone ? 20 : tight ? 64 : 84) - gap[0] * (COLS - 1)) / COLS);
  const rest = phone ? 88 : h * 0.285;
  const slipH = Math.floor((h - rest - (phone ? 47 : 116) - gap[1]) / 2);
  const [head, bay, across, down] = phone ? [0.19, 0.587, 0.94, 0.765] : [0.212, 0.595, 0.83, 0.695];
  return { phone, gap, rest, w: slipW, h: slipH, head: Math.round(slipH * head), bay: slipH * bay, cardW: Math.floor(slipW * across), cardH: Math.floor(slipH * down) };
}
/** The letters in which all that is said of somebody stands on their slip: what they do and what they ask for; 0 when it does not fit. */
export const deedLetters = (told: Written, w: number, h: number, slim: boolean): number => (slim ? lettersSlim(told, w, h) : letters(told, w, h - 12, 9));

/** The craft that lies at a port. Whoever sells comes in the same one every time: somebody alone in a needle, a yard or a store in a hauler. */
export type Craft = "hauler" | "needle" | "clinic" | "passenger" | "tanker";
const ALONE: ReadonlySet<string> = new Set(["manKey", "honestSmuggler", "deserter", "understudy", "bankrupt", "secondMate", "someonesUncle"]);
export const craftFor = (who: string, sells: "part" | "person" | "surgery" | "blood"): Craft =>
  sells === "surgery" ? "clinic" : sells === "blood" ? "tanker" : sells === "person" ? (who === "prisonBarge" ? "hauler" : "passenger") : ALONE.has(who) ? "needle" : "hauler";
