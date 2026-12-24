// What lies behind the ways on the trial chart: empty space, the planet with its ring in flat planes, the orbits as thin
// exact lines, and the moons.

import type { At, View } from "./orbit.ts";
import { toPage } from "./orbit.ts";
import type { Place } from "./place.ts";
import { dealt } from "./shapes.ts";
import { HAND } from "./spine.ts";
import { type Painted, corrigan, moon } from "../look/corrigan.ts";
import { wanted } from "../look/wanted.ts";

const TAU = Math.PI * 2;
/** Between two colours, `#rrggbb` each. */
function mixed(a: string, b: string, t: number): string {
  const of = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [p, q] = [of(a), of(b)];
  return `rgb(${p.map((v, i) => Math.round(v + ((q[i] as number) - v) * t)).join(" ")})`;
}
/** Half an ellipse of the plane of the orbits, `r` from the planet: the half behind it, or the half before it. */
function arc(g: CanvasRenderingContext2D, view: View, r: number, before: boolean, back = false): void {
  for (let i = 0; i <= 120; i++) {
    const a = ((back ? 120 - i : i) / 120) * Math.PI + (before ? 0 : Math.PI);
    const p = toPage(view, { x: Math.cos(a) * r, y: Math.sin(a) * r });
    if (i === 0 && !back) g.moveTo(p.x, p.y);
    else g.lineTo(p.x, p.y);
  }
}
/** A round body in three flat values: the sun is up on the left. */
function ball(g: CanvasRenderingContext2D, at: At, r: number, [light, body, shade]: readonly [string, string, string], line: string): void {
  g.save();
  g.beginPath(); g.arc(at.x, at.y, r, 0, TAU); g.fillStyle = shade; g.fill(); g.clip();
  g.beginPath(); g.arc(at.x - r * 0.26, at.y - r * 0.26, r * 1.02, 0, TAU); g.fillStyle = body; g.fill();
  g.beginPath(); g.arc(at.x - r * 0.4, at.y - r * 0.42, r * 0.46, 0, TAU); g.fillStyle = light; g.fill();
  g.restore();
  g.beginPath(); g.arc(at.x, at.y, r, 0, TAU); g.strokeStyle = line; g.lineWidth = Math.max(0.8, r * 0.06); g.stroke();
}

