// One size for everything on a fight's page (docs/yard/only-skating/frame.md): it was drawn at 1728 by 934 on a desk and at
// 844 by 390 on a phone, and every other page is that one, larger or smaller. What is measured in its px is written with
// `u`, once `unit` is set round it; a layout counts with `unitOf`.

import type { CSSProperties } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";

/** The pages these things were drawn on. */
const DRAWN = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390, /** As narrow as all of it still stands beside each other. */ narrow: 780 } } as const;
/** One px of that page on this one, in design px: a page's height says how large it is, and on a phone its width too. */
export const unitOf = (box: Pick<DesignBox, "form" | "size">): number => (box.form === "phone" ? Math.min(box.size.w / DRAWN.phone.narrow, box.size.h / DRAWN.phone.h) : box.size.h / DRAWN.desk.h);
export const unit = (k: number): CSSProperties => ({ ["--u" as string]: `${k}px` });
/**
 * Her board at the foot of a phone's fight, on a page that is higher for its width than the one it was drawn on: so far further down it ends (`--down`), and so much higher it is
 * (`--tall`), px of the page as drawn. What stands on it takes the two off `boardAt`; both are nothing on a desk, and on a phone as it was drawn.
 */
export const boardStands = (box: Pick<DesignBox, "size" | "form">, bandTop: number): CSSProperties => {
  const k = unitOf(box), down = box.size.h - DRAWN.phone.h * k;
  return { ["--down" as string]: `${down}px`, ["--tall" as string]: `${Math.max(0, down - (bandTop - BOARD_TOP * k))}px` };
};
/** Where her board's top was drawn on a phone's page. */
const BOARD_TOP = 264;
/** A place `y` down the page on that board: `of` what it is higher by, a thing at its top has none over it, one in its middle half, one at its foot all. */
export const boardAt = (y: number, of: 0 | 0.5 | 1): string => `calc(var(--u, 1px) * ${y} + var(--down, 0px) - var(--tall, 0px) * ${1 - of})`;
/** So many of them. */
export const u = (n: number): string => `calc(var(--u, 1px) * ${n})`;
/** The same for letters `n` high: as much larger as the player has the page's words (TEXT in Settings), under the shell's one rule for that (theme/text.ts `asText`). */
export const letters = (n: number): string => `calc(var(--u, 1px) * (${n} + ${Math.min(n, 16)} * var(--text-more, 0)))`;
