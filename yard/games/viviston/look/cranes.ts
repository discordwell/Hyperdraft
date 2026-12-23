// The five cranes on her open back, as they are painted: the bare post between two bays goes on upwards, as wide as the post itself, leans out over its own bay in one long bow, turns down in one round bend, and hangs from there straight as a plumb line with the hand at its end. The foot never moves off its post (asked for so, 2026-12-23).
// All places are in dots of the painting of her open body, 1536 wide; `HER` lays them on her. How a crane stands is told by pure functions; only `cranes()` draws. The pictures and the table are made by `body/cranes.py`.
import type { Spot } from '../client/fight/arms-types.ts';
import { picture } from './art.ts';
import { type Along, laid, type Strip } from './laid.ts';

/** From a dot of the painting to a dot of her: times `k`, and so far along and down. */
export const HER = { k: 1.1583, x: -16.1, y: -352.8 } as const;
/** The files are twice as large as the dots. */
const FILE = 2;
/** So far under the head of its wall each picture begins, and at each so many dots along it its lean is told. */
const UNDER = 42, STEP = 6;
type Jib = {
  /** the head of the wall it grows out of */ readonly post: Spot; /** as it is painted its hand hangs so far beside its post, and its wrist is there */ readonly beside: number; readonly wrist: number;
  /** along its middle, from its foot on: all of its picture, where its bend begins, and from where on it hangs */ readonly long: number; readonly turns: number; readonly hangs: number;
  /** how far it leans, at each step, in degrees: 0 it stands up, 180 it hangs down */ readonly leans: readonly number[];
};
/** From her tail on. */
export const JIBS: readonly Jib[] = [
  { post: { x: 304, y: 379.7 }, beside: 128.5, wrist: 314, long: 294, turns: 210, hangs: 244.0, leans: [0, 0, 0, 0, 0, 0, 0, 4, 8, 11.1, 13.9, 16.9, 20.3, 24.3, 28.6, 33, 37.3, 41.4, 45.2, 48.3, 50.5, 51.8, 52.5, 52.9, 53.4, 53.9, 54.4, 54.9, 55.5, 56, 56.6, 57.2, 58.1, 59.4, 61, 62.4, 78.6, 105.4, 138.7, 163.9, 176.8, 179.1, 180] },
  { post: { x: 501.5, y: 366.2 }, beside: 109.5, wrist: 290, long: 294, turns: 204, hangs: 245.0, leans: [0, 0, 0, 0, 0, 0, 0, 2.8, 5.7, 8.2, 10.8, 13.3, 16.2, 19.5, 23, 26, 28.4, 30.4, 32.3, 34.1, 35.7, 36.9, 38, 38.9, 39.7, 40.5, 41.2, 42, 42.8, 43.7, 44.5, 45.4, 46.3, 47.2, 48.2, 58.1, 74.5, 99.6, 130.3, 156.4, 173, 178.9, 179.9, 180] },
  { post: { x: 689.2, y: 362.6 }, beside: 133.3, wrist: 274, long: 360, turns: 264, hangs: 307.0, leans: [0, 0, 0, 0, 0, 0, 0, 2.6, 5.2, 6.9, 8.7, 10.7, 12.8, 15, 16.9, 18.8, 20.6, 22.3, 23.9, 25.5, 27.1, 28.6, 30, 31.4, 32.7, 33.7, 34.7, 35.5, 36.2, 36.7, 37.1, 37.3, 37.4, 37.6, 37.9, 38.1, 38.4, 38.6, 38.9, 39.1, 39.6, 40.2, 41, 42.1, 43.3, 56.5, 76.4, 99.5, 129.2, 154.6, 170.8, 178.1, 180] },
  { post: { x: 878, y: 355.7 }, beside: 135.5, wrist: 342, long: 312, turns: 222, hangs: 264.5, leans: [0, 0, 0, 0, 0, 0, 0, 4.6, 9.2, 12.8, 16, 18.8, 21.3, 23.8, 26.3, 29, 32, 35.2, 38.1, 40.3, 41.8, 42.9, 44, 45, 45.8, 46.5, 47, 47.4, 47.7, 48, 48.3, 48.6, 49.1, 49.7, 50.3, 50.8, 51.3, 51.7, 60.4, 78.2, 101.9, 133.1, 157.3, 172.5, 176.7, 178.2, 180] },
  { post: { x: 1069.8, y: 343.6 }, beside: 53.7, wrist: 324, long: 282, turns: 180, hangs: 230.0, leans: [0, 0, 0, 0, 0, 0, 0, 2.3, 4.5, 5.5, 6, 6.6, 7.2, 7.7, 8, 8.3, 8.6, 9.1, 9.5, 9.9, 10.2, 10.3, 10.3, 10.5, 10.8, 11.4, 12.3, 13.5, 15.1, 17.1, 18.9, 33.7, 51.4, 73.4, 98.9, 124.6, 149.2, 166.9, 176.4, 179.6, 180] },
];
/** Her painted hands: which are open and which grip from above, and how high each picture is. */
const HANDS = [74, 78, 54, 84, 57] as const, OPEN = [0, 1, 1, 3, 0] as const, GRIPS = [2, 4, 2, 4, 4] as const, WIDE = 61, EYE = { x: 30.5, y: 10 };
/** A hand that grips goes over the upper edge of a container that is so far under its wrist (asked for so, 2026-12-23). */
export const EDGE = 26.6;
/** A wrist comes no nearer to the bend over it than this, and goes no farther from its post than that: over the first cubicle of the next bay. */
const NEAR = 34, FAR = 245;

