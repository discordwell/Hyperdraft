// The ground of the chart: Corrigan, its ring, its shadow and its small moons, painted once an act. One hard light from the
// left; what the planet keeps from the light is black. Everything else on the chart is drawn over it in lines.

import type { At, View } from "./orbit.ts";
import { toPage } from "./orbit.ts";
import { dealt } from "./shapes.ts";

/** One act's piece of the sky, in the page's own pixels. */
export type Place = {
  readonly view: View;
  /** Corrigan's radius on the page. */
  readonly globe: number;
  /** Where the light comes from: x to the right, y down, z to us. */
  readonly sun: readonly [number, number, number];
  /** The ring's inner and outer edge, in radii of the planet, and how bright it is at most. */
  readonly ring: readonly [inner: number, outer: number, light: number];
  /** How much of the light of the globe is drawn. */
  readonly light: number;
  /** Circles round the planet drawn as thin lines, by their radius on the page. */
  readonly orbits: readonly number[];
  readonly moons: readonly { readonly orbit: number; readonly at: number; readonly r: number }[];
  /** The shadow lies over the page: its length to where it would end, on the page. Null: it falls on the ring alone. */
  readonly cone: number | null;
};

type Field = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/**
 * Where an act takes place, round the field its stops lie in. The sun is on the left, so Corrigan's shadow, and Viviston in
 * it, are on the right. The Approach is far out, the giant small; the Cordon goes along the ring; in the Shadow the giant
 * is behind us, at the left, and its shadow lies over all of it.
 */
export function placeOf(act: number, { x, y, w, h }: Field): Place {
  const wide = (share: number): number => w * share;
  const flat = { depth: 0 };
  if (act === 1) return {
    view: { ...flat, focus: { x: x + wide(1.073), y: y + h * 0.165 }, tilt: 0.36, roll: -0.2 }, globe: h * 0.158, sun: [-1, -0.35, 0.25], ring: [1.35, 2.35, 0.46], light: 1.05,
    orbits: [0.25, 0.395, 0.577, 0.79, 1.03, 1.305].map(wide), moons: [{ orbit: wide(0.395), at: 2.5, r: h * 0.015 }, { orbit: wide(0.577), at: 3.5, r: h * 0.024 }, { orbit: wide(0.79), at: 1.9, r: h * 0.033 }, { orbit: wide(1.03), at: 3.55, r: h * 0.014 }], cone: null,
  };
  if (act === 2) return {
    view: { ...flat, focus: { x: x + wide(1.105), y: y + h * 0.19 }, tilt: 0.34, roll: -0.16 }, globe: h * 0.63, sun: [-1, -0.3, -0.35], ring: [1.3, 4.7, 0.27], light: 0.8,
    orbits: [wide(1.26)], moons: [{ orbit: wide(1.26), at: 2.75, r: h * 0.018 }], cone: null,
  };
  return {
    view: { ...flat, focus: { x: x - wide(0.247), y: y + h * 0.515 }, tilt: 0.42, roll: -0.12 }, globe: h * 0.65, sun: [-1, -0.22, -0.35], ring: [1.3, 2.7, 0.38], light: 0.95,
    orbits: [0.76, 0.95, 1.14, 1.33, 1.52].map(wide), moons: [], cone: h * 5.8,
  };
}
/** The same place drawn larger, and moved: from the page's pixels to the window's. */
export const grown = (p: Place, k: number, by: At): Place => ({
  ...p, view: { ...p.view, focus: { x: p.view.focus.x * k + by.x, y: p.view.focus.y * k + by.y } }, globe: p.globe * k, orbits: p.orbits.map((r) => r * k), moons: p.moons.map((m) => ({ ...m, orbit: m.orbit * k, r: m.r * k })), cone: p.cone === null ? null : p.cone * k,
});

type Vec = readonly [number, number, number];
const unit = ([x, y, z]: Vec): Vec => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };

