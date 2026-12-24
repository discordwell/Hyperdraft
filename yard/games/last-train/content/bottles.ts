// The bottles Doctor Sulfur hands out (mechanics/train/foe-words/bottles.ts): cards that are in no deck, no shop and no
// reward, made in the hand by his show and gone as the turn ends. Each costs nothing, is drunk as any card is played, and
// can't be coupled. What drinking one costs is his rule and stands on every bottle (mechanics/train/words.ts).

import type { CardRow } from "../mechanics/train/cards.ts";

type Bottle = Pick<CardRow, "name" | "paint" | "played">;

export const BOTTLES = {
  horsepower: { name: "Horsepower", paint: "lemon", played: [[{ do: "energy", n: 2 }], [{ do: "energy", n: 2 }]] },
  eye_opener: { name: "Eye-Opener", paint: "azure", played: [[{ do: "draw", n: 3 }], [{ do: "draw", n: 3 }]] },
} as const satisfies Readonly<Record<string, Bottle>>;

export type BottleKey = keyof typeof BOTTLES;
export const BOTTLE_KEYS = Object.keys(BOTTLES) as readonly BottleKey[];
