// The paper of the chart: how deep the wells are round the planet, its moons and whatever else is heavy out there, in flat
// tints with a line between them. The small numbers say what it costs to climb out. The look is that of the first chart
// (asked for so, 2026-12-23).

import type { At, View } from "./orbit.ts";
import { toPage } from "./orbit.ts";
import type { Place } from "./place.ts";
import { dealt, seedOf } from "./shapes.ts";

type Rgb = readonly [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as Rgb;
const css = ([r, g, b]: Rgb, a = 1): string => `rgb(${r} ${g} ${b} / ${a})`;

/** An act's paper: from the shallowest to the deepest, and what is drawn on it. */
type Paper = { readonly tints: readonly Rgb[]; readonly line: Rgb; readonly ink: Rgb };
const PAPERS: readonly Paper[] = [
  { tints: ["#e9e2d2", "#cfd8cb", "#b3c9c0", "#9bb8b1", "#86a7a2"].map(rgb), line: [74, 110, 106], ink: rgb("#33524f") },
  { tints: ["#ddd6cb", "#bcc4be", "#9cb0ad", "#829b9c", "#6d878b"].map(rgb), line: [58, 84, 90], ink: rgb("#22393f") },
  { tints: ["#d9cbc6", "#b9aaac", "#998f99", "#7d7888", "#676476"].map(rgb), line: [70, 48, 66], ink: rgb("#35202f") },
];

/** What is painted: over `w` by `h` pixels. `drawn`: where stops and ways are; no number stands there. `font`: the numbers', in pixels. */
export type Ground = { readonly w: number; readonly h: number; readonly place: Place; readonly act: number; readonly key: string; readonly drawn: readonly At[]; readonly font: number; readonly face: string };

/** How deep it is at a place, from 0 to 1: lumps nobody has charted one by one, and the planet's own well, which holds everything here. */
function wells({ w, h, key, place }: Ground): (x: number, y: number) => number {
  const r = dealt(key);
  const lat = Float32Array.from({ length: 4096 }, r);
  const at = (x: number, y: number): number => {
    const [xi, yi] = [Math.floor(x), Math.floor(y)];
    let [fx, fy] = [x - xi, y - yi];
    fx = fx * fx * (3 - 2 * fx);
    fy = fy * fy * (3 - 2 * fy);
    const v = (a: number, b: number): number => lat[((a & 63) + ((b & 63) << 6)) & 4095] as number;
    const [a, b, c, d] = [v(xi, yi), v(xi + 1, yi), v(xi, yi + 1), v(xi + 1, yi + 1)];
    return a + (b - a) * fx + (c + (d - c) * fx - a - (b - a) * fx) * fy;
  };
  const unit = Math.max(w, h * 1.8) / 5.2;
  const off = seedOf(key) % 40;
  const { globe, view: { focus } } = place;
  return (x, y) => {
    const [u, v] = [x / unit + off, (y / unit) * 1.25 + off];
    const bend = at(u * 1.3 + 9, v * 1.3) * 0.9;
    const lump = at(u + bend, v + bend * 0.6) * 0.62 + at(u * 2.3 + 7, v * 2.3) * 0.26 + at(u * 5.1, v * 5.1 + 3) * 0.12;
    const pull = globe / Math.max(globe, Math.hypot(x - focus.x, y - focus.y));
    return Math.min(0.999, Math.max(0, (lump - 0.27) / 0.46 + 0.7 * pull * pull - 0.03));
  };
}

/** Paints the paper over a canvas with `sharp` pixels of its own to each of the page's, a few rows at a step: all of it at once is most of a second. */
function* paint(canvas: HTMLCanvasElement, sharp: number, ground: Ground): Generator<void, void> {
  const { w, h, act, place, key, drawn, font, face } = ground;
  const [W, H] = [Math.round(w * sharp), Math.round(h * sharp)];
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d");
  if (g === null) return;
  const { tints, line, ink } = PAPERS[act - 1] ?? PAPERS[0]!;
  const deep = wells(ground);
  const img = g.createImageData(W, H);
  const px = img.data;
  const above = new Float32Array(W);
  for (let j = 0; j < H; j++) {
    if (j % 12 === 11) yield;
    let left = 0;
    for (let i = 0; i < W; i++) {
      const d = deep((i + 0.5) / sharp, (j + 0.5) / sharp) * tints.length;
      const band = Math.floor(d);
      const near = Math.round(d);
      // How many pixels it is to the line between two tints, by how fast it gets deeper here.
      const steep = i === 0 || j === 0 ? 0 : Math.hypot(d - left, d - (above[i] as number));
      const off = near < 1 || near >= tints.length || steep === 0 ? 9 : (d - near) / steep;
      const wash = (d - band) * -7;
      const k = Math.max(0, Math.min(1, 0.55 * sharp + 0.5 - Math.abs(off))) * 0.46;
      const over = Math.max(0, Math.min(1, 0.5 + off));
      const [p, q] = Math.abs(off) < 1 ? [tints[near - 1]!, tints[near]!] : [tints[band]!, tints[band]!];
      const at = (j * W + i) * 4;
      for (let c = 0; c < 3; c++) {
        const paper = p[c]! + (q[c]! - p[c]!) * over + wash;
        px[at + c] = paper + (line[c]! - paper) * k;
      }
      px[at + 3] = 255;
      left = d;
      above[i] = d;
    }
  }
  g.putImageData(img, 0, 0);
  g.setTransform(sharp, 0, 0, sharp, 0, 0);
  g.lineCap = "round";
  sky(g, ground, tints, ink);
  bearings(g, w, h, ink);
  // What it costs to climb out of there; none under the bar and the sentence at the head of the chart, and none on a way.
  g.fillStyle = css(ink, 0.36);
  g.textAlign = "center";
  g.font = `italic ${font}px ${face}`;
  const r = dealt(`${key}/numbers`);
  const step = font * 7.5;
  const { globe, view: { focus } } = place;
  for (let y = step * 0.7; y < h; y += step) for (let x = step * 0.6; x < w; x += step) {
    const [nx, ny] = [x + (r() - 0.5) * step * 0.8, y + (r() - 0.5) * step * 0.8];
    if (ny < font * 9.5 || Math.hypot(nx - focus.x, ny - focus.y) < globe * 1.1 || drawn.some((p) => Math.hypot(p.x - nx, p.y - ny) < font * 1.6)) continue;
    g.fillText(String(Math.round(3 + (deep(nx, ny) * 9) ** 1.6)), nx, ny);
  }
}

/** Half an ellipse of the plane of the orbits, `r` from the planet: the half behind it, or the half before it. */
function arc(g: CanvasRenderingContext2D, view: View, r: number, before: boolean, back = false): void {
  for (let i = 0; i <= 90; i++) {
    const a = ((back ? 90 - i : i) / 90) * Math.PI + (before ? 0 : Math.PI);
    const p = toPage(view, { x: Math.cos(a) * r, y: Math.sin(a) * r });
    if (i === 0 && !back) g.moveTo(p.x, p.y);
    else g.lineTo(p.x, p.y);
  }
}

/** The planet with its ring, the orbits of its moons, the moons, and where its shadow lies: flat tints and thin lines, as everything on this paper. */
function sky(g: CanvasRenderingContext2D, { w, h, place }: Ground, tints: readonly Rgb[], ink: Rgb): void {
  const { view, globe: R, orbits, moons, cone, ring: [inner, outer] } = place;
  const { focus } = view;
  const [light, dark] = [tints[1]!, tints[4]!];
  if (cone !== null) {
    // Its shadow, away from the sun. Beside it the paper is lighter.
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(focus.x, focus.y + side * R);
      g.lineTo(focus.x + cone, focus.y);
      g.lineTo(focus.x + cone, side < 0 ? -h : h * 2);
      g.lineTo(focus.x, side < 0 ? -h : h * 2);
      g.fillStyle = "rgb(255 244 232 / .13)";
      g.fill();
      g.beginPath();
      g.moveTo(focus.x, focus.y + side * R);
      g.lineTo(focus.x + cone, focus.y);
      g.setLineDash([9, 6]);
      g.strokeStyle = css(ink, 0.42);
      g.lineWidth = 1.1;
      g.stroke();
      g.setLineDash([]);
    }
  }
  g.lineWidth = 1;
  g.strokeStyle = css(ink, 0.2);
  g.setLineDash([2, 5]);
  for (const orbit of orbits) { g.beginPath(); arc(g, view, orbit, false); arc(g, view, orbit, true); g.stroke(); }
  g.setLineDash([]);
  // The wider it lies under the chart, the fainter it is.
  const faint = Math.max(0.3, Math.min(1, (w * 0.1) / ((outer - inner) * R)));
  /** One half of the ring. Where it lies under the whole chart it is hardly there. */
  const half = (before: boolean): void => {
    for (const [a, b, thick] of [[0, 0.24, 0.3], [0.26, 0.62, 1], [0.68, 0.93, 0.75], [0.95, 1, 0.5]] as const) {
      const [r0, r1] = [a, b].map((t) => (inner + (outer - inner) * t) * R) as [number, number];
      g.beginPath();
      arc(g, view, r1, before);
      arc(g, view, r0, before, true);
      g.closePath();
      g.fillStyle = css(tints[0]!, thick * faint * 0.62);
      g.fill();
      for (let i = 0; i <= 3; i++) { g.beginPath(); arc(g, view, r0 + ((r1 - r0) * i) / 3, before); g.strokeStyle = css(ink, (i === 0 || i === 3 ? 0.34 : 0.14) * (0.2 + faint)); g.stroke(); }
    }
  };
  half(false);
  g.save();
  g.beginPath();
  g.arc(focus.x, focus.y, R, 0, 7);
  g.fillStyle = css(light);
  g.fill();
  g.clip();
  // Its bands lie as the ring does.
  const { roll, tilt } = view;
  g.save();
  g.translate(focus.x, focus.y);
  g.rotate(roll);
  const lats = [-0.99, -0.86, -0.62, -0.42, -0.16, 0.08, 0.3, 0.52, 0.78, 1] as const;
  /** The near half of a circle of latitude. */
  const round = (lat: number, back: boolean): void => {
    const half = Math.sqrt(1 - lat * lat) * R;
    g.ellipse(0, lat * R * Math.sqrt(1 - tilt * tilt), half, half * tilt, 0, back ? Math.PI : 0, back ? 0 : Math.PI, back);
  };
  for (let i = 0; i + 1 < lats.length; i++) {
    g.beginPath();
    round(lats[i]!, false);
    round(lats[i + 1]!, true);
    g.closePath();
    g.fillStyle = css(tints[[2, 1, 2, 1, 3, 0, 2, 1, 3][i]!]!, 0.8);
    g.fill();
    g.beginPath();
    round(lats[i]!, false);
    g.strokeStyle = css(ink, 0.3);
    g.stroke();
  }
  g.restore();
  night(g, focus, R, dark, ink);
  g.restore();
  g.beginPath();
  g.arc(focus.x, focus.y, R, 0, 7);
  g.strokeStyle = css(ink, 0.72);
  g.lineWidth = 1.5;
  g.stroke();
  g.lineWidth = 1;
  half(true);
  for (const m of moons) {
    const at = toPage(view, { x: Math.cos(m.at) * m.orbit, y: Math.sin(m.at) * m.orbit });
    g.save();
    g.beginPath();
    g.arc(at.x, at.y, m.r, 0, 7);
    g.fillStyle = css(tints[0]!);
    g.fill();
    g.save();
    g.clip();
    night(g, at, m.r, dark, ink);
    g.restore();
    g.strokeStyle = css(ink, 0.7);
    g.lineWidth = 1.2;
    g.stroke();
    g.restore();
  }
}

