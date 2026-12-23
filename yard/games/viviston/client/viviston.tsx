// Viviston as the chart shows it: a grown city in the dark, one quarter to each light. The outermost go dark first, the
// heart last, and those a journey would cost flicker while it is pointed at.

import { useMemo } from "react";
import type { At } from "./orbit.ts";
import { dealt } from "./shapes.ts";

type Quarter = { readonly at: At; readonly limb: string; readonly lamps: string };
const [W, H] = [220, 128];

/** The quarters, from the heart outwards: each has grown out of one that is nearer to it. */
function grow(many: number): readonly Quarter[] {
  const r = dealt("viviston");
  const heart: At = { x: W * 0.47, y: H * 0.56 };
  const out: { at: At; from: At }[] = [{ at: heart, from: heart }];
  const apart = Math.sqrt((W * H * 0.36) / many);
  while (out.length < many) {
    let best: { at: At; from: At } | null = null;
    let least = Infinity;
    for (let i = 0; i < 60; i++) {
      const from = (out[Math.floor(r() * out.length)] as { at: At }).at;
      // It grows along its length, and here and there a tower stands up out of it.
      const a = r() * Math.PI * 2;
      const step = apart * (1 + r() * 0.35);
      const at = { x: from.x + Math.cos(a) * step * 1.3, y: from.y + Math.sin(a) * step * 0.86 };
      if (at.x < 9 || at.x > W - 9 || at.y < 9 || at.y > H - 9 || out.some((q) => Math.hypot((q.at.x - at.x) / 1.2, q.at.y - at.y) < apart * 0.8)) continue;
      const far = Math.hypot((at.x - heart.x) * 0.52, (at.y - heart.y) * (at.y < heart.y ? 0.95 : 1.5)) + r() * 13;
      if (far < least) [best, least] = [{ at, from }, far];
    }
    if (best !== null) out.push(best);
  }
  const f = (n: number): string => n.toFixed(1);
  return out.map(({ at, from }) => {
    const mid = { x: (at.x + from.x) / 2 + (r() - 0.5) * 7, y: (at.y + from.y) / 2 + (r() - 0.5) * 7 };
    const lamps = Array.from({ length: 13 }, (_, i) => {
      // Half of them along the limb it grew by, the others about its end.
      const t = i < 6 ? 0.35 + (i / 6) * 0.65 : 1;
      const wide = i < 6 ? 3.4 : 9.5;
      const [x, y] = [from.x + (at.x - from.x) * t + (r() - 0.5) * wide, from.y + (at.y - from.y) * t + (r() - 0.5) * wide];
      return `M${f(x)} ${f(y)}h.01`;
    }).join("");
    return { at, limb: `M${f(from.x)} ${f(from.y)}Q${f(mid.x)} ${f(mid.y)} ${f(at.x)} ${f(at.y)}`, lamps };
  });
}

/** `lit` of its `max` quarters are lit, and `to` would be. */
export function Viviston({ lit, to, max, w }: { readonly lit: number; readonly to: number; readonly max: number; readonly w: number }) {
  const quarters = useMemo(() => grow(max), [max]);
  return (
    <svg className="pl-viviston" viewBox={`0 0 ${W} ${H}`} width={w} height={(w * H) / W} aria-hidden="true">
      <path className="glow" d={quarters.slice(0, lit).map((q) => `M${q.at.x.toFixed(1)} ${q.at.y.toFixed(1)}h.01`).join("")} />
      {quarters.map((q, i) => (
        // The lights that come on again for what she carries are the next ones out from those that are left.
        <g key={i} data-lit={i < lit} data-goes={i < lit && i >= to} data-comes={i >= lit && i < to}><path className="limb" d={q.limb} /><path className="lamps" d={q.lamps} /></g>
      ))}
    </svg>
  );
}
