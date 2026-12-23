// A field of wrecks, deep: some far off in the haze, some nearer, and two so near that they are only dark. All of them go
// slowly by, the near ones faster (asked for so, 2026-12-23). A layer is one picture for the browser to move.

import type { CSSProperties, ReactNode } from "react";
import { useMemo } from "react";
import { painted } from "./art.ts";
import { dealt } from "./shapes.ts";

/** So many broken ships there are (`art/hulks.mjs`). */
const KINDS = 8;
/** Of each layer: how far it goes by, and its wrecks, each with its middle and how wide it is in hundredths of the window. */
const LAYERS = {
  far: { by: "-1.6%", at: [[7, 17, 6], [19, 43, 8], [29, 12, 5], [44, 28, 7], [60, 13, 6], [72, 42, 9], [86, 22, 5], [95, 50, 7], [52, 47, 5]] },
  mid: { by: "-5%", at: [[10, 33, 19], [34, 58, 14], [88, 52, 20], [72, 21, 13]] },
  near: { by: "-13%", at: [[2, 84, 44], [104, 11, 40]] },
} as const;

export function Wreckage({ act }: { readonly act: number }): ReactNode {
  return useMemo(() => {
    const r = dealt(`field${act}`);
    return Object.entries(LAYERS).map(([far, { by, at }], k) => (
      <div key={far} className="hf-hulks" data-far={far} style={{ "--by": by } as CSSProperties}>
        {at.map(([x, y, w], i) => <img key={i} src={painted(`hulk/${(i * 3 + k * 2 + act) % KINDS}`) ?? undefined} alt="" style={{ left: `${x - w / 2 + 3 * (r() - 0.5)}%`, top: `${y + 5 * (r() - 0.5)}%`, width: `${w}%`, transform: `translateY(-50%) rotate(${(far === "near" ? 30 : 360) * (r() - 0.5)}deg)` }} />)}
      </div>
    ));
  }, [act]);
}
