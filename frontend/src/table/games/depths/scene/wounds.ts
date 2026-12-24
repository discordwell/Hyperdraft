/**
 * What a Flagship shows on herself of how she stands: under half her hull a hole in the plates with a fire in it, under a quarter a second one,
 * she hangs by the bow, and smoke goes up from her, or air (critic-14e, 2026-12-24: one at 1 looked like one at 23). The holes are painted
 * into her picture before it is lit, so that they darken with her; only the fire moves.
 */
import type { Card } from '../board-state';
import type { Hull } from './hulls';
import { canvas } from './hulls';
import { mix, rng, type XY } from './maths';

export type Harm = 0 | 1 | 2;
export const harmOf = ({ flagship, hull, left }: Pick<Card, 'flagship' | 'hull' | 'left'>): Harm => (!flagship || !hull || typeof left !== 'number' || left >= hull / 2 ? 0 : left >= hull / 4 ? 1 : 2);
/** So far she hangs by the bow, the worse of the two. */
export const LIST = 0.1;

/** The middle of a hole in shares of the picture, the bow to the right, and how large it is in lengths of her. In the plates, clear of her numbers,
 * and above the water where there is hull above it. */
interface Hole { x: number; y: number; r: number }
const HOLES: Record<string, readonly [Hole, Hole]> = {
  shadow_vector: [{ x: 0.7, y: 0.56, r: 0.062 }, { x: 0.29, y: 0.62, r: 0.04 }],
  pressure_hull_veteran: [{ x: 0.7, y: 0.84, r: 0.05 }, { x: 0.25, y: 0.9, r: 0.03 }],
  wolf_at_the_door: [{ x: 0.76, y: 0.73, r: 0.07 }, { x: 0.22, y: 0.7, r: 0.045 }],
  coelacanth_class: [{ x: 0.5, y: 0.68, r: 0.062 }, { x: 0.2, y: 0.76, r: 0.036 }],
};
const PLAIN = [{ x: 0.7, y: 0.7, r: 0.05 }, { x: 0.26, y: 0.72, r: 0.034 }] as const;
const holesOf = (hull: Hull, harm: Harm): readonly Hole[] => (HOLES[hull.art] ?? PLAIN).slice(0, harm);
/** The same from the middle of her hull, in her lengths. */
export const firesOf = (hull: Hull, harm: Harm): (XY & { r: number })[] => holesOf(hull, harm).map(({ x, y, r }) => ({ x: x - 0.5, y: ((y - hull.mid) * hull.h) / hull.w, r }));

/** Her picture, `w` wide, with the holes in it. */
export function holed(img: CanvasImageSource, hull: Hull, harm: Harm, w: number): HTMLCanvasElement {
  const h = (w * hull.h) / hull.w, c = canvas(w, h), g = c.getContext('2d')!;
  g.drawImage(img, 0, 0, c.width, c.height);
  g.globalCompositeOperation = 'source-atop'; // no soot beside her
  holesOf(hull, harm).forEach(({ x, y, r }, i) => hole(g, x * w, y * h, r * w, 7 + 12 * i));
  return c;
}

