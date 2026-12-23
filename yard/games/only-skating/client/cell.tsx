// A thing in a seller's tray (sellers.tsx, offer.tsx): its cell, lit while something is on it.

import type { CSSProperties } from "react";
import { useState } from "react";

/** A cell of a tray while a pointer or the keys are on it, and what tells of it; `told` hears it too, for whoever stands beside it. */
export function useLit(told?: (on: boolean) => void): readonly [boolean, { readonly onPointerEnter: () => void; readonly onPointerLeave: () => void; readonly onFocus: () => void; readonly onBlur: () => void }] {
  const [on, setOn] = useState(false);
  const set = (now: boolean): void => {
    setOn(now);
    told?.(now);
  };
  return [on, { onPointerEnter: () => set(true), onPointerLeave: () => set(false), onFocus: () => set(true), onBlur: () => set(false) }];
}
/** A cell in its tray: a line between it and the one before it, and lit while something is on it. */
export const cellStyle = (on: boolean, first: boolean, phone: boolean): CSSProperties => ({ flex: "1 1 0", minWidth: 0, minHeight: 0, display: "flex", background: on ? "color-mix(in srgb, var(--game-iron-edge) 22%, transparent)" : "transparent", ...(first ? {} : phone ? { borderTop: LINE } : { borderLeft: LINE }) });
const LINE = "var(--stroke-hair) solid color-mix(in srgb, var(--game-iron-edge) 34%, transparent)";
/** A thing's picture in its cell. */
export const picStyle = (on: boolean, px: number): CSSProperties => ({ position: "relative", width: px, height: px, flex: "none", borderRadius: 6, overflow: "hidden", transition: "filter 120ms", filter: on ? "brightness(1.35)" : "none" });
