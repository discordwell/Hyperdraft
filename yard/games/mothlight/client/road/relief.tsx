// The chart's picture: the act's own coast as a sea seen from high up, on a stage of its own (skin/relief/). It is one canvas
// that goes from chart to chart. Where a screen has no graphics for it the drawn chart stands in its place (skin/chart.ts).

import type { ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { later, useLater } from "../../../../packages/shell/src/app/later.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { useOwnStage } from "../../../../packages/shell/src/cinema/available.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { makeCalm } from "../phone/calm.ts";
import type { Picture } from "./place.tsx";
import { Mark, Painted } from "./place.tsx";
import { markOf } from "./skin/marks.ts";
import type { Point } from "./skin/chart.ts";
import type { ChartStage, Coast, Seen } from "./skin/relief/stage.ts";

export type { Coast, Seen, StopSeen } from "./skin/relief/stage.ts";
const RELIEF = later(() => import("./skin/relief/stage.ts"));
let stage: ChartStage | null = null, gaveUp = false;
const told = new Set<() => void>();
const onGaveUp = (tell: () => void): (() => void) => { told.add(tell); return () => told.delete(tell); };
function givesUp(error: unknown): void {
  console.warn("Using the drawn chart", error);
  gaveUp = true;
  stage = null;
  for (const tell of told) tell();
}
/** Whether the chart is a sea here, and not a drawing. */
export function useRelief(): boolean {
  const own = useOwnStage(), { lost } = useLater(RELIEF), gone = useSyncExternalStore(onGaveUp, () => gaveUp, () => false);
  return own && !lost && !gone;
}
/** Has a coast made before its chart is come to: fetched and built while the page before is looked at. A new act's is built as the chart of the old one comes up behind the clouds. */
export function useReliefAhead(key: string, coast: () => Coast): void {
  const relief = useRelief();
  useEffect(() => {
    if (!relief) return;
    let active = true;
    const t = setTimeout(async () => { if (await RELIEF.want() && active) try { await standing()?.ready(coast()); } catch (error) { givesUp(error); } }, 120);
    return () => { active = false; clearTimeout(t); };
  }, [relief, key]);
}
function standing(): ChartStage | null {
  const { it } = RELIEF.now();
  if (it === null || gaveUp) return null;
  if (stage === null) {
    // A machine may give the sea its picture and none to the chart after it: the page stopped there (2026-12-26).
    try { stage = it.makeChartStage(); } catch (error) { givesUp(error); return null; }
    stage.canvas.addEventListener("webglcontextlost", () => givesUp("its graphics are gone"));
  }
  return stage;
}

const portraits = new Map<string, string>();
/** What a kind of stop is on the water, small: its thing itself where the chart is a sea, and its mark on a drawn one. */
export function StopThing({ kind, size }: { readonly kind: string; readonly size: number }): ReactNode {
  const relief = useRelief(), { it } = useLater(RELIEF), [url, setUrl] = useState(() => portraits.get(kind) ?? null);
  useEffect(() => {
    if (!relief || it === null || url !== null) return;
    try { const made = portraits.get(kind) ?? standing()?.portrait(kind, 96) ?? null; if (made !== null) portraits.set(kind, made); setUrl(made); } catch (error) { givesUp(error); }
  }, [relief, it, kind]);
  if (!relief) return <Mark svg={markOf(kind)} size={size} />;
  return <i aria-hidden="true" style={{ display: "block", width: size, height: size, backgroundImage: url === null ? undefined : `url(${url})`, backgroundSize: "contain" }} />;
}

/** No more points than this to a px of the page; and how much of that a machine draws that is seen to be slow at it. */
const SHARP = 2, SLOW_MS = 40;
/** How the way of a boat under sail is told to the picture under it. */
export type Way = { goes(p: Point | null): void };

/** `sweeps`: how long the beam of a beacon just lit goes round, in ms. `rests`: a phone's sea lies still when nobody has touched it for a while. */
export function ChartSea({ coast, seen, moving, drawn, sweeps, rests, way }: { readonly coast: Coast; readonly seen: Omit<Seen, "sweep">; readonly moving: boolean; readonly drawn: Picture; readonly sweeps: number | null; readonly rests: boolean; readonly way: RefObject<Way | null> }): ReactNode {
  const relief = useRelief(), { it } = useLater(RELIEF), host = useRef<HTMLDivElement>(null), still = !moving || levelOf(useStore().getSnapshot().shell.settings.motion) === "off";
  const ask = useRef<() => void>(() => {}), [late] = useState(it === null);
  useEffect(() => { if (relief) void RELIEF.want(); }, [relief]);
  const now = useRef(seen);
  now.current = seen;
  useLayoutEffect(() => {
    const el = host.current, on = relief ? standing() : null;
    if (el === null || on === null) return;
    const { canvas } = on, began = performance.now(), calm = makeCalm(() => rests), swept = (): number | null => (sweeps === null ? null : still ? 1 : Math.min(1, (performance.now() - began) / sweeps));
    let active = true, frame = 0, share = 1, busy = 16, last = 0, drew = 0, sailing = false;
    const guard = (does: () => void): void => { try { does(); } catch (error) { active = false; givesUp(error); } };
    const size = (): void => { const { clientWidth: w, clientHeight: h } = el; if (w > 0 && h > 0) on.size(w, h, Math.min(SHARP, devicePixelRatio) * share); };
    const draw = (ms: number): void => on.draw(still ? 3000 : calm.at(ms, sailing || sweeps !== null));
    ask.current = () => guard(() => { on.set({ ...now.current, sweep: swept() }, still); draw(performance.now()); });
    guard(() => { on.coast(coast); size(); on.set({ ...now.current, sweep: swept() }, true); draw(performance.now()); });
    if (!active) return;
    el.replaceChildren(canvas);
    if (late && !still) canvas.animate?.([{ opacity: 0 }, { opacity: 1 }], 400);
    const goes = (ms: number): void => {
      if (!active) return;
      frame = requestAnimationFrame(goes);
      const gap = ms - last;
      last = ms;
      if (drew > 0 && gap < 1000) busy += (gap - busy) * 0.08;
      drew = Math.max(0, drew - 1);
      if (busy > SLOW_MS && share > 0.75) { share *= 0.86; busy = 16; guard(size); }
      // A machine too slow for it has the page itself to draw as well.
      if (!sailing && sweeps === null && (calm.rests() || ms - at < Math.max(30, busy > SLOW_MS ? busy * 6 : 0))) return;
      at = ms;
      drew = 1;
      guard(() => { if (sweeps !== null) on.sweep(swept()!); draw(ms); });
    };
    let at = 0;
    if (!still) frame = requestAnimationFrame(goes);
    way.current = { goes: (p) => { sailing = p !== null; if (p !== null) on.goes(p); } };
    const sized = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => guard(() => { size(); draw(performance.now()); }));
    sized?.observe(el);
    return () => { active = false; way.current = null; ask.current = () => {}; sized?.disconnect(); cancelAnimationFrame(frame); };
  }, [relief, it, coast.key, still, sweeps !== null]);
  useLayoutEffect(() => { ask.current(); }, [JSON.stringify(seen)]);
  return relief ? <div ref={host} className="road-picture" data-painting={drawn.key} data-relief="" aria-hidden="true" style={{ background: "var(--chart-sea)" }} /> : <Painted of={drawn} />;
}
