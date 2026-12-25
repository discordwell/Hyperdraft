// The last roof (under.md, "The last fight"): the ridge of the last house, the sea behind Krampus, and to the left the whole dark world, roof behind
// roof. The four who pulled stand further up on it. And the light that runs over the roofs from a window into the lamp on his forehead.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import type { Point, Rect, StageProps } from "../../../packages/shell/src/game.ts";
import { onRoof, roofNow } from "./last.ts";
import { PICTURES } from "./painted.ts";
import { INK } from "./skin.tsx";

/** The row of the painted roof that everybody stands on, as a share of its height. */
const STANDS = 0.76;
const useRoof = () => useSyncExternalStore(onRoof, roofNow, roofNow);

/** Everything behind the figures of the last fight; the arguments are the room's (room.tsx `RoomBehind`). */
export function LastRoof(props: { readonly rect: Rect; readonly feet: number; readonly apron: number; readonly u: number }) {
  const { rect, feet, apron, u } = props, { deer } = useRoof(), w = rect.w, painted = PICTURES["lastroof"]!;
  const high = Math.max((w * painted.h) / painted.w, (apron - feet) / (1 - STANDS), feet / STANDS), wide = (high * painted.w) / painted.h;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: apron, overflow: "hidden", background: INK.night }}>
      <img src={painted.url} alt="" style={{ position: "absolute", left: w - wide, top: feet - high * STANDS, width: wide, height: high, maxWidth: "none" }} />
      {deer.map((id, i) => { const p = PICTURES[`reindeer.${id}`], h = 88 * u; return p === undefined ? null : <img key={id} src={p.url} alt="" style={{ position: "absolute", left: w * (0.337 + i * 0.064) - (h * p.w) / p.h / 2, top: feet - 62 * u - h, height: h, width: (h * p.w) / p.h, maxWidth: "none", filter: "brightness(.62) saturate(.8)" }} />; })}
    </div>
  );
}

// ---- the light that runs --------------------------------------------------------------------------------------------------

const CSS = `
@keyframes last-runs { from { stroke-dashoffset: var(--l); } 62% { stroke-dashoffset: 0; } to { stroke-dashoffset: calc(var(--l) * -1); } }
@keyframes last-flares { 0% { transform: scale(0); } 45% { transform: scale(1.2) rotate(6deg); } 100% { transform: scale(0) rotate(12deg); } }
`;
/** From a window to his lamp: over the gables of its row to him, and up his back. */
function way(from: Point, to: Point, u: number): readonly Point[] {
  const out: Point[] = [from], step = 34 * u, dir = Math.sign(to.x - from.x) || 1, turn = to.x - dir * 46 * u, down = Math.max(0, to.y + 60 * u - from.y);
  const n = Math.max(1, Math.floor(Math.abs(turn - from.x) / step));
  for (let i = 1; i <= n; i++) out.push({ x: from.x + ((turn - from.x) * i) / n, y: from.y + (down * i) / n + (i % 2 === 1 ? -20 : 4) * u });
  return [...out, { x: turn, y: to.y + 34 * u }, to];
}
const long = (ps: readonly Point[]): number => ps.slice(1).reduce((n, p, i) => n + Math.hypot(p.x - ps[i]!.x, p.y - ps[i]!.y), 0);

/** Listens for the stage's move `runs` (beats.tsx) and draws it, in the px of what lies over everybody. */
export function LightRuns(props: { readonly replay: StageProps["replay"]; readonly rect: Rect; /** Where it burns as he stands at rest, which he does again by the time the light is there. */ readonly lamp: Point; readonly u: number }) {
  const { replay, rect, lamp, u } = props, [on, setOn] = useState<{ readonly seq: number; readonly ms: number; readonly by: readonly Point[] } | null>(null);
  useEffect(() => replay.subscribe((d) => {
    const b = d.snap || d.dur <= 0 ? undefined : d.beats.find((x) => x.beat === "own" && x.move === "runs"), from = b?.beat === "own" ? roofNow().lights[b.n ?? 0] : undefined;
    if (from !== undefined) {  setOn({ seq: d.seq, ms: d.dur, by: way({ x: from.x - rect.x, y: from.y - rect.y }, lamp, u) }); }
  }), [replay, rect.x, rect.y, lamp.x, lamp.y, u]);
  useLayoutEffect(() => { if (on === null) return; const t = setTimeout(() => setOn(null), on.ms * 1.3); return () => clearTimeout(t); }, [on]);
  if (on === null) return null;
  const l = long(on.by), d = on.by.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(""), to = on.by.at(-1)!, a = on.by[0]!, r = 40 * Math.max(0.6, u);
  const line: CSSProperties = { "--l": `${l}px`, strokeDasharray: `${l}px`, animation: `last-runs ${on.ms}ms cubic-bezier(.4,.1,.5,1) both` } as CSSProperties;
  const star = (p: Point, late: number, ms: number) => <path d={Array.from({ length: 18 }, (_, i) => { const t = (i * Math.PI) / 9, q = r * (i % 2 === 0 ? 1 : 0.5); return `${i === 0 ? "M" : "L"}${p.x + q * Math.sin(t)} ${p.y - q * Math.cos(t)}`; }).join("") + "Z"} fill={INK.light} stroke={INK.ink} strokeWidth="3" strokeLinejoin="round" style={{ transformOrigin: `${p.x}px ${p.y}px`, animation: `last-flares ${ms}ms ${late}ms ease-out both` }} />;
  return (
    <svg key={on.seq} data-region="light-runs" aria-hidden="true" width={rect.w} height={rect.h} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }} fill="none" strokeLinejoin="round" strokeLinecap="round">
      <style>{CSS}</style>
      <path d={d} stroke={INK.ink} strokeWidth={16 * Math.max(0.6, u)} style={line} /><path d={d} stroke={INK.light} strokeWidth={9 * Math.max(0.6, u)} style={line} />
      {star(a, 0, on.ms * 0.4)}{star(to, on.ms * 0.56, on.ms * 0.5)}
    </svg>
  );
}