export type Behind = { readonly w: number; readonly h: number; readonly act: number; readonly key: string; readonly place: Place; readonly head: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null };
/** Paints it over a canvas with `sharp` pixels of its own to each of the page's. `by`: the paintings, if they are there. */
export function paintBehind(canvas: HTMLCanvasElement, sharp: number, { w, h, act, key, place, head }: Behind, by: Painted | null): void {
  canvas.width = Math.round(w * sharp);
  canvas.height = Math.round(h * sharp);
  const g = canvas.getContext("2d");
  if (g === null) return;
  g.setTransform(sharp, 0, 0, sharp, 0, 0);
  const { view, globe: R, orbits, moons, cone, ring: [inner, outer] } = place;
  const { focus, roll, tilt } = view;
  const [space, mist] = [HAND.space[act - 1] ?? HAND.space[0], HAND.mist[act - 1] ?? 0];
  const far = (c: string): string => mixed(c, space, mist);
  g.fillStyle = space;
  g.fillRect(0, 0, w, h);
  // A breath of plum where her light falls, and nearly black at the edges.
  const breath = g.createRadialGradient(w * 0.46, h * 0.4, 0, w * 0.46, h * 0.4, w * 0.62);
  breath.addColorStop(0, "rgb(58 26 52 / .42)"); breath.addColorStop(0.55, "rgb(40 16 38 / .2)"); breath.addColorStop(1, "rgb(6 1 7 / .5)");
  g.fillStyle = breath;
  g.fillRect(0, 0, w, h);
  if (cone !== null) {
    g.beginPath(); g.moveTo(focus.x, focus.y - R); g.lineTo(focus.x + cone, focus.y); g.lineTo(focus.x, focus.y + R); g.closePath();
    g.fillStyle = HAND.cone; g.fill();
  }
  g.lineWidth = 1.1;
  g.strokeStyle = HAND.orbit;
  g.save();
  // An orbit breaks where the act's name stands, as a line on a map does.
  if (head !== null) { g.beginPath(); g.rect(0, 0, w, h); g.rect(head.x, head.y, head.w, head.h); g.clip("evenodd"); }
  for (const orbit of orbits) { g.beginPath(); arc(g, view, orbit, false); arc(g, view, orbit, true); g.stroke(); }
  g.restore();
  // The first act has it painted (asked for so, 2026-12-23).
  if (wanted && act === 1) {
    if (by === null) return;
    corrigan(g, { x: focus.x, y: focus.y, r: R, roll, tilt, far: Infinity, bow: 0, ring: [inner, outer] }, by);
    moons.forEach((m, i) => { const at = toPage(view, { x: Math.cos(m.at) * m.orbit, y: Math.sin(m.at) * m.orbit }); moon(g, at.x, at.y, m.r, by.moons[i % by.moons.length]!); });
    return;
  }
  // The wider the ring lies under the chart, the nearer it is to empty space.
  const thin = Math.max(mist, 1 - Math.min(1, (w * 0.13) / ((outer - inner) * R)));
  const half = (before: boolean): void => {
    const edges = [0, 0.17, 0.24, 0.52, 0.6, 0.86, 1];
    for (let i = 0; i + 1 < edges.length; i++) {
      // One gap, as wide as a finger.
      if (i === 3) continue;
      const [r0, r1] = [edges[i]!, edges[i + 1]!].map((t) => (inner + (outer - inner) * t) * R) as [number, number];
      g.beginPath(); arc(g, view, r1, before); arc(g, view, r0, before, true); g.closePath();
      g.fillStyle = mixed(HAND.ring[i % HAND.ring.length]!, space, thin); g.fill();
      g.beginPath(); arc(g, view, r1, before); g.strokeStyle = mixed(HAND.line, space, Math.max(0.55, thin)); g.lineWidth = 0.9; g.stroke();
    }
  };
  half(false);
  g.save();
  g.beginPath(); g.arc(focus.x, focus.y, R, 0, TAU); g.fillStyle = far(HAND.bands[1]!); g.fill(); g.clip();
  g.save();
  g.translate(focus.x, focus.y);
  g.rotate(roll);
  const r = dealt(`${key}/bands`);
  const lats = [-1.1, -0.84, -0.66, -0.5, -0.27, -0.1, 0.12, 0.27, 0.48, 0.7, 1.1];
  const waves = lats.map(() => Array.from({ length: 5 }, () => [2 + r() * 13, r() * TAU, r()] as const));
  /** The near half of a circle of latitude, not quite even: weather. */
  const edge = (i: number, back: boolean): void => {
    const lat = Math.max(-1, Math.min(1, lats[i]!));
    const wide = Math.sqrt(1 - lat * lat) * R;
    for (let k = 0; k <= 90; k++) {
      const a = ((back ? 90 - k : k) / 90) * Math.PI;
      const wave = waves[i]!.reduce((sum, [n, off, amp], j) => sum + Math.sin(a * n + off) * amp * (j < 2 ? 0.014 : 0.007), 0);
      g.lineTo(-Math.cos(a) * wide * 1.02, lats[i]! * R * Math.sqrt(1 - tilt * tilt) + Math.sin(a) * wide * tilt + wave * R);
    }
  };
  for (let i = 0; i + 1 < lats.length; i++) {
    g.beginPath(); edge(i, false); edge(i + 1, true); g.closePath();
    g.fillStyle = far(HAND.bands[i % HAND.bands.length]!); g.fill();
  }
  g.restore();
  // Its night, in two flat steps.
  for (const [x, a] of [[0.34, 0.26], [0.62, 0.34]] as const) {
    g.beginPath();
    g.arc(focus.x, focus.y, R * 1.02, 0, TAU);
    g.arc(focus.x - R * x * 0.94, focus.y - R * x * 0.36, R * 1.04, 0, TAU, true);
    g.globalAlpha = a * (1 - mist * 0.7); g.fillStyle = HAND.night; g.fill(); g.globalAlpha = 1;
  }
  g.restore();
  g.beginPath(); g.arc(focus.x, focus.y, R, 0, TAU); g.strokeStyle = far(HAND.line); g.lineWidth = 1.4; g.stroke();
  // Where the planet lies half off the page, only a splinter of it would show below its ring.
  if (cone !== null) {
    g.save();
    g.beginPath(); arc(g, view, outer * R, true); arc(g, view, (inner + (outer - inner) * 0.5) * R, true, true); g.closePath(); g.clip();
    g.beginPath(); g.arc(focus.x, focus.y, R + 1, 0, TAU); g.fillStyle = HAND.cone; g.fill();
    g.restore();
  }
  half(true);
  moons.forEach((m, i) => ball(g, toPage(view, { x: Math.cos(m.at) * m.orbit, y: Math.sin(m.at) * m.orbit }), m.r, HAND.moons[i % HAND.moons.length]!, HAND.line));
}
