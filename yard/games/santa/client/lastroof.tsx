// The last roof (under.md, "The last fight"): the ridge of the last house, the sea behind Krampus, and to the left the whole dark world, roof behind
// roof. The four who pulled stand on the next ridge. And the light that runs over the roofs from a window into the lamp on his forehead.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Point, Rect, StageProps } from "../../../packages/shell/src/game.ts";
import { onRoof, roofNow } from "./last.ts";
import { PICTURES } from "./painted.ts";
import { INK } from "./skin.tsx";

/** The row of the painted roof that everybody stands on, as a share of its height. */
const STANDS = 0.76;
const useRoof = () => useSyncExternalStore(onRoof, roofNow, roofNow);
const k = (i: number, seed: number): number => (Math.sin(i * 127.1 + seed * 311.7) * 43758.5453) % 1 * 0.5 + 0.5;

/** One row of houses from `from` to `to`, on `y`, their windows dark; `burns`: after how many ms the one at `x` comes on (won.tsx). */
export function row(from: number, to: number, y: number, size: number, seed: number, roof: string, shade: string, wall: string, line: number, burns?: (x: number) => number): string {
  let out = "", x = from;
  for (let i = 0; x < to; i++) {
    const a = k(i, seed), w = size * (1.05 + a * 0.75), h = size * (0.42 + k(i, seed + 3) * 0.34), up = size * (0.42 + k(i, seed + 7) * 0.3), top = y - up, mid = x + w * (0.36 + a * 0.28), o = size * 0.13;
    out += `<path d="M${x} ${y + 60}V${top}H${x + w}V${y + 60}Z" fill="${wall}" stroke-width="${line * 0.8}"/>${a > 0.45 ? `<path d="M${x + w * 0.68} ${top - h * 0.3}V${top - h * 1.2}h${size * 0.2}V${top - h * 0.1}Z" fill="${wall}" stroke-width="${line * 0.8}"/>` : ""}<path d="M${x - o} ${top}L${mid} ${top - h}L${x + w + o} ${top}Z" fill="${roof}" stroke-width="${line}"/><path d="M${mid} ${top - h}L${x + w + o} ${top}H${mid + w * 0.12}Z" fill="${shade}" stroke-width="0"/>`;
    for (const p of w > size * 1.4 ? [0.2, 0.6] : [0.36]) out += `<rect x="${x + w * p}" y="${top + up * 0.26}" width="${size * 0.2}" height="${size * 0.26}" fill="${INK.ink}" stroke-width="0"/>${burns === undefined ? "" : `<path d="M${x + w * p} ${top + up * 0.26}h${size * 0.2}v${size * 0.26}h${-size * 0.2}Z" fill="${INK.light}" stroke-width="${line * 0.7}" class="burns" style="animation-delay:${burns(x + w * p).toFixed(0)}ms"/>`}`;
    x += w * 0.97;
  }
  return out;
}

