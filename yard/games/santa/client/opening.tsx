// A present opens: from where it was held up (told.ts `held`) it goes into his hands, who kneels with it, and light comes out of it as a flat star
// with a hard edge that goes over the whole room. The stage's own move `opens` (beats.tsx).

import type { CSSProperties } from "react";
import type { Point } from "../../../packages/shell/src/game.ts";
import { Parcel } from "./presents.tsx";
import { INK } from "./skin.tsx";

/** A star of `n` points, each other point `inner` as far out, no two points alike. */
const star = (n: number, inner: number, r: number): string =>
  Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n, k = r * (i % 2 === 0 ? 0.82 + ((i * 7) % 5) * 0.09 : inner); return `${i === 0 ? "M" : "L"}${(k * Math.sin(a)).toFixed(1)} ${(-k * Math.cos(a)).toFixed(1)}`; }).join("") + "Z";
const OUTER = star(13, 0.5, 100), INNER = star(11, 0.56, 62);

/** `ms`: how long it takes as the replay runs now. `w`: how wide it is held up; `hands`: where he opens it. */
export function Opening({ x, y, w, ms, hands }: { readonly x: number; readonly y: number; readonly w: number; readonly ms: number; readonly hands: Point }) {
  const on = (name: string, share: number, late = 0): CSSProperties => ({ animation: `${name} ${Math.round(ms * share)}ms ${Math.round(ms * late)}ms both` }), size = w * 1.36;
  return (
    <div data-region="opening" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <i style={{ position: "absolute", inset: 0, background: "rgb(120, 104, 60)", mixBlendMode: "color-dodge", "--at": `${hands.x}px ${hands.y}px`, ...on("santa-wave", 1.2, 0.24) } as CSSProperties} />
      <svg width={size} height={size} viewBox="-100 -100 200 200" style={{ position: "absolute", left: hands.x - size / 2, top: hands.y - size / 2, overflow: "visible", ...on("santa-burst", 1, 0.2) }}><path d={OUTER} fill={INK.light} stroke={INK.ink} strokeWidth="2.600" strokeLinejoin="round" /><path d={INNER} fill={INK.snow} /></svg>
      <span style={{ position: "absolute", left: x, top: y, "--to": `${hands.x - x - w / 2}px ${hands.y - y - w * 0.42}px`, ...on("santa-taken", 0.24) } as CSSProperties}><Parcel w={w} /></span>
    </div>
  );
}
