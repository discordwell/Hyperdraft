// What a filled step told him (story/found.ts): a slip of his notebook comes out from under the case band as the step is
// stamped, in the empty strip beside it, and stands there until the next one takes its place. It holds nothing up and
// takes no press. The ones before it are their tiles' words.

import type { StepKey } from "@yard/core";
import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { sound } from "../audio/door.ts";
import { paced } from "../shared/app/pace.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { PHONE } from "../shared/layout/phone.ts";
import type { Band } from "./band.ts";

export type Told = { readonly key: StepKey; readonly text: string };

/** The newest answer among the band's tiles as they are drawn now; `order`, the steps in the order they filled. */
export function lastFound(band: Band, order: readonly StepKey[]): Told | null {
  const told = [...band.beats.flatMap((b) => b.tiles), ...(band.optional === null ? [] : [band.optional])].flatMap((t) => (t.found === null ? [] : [{ key: t.key, text: t.found }]));
  return told.reduce<Told | null>((a, b) => (a === null || order.indexOf(b.key) >= order.indexOf(a.key) ? b : a), null);
}

/** Its letters, its widest and its margins, in parts of the screen's u. */
const SLIP = { letters: 21, wide: 230, pad: 12, under: 12 } as const;

export function FoundSlip(props: { readonly last: Told | null; readonly panel: RefObject<HTMLDivElement | null>; readonly room: Rect; readonly fit: number; readonly u: number; readonly phone: boolean }) {
  const { last, panel, room, fit, u } = props;
  const [edge, setEdge] = useState<{ readonly x: number; readonly h: number } | null>(null);
  useLayoutEffect(() => {
    const el = panel.current;
    if (el === null) return;
    const x = room.x + el.offsetWidth * fit;
    const h = el.offsetHeight * fit;
    if (edge === null || Math.abs(edge.x - x) > 0.5 || Math.abs(edge.h - h) > 0.5) setEdge({ x, h });
  });
  // The one that stood there when the page opened did not come just now.
  const key = last?.key ?? null;
  const stood = useRef(key);
  const fresh = key !== null && key !== stood.current;
  useEffect(() => {
    if (fresh && paced(1) > 0) sound("fly", { inMs: paced(300) });
  }, [key]);
  if (last === null || edge === null) return null;
  const size = Math.max(SLIP.letters * u, props.phone ? PHONE.text : 0);
  const left = edge.x - SLIP.under * u;
  return (
    <div style={{ position: "absolute", left, top: room.y, width: Math.min(SLIP.wide * u, room.x + room.w - left), height: edge.h, overflow: "hidden", pointerEvents: "none", zIndex: "var(--z-live)", filter: "drop-shadow(3px 3px 0 var(--shadow))" }}>
      <div key={last.key} className="enc-found" data-found-step={last.key} data-fresh={fresh ? "true" : undefined} role="status" style={{ left: 0, top: "8%", height: "84%", maxWidth: "100%", padding: `0 ${SLIP.pad * u}px 0 ${(SLIP.under + SLIP.pad) * u}px`, fontSize: size }}>
        {last.text}
      </div>
    </div>
  );
}
