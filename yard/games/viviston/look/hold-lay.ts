// Where everything stands that she holds after a fight in the new look, and which of her arms has it: reckoned from the page's size alone, before anything is drawn.

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { CardOffer } from "../rules/types.ts";

/** A place by its middle, in the page's own pixels. */
export type Sized = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** One thing in her hands: a part that can be had, or (`card` null) the wreck it is on. */
export type HandSpot = {
  readonly id: string;
  readonly wreck: number;
  readonly foe: string;
  readonly card: CardOffer | null;
  /** The thing itself; and all that is pressed for it, its words over it. */
  readonly thing: Sized;
  readonly all: Sized;
  /** How high its words may be. */
  readonly words: number;
  /** The arm that has it, counted from her stern; null: she has not that many. */
  readonly arm: number | null;
  /** It waits, small, in a hand along her back. */
  readonly waits: boolean;
  /** At which end of her. */
  readonly end?: "bow" | "stern";
};
type Held = { readonly foe: string; readonly parts: readonly CardOffer[] };
export type Laid = { readonly up: readonly HandSpot[]; readonly waiting: readonly HandSpot[] };

/** Where her arms leave her as she stands there, from the last to the first: shares of the page's width. */
const ROOTS = { desktop: [0.373, 0.713], phone: [0.385, 0.700] } as const;
/** The middle of all she holds up: over her back, which is not the middle of the page, for her tail is long and thin. */
const OVER = { desktop: 0.545, phone: 0.52 } as const;
export const rootAt = (i: number, arms: number): number => (i + 0.5) / arms;

/** Which arm takes which: each the one that leaves her nearest to it, and none crosses another. `at`: where each lies, counted in arms, from the stern. */
export function nearest(at: readonly number[], arms: number): readonly (number | null)[] {
  let last = -1;
  return at.map((x, i) => (i >= arms ? null : (last = Math.max(last + 1, Math.min(arms - Math.min(at.length, arms) + i, Math.round(x))))));
}

/** One wreck at a time is in her upper hands, with each thing that can be had of it. The others wait in what hands are left (asked for so, 2026-12-23). */
export function layOf(box: Pick<DesignBox, "size" | "form">, wrecks: readonly Held[], shown: number, waits: readonly number[], arms: number): Laid {
  const phone = box.form === "phone", { w, h } = box.size, now = wrecks[shown], roots = ROOTS[phone ? "phone" : "desktop"];
  if (now === undefined) return { up: [], waiting: [] };
  const cards: readonly (CardOffer | null)[] = [...now.parts, null], n = cards.length;
  const gap = phone ? 8 : 24, col = Math.min(phone ? 194 : 290, (w - (phone ? 16 : 96) - gap * (n - 1)) / n), all = col * n + gap * (n - 1), left = Math.min(w - all - (phone ? 6 : 30), w * OVER[phone ? "phone" : "desktop"] - all / 2);
  const top = phone ? 43 : 64, high = h * (phone ? 0.205 : 0.233), y = h * (phone ? 0.385 : 0.32), words = y - high / 2 - top - (phone ? 0 : 6);
  const xs = cards.map((_, i) => left + col / 2 + i * (col + gap));
  const has = nearest(xs.map((x) => ((x / w - roots[0]) / (roots[1] - roots[0])) * arms - 0.5), Math.max(1, arms - (waits.length > 0 ? 1 : 0)));
  const up = cards.map((card, i): HandSpot => {
    const x = xs[i] as number, foot = y + high / 2;
    return { id: `${shown}:${card?.id ?? "wreck"}`, wreck: shown, foe: now.foe, card, words, arm: has[i] ?? null, waits: false, thing: { x, y, w: Math.min(col, high * 1.35), h: high }, all: { x, y: (top + foot) / 2, w: col, h: foot - top } };
  });
  // What waits lies along her back: the first over her brow, the next by her stern, each in the free hand that is nearest, and what comes after them in the same hand (asked for so, 2026-12-23).
  const free = Array.from({ length: arms }, (_, i) => i).filter((i) => !has.includes(i)), wide = phone ? 64 : 150, tall = wide * 0.56, name = phone ? 16 : 26;
  // Each has its place for as long as it waits, and none moves over to the other end when one is dealt with. With one hand free, that has them all.
  const slot = (wreck: number): number => (wreck + wrecks.length - 1) % wrecks.length, atBow = (wreck: number): boolean => free.length < 2 || slot(wreck) % 2 === 0;
  const waiting = waits.map((wreck): HandSpot => {
    const bow = atBow(wreck), far = waits.filter((x) => atBow(x) === bow && slot(x) < slot(wreck)).length, arm = (bow ? free.at(-1) : free[0]) ?? null;
    const thing: Sized = { x: w * (bow ? 0.862 : 0.196) + (bow ? 1 : -1) * far * wide * 0.35, y: h * (bow ? 0.565 : 0.572) - far * tall * 1.05, w: wide, h: tall };
    return { id: `${wreck}:wreck`, wreck, foe: wrecks[wreck]?.foe ?? "", card: null, words: 0, arm, waits: true, thing, /* its name stands over it, for under it is her skin */ all: { ...thing, y: thing.y + 0.1 * tall - name / 2, h: 0.8 * tall + name }, end: bow ? "bow" : "stern" };
  });
  return { up, waiting };
}
