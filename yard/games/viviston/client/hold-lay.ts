// Where everything stands that she holds after a fight, and which of her arms has it: reckoned from the page's size alone, before anything is drawn.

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
  /** It waits, small, in one of her lower hands. */
  readonly waits: boolean;
};
type Held = { readonly foe: string; readonly parts: readonly CardOffer[] };
export type Laid = { readonly up: readonly HandSpot[]; readonly waiting: readonly HandSpot[] };

/** Where her arms leave her as she stands there, from the last to the first: shares of the page's width. */
const ROOTS = [0.373, 0.713] as const;
export const rootAt = (i: number, arms: number): number => (i + 0.5) / arms;

/** Which arm takes which: each the one that leaves her nearest to it, and none crosses another. `at`: where each lies, counted in arms, from the stern. */
export function nearest(at: readonly number[], arms: number): readonly (number | null)[] {
  let last = -1;
  return at.map((x, i) => (i >= arms ? null : (last = Math.max(last + 1, Math.min(arms - Math.min(at.length, arms) + i, Math.round(x))))));
}

/** One wreck at a time is in her upper hands, with each thing that can be had of it. The others wait below in what hands are left (asked for so, 2026-12-23). */
export function layOf(box: Pick<DesignBox, "size" | "form">, wrecks: readonly Held[], shown: number, waits: readonly number[], arms: number): Laid {
  const phone = box.form === "phone", { w, h } = box.size, now = wrecks[shown];
  if (now === undefined) return { up: [], waiting: [] };
  const cards: readonly (CardOffer | null)[] = [...now.parts, null], n = cards.length;
  const gap = phone ? 10 : 30, col = Math.min(phone ? 204 : 304, (w - (phone ? 16 : 96) - gap * (n - 1)) / n), left = (w - col * n - gap * (n - 1)) / 2;
  const top = phone ? 43 : 64, high = h * (phone ? 0.235 : 0.233), y = h * (phone ? 0.41 : 0.32), words = y - high / 2 - top - (phone ? 0 : 6);
  const xs = cards.map((_, i) => left + col / 2 + i * (col + gap)), root = (i: number): number => w * (ROOTS[0] + (ROOTS[1] - ROOTS[0]) * rootAt(i, arms));
  const has = nearest(xs.map((x) => ((x / w - ROOTS[0]) / (ROOTS[1] - ROOTS[0])) * arms - 0.5), Math.max(1, arms - (waits.length > 0 ? 1 : 0)));
  const up = cards.map((card, i): HandSpot => {
    const x = xs[i] as number, foot = y + high / 2;
    return { id: `${shown}:${card?.id ?? "wreck"}`, wreck: shown, foe: now.foe, card, words, arm: has[i] ?? null, waits: false, thing: { x, y, w: Math.min(col, high * 1.35), h: high }, all: { x, y: (top + foot) / 2, w: col, h: foot - top } };
  });
  const free = Array.from({ length: arms }, (_, i) => i).filter((i) => !has.includes(i)), hands = Math.max(1, Math.min(free.length, waits.length));
  const wide = phone ? 64 : 150, tall = wide * 0.7, below = h * (phone ? 0.86 : 0.8);
  const waiting = waits.map((wreck, j): HandSpot => {
    const nth = Math.floor((j * hands) / waits.length), arm = free[nth] ?? null, mates = waits.filter((_, q) => Math.floor((q * hands) / waits.length) === nth).length, among = j - waits.findIndex((_, q) => Math.floor((q * hands) / waits.length) === nth);
    const at: Sized = { x: root(arm ?? 0) + (among - (mates - 1) / 2) * wide * 1.06, y: below, w: wide, h: tall };
    return { id: `${wreck}:wreck`, wreck, foe: wrecks[wreck]?.foe ?? "", card: null, words: 0, arm, waits: true, thing: at, all: { ...at, h: tall + (phone ? 16 : 26), y: at.y + (phone ? 8 : 13) } };
  });
  return { up, waiting };
}