type Band = readonly [at: number, r: number, g: number, b: number];
/** The colours of the globe from pole to pole: a cold giant, slate and pale dust. */
const BANDS: readonly Band[] = [
  [-1, 74, 92, 104], [-0.72, 104, 124, 132], [-0.52, 152, 160, 158], [-0.36, 122, 136, 140], [-0.2, 88, 110, 122], [-0.06, 84, 88, 90], [0.04, 142, 138, 130],
  [0.2, 164, 162, 154], [0.34, 110, 130, 140], [0.55, 88, 112, 126], [0.78, 118, 134, 140], [1, 78, 96, 108],
];
function band(lat: number): Vec {
  let i = 1;
  while (i < BANDS.length - 1 && (BANDS[i] as Band)[0] < lat) i++;
  const [p, q] = [BANDS[i - 1] as Band, BANDS[i] as Band];
  const t = Math.max(0, Math.min(1, (lat - p[0]) / (q[0] - p[0])));
  const s = t * t * (3 - 2 * t);
  return [p[1] + (q[1] - p[1]) * s, p[2] + (q[2] - p[2]) * s, p[3] + (q[3] - p[3]) * s];
}

/** How much light the ring sends back, from its inner edge to its outer: many fine rings, two wide gaps. */
function ringOf(key: string): Float32Array {
  const r = dealt(`ring/${key}`);
  const n = 1400;
  const out = new Float32Array(n);
  const waves = Array.from({ length: 22 }, (_, i) => ({ f: 3 * 1.36 ** i, a: 0.5 / (1 + i * 0.16), p: r() * 7 }));
  for (let i = 0; i < n; i++) {
    const t = i / n;
    let v = 0.5;
    for (const w of waves) v += Math.sin(t * w.f * 6.283 + w.p) * w.a * 0.16;
    // The inner part is thin as smoke, the outer thick.
    const body = t < 0.2 ? 0.22 + t : t < 0.62 ? 0.95 : t < 0.68 ? 0.04 : t < 0.93 ? 0.72 : t < 0.945 ? 0.02 : 0.5;
    out[i] = Math.max(0, Math.min(1, v)) * body * Math.min(1, t * 30) * Math.min(1, (1 - t) * 60);
  }
  return out;
}

/** The night of the theme, #04060a. */
const GROUND: Vec = [4, 6, 10];

/**
 * Paints the ground of an act over a canvas of `w` by `h` pixels, `sharp` of its own to each of them. `gaps`: distances
 * from the planet the ring is swept clean at. From `foot` down it is darker, for what is written there.
 */