/** The whole roof in ink, till its picture is there. `him`: the middle of who sits at the right. */
function drawn(w: number, h: number, feet: number, u: number, him: number): string {
  const sea = w * 0.6, top = feet - 328 * u, far = feet - 262 * u, tile = 30 * u, slope = h - feet + 8 * u;
  // As far one below the other as the windows of the page stand (last.ts `windowsOf`).
  const rows = [[top, 26, 1, INK.room, INK.night, INK.night, 1.8], [top + 59 * u, 34, 2, INK.sky, INK.room, INK.night, 2.2], [top + 119 * u, 46, 3, INK.sky, INK.room, INK.night, 2.8], [top + 180 * u, 58, 4, INK.mid, INK.sky, INK.room, 3.2]] as const;
  const tiles = Array.from({ length: Math.ceil(slope / tile) }, (_, r) => { const y = feet + 10 * u + r * tile, s = 44 * u; return `<path d="M0 ${y + tile}${Array.from({ length: Math.ceil(w / s) + 1 }, (_, i) => `h${i === 0 && r % 2 === 1 ? s / 2 : s}v${-tile * 0.32}v${tile * 0.32}`).join("")}" />`; }).join("");
  const dx = him + 240 * u, dy = feet + 34 * u;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block"><rect width="${w}" height="${h}" fill="${INK.night}"/>
<g fill="${INK.ice}">${Array.from({ length: 34 }, (_, i) => `<circle cx="${k(i, 21) * w}" cy="${k(i, 22) * (far - 20 * u)}" r="${(1 + k(i, 23) * 1.2) * Math.max(0.7, u)}"/>`).join("")}</g>
<path d="M${sea - 60 * u} ${far + 30 * u}H${w}V${feet}H${sea - 60 * u}Z" fill="${INK.ink}"/><g stroke="${INK.room}" stroke-width="${2.5 * u}" stroke-linecap="round">${Array.from({ length: 26 }, (_, i) => `<path d="M${sea + k(i, 31) * (w - sea)} ${far + 44 * u + k(i, 32) * 210 * u}h${(16 + k(i, 33) * 54) * u}"/>`).join("")}</g>
<g stroke="${INK.ink}" stroke-linejoin="round">${rows.map(([y, s, seed, roof, shade, wall, line], i) => `<path d="M-10 ${y + 4 * u}C${sea * 0.3} ${y - 16 * u} ${sea * 0.6} ${y + 10 * u} ${sea + (i - 1) * 30 * u} ${y + 26 * u}L${sea + (30 + i * 30) * u} ${feet}H-10Z" fill="${roof}" stroke-width="${line * u}"/>${row(-20 * u, sea - (40 - i * 14) * u, y + 8 * u, s * u, seed, roof, shade, wall, line * u)}`).join("")}
<path d="M${w * 0.27} ${feet}L${w * 0.3} ${feet - 62 * u}H${w * 0.61}L${w * 0.65} ${feet}Z" fill="${INK.room}" stroke-width="${4 * u}"/><path d="M${w * 0.297} ${feet - 66 * u}H${w * 0.613}V${feet - 56 * u}H${w * 0.297}Z" fill="${INK.ice}" stroke-width="${3 * u}"/>
<path d="M0 ${feet - 6 * u}H${w}V${h}H0Z" fill="#33425f" stroke-width="${4 * u}"/></g><g fill="none" stroke="${INK.ink}" stroke-width="${2.6 * u}">${tiles}</g>
<g stroke="${INK.ink}" stroke-width="${3.4 * u}" stroke-linejoin="round">${Array.from({ length: Math.ceil(w / (62 * u)) }, (_, i) => `<path d="M${i * 62 * u - 4} ${feet + 12 * u}V${feet - 4 * u}Q${i * 62 * u + 28 * u} ${feet - 13 * u} ${i * 62 * u + 62 * u} ${feet - 5 * u}V${feet + 12 * u}Z" fill="${INK.grey}"/>`).join("")}
<g transform="translate(${dx} ${dy}) scale(${u})"><path d="M-44 92V24L0 -14L44 24V92Z" fill="${INK.night}"/><path d="M-58 32L0 -22L58 32L48 42L0 -4L-48 42Z" fill="${INK.ice}"/><path d="M-22 26H22V78H-22Z" fill="${INK.light}"/><path d="M0 26V78M-22 46H22" stroke-width="4"/></g></g></svg>`;
}

/** Everything behind the figures of the last fight; the arguments are the room's (room.tsx `RoomBehind`). */
export function LastRoof(props: { readonly rect: Rect; readonly feet: number; readonly apron: number; readonly u: number }) {
  const { rect, feet, apron, u } = props, { deer, him } = useRoof(), w = rect.w, painted = PICTURES["lastroof"];
  const svg = useMemo(() => (painted === undefined ? drawn(w, apron, feet, Math.max(0.42, u), him === 0 ? w * 0.76 : him - rect.x) : ""), [painted, w, apron, feet, u, him, rect.x]);
  const high = painted === undefined ? 0 : Math.max((w * painted.h) / painted.w, (apron - feet) / (1 - STANDS), feet / STANDS), wide = painted === undefined ? 0 : (high * painted.w) / painted.h;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: apron, overflow: "hidden", background: INK.night }}>
      {painted === undefined ? <div dangerouslySetInnerHTML={{ __html: svg }} /> : <img src={painted.url} alt="" style={{ position: "absolute", left: w - wide, top: feet - high * STANDS, width: wide, height: high, maxWidth: "none" }} />}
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
