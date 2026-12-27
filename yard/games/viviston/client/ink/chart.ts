// The chart in ink: a sheet of paper that somebody aboard has washed with colour and drawn on with a pen. The planet with its ring,
// the orbits with their marks, the moons and a few stars. Every act has the colours of its own sky.

import type { At, View } from "../orbit.ts";
import { toPage } from "../orbit.ts";
import { dealt } from "../shapes.ts";
import type { Behind } from "../spine-ground.ts";
import { INKS, mixed } from "./inks.ts";
import { styleA } from "../../look/dress.ts";
import { sky1, sky2, sky3 } from "./skies.ts";

type G = CanvasRenderingContext2D;
type Key = { readonly sky: string; /** The planet's washes, light and dark by turns. */ readonly bands: readonly string[]; readonly ring: readonly [string, string]; readonly moons: readonly string[]; readonly shade: string; /** What the wash goes over into towards the foot. */ readonly low: string };
const KEYS: readonly Key[] = [
  { sky: sky1, bands: ["#f0cfae", "#d98f7e", "#eab59a", "#c97f7c", "#f2d5b4", "#d99d86"], ring: ["#e9d2b0", "#c9a6ac"], moons: ["#d5b2bd", "#e8c998", "#b9aecb"], shade: "#6f6390", low: "#f8cfa6" },
  { sky: sky2, bands: ["#dfe6b8", "#a9c69a", "#cfdca6", "#8fb39a", "#e9e8c0", "#b7cf9f"], ring: ["#f1e3b0", "#c9dcb4"], moons: ["#b8cfae", "#ecd9a0", "#a9c0bd"], shade: "#4d7472", low: "#f6e2a6" },
  { sky: sky3, bands: ["#f3cfae", "#de9f86", "#f0bfa0", "#cf8a7c", "#f6dcb8", "#e0a98c"], ring: ["#f3dcae", "#b4d4c4"], moons: ["#e6b79c", "#a8cbc0", "#f0d9a8"], shade: "#3f6f73", low: "#f5cda4" },
];
const TAU = 2 * Math.PI;
const skies = new Map<string, HTMLImageElement | Promise<void>>();
/** The wash of an act, once it is here; `then` is told when it has come later. */
function wash(url: string, then: () => void): HTMLImageElement | null {
  const had = skies.get(url); if (had instanceof HTMLImageElement) return had;
  let on = had;
  if (on === undefined) { const im = new Image(); im.src = url; on = im.decode().then(() => { skies.set(url, im); }, () => { skies.delete(url); }); skies.set(url, on); }
  void on.then(() => { if (skies.get(url) instanceof HTMLImageElement) then(); }); return null;
}
/** Points along a part of an orbit, as the pen went. */
function along(view: View, r: number, from: number, to: number, stray = 0): readonly At[] { const n = Math.max(8, Math.ceil(Math.abs(to - from) * 26)); return Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n, far = r + stray * (Math.sin(a * 7 + r) + 0.6 * Math.sin(a * 17 + 2 * r)); return toPage(view, { x: Math.cos(a) * far, y: Math.sin(a) * far }); }); }
const trace = (g: G, at: readonly At[], goes = false): void => at.forEach((p, i) => { if (i === 0 && !goes) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y); });
const pen = (g: G, wide: number, alpha = 1): void => { g.strokeStyle = mixed("black", alpha); g.lineWidth = wide; g.stroke(); };

