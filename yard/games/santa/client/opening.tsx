// A present opens: the lid goes up, the paper falls open, and light comes out of it as a flat star with a hard edge that goes over the whole room.
// The stage's own move `opens` (beats.tsx), drawn where the parcel was held up (told.ts `held`).

import type { CSSProperties } from "react";
import { INK } from "./skin.tsx";

/** A star of `n` points, each other point `inner` as far out, no two points alike. */
const star = (n: number, inner: number, r: number): string =>
  Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n, k = r * (i % 2 === 0 ? 0.82 + ((i * 7) % 5) * 0.09 : inner); return `${i === 0 ? "M" : "L"}${(k * Math.sin(a)).toFixed(1)} ${(-k * Math.cos(a)).toFixed(1)}`; }).join("") + "Z";
const OUTER = star(13, 0.5, 100), INNER = star(11, 0.56, 62);

/** `ms`: how long it takes as the replay runs now. `w`: the parcel's width. */
export function Opening({ x, y, w, ms }: { readonly x: number; readonly y: number; readonly w: number; readonly ms: number }) {
  const on = (name: string, share: number, late = 0): CSSProperties => ({ animation: `${name} ${Math.round(ms * share)}ms ${Math.round(ms * late)}ms both`, transformBox: "view-box" as never }), ink = { stroke: INK.ink, strokeWidth: 3.6, strokeLinejoin: "round" } as const;
  return (
    <div data-region="opening" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <i style={{ position: "absolute", inset: 0, background: INK.lightPale, "--at": `${x + w / 2}px ${y + w * 0.3}px`, ...on("santa-wave", 1.2, 0.22) } as CSSProperties} />
      <svg width={w} height={w * 0.84} viewBox="0 0 100 84" style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
        <g style={{ ...on("santa-burst", 1, 0.16), transformOrigin: "50px 28px" }}><g transform="translate(50 28)"><path d={OUTER} fill={INK.light} {...ink} strokeWidth="2.600" /><path d={INNER} fill={INK.snow} /></g></g>
        <g style={{ ...on("santa-falls", 0.5, 0.75) }}>
          <path d="M5 33L38 21L95 27L64 40Z" fill={INK.lightPale} {...ink} />
          <path d="M5 33L64 40V81L5 72Z" fill={INK.snow} {...ink} /><path d="M64 40L95 27V65L64 81Z" fill={INK.shade} {...ink} />
          <path d="M33 37V77M80 33V73" fill="none" stroke={INK.fir} strokeWidth="5" />
          <g style={{ ...on("santa-flap", 0.4, 0.14), transformOrigin: "34px 37px" }}><path d="M5 33L64 40L58 52L2 45Z" fill={INK.snow} {...ink} /></g>
        </g>
        <g style={{ ...on("santa-lid", 0.9), transformOrigin: "50px 30px" }}>
          <path d="M5 33L38 21L95 27L64 40Z" fill={INK.snow} {...ink} /><path d="M33 36.500L65 24" stroke={INK.fir} strokeWidth="5" />
          <g {...ink} strokeWidth="3"><path d="M33 30v-4a17 7.500 0 0 1 34 0v4a17 7.500 0 0 1-34 0Z" fill={INK.grey} /><path d="M37 25v-3a13 6.500 0 0 1 26 0v3a13 6.500 0 0 1-26 0Z" fill={INK.redDark} /><ellipse cx="50" cy="22" rx="13" ry="6.500" fill={INK.red} /></g>
        </g>
      </svg>
    </div>
  );
}