const RAD = Math.PI / 180, FINE = 3;
/** No part of a bow leans out more than this, in degrees. */
const FLAT = 80;
/** The line of crane `i` from its foot to where it hangs, its bow leaning `more` times as far as it is painted, over 1 so much farther as a whole, and never flat: nearer it stands steeper and higher, and farther it leans out lower. Its bend takes up the rest, so that what hangs always hangs plumb. */
function bowed(i: number, more: number): readonly Along[] {
  const j = JIBS[i]!, at = (s: number): number => { const n = Math.min(j.leans.length - 1, s / STEP), a = Math.floor(n), b = Math.min(j.leans.length - 1, a + 1); return j.leans[a]! + (j.leans[b]! - j.leans[a]!) * (n - a); }, last = at(j.turns);
  /* where it reaches farther than it is painted it leaves its post upright all the same, goes over soon and is nearly straight from there */ const out = (s: number): number => { const d = at(s), u = Math.max(0, Math.min(1, (s - UNDER) / 70)); return more <= 1 ? d * more : Math.min(FLAT, d + (more - 1) * 60 * u * u * (3 - 2 * u)); }, rest = (180 - out(j.turns)) / (180 - last);
  const lean = (s: number): number => (s <= j.turns ? out(s) : 180 - (180 - at(s)) * rest) * RAD, n = Math.ceil(j.hangs / FINE), step = j.hangs / n, line: Along[] = [{ x: j.post.x, y: j.post.y + UNDER, way: 0, s: 0 }];
  /* and its bow gets a little longer, no thinner */ const grows = 1 + 0.55 * Math.max(0, more - 1);
  for (let k = 1; k <= n; k++) { const s = k * step, way = lean(s - step / 2), was = line[k - 1]!, on = s > UNDER && s < j.turns ? step * grows : step; line.push({ x: was.x + Math.sin(way) * on, y: was.y - Math.cos(way) * on, way: lean(s), s }); }
  return line;
}