/** The side of a body the sun, on the left, does not reach. */
function night(g: CanvasRenderingContext2D, at: At, r: number, dark: Rgb, ink: Rgb): void {
  g.beginPath();
  g.ellipse(at.x, at.y, r * 1.01, r * 1.01, 0.3, -Math.PI / 2, Math.PI / 2);
  g.ellipse(at.x, at.y, r * 0.3, r * 1.01, 0.3, Math.PI / 2, -Math.PI / 2, true);
  g.fillStyle = css([dark[0] * 0.62, dark[1] * 0.62, dark[2] * 0.62].map(Math.round) as unknown as Rgb, 0.78);
  g.fill();
  g.strokeStyle = css(ink, 0.3);
  g.stroke();
}

/** Lines of bearing from a graded circle in the corner, and which way the sun is. */
function bearings(g: CanvasRenderingContext2D, w: number, h: number, ink: Rgb): void {
  const [cx, cy, R] = [w * 0.07, h * 0.78, Math.min(w, h) * 0.1];
  const ray = (a: number, from: number, to: number): void => { g.beginPath(); g.moveTo(cx + Math.cos(a) * from, cy + Math.sin(a) * from); g.lineTo(cx + Math.cos(a) * to, cy + Math.sin(a) * to); g.stroke(); };
  g.lineWidth = 1;
  for (let i = 0; i < 32; i++) { g.strokeStyle = css(ink, i % 2 === 0 ? 0.12 : 0.06); ray((i / 32) * Math.PI * 2, R, w * 1.2); }
  // On a phone she lies there.
  if (h < 500) return;
  g.strokeStyle = css(ink, 0.4);
  for (const q of [1, 0.93, 0.6]) { g.beginPath(); g.arc(cx, cy, R * q, 0, 7); g.stroke(); }
  for (let i = 0; i < 72; i++) ray((i / 72) * Math.PI * 2, R * (i % 6 === 0 ? 0.8 : i % 2 === 0 ? 0.87 : 0.9), R * 0.93);
  const sun = Math.PI + 0.33;
  ray(sun, 0, R * 0.6);
  const [sx, sy] = [cx + Math.cos(sun) * R * 0.7, cy + Math.sin(sun) * R * 0.7];
  g.beginPath();
  g.arc(sx, sy, R * 0.07, 0, 7);
  g.fillStyle = css(ink, 0.5);
  g.fill();
}

/**
 * The paper of an act: at once a coarse canvas, and the sharp one when `done` has it, painted in what time the frames
 * leave. The return value stops that.
 */
export function drawGround(ground: Ground, sharp: number, done: (canvas: HTMLCanvasElement) => void): { readonly coarse: HTMLCanvasElement; readonly stop: () => void } {
  const [coarse, fine] = [document.createElement("canvas"), document.createElement("canvas")];
  for (const _ of paint(coarse, 0.5, ground));
  const work = paint(fine, sharp, ground);
  let frame = 0;
  let was = performance.now();
  // Where frames are slow anyway, a step takes its share of them, or it would never be done.
  const step = (): void => {
    const t0 = performance.now();
    const share = Math.max(7, Math.min(60, (t0 - was) * 0.3));
    was = t0;
    while (performance.now() - t0 < share) if (work.next().done === true) return done(fine);
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return { coarse, stop: () => cancelAnimationFrame(frame) };
}
