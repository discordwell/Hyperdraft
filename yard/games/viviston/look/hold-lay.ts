// Where everything stands that she holds after a fight in the new look, and which of her arms has it: reckoned from the page's size alone, before anything is drawn.

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { CardOffer } from "../rules/types.ts";
import type { InRow, Sized } from "./row.ts";
import { rowOf } from "./row.ts";

/** One thing in her hands: a part that can be had, or (`card` null) the wreck it is on. */
export type HandSpot = InRow & {
  readonly id: string;
  readonly wreck: number;
  readonly foe: string;
  readonly card: CardOffer | null;
  /** It waits, small, in a hand along her back. */
  readonly waits: boolean;
  /** At which end of her. */
  readonly end?: "bow" | "stern";
};
type Held = { readonly foe: string; readonly parts: readonly CardOffer[] };
export type Laid = { readonly up: readonly HandSpot[]; readonly waiting: readonly HandSpot[] };

/** One wreck at a time is in her upper hands, with each thing that can be had of it. The others wait in what hands are left (asked for so, 2026-12-23). */
export function layOf(box: Pick<DesignBox, "size" | "form">, wrecks: readonly Held[], shown: number, waits: readonly number[], arms: number): Laid {
  const phone = box.form === "phone", { w, h } = box.size, now = wrecks[shown];
  if (now === undefined) return { up: [], waiting: [] };
  const cards: readonly (CardOffer | null)[] = [...now.parts, null], row = rowOf(box, cards.length, Math.max(1, arms - (waits.length > 0 ? 1 : 0)));
  const up = row.map((place, i): HandSpot => ({ ...place, id: `${shown}:${cards[i]?.id ?? "wreck"}`, wreck: shown, foe: now.foe, card: cards[i] ?? null, waits: false }));
  // What waits lies along her back: the first over her brow, the next by her stern, each in the free hand that is nearest, and what comes after them in the same hand (asked for so, 2026-12-23).
  const free = Array.from({ length: arms }, (_, i) => i).filter((i) => !row.some((q) => q.arm === i)), wide = phone ? 64 : 150, tall = wide * 0.56, words = phone ? 74 : 132, high = phone ? 32 : 46;
  // Each has its place for as long as it waits, and none moves over to the other end when one is dealt with. With one hand free, that has them all.
  const slot = (wreck: number): number => (wreck + wrecks.length - 1) % wrecks.length, atBow = (wreck: number): boolean => free.length < 2 || slot(wreck) % 2 === 0;
  const waiting = waits.map((wreck): HandSpot => {
    const bow = atBow(wreck), far = waits.filter((x) => atBow(x) === bow && slot(x) < slot(wreck)).length, arm = (bow ? free.at(-1) : free[0]) ?? null;
    const thing: Sized = { x: bow ? Math.min(w * 0.862, w - 8 - words - wide / 2) : w * 0.196, y: h * (bow ? 0.565 : 0.572) - far * Math.max(high + 4, tall * 0.62), w: wide, h: tall };
    return { id: `${wreck}:wreck`, wreck, foe: wrecks[wreck]?.foe ?? "", card: null, words: 0, arm, waits: true, thing, /* its name and what it is good for stand beside it, out over the dark: over it lies the next one, and under it is her skin */ all: { ...thing, x: thing.x + ((bow ? 1 : -1) * words) / 2, w: wide + words, h: Math.max(44, high) }, end: bow ? "bow" : "stern" };
  });
  return { up, waiting };
}
