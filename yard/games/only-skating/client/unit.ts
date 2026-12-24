// One size for everything on a fight's page (docs/yard/only-skating/frame.md): it was drawn at 1728 by 934 on a desk and at
// 844 by 390 on a phone, and every other page is that one, larger or smaller. What is measured in its px is written with
// `u`, once `unit` is set round it; a layout counts with `unitOf`.

import type { CSSProperties } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";

/** The pages these things were drawn on. */
const DRAWN = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;
/** One px of that page on this one, in design px: a page's height says how large it is, and on a phone its width too. */
export const unitOf = (box: Pick<DesignBox, "form" | "size">): number => (box.form === "phone" ? Math.min(box.size.w / DRAWN.phone.w, box.size.h / DRAWN.phone.h) : box.size.h / DRAWN.desk.h);
export const unit = (k: number): CSSProperties => ({ ["--u" as string]: `${k}px` });
/** So many of them. */
export const u = (n: number): string => `calc(var(--u, 1px) * ${n})`;
/** The same for letters `n` high: as much larger as the player has the page's words (TEXT in Settings), under the shell's one rule for that (theme/text.ts `asText`). */
export const letters = (n: number): string => `calc(var(--u, 1px) * (${n} + ${Math.min(n, 16)} * var(--text-more, 0)))`;