function hole(g: CanvasRenderingContext2D, x: number, y: number, r: number, seed: number): void {
  const R = rng(seed), stroke = (colour: string, wide: number, a: number, from: XY, by: XY, to: XY) => {
    Object.assign(g, { strokeStyle: colour, lineWidth: wide, globalAlpha: a });
    g.beginPath();
    g.moveTo(from.x, from.y);
    g.quadraticCurveTo(by.x, by.y, to.x, to.y);
    g.stroke();
  };
  g.save();
  g.translate(x, y);
  g.lineCap = g.lineJoin = 'round';
  const soot = g.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 2.3);
  soot.addColorStop(0, 'rgba(12,8,7,.92)');
  soot.addColorStop(0.45, 'rgba(14,10,9,.6)');
  soot.addColorStop(1, 'rgba(14,10,9,0)');
  g.fillStyle = soot;
  g.fillRect(-r * 2.4, -r * 2.4, r * 4.8, r * 4.8);
  for (let i = 0; i < 46; i++) { // it was drawn aft and up along her as it burned
    const a = R() * 6.2832, d = r * (0.8 + R() * 0.7), at = { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.7 }, l = r * (0.5 + R() * 1.5);
    stroke(R() < 0.7 ? '#0d0908' : '#3a2018', r * (0.05 + R() * 0.16), 0.12 + R() * 0.3, at, { x: at.x - l * 0.5, y: at.y - l * 0.1 }, { x: at.x - l, y: at.y - l * (0.25 + R() * 0.35) });
  }
  const n = 17, edge = Array.from({ length: n }, (_, i): XY => {
    const a = (i / n) * 6.2832, d = r * (i % 2 ? 0.74 + R() * 0.16 : 0.98 + R() * 0.26);
    return { x: Math.cos(a) * d * 1.12, y: Math.sin(a) * d * 0.8 };
  });
  const round = (k: number, dy = 0) => { g.beginPath(); edge.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x * k, p.y * k + dy)); g.closePath(); };
  g.globalAlpha = 1;
  g.save();
  round(1);
  g.clip();
  const deep = g.createRadialGradient(0, r * 0.3, 0, 0, r * 0.1, r * 1.25);
  deep.addColorStop(0, '#ffce74');
  deep.addColorStop(0.22, '#ef7a26');
  deep.addColorStop(0.55, '#8a2a0f');
  deep.addColorStop(1, '#1a0805');
  g.fillStyle = deep;
  g.fillRect(-r * 1.6, -r * 1.6, r * 3.2, r * 3.2);
  for (const [i, at] of [-0.72, -0.2, 0.34, 0.86].entries()) { // her ribs, against the fire
    const p = r * at, lean = r * (0.1 + R() * 0.16) * (i % 2 ? 1 : -1);
    stroke('#120806', r * 0.15, 1, { x: p, y: -r }, { x: p + lean, y: 0 }, { x: p - lean * 0.4, y: r });
    stroke('#ff9d4a', r * 0.035, 0.75, { x: p + r * 0.085, y: -r * 0.6 }, { x: p + lean + r * 0.085, y: 0 }, { x: p - lean * 0.4 + r * 0.085, y: r });
  }
  stroke('#120806', r * 0.13, 1, { x: -r * 1.3, y: -r * 0.2 }, { x: 0, y: -r * 0.05 }, { x: r * 1.3, y: -r * 0.26 }); // a deck
  g.restore();
  for (let i = 0; i < n; i += 2) { // the plates are bent outward, light on what faces the light, and lit by the fire from below
    const p = edge[i], q = edge[(i + 1) % n], o = edge[(i + n - 1) % n], far = 1.14 + R() * 0.24, tip = { x: p.x * far + (R() - 0.5) * r * 0.2, y: p.y * far };
    g.globalAlpha = 1;
    g.fillStyle = p.y < 0 ? '#5d6c6c' : '#2c2320';
    g.beginPath();
    g.moveTo(o.x, o.y);
    g.lineTo(tip.x, tip.y);
    g.lineTo(q.x, q.y);
    g.lineTo(mix(p.x, 0, 0.12), mix(p.y, 0, 0.12));
    g.closePath();
    g.fill();
    stroke(p.y < 0 ? '#c3d4cc' : '#ffa553', r * 0.055, p.y < 0 ? 0.8 : 0.9, o, { x: mix(o.x, tip.x, 0.6), y: mix(o.y, tip.y, 0.6) }, tip);
    stroke('#080505', r * 0.05, 0.8, tip, { x: mix(tip.x, q.x, 0.5), y: mix(tip.y, q.y, 0.5) }, q);
  }
  g.restore();
}

export interface Burning { glow: HTMLCanvasElement; tongues: HTMLCanvasElement[]; puff: HTMLCanvasElement }
let burning: Burning | null = null;
/** Three tongues of flame, the light of them, and a puff of smoke, laid on once. */
export function fire(): Burning {
  if (burning) return burning;
  const glow = canvas(96, 96);
  let g = glow.getContext('2d')!;
  const G = g.createRadialGradient(48, 48, 0, 48, 48, 48);
  for (const [at, colour] of [[0, 'rgba(255,206,120,.95)'], [0.25, 'rgba(250,146,58,.6)'], [0.6, 'rgba(196,70,26,.2)'], [1, 'rgba(150,40,16,0)']] as const) G.addColorStop(at, colour);
  g.fillStyle = G;
  g.fillRect(0, 0, 96, 96);
  const tongues = [5, 23, 51].map((seed) => {
    const R = rng(seed), c = canvas(72, 112), q = c.getContext('2d')!;
    q.translate(36, 108);
    q.lineCap = 'round';
    for (const [colour, wide, high, many, a] of [['#b5381a', 1, 1, 34, 0.5], ['#f0812c', 0.74, 0.8, 34, 0.55], ['#ffc766', 0.46, 0.56, 26, 0.6], ['#fff4cf', 0.24, 0.34, 16, 0.7]] as const) {
      for (let i = 0; i < many; i++) { // strokes that run up to one tip each
        const x = (R() + R() - 1) * 27 * wide, top = 100 * high * (0.45 + R() * 0.55) * (1 - Math.abs(x) / 40), bend = (R() - 0.5) * 22;
        Object.assign(q, { strokeStyle: colour, lineWidth: (3 + R() * 9) * wide * (0.6 + 0.4 * high), globalAlpha: a * (0.4 + R() * 0.6) });
        q.beginPath();
        q.moveTo(x, -R() * 8);
        q.quadraticCurveTo(x * 1.25 + bend, -top * 0.5, x * 0.3 + bend * 0.5, -top);
        q.stroke();
      }
    }
    return c;
  });
  const puff = canvas(128, 128), R = rng(77);
  g = puff.getContext('2d')!;
  for (let i = 0; i < 40; i++) {
    const a = R() * 6.2832, d = 34 * Math.sqrt(R()), x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, w = 12 + R() * 17, S = g.createRadialGradient(x - w * 0.2, y - w * 0.3, 0, x, y, w), tone = y < 58 ? '92,84,78' : '34,30,30';
    S.addColorStop(0, `rgba(${tone},.3)`);
    S.addColorStop(1, `rgba(${tone},0)`);
    g.fillStyle = S;
    g.fillRect(x - w, y - w, 2 * w, 2 * w);
  }
  burning = { glow, tongues, puff };
  return burning;
}
