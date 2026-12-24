// With little health left the night closes in from the edges of the picture, as deep as he is near the end: the moth alone
// showed it, and the sea, the light and the picture's edge stood as at full health (from film, 2026-12-24).

import type { CSSProperties } from "react";
import { HURT } from "./skin/tells.ts";

/** How deep the night has closed in: 0 with a third of all health or more, 1 with none. */
export const faintAt = (hp: number, most: number): number => (hp <= 0 || most <= 0 ? 0 : Math.max(0, 1 - hp / most / HURT));

export function Faint({ hp, most }: { readonly hp: number; readonly most: number }) {
  return <div aria-hidden="true" className="faint" style={{ "--faint": faintAt(hp, most).toFixed(3) } as CSSProperties}><i /></div>;
}