function moon(g: G, at: At, r: number, fill: string, shade: string): void {
  g.save(); g.beginPath(); g.arc(at.x, at.y, r, 0, TAU); g.fillStyle = fill; g.fill(); g.save(); g.clip();
  g.beginPath(); g.arc(at.x, at.y, r * 1.02, 0, TAU); g.arc(at.x - 0.42 * r, at.y - 0.34 * r, 1.04 * r, 0, TAU, true); g.globalAlpha = 0.45; g.fillStyle = shade; g.fill("evenodd"); g.globalAlpha = 1;
  if (r > 5 && !styleA) { g.beginPath(); for (let k = 0; k < r / 1.7; k++) { const y = at.y - r + 3.4 * k; g.moveTo(at.x + 0.3 * r + 0.12 * r * (k % 3), y); g.quadraticCurveTo(at.x + 0.7 * r, y + 0.12 * r, at.x + 1.1 * r, y - 0.1 * r); } pen(g, 0.8, 0.75); }
  g.restore(); g.beginPath(); g.arc(at.x, at.y, r, 0, TAU); pen(g, Math.max(1.1, 0.07 * r)); g.restore();
}
/** It has been folded and opened many times: three folds down and one across, each a pale line with a thin shadow beside it. */
function creases(g: G, w: number, h: number): void {
  for (const [x, y, tall] of [[w / 4, 0, true], [w / 2, 0, true], [(3 * w) / 4, 0, true], [0, h * 0.53, false]] as const) for (const [off, tone] of styleA ? ([[0, "rgba(255,252,242,.5)"]] as const) : ([[0, "rgba(255,252,242,.62)"], [1.3, "rgba(80,62,74,.13)"]] as const)) {
    g.beginPath(); if (tall) { g.moveTo(x + off, 0); g.lineTo(x + off + 0.8, h); } else { g.moveTo(0, y + off); g.lineTo(w, y + off + 0.6); } g.strokeStyle = tone; g.lineWidth = 1.2; g.stroke();
  }
}
/** The ruled margin of a chart, in pieces that are black and bare by turns. The strip of the bar is its upper side. */
function margin(g: G, w: number, h: number, top: number): void {
  const [off, thick] = h < 500 ? [4, 3.4] : [7, 5], long = h < 500 ? 34 : 50, piece = (x: number, y: number, W: number, H: number, dark: boolean): void => { g.fillStyle = dark ? INKS.black : INKS.paper; g.fillRect(x, y, W, H); g.strokeStyle = INKS.black; g.lineWidth = 1; g.strokeRect(x, y, W, H); };
  g.fillStyle = INKS.paper; g.fillRect(0, 0, off, h); g.fillRect(w - off, 0, off, h); g.fillRect(0, h - off, w, off);
  const across = Math.round((w - 2 * off) / long), down = Math.round((h - off - top) / long), W = (w - 2 * off) / across, H = (h - off - top) / down;
  for (let i = 0; i < across; i++) piece(off + i * W, h - off - thick, W, thick, i % 2 === 0);
  for (let i = 0; i < down; i++) for (const x of [off, w - off - thick]) piece(x, top + i * H, thick, i === down - 1 ? H - thick : H, i % 2 === 1);
}
function clearGlobe(g: G, k: Key, { view: { focus, roll, tilt }, globe: R }: Behind["place"]): void {
  const flat = Math.sqrt(1 - tilt * tilt), on = (lat: number, a: number): At => { const wide = Math.sqrt(Math.max(0, 1 - lat * lat)) * R; return { x: -Math.cos(a) * wide * 1.02, y: lat * R * flat + Math.sin(a) * wide * tilt + 0.012 * R * Math.sin(5 * lat + 3 * a) }; };
  const lats = [-0.72, -0.5, -0.2, 0.02, 0.34, 0.6];
  g.save(); g.beginPath(); g.arc(focus.x, focus.y, R, 0, TAU); g.fillStyle = INKS.paper; g.fill(); g.clip(); g.save(); g.translate(focus.x, focus.y); g.rotate(roll);
  /* from its top down, each over all that is under it, so that every band ends at the rim and nowhere before */ g.fillStyle = k.bands[0]!; g.fillRect(-2 * R, -2 * R, 4 * R, 4 * R); lats.forEach((lat, i) => { const line = Array.from({ length: 41 }, (_, j) => on(lat, (j / 40) * Math.PI)); g.beginPath(); g.moveTo(-2 * R, line[0]!.y); trace(g, line, true); g.lineTo(2 * R, line[40]!.y); g.lineTo(2 * R, 2 * R); g.lineTo(-2 * R, 2 * R); g.closePath(); g.fillStyle = k.bands[(i + 1) % k.bands.length]!; g.fill(); }); g.restore();
  g.beginPath(); g.arc(focus.x, focus.y, 1.02 * R, 0, TAU); g.arc(focus.x - 0.3 * R, focus.y - 0.2 * R, 1.04 * R, 0, TAU, true); g.globalAlpha = 0.32; g.fillStyle = k.shade; g.fill("evenodd"); g.globalAlpha = 1; g.restore();
  g.beginPath(); g.arc(focus.x, focus.y, R, 0, TAU); pen(g, 1.8);
}
/** Paints it over a canvas with `sharp` pixels of its own to each of the page's; again when the wash has come. `gone`: another page has it by then. */
export function paintChart(canvas: HTMLCanvasElement, sharp: number, of: Behind & { /** Under the bar. */ readonly top?: number }, gone: () => boolean): void {
  const { w, h, act, key, place, head } = of, k = KEYS[act - 1] ?? KEYS[0]!, { view, globe: R, orbits, moons, cone, ring: [inner, outer] } = place, { focus, roll, tilt } = view, r = dealt(`${key}/ink`);
  canvas.width = Math.round(w * sharp); canvas.height = Math.round(h * sharp);
  const g = canvas.getContext("2d"); if (g === null) return;
  g.setTransform(sharp, 0, 0, sharp, 0, 0); g.lineJoin = g.lineCap = "round";
  g.fillStyle = INKS.paper; g.fillRect(0, 0, w, h);
  // Only the upper part of the sky is bare of drawing.
  const sky = wash(k.sky, () => { if (!gone()) paintChart(canvas, sharp, of, gone); });
  if (sky !== null) { g.globalAlpha = 0.62; g.drawImage(sky, 0, 0, sky.naturalWidth, 0.42 * sky.naturalHeight, 0, 0, w, h); g.globalAlpha = 1; }
  { const down = g.createLinearGradient(0, 0.3 * h, 0, h); down.addColorStop(0, `${k.low}00`); down.addColorStop(1, `${k.low}d0`); g.fillStyle = down; g.fillRect(0, 0.3 * h, w, 0.7 * h); }
  creases(g, w, h);
  if (cone !== null) {
    g.save(); g.beginPath(); g.moveTo(focus.x, focus.y - R); g.lineTo(focus.x + cone, focus.y); g.lineTo(focus.x, focus.y + R); g.closePath(); g.globalAlpha = 0.16; g.fillStyle = k.shade; g.fill(); g.globalAlpha = 1; g.clip();
    g.beginPath(); for (let x = styleA ? Infinity : Math.min(focus.x, focus.x + cone); x < Math.max(focus.x, focus.x + cone); x += 11) { g.moveTo(x, focus.y - R); g.lineTo(x - 60, focus.y + R); } pen(g, 0.7, 0.16); g.restore();
  }
  // Small stars, as crosses and dots, none where the name of the act stands.
  for (let i = 0; i < 46; i++) { const x = r() * w, y = 70 + r() * (h - 90), s = 1.2 + 2.6 * r(); if (head !== null && x < head.x + head.w && y < head.y + head.h) continue; g.beginPath(); if (i % 3 === 0) { g.moveTo(x - s, y); g.lineTo(x + s, y); g.moveTo(x, y - s); g.lineTo(x, y + s); } else g.arc(x, y, 0.5, 0, TAU); pen(g, 0.9, 0.42); }
  // The orbits, and on each a mark for every seventy-second part, longer at every sixth.
  g.save(); if (head !== null) { g.beginPath(); g.rect(0, 0, w, h); g.rect(head.x, head.y, head.w, head.h); g.clip("evenodd"); }
  for (const orbit of orbits) {
    g.beginPath(); trace(g, along(view, orbit, 0, TAU, 0.0016 * orbit)); pen(g, 1, 0.5);
    g.beginPath(); for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU, [p, q, on] = [orbit * 0.99, orbit * 1.01, orbit].map((far) => toPage(view, { x: Math.cos(a) * far, y: Math.sin(a) * far })) as [At, At, At], far = Math.hypot(q.x - p.x, q.y - p.y) || 1, half = (i % 6 === 0 ? 6 : 3) / far; g.moveTo(on.x - (q.x - p.x) * half, on.y - (q.y - p.y) * half); g.lineTo(on.x + (q.x - p.x) * half, on.y + (q.y - p.y) * half); } pen(g, 0.9, 0.42);
  }
  g.restore();
  const half = (before: boolean): void => {
    const [from, to] = before ? [0, Math.PI] : [Math.PI, TAU], at = (t: number): number => (inner + (outer - inner) * t) * R;
    // The colour was laid on by hand: it does not meet its lines everywhere.
    g.save(); g.translate(2.6, 1.8); for (const [i, [a, b]] of ([[0.012, 0.35], [0.47, 0.988]] as const).entries()) { g.beginPath(); trace(g, along(view, at(b), from, to)); trace(g, along(view, at(a), to, from), true); g.closePath(); g.fillStyle = k.ring[i]!; g.globalAlpha = before ? 1 : 0.86; g.fill(); g.globalAlpha = 1; } g.restore();
    for (const [t, wide, alpha] of styleA ? ([[0, 1.4, 1], [0.35, 1.2, 1], [0.47, 1.2, 1], [1, 1.4, 1]] as const) : [[0, 1.5, 1], [0.08, 0.7, 0.55], [0.17, 0.7, 0.6], [0.29, 0.7, 0.5], [0.36, 1.1, 0.9], [0.46, 1.1, 0.9], [0.55, 0.7, 0.55], [0.63, 0.7, 0.5], [0.74, 0.8, 0.6], [0.86, 0.7, 0.5], [1, 1.5, 1]] as const) { g.beginPath(); trace(g, along(view, at(t), from, to)); pen(g, wide, alpha); }
  };
  half(false);
  /* in the clear line (`look/dress.ts`) it is broad flat bands and one flat shaded side, without a stroke */ if (styleA) { clearGlobe(g, k, place); half(true); moons.forEach((m, i) => moon(g, toPage(view, { x: Math.cos(m.at) * m.orbit, y: Math.sin(m.at) * m.orbit }), m.r, k.moons[i % k.moons.length]!, k.shade)); margin(g, w, h, of.top ?? 0); return; }
  g.save(); g.beginPath(); g.arc(focus.x, focus.y, R, 0, TAU); g.fillStyle = INKS.paper; g.fill(); g.clip(); g.save(); g.translate(focus.x, focus.y); g.rotate(roll);
  /** A place on the near half of a circle of latitude: `a` from its left end to its right, 0 to pi. */
  const flat = Math.sqrt(1 - tilt * tilt), on = (lat: number, a: number, stray = 0): At => { const wide = Math.sqrt(Math.max(0, 1 - lat * lat)) * R; return { x: -Math.cos(a) * wide * 1.01, y: lat * R * flat + Math.sin(a) * wide * tilt + stray * R }; };
  const lats = [-1, -0.78, -0.6, -0.42, -0.2, -0.04, 0.16, 0.34, 0.52, 0.74, 1], waves = lats.map(() => [2 + r() * 9, r() * TAU, 5 + r() * 14, r() * TAU] as const), wave = (i: number, a: number): number => { const [m, p, n, q] = waves[i]!; return 0.013 * Math.sin(a * m + p) + 0.007 * Math.sin(a * n + q); };
  const edge = (i: number, back: boolean, goes: boolean): void => trace(g, Array.from({ length: 61 }, (_, j) => { const a = ((back ? 60 - j : j) / 60) * Math.PI; return on(lats[i]!, a, wave(i, a)); }), goes);
  for (let i = 0; i + 1 < lats.length; i++) { g.beginPath(); edge(i, false, false); edge(i + 1, true, true); g.closePath(); g.fillStyle = k.bands[i % k.bands.length]!; g.globalAlpha = 0.62; g.fill(); g.globalAlpha = 1; }
  // The wash ran: pools of the same colours, and places where the paper is seen.
  for (let i = 0; i < 26; i++) { const p = on(-0.9 + 1.8 * r(), (0.06 + 0.88 * r()) * Math.PI), wide = (0.12 + 0.34 * r()) * R; g.beginPath(); g.ellipse(p.x, p.y, wide, wide * (0.1 + 0.13 * r()), 0.06 * (r() - 0.5), 0, TAU); g.globalAlpha = i % 3 === 0 ? 0.2 : 0.13; g.fillStyle = i % 3 === 0 ? INKS.paper : k.bands[i % k.bands.length]!; g.fill(); } g.globalAlpha = 1;
  for (let i = 1; i + 1 < lats.length; i++) { g.beginPath(); edge(i, false, false); pen(g, 1, 0.8); }
  // Its weather: short strokes that go round it with the bands, closer together towards its rim.
  g.beginPath(); for (let i = 0; i < 150; i++) { const lat = -0.95 + 1.9 * r(), rim = r() < 0.55, from = (rim ? 0.03 + 0.16 * r() : 0.12 + 0.7 * r()) * Math.PI, long = (rim ? 0.05 + 0.1 * r() : 0.03 + 0.07 * r()) * Math.PI; trace(g, Array.from({ length: 7 }, (_, j) => on(lat, from + (long * j) / 6))); } pen(g, 0.8, 0.5);
  g.restore();
  // Its shaded side: one thin wash, and over it short strokes that follow the round of it and stop well before the light.
  g.beginPath(); g.arc(focus.x, focus.y, 1.02 * R, 0, TAU); g.arc(focus.x - 0.4 * R, focus.y - 0.26 * R, 1.04 * R, 0, TAU, true); g.globalAlpha = 0.3; g.fillStyle = k.shade; g.fill("evenodd"); g.globalAlpha = 1;
  g.translate(focus.x, focus.y); g.rotate(roll); g.beginPath();
  for (let lat = -0.97; lat < 0.98; lat += Math.max(0.011, 3.1 / R)) { const from = Math.PI * (0.8 - (0.13 * (lat + 1)) / 2 - 0.09 * r()); trace(g, Array.from({ length: 9 }, (_, j) => on(lat, from + ((Math.PI - from) * j) / 8))); }
  pen(g, 0.85, 0.62); g.restore();
  g.beginPath(); g.arc(focus.x, focus.y, R, 0, TAU); pen(g, 2.2);
  half(true);
  moons.forEach((m, i) => moon(g, toPage(view, { x: Math.cos(m.at) * m.orbit, y: Math.sin(m.at) * m.orbit }), m.r, k.moons[i % k.moons.length]!, k.shade));
  margin(g, w, h, of.top ?? 0);
}
