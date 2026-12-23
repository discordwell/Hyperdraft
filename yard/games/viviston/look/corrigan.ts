// Corrigan as it is painted for this look: a body with weight, warm on the side of the sun, its other side sunk into its own night, the ring round it of ten thousand rocks, with the shadow of the planet on it; and its moons, round (asked for so, 2026-12-23). The chart and the crossing after it draw it from here; when a painting of it comes, it takes its place here.
import { dealt } from '../client/shapes.ts';
import { HAND } from '../client/spine.ts';

type G = CanvasRenderingContext2D;
type P = readonly [x: number, y: number];
/** Its middle and how large it is; how the ring is turned in the page, and how far we are above its plane; `far`: how far off we are, and `bow`: how much lower what is near us lies for it, 0 where no depth is wanted. The ring from where to where, in radii of the planet. */
export type Body = { readonly x: number; readonly y: number; readonly r: number; readonly roll: number; readonly tilt: number; readonly far: number; readonly bow: number; readonly ring: readonly [inner: number, outer: number]; /** The sun stands behind it: only its edge burns. */ readonly behind?: true };
const DARK = '13,3,16', TAU = Math.PI * 2;

/** A place in the plane of the ring, `r` from the middle, as a turn from the right towards us; and how large what lies there is. */
export function there({ x: X, y: Y, r: R, roll, tilt, far, bow }: Body, r: number, a: number): readonly [x: number, y: number, near: number] {
  const x = Math.cos(a) * r, z = Math.sin(a) * r, k = 1 / (1 - z / far), [px, py] = [x * k, z * tilt * k * (1 + bow * Math.max(0, z / R))], [c, s] = [Math.cos(roll), Math.sin(roll)];
  return [X + px * c - py * s, Y + px * s + py * c, k];
}
const hex = (c: string): P3 => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as unknown as P3; type P3 = readonly [number, number, number];
const mixed = (all: readonly string[], at: number): string => { const n = Math.min(all.length - 1.001, Math.max(0, at)), i = Math.floor(n), t = n - i, [a, b] = [hex(all[i]!), hex(all[i + 1]!)]; return a.map((v, q) => Math.round(v + (b[q]! - v) * t)).join(); };

function globe(g: G, { x, y, r, roll, tilt, behind }: Body): void {
  if (behind) return eclipse(g, x, y, r);
  const d = dealt('bands'), wave = Array.from({ length: 6 }, () => d() * TAU); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = HAND.bands[0]!; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.translate(x, y); g.rotate(roll); const N = 120;
  // From its upper pole down, each band over what is under it: soft into one another, with threads pulled out of them.
  for (let i = 0; i < N; i++) {
    const up = 1 - (2 * i) / N, half = Math.sqrt(Math.max(0, 1 - up * up)) * r, at = (i / N) * (HAND.bands.length - 1) + 0.34 * Math.sin(i * 0.9 + wave[0]!) + 0.2 * Math.sin(i * 2.3 + wave[1]!);
    g.fillStyle = `rgb(${mixed(HAND.bands, at)})`; g.beginPath(); g.moveTo(-1.1 * r, 1.1 * r); g.lineTo(-1.1 * r, -up * r); for (let q = 0; q <= 48; q++) { const a = Math.PI * (1 - q / 48), px = Math.cos(a) * half; g.lineTo(px, -up * r + Math.sin(a) * half * tilt + 1.5 * Math.sin(px / 21 + i * 0.37 + wave[2]!) + 1.1 * Math.sin(px / 9 + i * 0.8 + wave[3]!)); } g.lineTo(1.1 * r, -up * r); g.lineTo(1.1 * r, 1.1 * r); g.closePath(); g.fill();
  }
  g.restore(); g.save(); g.beginPath(); g.arc(x, y, r + 1, 0, TAU); g.clip();
  const night = g.createRadialGradient(x - 0.62 * r, y - 0.56 * r, 0.1 * r, x - 0.42 * r, y - 0.38 * r, 1.52 * r); night.addColorStop(0, `rgba(${DARK},0)`); night.addColorStop(0.24, `rgba(${DARK},.2)`); night.addColorStop(0.5, `rgba(${DARK},.74)`); night.addColorStop(0.72, `rgba(${DARK},.95)`); night.addColorStop(1, `rgba(${DARK},.985)`); g.fillStyle = night; g.fillRect(x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4); g.restore();
}

