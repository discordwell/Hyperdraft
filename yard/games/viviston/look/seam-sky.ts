// What lies ahead where the first act ends: Corrigan with its night side to us, its ring rising across the page, seen from low over its plane, and the rocks in it. Drawn once; the page moves it. Places are in the pixels of the page it is laid for (asked for so, 2026-12-23).
import { dealt } from '../client/shapes.ts';
import { HAND } from '../client/spine.ts';

type G = CanvasRenderingContext2D;
type P = readonly [x: number, y: number];
/** Its middle, how large it is, how the ring is turned in the page, how low over its plane we are, and how far off. */
const GLOBE = { x: 1290, y: 350, r: 284, roll: -0.1, tilt: 0.16, far: 3800 } as const;
const RING = [1.32, 2.62] as const, DARK = '13,3,16', TAU = Math.PI * 2;
/** Where the city hangs in the ring: its middle, and how wide it is. */
export const CITY_AT = { x: 1336, y: 428, w: 372 } as const;

/** A place in the plane of the ring, `r` from the middle, as a turn from the right towards us; and how large what lies there is. */
function there(r: number, a: number): readonly [x: number, y: number, near: number] {
  const x = Math.cos(a) * r, z = Math.sin(a) * r, k = 1 / (1 - z / GLOBE.far), [px, py] = [x * k, z * GLOBE.tilt * k * (1 + 0.5 * Math.max(0, z / GLOBE.r))], [c, s] = [Math.cos(GLOBE.roll), Math.sin(GLOBE.roll)];
  return [GLOBE.x + px * c - py * s, GLOBE.y + px * s + py * c, k];
}
const hex = (c: string): P3 => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as unknown as P3; type P3 = readonly [number, number, number];
const mixed = (all: readonly string[], at: number): string => { const n = Math.min(all.length - 1.001, Math.max(0, at)), i = Math.floor(n), t = n - i, [a, b] = [hex(all[i]!), hex(all[i + 1]!)]; return a.map((v, q) => Math.round(v + (b[q]! - v) * t)).join(); };

/** A rock in flat faces, the light on it from the upper left: a rim, a ring of corners inside it, and a face between each three. `lit`: how much of the light it gets. */
export function rock(g: G, x: number, y: number, r: number, name: string, lit: number, ink: P3 = [196, 164, 156]): void {
  const d = dealt(name), n = 8 + Math.floor(d() * 4), turn = d() * TAU, round = (out: number, by: number): readonly P[] => Array.from({ length: n }, (_, i) => { const a = turn + ((i + by + 0.6 * d()) / n) * TAU, q = r * out * (0.76 + 0.34 * d()); return [Math.cos(a) * q * 1.2, Math.sin(a) * q * 0.88]; }), rim = round(1, 0), mid = round(0.6, 0.5), top: P = [-0.12 * r, -0.14 * r];
  const face = (a: P, b: P, c: P, steep: number): void => {
    const mx = (a[0] + b[0] + c[0]) / 3, my = (a[1] + b[1] + c[1]) / 3, far = Math.hypot(mx, my) || 1, falls = Math.max(0, 0.42 * (1 - steep) + (steep * (-0.66 * mx - 0.75 * my)) / far), much = lit * (0.04 + 0.96 * falls ** 1.3) * (0.7 + 0.6 * d());
    g.fillStyle = g.strokeStyle = `rgb(${ink.map((v, q) => Math.round([13, 3, 16][q]! + 5 + (v - 13) * much)).join()})`; g.lineWidth = 0.6; g.beginPath(); for (const p of [a, b, c]) g.lineTo(x + p[0], y + p[1]); g.closePath(); g.fill(); g.stroke();
  };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; face(rim[i]!, rim[j]!, mid[i]!, 1); face(rim[j]!, mid[i]!, mid[j]!, 0.85); face(mid[i]!, mid[j]!, top, 0.4); }
}

function globe(g: G): void {
  const { x, y, r, roll, tilt } = GLOBE, d = dealt('bands'), wave = Array.from({ length: 6 }, () => d() * TAU); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.translate(x, y); g.rotate(roll); const N = 120;
  // From its upper pole down, each band over what is under it: soft into one another, with threads pulled out of them.
  for (let i = 0; i < N; i++) {
    const up = 1 - (2 * i) / N, half = Math.sqrt(Math.max(0, 1 - up * up)) * r, at = (i / N) * (HAND.bands.length - 1) + 0.34 * Math.sin(i * 0.9 + wave[0]!) + 0.2 * Math.sin(i * 2.3 + wave[1]!);
    g.fillStyle = `rgb(${mixed(HAND.bands, at)})`; g.beginPath(); g.moveTo(-1.1 * r, 1.1 * r); g.lineTo(-1.1 * r, -up * r); for (let q = 0; q <= 48; q++) { const a = Math.PI * (1 - q / 48), px = Math.cos(a) * half; g.lineTo(px, -up * r + Math.sin(a) * half * tilt + 1.5 * Math.sin(px / 21 + i * 0.37 + wave[2]!) + 1.1 * Math.sin(px / 9 + i * 0.8 + wave[3]!)); } g.lineTo(1.1 * r, -up * r); g.lineTo(1.1 * r, 1.1 * r); g.closePath(); g.fill();
  }
  g.restore(); g.save(); g.beginPath(); g.arc(x, y, r + 1, 0, TAU); g.clip();
  const night = g.createRadialGradient(x - 0.62 * r, y - 0.56 * r, 0.1 * r, x - 0.42 * r, y - 0.38 * r, 1.52 * r); night.addColorStop(0, `rgba(${DARK},0)`); night.addColorStop(0.24, `rgba(${DARK},.2)`); night.addColorStop(0.5, `rgba(${DARK},.74)`); night.addColorStop(0.72, `rgba(${DARK},.95)`); night.addColorStop(1, `rgba(${DARK},.985)`); g.fillStyle = night; g.fillRect(x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4); g.restore();
}