export function drawPlot(canvas: HTMLCanvasElement, w: number, h: number, sharp: number, place: Place, key: string, gaps: readonly number[], foot: number): void {
  const [W, H] = [Math.round(w * sharp), Math.round(h * sharp)];
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d");
  if (g === null) return;
  const { view, globe: R, light } = place;
  const { focus, tilt, roll, depth } = view;
  const [cos, sin] = [Math.cos(roll), Math.sin(roll)];
  const sun = unit(place.sun);
  // The ring's pole: it stands up out of the page and leans to us.
  const lean = Math.sqrt(Math.max(0, 1 - tilt * tilt));
  const pole: Vec = [sin * lean, -cos * lean, tilt];
  const up = sun[0] * pole[0] + sun[1] * pole[1] + sun[2] * pole[2];
  const [r0, r1, bright] = [place.ring[0] * R, place.ring[1] * R, place.ring[2]];
  const table = ringOf(key);
  for (const gap of gaps) {
    const at = ((gap - r0) / (r1 - r0)) * table.length;
    const wide = (9 / (r1 - r0)) * table.length;
    for (let i = Math.max(0, Math.floor(at - wide * 1.6)); i < Math.min(table.length, at + wide * 1.6); i++) table[i] = (table[i] as number) * Math.min(1, Math.max(0, Math.abs(i - at) / wide - 0.6));
  }
  const img = g.createImageData(W, H);
  const px = img.data;
  // Which way the shadow falls in the plane: straight away from the sun.
  const [e1, e2]: [Vec, Vec] = [[cos, sin, 0], [-sin * tilt, cos * tilt, lean]];
  const [s1, s2] = [sun[0] * e1[0] + sun[1] * e1[1] + sun[2] * e1[2], sun[0] * e2[0] + sun[1] * e2[1] + sun[2] * e2[2]];
  const flat = Math.hypot(s1, s2) || 1;
  const away = [-s1 / flat, -s2 / flat] as const;
  const night = place.cone;
  for (let j = 0; j < H; j++) {
    const y = (j + 0.5) / sharp - focus.y;
    for (let i = 0; i < W; i++) {
      const x = (i + 0.5) / sharp - focus.x;
      let [cr, cg, cb] = GROUND;
      // In the great shadow nothing is lit at all; beside it there is a breath of dust.
      let lit = 1;
      if (night !== null) {
        const half = R * (1 - x / night);
        const out = Math.abs(y) - half;
        const soft = 3 + Math.max(0, x) * 0.012;
        lit = x < 0 ? 1 : Math.max(0, Math.min(1, out / soft + 0.5));
        const dust = lit * 9 * Math.exp(-Math.max(0, out) / 260);
        cr = 1 + lit * 7 + dust * 0.7; cg = 2 + lit * 8 + dust * 0.9; cb = 4 + lit * 10 + dust;
      }
      const [u, v] = [x * cos + y * sin, y * cos - x * sin];
      const py = v / (tilt + depth * v);
      const px1 = u * (1 - depth * py);
      const far = Math.hypot(px1, py);
      const inside = x * x + y * y < R * R;
      let ring = 0;
      if (far > r0 && far < r1) {
        ring = (table[Math.floor(((far - r0) / (r1 - r0)) * table.length)] as number) * bright;
        const down = px1 * away[0] + py * away[1];
        const side = Math.abs(px1 * away[1] - py * away[0]);
        if (night !== null) ring *= lit;
        else if (down > 0 && side < R) ring *= Math.max(0.02, Math.min(1, (side - R) / 5 + 1));
      }
      if (inside) {
        const [nx, ny] = [x / R, y / R];
        const nz = Math.sqrt(1 - nx * nx - ny * ny);
        const day = nx * sun[0] + ny * sun[1] + nz * sun[2];
        const [br, bg, bb] = band(-(nx * pole[0] + ny * pole[1] + nz * pole[2]) + 0.012 * Math.sin(nx * 21 + ny * 9));
        let k = day <= 0 ? 0 : Math.min(1, day * 9) * day ** 0.55;
        // The ring's own shadow, a thin dark belt.
        if (k > 0 && Math.abs(up) > 0.02) {
          const t = -(nx * pole[0] + ny * pole[1] + nz * pole[2]) / up;
          if (t > 0) {
            const hit = Math.hypot(nx + sun[0] * t, ny + sun[1] * t, nz + sun[2] * t) * R;
            if (hit > r0 && hit < r1) k *= 1 - 0.8 * (table[Math.floor(((hit - r0) / (r1 - r0)) * table.length)] as number);
          }
        }
        const edge = 0.55 + 0.45 * Math.min(1, nz * 1.7);
        // Air at the limb, thin and cold, that carries a little light round to the night side: from behind the planet it is a ring.
        const air = Math.max(0, 1 - nz * 7) * (Math.max(0, day + 0.42) * 0.9 + (night === null ? 0 : 0.34));
        const soft = Math.min(1, (R - Math.hypot(x, y)) * sharp);
        cr += (br * k * edge * light + 120 * air * light + 1 - cr) * soft; cg += (bg * k * edge * light + 158 * air * light + 2 - cg) * soft; cb += (bb * k * edge * light + 182 * air * light + 3 - cb) * soft;
      }
      // Before the globe the ring is a veil; behind it, it is not seen.
      if (ring > 0 && (!inside || py > 0)) {
        const under = inside ? 1 - 0.6 * (ring / bright) : 1;
        cr = cr * under + 156 * ring; cg = cg * under + 160 * ring; cb = cb * under + 162 * ring;
      }
      const o = (j * W + i) * 4;
      px[o] = cr; px[o + 1] = cg; px[o + 2] = cb; px[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  g.setTransform(sharp, 0, 0, sharp, 0, 0);
  const r = dealt(`stars/${key}`);
  const hides = ({ x, y }: At): boolean => Math.hypot(x - focus.x, y - focus.y) < R + 2;
  for (let i = 0; i < 170; i++) {
    const at = { x: r() * w, y: r() * h };
    const size = 0.45 + r() ** 5 * 0.7;
    if (hides(at)) continue;
    g.fillStyle = `rgb(190 206 216 / ${(0.1 + r() * 0.3).toFixed(2)})`;
    g.beginPath(); g.arc(at.x, at.y, size, 0, 7); g.fill();
  }
  g.lineWidth = 1;
  for (const orbit of place.orbits) {
    g.strokeStyle = "rgb(150 178 192 / .17)";
    g.beginPath();
    let pen = false;
    for (let i = 0; i <= 240; i++) {
      const a = (i / 240) * Math.PI * 2;
      const at = toPage(view, { x: Math.cos(a) * orbit, y: Math.sin(a) * orbit });
      if (Math.sin(a) < 0 && hides(at)) { pen = false; continue; }
      if (pen) g.lineTo(at.x, at.y);
      else g.moveTo(at.x, at.y);
      pen = true;
    }
    g.stroke();
  }
  for (const m of place.moons) {
    const at = toPage(view, { x: Math.cos(m.at) * m.orbit, y: Math.sin(m.at) * m.orbit });
    moon(g, at, m.r, sun, sharp, dealt(`moon/${m.at}`));
  }
  if (foot < h) {
    const dark = g.createLinearGradient(0, foot - 26, 0, foot + 14);
    dark.addColorStop(0, "rgb(4 6 10 / 0)");
    dark.addColorStop(1, "rgb(4 6 10 / .84)");
    g.fillStyle = dark;
    g.fillRect(0, foot - 26, w, h - foot + 26);
  }
}

/** A small moon, lit from the one side. */
function moon(g: CanvasRenderingContext2D, at: At, r: number, sun: Vec, sharp: number, dice: () => number): void {
  const n = Math.ceil(r * sharp) * 2 + 2;
  const img = new ImageData(n, n);
  const pits = Array.from({ length: 14 }, () => { const a = dice() * 7, d = Math.sqrt(dice()) * 0.95; return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 0.07 + dice() ** 3 * 0.26 }; });
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const [x, y] = [(i + 0.5 - n / 2) / (r * sharp), (j + 0.5 - n / 2) / (r * sharp)];
    const d = Math.hypot(x, y);
    if (d > 1) continue;
    let [nx, ny] = [x, y];
    let tone = 1;
    for (const p of pits) {
      const q = Math.hypot(x - p.x, y - p.y) / p.r;
      if (q < 1) { nx -= ((x - p.x) / p.r) * 0.35 * q; ny -= ((y - p.y) / p.r) * 0.35 * q; tone = Math.min(tone, 0.82 + 0.18 * q); }
    }
    const day = Math.max(0, nx * sun[0] + ny * sun[1] + Math.sqrt(1 - d * d) * sun[2]);
    const k = Math.min(1, day * 6) * day ** 0.5 * tone;
    const o = (j * n + i) * 4;
    img.data[o] = 4 + 168 * k; img.data[o + 1] = 5 + 170 * k; img.data[o + 2] = 7 + 170 * k; img.data[o + 3] = 255 * Math.min(1, (1 - d) * r * sharp);
  }
  const own = document.createElement("canvas");
  own.width = own.height = n;
  own.getContext("2d")?.putImageData(img, 0, 0);
  g.drawImage(own, at.x - n / sharp / 2, at.y - n / sharp / 2, n / sharp, n / sharp);
}
