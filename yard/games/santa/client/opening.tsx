// A present opens: from where it was held up (told.ts `held`), or from the window of whoever gives it back in the last fight, it goes into his hands,
// who kneels with it, and its paper and string fly off. No light comes out of it (the owner, 2026-12-25). The stage's own move `opens` (beats.tsx).

import type { CSSProperties } from "react";
import type { Point } from "../../../packages/shell/src/game.ts";
import { Parcel } from "./presents.tsx";
import { INK } from "./skin.tsx";

/** What flies off, from the middle of 200 by 200: torn paper, each piece where it lies at its furthest and how it is turned, and two ends of string. */
const PAPER = [[-70, -48, 20], [-34, -82, -35], [14, -90, 12], [62, -66, 48], [84, -14, -18], [58, 40, 30], [-58, 34, -50], [-88, -4, 8]] as const;

/** `ms`: how long it takes as the replay runs now. `x`, `y`, `w`: where it comes from and how wide it is there; `hands`: where he opens it. */
export function Opening({ x, y, w, ms, hands }: { readonly x: number; readonly y: number; readonly w: number; readonly ms: number; readonly hands: Point }) {
  const on = (name: string, share: number, late = 0): CSSProperties => ({ animation: `${name} ${Math.round(ms * share)}ms ${Math.round(ms * late)}ms both` }), size = w * 1.2;
  return (
    <div data-region="opening" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <svg width={size} height={size} viewBox="-100 -100 200 200" strokeLinejoin="round" strokeLinecap="round" style={{ position: "absolute", left: hands.x - size / 2, top: hands.y - size / 2, overflow: "visible", ...on("santa-burst", 1, 0.2) }}>
        {PAPER.map(([px, py, turn], i) => <path key={turn} d="M-13 -9L4 -12L14 -3L8 10L-6 7L-14 11Z" transform={`translate(${px} ${py}) rotate(${turn})`} fill={i % 3 === 1 ? INK.shade : INK.snow} stroke={INK.ink} strokeWidth="2.6" />)}
        {["M-46 -20C-60 -34 -44 -44 -54 -60", "M36 -34C52 -42 44 -56 60 -40"].map((d) => <g key={d} fill="none"><path d={d} stroke={INK.ink} strokeWidth="8" /><path d={d} stroke={INK.fir} strokeWidth="4" /></g>)}
      </svg>
      <span style={{ position: "absolute", left: x, top: y, "--to": `${hands.x - x - w / 2}px ${hands.y - y - w * 0.42}px`, ...on("santa-taken", 0.24) } as CSSProperties}><Parcel w={w} /></span>
    </div>
  );
}
