// A row of what she holds up, over her back: where each thing stands, how high its words may be, and which of her arms has it (asked for so, 2026-12-23).
// Reckoned from the page's size alone, before anything is drawn (`hands.tsx`).

import type { DesignBox } from "../../../packages/shell/src/game.ts";

/** A place by its middle, in the page's own pixels. */
export type Sized = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** How much larger the one is that is pointed at. */
export const NEAR = 1.06;
/** The thing itself; `all` that is pressed for it, its words over it; `words`: how high those may be. `arm`: counted from her stern, null: she has not that many. */
export type InRow = { readonly thing: Sized; readonly all: Sized; readonly words: number; readonly arm: number | null };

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

/** How wide the place of one is at most: its words have to stand there. */
export const WIDE = { desktop: 290, phone: 194 } as const;
/** `n` things in a row over her back, `arms` of hers for them. `mid`: over which place its middle is. */
export function rowOf(box: Pick<DesignBox, "size" | "form">, n: number, arms: number, wide: number = WIDE[box.form === "phone" ? "phone" : "desktop"], mid: number = box.size.w * OVER[box.form === "phone" ? "phone" : "desktop"]): readonly InRow[] {
  const phone = box.form === "phone", { w, h } = box.size, roots = ROOTS[phone ? "phone" : "desktop"];
  const gap = phone ? 8 : 24, col = Math.min(wide, (w - (phone ? 16 : 96) - gap * (n - 1)) / n), all = col * n + gap * (n - 1), left = Math.min(w - all - (phone ? 6 : 30), mid - all / 2);
  const top = phone ? 43 : 64, high = h * (phone ? 0.205 : 0.2), y = h * (phone ? 0.385 : 0.302), words = y - high / 2 - top - (phone ? 0 : 6), foot = y + high / 2;
  const xs = Array.from({ length: n }, (_, i) => left + col / 2 + i * (col + gap)), has = nearest(xs.map((x) => ((x / w - roots[0]) / (roots[1] - roots[0])) * arms - 0.5), arms);
  return xs.map((x, i) => ({ thing: { x, y, w: Math.min(col, high * 1.35), h: high }, all: { x, y: (top + foot) / 2, w: col, h: foot - top }, words, arm: has[i] ?? null }));
}
