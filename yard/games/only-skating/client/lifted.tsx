// A foe takes cards of her next hand (the line's `lifted`, mechanics/line/foes.ts): they go out of the draw pile to him, one
// behind another (blows.ts `liftsOf`), and lie fanned in his hand until he has the last, so that one sees who has how many
// of them before her turn opens short.

import { useEffect, useRef, useState } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { Point } from "../../../packages/shell/src/page.ts";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import { LIFTS, liftsOf } from "./blows.ts";
import type { Lifted } from "./shape.tsx";
import { ZONE } from "./shape.tsx";
import { clamp01, useSince } from "./sum.tsx";

/** A card of hers in somebody else's hands, its back to her: its middle at `x` and `y`, `h` high, turned by `turn` degrees. */
export function TakenCard(props: { readonly x: number; readonly y: number; readonly h: number; readonly turn: number; readonly scale: number }) {
  const { x, y, h, turn, scale } = props;
  return (
    <span data-taken-card="" style={{ position: "absolute", left: x, top: y, width: Math.round(h / 1.4), height: h, boxSizing: "border-box", transform: `translate(-50%, -50%) rotate(${Math.round(turn)}deg) scale(${scale})`, borderRadius: h / 13, background: "var(--paper)", color: "var(--on-paper)", border: `${h / 26}px solid var(--ink)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Glyph name="deck" size={Math.round(h * 0.42)} />
    </span>
  );
}

/** The cards on their way: `at` is where on him they go. */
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
  if (lifted === null || still || t === null) return null;
  const { leaves, all } = liftsOf(lifted.n);
  if (t >= all) return null;
  const h = props.phone === true ? 52 : 104;
  return (
    <div ref={here} aria-hidden="true" data-lift-flight="" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "calc(var(--z-live) + 3)" }}>
      {from !== null &&
        to !== null &&
        leaves.map((sets, i) => {
          if (t < sets) return null;
          const far = clamp01((t - sets) / LIFTS.fly), eased = far * far * (3 - 2 * far);
          const fan = (i - (leaves.length - 1) / 2) * eased;
          return <TakenCard key={i} x={from.x + (to.x - from.x) * eased + fan * h * 0.2} y={from.y + (to.y - from.y) * eased - Math.sin(far * Math.PI) * h} h={h} turn={-14 + 24 * eased + 9 * fan} scale={1 - 0.45 * far * far} />;
        })}
    </div>
  );
}