/** Half of the ring, that behind the planet or that before it, on a sheet of its own. */
function ring(of: G, w: number, h: number, before: boolean, set: DOMMatrix): void {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d') as G, d = dealt('ring'), from = before ? 0 : Math.PI, [inner, outer] = [RING[0] * GLOBE.r, RING[1] * GLOBE.r]; g.setTransform(set);
  let much = 0.5;
  for (let r = inner; r < outer; r += 1.7) {
    const t = (r - inner) / (outer - inner), gap = Math.abs(t - 0.63) < 0.035 ? 0.04 : 1, edge = Math.min(1, t * 14, (1 - t) * 9); much += (0.3 + 0.7 * d() - much) * 0.36;
    g.strokeStyle = `rgba(${mixed(HAND.ring, t * 4 + 0.8 * (d() - 0.5))},${(0.78 * much * gap * edge).toFixed(3)})`; g.lineWidth = 1.9; g.beginPath(); for (let i = 0; i <= 90; i++) { const [x, y] = there(r, from + (i / 90) * Math.PI); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
  }
  const rocks = Array.from({ length: before ? 5200 : 1700 }, () => ({ r: inner + (outer - inner) * Math.sqrt(d()), a: from + d() * Math.PI, size: d() ** 7 })).filter(({ r }) => Math.abs((r - inner) / (outer - inner) - 0.63) > 0.04);
  for (const p of rocks) { const [x, y, near] = there(p.r, p.a), k = near ** 3 * (0.5 + 2.1 * p.size); g.fillStyle = `rgba(20,7,20,${0.5 * d()})`; g.fillRect(x + 0.4 * k, y + 0.4 * k, 1.3 * k, 0.9 * k); g.fillStyle = `rgba(255,226,206,${(0.12 + 0.6 * d() * (0.4 + p.size)).toFixed(3)})`; g.fillRect(x, y, 0.95 * k, 0.7 * k); }
  // The light comes from the upper left and behind us: to the right it goes out, and behind the planet its shadow lies on the ring.
  g.globalCompositeOperation = 'source-atop'; const falls = g.createLinearGradient(GLOBE.x - outer, 0, GLOBE.x + outer, 0); falls.addColorStop(0, 'rgba(255,214,190,.26)'); falls.addColorStop(0.3, `rgba(${DARK},0)`); falls.addColorStop(0.62, `rgba(${DARK},.62)`); falls.addColorStop(1, `rgba(${DARK},.86)`); g.fillStyle = falls; g.fillRect(-900, -400, 3600, 2000);
  if (!before) for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(${DARK},.36)`; g.beginPath(); const wide = (0.94 + 0.03 * i) * GLOBE.r; [[-0.6, -0.8, 0], [-0.6, -0.8, 1], [0.6, 0.8, 1], [0.6, 0.8, 0]].forEach(([sx, sz, out], n) => { const X = sx! * wide + out! * 0.8 * 1600, Z = sz! * wide - out! * 0.6 * 1600, [x, y] = there(Math.hypot(X, Z), Math.atan2(Z, X)); if (n === 0) g.moveTo(x, y); else g.lineTo(x, y); }); g.closePath(); g.fill(); }
  of.save(); of.setTransform(1, 0, 0, 1, 0, 0); of.drawImage(c, 0, 0); of.restore();
}

/** Paints it on a canvas that shows the page it is laid for from `x`, `y`, with `dots` of its own to a pixel there. */
export function paintAhead(c: HTMLCanvasElement, x: number, y: number, dots: number): void {
  const g = c.getContext('2d') as G; g.setTransform(dots, 0, 0, dots, -x * dots, -y * dots); const set = g.getTransform(), d = dealt('far');
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(251,230,214,${(0.1 + 0.4 * d() ** 3).toFixed(3)})`; const s = 0.8 + 0.9 * d() ** 4; g.fillRect(-300 + 2300 * d(), -200 + 1200 * d(), s, s); }
  ring(g, c.width, c.height, false, set); globe(g); ring(g, c.width, c.height, true, set);
  // Some of its rocks are so near that one sees their faces.
  for (let i = 0; i < 26; i++) { const a = Math.PI * (0.16 + 0.8 * d()), [px, py, near] = there(GLOBE.r * (RING[1] - 0.3 + 0.44 * d()), a); if (Math.abs(px - CITY_AT.x) > 0.52 * CITY_AT.w) rock(g, px, py + 3, near ** 2 * (2.5 + 9 * d() ** 2.4), `near${i}`, 0.25 + 0.7 * Math.min(1, Math.max(0, (1500 - px) / 900))); }
}