/** It stands before the sun: all of it is night, and along its upper left edge the light comes round it through its air. */
function eclipse(g: G, x: number, y: number, r: number): void {
  const [sx, sy] = [x - 0.66 * r, y - 0.75 * r], halo = g.createRadialGradient(sx, sy, 0, sx, sy, 1.15 * r); halo.addColorStop(0, 'rgba(255,206,160,.5)'); halo.addColorStop(0.18, 'rgba(240,140,120,.2)'); halo.addColorStop(0.5, 'rgba(150,70,110,.08)'); halo.addColorStop(1, 'rgba(150,70,110,0)'); g.fillStyle = halo; g.fillRect(sx - 1.2 * r, sy - 1.2 * r, 2.4 * r, 2.4 * r);
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = 'rgb(9,3,13)'; g.fill(); g.save(); g.clip();
  // Its air, thinner and thinner inwards; it burns where the sun is and is out on the other side.
  for (let i = 0; i < 26; i++) { const t = i / 26, edge = g.createLinearGradient(sx, sy, x + 0.2 * r, y + 0.25 * r); edge.addColorStop(0, `rgba(255,${Math.round(236 - 130 * t)},${Math.round(208 - 96 * t)},${(0.5 * (1 - t) ** 2.4).toFixed(3)})`); edge.addColorStop(0.5, `rgba(226,104,110,${(0.2 * (1 - t) ** 2.4).toFixed(3)})`); edge.addColorStop(1, 'rgba(120,50,90,0)'); g.strokeStyle = edge; g.lineWidth = r * (0.004 + 0.11 * t); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
  g.restore();
}

/** Half of the ring, that behind the planet or that before it, on a sheet of its own. */
function ring(of: G, body: Body, before: boolean): void {
  const { x: X, r: R, ring: [i0, i1] } = body, { width: w, height: h } = of.canvas, set = of.getTransform();
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d') as G, d = dealt('ring'), from = before ? 0 : Math.PI, [inner, outer] = [i0 * R, i1 * R]; g.setTransform(set);
  let much = 0.5;
  for (let r = inner; r < outer; r += 1.7) {
    const t = (r - inner) / (outer - inner), gap = Math.abs(t - 0.63) < 0.035 ? 0.04 : 1, edge = Math.min(1, t * 14, (1 - t) * 9); much += (0.3 + 0.7 * d() - much) * 0.36;
    g.strokeStyle = `rgba(${mixed(HAND.ring, t * 4 + 0.8 * (d() - 0.5))},${(0.78 * much * gap * edge).toFixed(3)})`; g.lineWidth = 1.9; g.beginPath(); for (let i = 0; i <= 90; i++) { const [x, y] = there(body, r, from + (i / 90) * Math.PI); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
  }
  const rocks = Array.from({ length: Math.round((before ? 0.0125 : 0.0041) * (outer ** 2 - inner ** 2)) }, () => ({ r: inner + (outer - inner) * Math.sqrt(d()), a: from + d() * Math.PI, size: d() ** 7 })).filter(({ r }) => Math.abs((r - inner) / (outer - inner) - 0.63) > 0.04);
  for (const p of rocks) { const [x, y, near] = there(body, p.r, p.a), k = near ** 3 * (0.5 + 2.1 * p.size); g.fillStyle = `rgba(20,7,20,${0.5 * d()})`; g.fillRect(x + 0.4 * k, y + 0.4 * k, 1.3 * k, 0.9 * k); g.fillStyle = `rgba(255,226,206,${(0.12 + 0.6 * d() * (0.4 + p.size)).toFixed(3)})`; g.fillRect(x, y, 0.95 * k, 0.7 * k); }
  // Before a planet that burns only at its edge it lets none of that through (asked for so, 2026-12-23).
  if (before && body.behind === true) { g.globalCompositeOperation = 'destination-over'; for (let r = inner; r < outer; r += 1.7) { const t = (r - inner) / (outer - inner), gap = Math.abs(t - 0.63) < 0.035 ? 0 : 1; g.strokeStyle = `rgba(9,3,13,${(gap * Math.min(1, t * 14, (1 - t) * 9)).toFixed(3)})`; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i <= 90; i++) { const [x, y] = there(body, r, from + (i / 90) * Math.PI); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); } }
  // The light comes from the upper left and behind us: to the right it goes out, and behind the planet its shadow lies on the ring.
  g.globalCompositeOperation = 'source-atop'; const falls = g.createLinearGradient(X - outer, 0, X + outer, 0); falls.addColorStop(0, 'rgba(255,214,190,.26)'); falls.addColorStop(0.3, `rgba(${DARK},0)`); falls.addColorStop(0.62, `rgba(${DARK},.62)`); falls.addColorStop(1, `rgba(${DARK},.86)`); g.fillStyle = falls; g.fillRect(X - 2 * outer, -4000, 4 * outer, 9000);
  if (!before) for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(${DARK},.36)`; g.beginPath(); const wide = (0.94 + 0.03 * i) * R; [[-0.6, -0.8, 0], [-0.6, -0.8, 1], [0.6, 0.8, 1], [0.6, 0.8, 0]].forEach(([sx, sz, out], n) => { const X = sx! * wide + out! * 0.8 * 5 * R, Z = sz! * wide - out! * 0.6 * 5 * R, [x, y] = there(body, Math.hypot(X, Z), Math.atan2(Z, X)); if (n === 0) g.moveTo(x, y); else g.lineTo(x, y); }); g.closePath(); g.fill(); }
  of.save(); of.setTransform(1, 0, 0, 1, 0, 0); of.drawImage(c, 0, 0); of.restore();
}

/** All of it: the ring behind it, the planet, and the ring before it. `g` is set to the pixels its place is given in. */
export function corrigan(g: G, body: Body): void { ring(g, body, false); globe(g, body); ring(g, body, true); }

/** A moon, round: its light side to the upper left, its night at the lower right, and what has struck it. */
export function moon(g: G, x: number, y: number, r: number, [light, body, shade]: readonly [string, string, string], name: string): void {
  const d = dealt(name); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = body; g.fill(); g.clip();
  for (let i = 0; i < 9; i++) { const a = d() * TAU, q = r * Math.sqrt(d()) * 0.9, s = r * (0.07 + 0.2 * d() ** 2), [cx, cy] = [x + Math.cos(a) * q, y + Math.sin(a) * q], flat = Math.sqrt(1 - (q / r) ** 2 * 0.8); for (const [ink, by] of [[light, 0.16], [shade, 0]] as const) { g.save(); g.translate(cx + by * s, cy + by * s); g.rotate(a); g.scale(flat, 1); g.globalAlpha = 0.5; g.fillStyle = ink; g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill(); g.restore(); } }
  const falls = g.createRadialGradient(x - 0.44 * r, y - 0.46 * r, 0.05 * r, x - 0.24 * r, y - 0.26 * r, 1.36 * r); falls.addColorStop(0, 'rgba(255,240,224,.5)'); falls.addColorStop(0.32, `rgba(${DARK},0)`); falls.addColorStop(0.66, `rgba(${DARK},.62)`); falls.addColorStop(1, `rgba(${DARK},.96)`); g.fillStyle = falls; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
}
