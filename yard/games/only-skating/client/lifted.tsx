// A foe takes cards of her next hand (the line's `lifted`, mechanics/line/foes.ts): they go out of the draw pile to him, one
// behind the other, so that one sees who has them before her turn opens short.

import { useEffect, useRef, useState } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { Point } from "../../../packages/shell/src/page.ts";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import { HOLD } from "./beats.tsx";
import type { Lifted } from "./shape.tsx";
import { ZONE } from "./shape.tsx";
import { clamp01, useSince } from "./sum.tsx";

/** The card on its way: `at` is where on him it goes. */
export function LiftFlight(props: { readonly lifted: Lifted | null; readonly at: (uid: number) => Point | null; readonly phone?: boolean }) {
  const { lifted } = props;
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const t = useSince(lifted);
  const here = useRef<HTMLDivElement>(null);
  const [from, setFrom] = useState<Point | null>(null);
  const when = lifted === null ? null : `${lifted.replay}:${lifted.at}`;
  useEffect(() => {
    if (when === null) return;
    const el = here.current?.closest('[data-region="fight"]')?.querySelector(`[data-zone="${ZONE.draw}"]`) ?? null;
    const r = el === null ? null : designRect(el);
    setFrom(r === null ? null : { x: r.x + r.w / 2, y: r.y + r.h / 2 });
  }, [when]);
  const to = lifted === null ? null : props.at(lifted.foe);
  if (lifted === null || still || t === null || t >= HOLD.lifts) return null;
  const far = clamp01(t / HOLD.lifts);
  const eased = far * far * (3 - 2 * far);
  const h = props.phone === true ? 52 : 104;
  return (
    <div ref={here} aria-hidden="true" data-lift-flight="" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "calc(var(--z-live) + 3)" }}>
      {from !== null && to !== null && (
        <span style={{ position: "absolute", boxShadow: Array.from({ length: Math.min(5, lifted.n - 1) }, (_, i) => `${-(i + 1) * h * 0.075}px ${(i + 1) * h * 0.03}px 0 0 var(--paper), ${-(i + 1) * h * 0.075 - h / 40}px ${(i + 1) * h * 0.03}px 0 0 var(--ink)`).join(", ") || undefined, left: from.x + (to.x - from.x) * eased, top: from.y + (to.y - from.y) * eased - Math.sin(far * Math.PI) * h, width: Math.round(h / 1.4), height: h, boxSizing: "border-box", transform: `translate(-50%, -50%) rotate(${Math.round(-14 + 34 * eased)}deg) scale(${1 - 0.45 * far * far})`, borderRadius: h / 13, background: "var(--paper)", color: "var(--on-paper)", border: `${h / 26}px solid var(--ink)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Glyph name="deck" size={Math.round(h * 0.42)} />
        </span>
      )}
    </div>
  );
}