/** How a crane stands. */
export type Stance = { readonly i: number; /** its middle, from under the head of its wall to its wrist */ readonly line: readonly Along[]; /** where it begins to hang */ readonly bend: Spot; readonly wrist: Spot; /** the upper edge of all of it */ readonly top: number };
/** How crane `i` stands to have its wrist there. What is out of its reach it goes as near to as it can: nothing is nearer to it than its own bend is round, and its wrist is always `NEAR` under that. `sway`: so much more of a lean, in radians, while it rests. */
export function stance(i: number, hand: Spot, sway = 0): Stance {
  const j = JIBS[i]!, to = Math.min(j.post.x + FAR, hand.x + sway * (j.hangs - UNDER) * 0.6); let a = 0, b = 2.4;
  for (let n = 0; n < 18; n++) { const m = (a + b) / 2; if (bowed(i, m).at(-1)!.x < to) a = m; else b = m; }
  const bow = bowed(i, (a + b) / 2), end = bow.at(-1)!, bend = { x: end.x, y: end.y }, wrist = { x: end.x, y: Math.max(hand.y, end.y + NEAR) }, hangs = { ...end, way: Math.PI };
  return { i, bend, wrist, line: [...bow.slice(0, -1), hangs, { ...hangs, y: wrist.y + 4, s: Math.min(j.long - 1, j.hangs + wrist.y + 4 - end.y) }], top: Math.min(...bow.map((p) => p.y)) - 9 };
}
/** Where its wrist is as it is painted, at rest: no two alike. */
export const rests = (i: number): Spot => ({ x: JIBS[i]!.post.x + JIBS[i]!.beside, y: JIBS[i]!.wrist });

/** What is at the end of a crane: her hand, open or gripping from above, or something else that draws itself with its wrist at 0, 0. */
export type End = 'open' | 'grips' | ((g: CanvasRenderingContext2D) => void);
export type Crane = Stance & { readonly end: End };
export type Cranes = {
  /** Draws them as they stand, in dots of the painting: all of them down to the wrist, then what `between` draws, which is what they carry, then their hands over it. */
  draw(g: CanvasRenderingContext2D, all: readonly Crane[], between?: () => void): void;
};
const sheet = (w: number, h: number): readonly [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })!]; };
const stripOf = (im: HTMLImageElement): Strip => { const [, g] = sheet(im.width, im.height); g.drawImage(im, 0, 0); return { dots: g.getImageData(0, 0, im.width, im.height).data, w: im.width, h: im.height, fine: FILE }; };
export async function cranes(): Promise<Cranes> {
  const [jibs, hands] = await Promise.all([Promise.all(JIBS.map((_, i) => picture(`jib-${i + 1}`))), Promise.all(HANDS.map((_, i) => picture(`jib-hand-${i + 1}`)))]), strips = jibs.map(stripOf);
  /* each as it stood last: it is laid anew only when it stands otherwise */ const last = new Map<number, { readonly is: string; readonly on: HTMLCanvasElement; readonly x: number; readonly y: number }>();
  const standing = ({ i, line, wrist, bend }: Stance): { readonly on: HTMLCanvasElement; readonly x: number; readonly y: number } => {
    const is = [bend.x, bend.y, wrist.y].map((v) => v.toFixed(1)).join(' '), was = last.get(i); if (was?.is === is) return was;
    const { x, y, w, h, dots } = laid(strips[i]!, line, FILE), [on, g] = sheet(w, h); g.putImageData(new ImageData(dots, w, h), 0, 0); const now = { is, on, x, y }; last.set(i, now); return now;
  };
  return {
    draw(g, all, between) {
      g.save(); g.imageSmoothingQuality = 'high'; for (const c of all) { const { on, x, y } = standing(c); g.drawImage(on, x, y, on.width / FILE, on.height / FILE); } between?.();
      for (const { i, end, wrist } of all) if (typeof end === 'function') { g.save(); g.translate(wrist.x, wrist.y); end(g); g.restore(); } else { const h = (end === 'open' ? OPEN : GRIPS)[i]!; g.drawImage(hands[h]!, wrist.x - EYE.x, wrist.y - EYE.y, WIDE, HANDS[h]!); }
      g.restore();
    },
  };
}
