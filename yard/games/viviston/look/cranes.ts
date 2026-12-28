// The five cranes on her open back, as they are painted: the bare post between two bays goes on upwards, as wide as the post itself, leans out over its own bay in one long bow, turns down in one round bend, and hangs from there straight as a plumb line with the hand at its end. The foot never moves off its post (asked for so, 2026-12-23).
// All places are in dots of the painting of her open body, 1536 wide; `HER` lays them on her. How a crane stands is told by pure functions; only `cranes()` draws. The pictures and the table are made by `body/cranes.py`.
import { type Painting, whenSharp } from './softly.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { picture } from './art.ts';
import { newBody } from './dress.ts';
import { inkCranes, postsIn } from './ink-cranes.ts';
import { type Along, type Laid, laid, type Strip } from './laid.ts';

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
/** From her tail on, as they are painted on her old body. */
const PAINTED: readonly Jib[] = [
  { post: { x: 304, y: 379.7 }, beside: 128.5, wrist: 314, long: 294, turns: 210, hangs: 244.0, leans: [0, 0, 0, 0, 0, 0, 0, 4, 8, 11.1, 13.9, 16.9, 20.3, 24.3, 28.6, 33, 37.3, 41.4, 45.2, 48.3, 50.5, 51.8, 52.5, 52.9, 53.4, 53.9, 54.4, 54.9, 55.5, 56, 56.6, 57.2, 58.1, 59.4, 61, 62.4, 78.6, 105.4, 138.7, 163.9, 176.8, 179.1, 180] },
  { post: { x: 501.5, y: 366.2 }, beside: 109.5, wrist: 290, long: 294, turns: 204, hangs: 245.0, leans: [0, 0, 0, 0, 0, 0, 0, 2.8, 5.7, 8.2, 10.8, 13.3, 16.2, 19.5, 23, 26, 28.4, 30.4, 32.3, 34.1, 35.7, 36.9, 38, 38.9, 39.7, 40.5, 41.2, 42, 42.8, 43.7, 44.5, 45.4, 46.3, 47.2, 48.2, 58.1, 74.5, 99.6, 130.3, 156.4, 173, 178.9, 179.9, 180] },
  { post: { x: 689.2, y: 362.6 }, beside: 133.3, wrist: 274, long: 360, turns: 264, hangs: 307.0, leans: [0, 0, 0, 0, 0, 0, 0, 2.6, 5.2, 6.9, 8.7, 10.7, 12.8, 15, 16.9, 18.8, 20.6, 22.3, 23.9, 25.5, 27.1, 28.6, 30, 31.4, 32.7, 33.7, 34.7, 35.5, 36.2, 36.7, 37.1, 37.3, 37.4, 37.6, 37.9, 38.1, 38.4, 38.6, 38.9, 39.1, 39.6, 40.2, 41, 42.1, 43.3, 56.5, 76.4, 99.5, 129.2, 154.6, 170.8, 178.1, 180] },
  { post: { x: 878, y: 355.7 }, beside: 135.5, wrist: 342, long: 312, turns: 222, hangs: 264.5, leans: [0, 0, 0, 0, 0, 0, 0, 4.6, 9.2, 12.8, 16, 18.8, 21.3, 23.8, 26.3, 29, 32, 35.2, 38.1, 40.3, 41.8, 42.9, 44, 45, 45.8, 46.5, 47, 47.4, 47.7, 48, 48.3, 48.6, 49.1, 49.7, 50.3, 50.8, 51.3, 51.7, 60.4, 78.2, 101.9, 133.1, 157.3, 172.5, 176.7, 178.2, 180] },
  { post: { x: 1069.8, y: 343.6 }, beside: 53.7, wrist: 324, long: 282, turns: 180, hangs: 230.0, leans: [0, 0, 0, 0, 0, 0, 0, 2.3, 4.5, 5.5, 6, 6.6, 7.2, 7.7, 8, 8.3, 8.6, 9.1, 9.5, 9.9, 10.2, 10.3, 10.3, 10.5, 10.8, 11.4, 12.3, 13.5, 15.1, 17.1, 18.9, 33.7, 51.4, 73.4, 98.9, 124.6, 149.2, 166.9, 176.4, 179.6, 180] },
];
/** From her tail on. On her new body they stand on its turrets, and hang as far down as they did. */
export const JIBS: readonly Jib[] = newBody ? postsIn(HER).map((post, i) => { const j = PAINTED[i]!; return { ...j, post, wrist: j.wrist + post.y - j.post.y }; }) : PAINTED;
/** Her painted hands: which are open and which grip from above, and how high each picture is. */
const HANDS = [74, 78, 54, 84, 57] as const, OPEN = [0, 1, 1, 3, 0] as const, GRIPS = [2, 4, 2, 4, 4] as const, WIDE = 61, EYE = { x: 30.5, y: 10 };
/** A hand that grips goes over the upper edge of a container that is so far under its wrist (asked for so, 2026-12-23). */
export const EDGE = 26.6;
/** One of her hands that grip, by itself: its picture, where its wrist is in that, and how wide the arm over it is. */
export const GRIP = { picture: `jib-hand-${GRIPS[2] + 1}`, wide: WIDE, high: HANDS[GRIPS[2]], eye: EYE, wrist: 14.6 } as const;
/** A wrist comes no nearer to the bend over it than this; and a crane that is to reach high or far gets longer and no thinner, at most so many times: as far as from her place on a phone, where she is small, to every corner of the station. At 7 the hands stopped halfway there, and the containers flew on alone (2026-12-24). */
const NEAR = 34, MOST = 24;

const RAD = Math.PI / 180, FINE = 3;
/** No part of a bow leans out more than this, in degrees. */
const FLAT = 80;
/** The line of crane `i` from its foot to where it hangs, from its post on, its bow leaning `more` times as far as it is painted, over 1 so much farther as a whole, and never flat: nearer it stands steeper and higher, and farther it leans out lower. Its bend takes up the rest, so that what hangs always hangs plumb. `grows`: its bow is so many times as long. */
function bowed(i: number, more: number, grows: number): Along[] {
  const j = JIBS[i]!, at = (s: number): number => { const n = Math.min(j.leans.length - 1, s / STEP), a = Math.floor(n), b = Math.min(j.leans.length - 1, a + 1); return j.leans[a]! + (j.leans[b]! - j.leans[a]!) * (n - a); }, last = at(j.turns);
  /* where it reaches farther than it is painted it leaves its post upright all the same, goes over soon and is nearly straight from there */ const out = (s: number): number => { const d = at(s), u = Math.max(0, Math.min(1, (s - UNDER) / 70)); return more <= 1 ? d * more : Math.min(FLAT, d + (more - 1) * 60 * u * u * (3 - 2 * u)); }, rest = (180 - out(j.turns)) / (180 - last);
  const lean = (s: number): number => (s <= j.turns ? out(s) : 180 - (180 - at(s)) * rest) * RAD, n = Math.ceil(j.hangs / FINE), step = j.hangs / n, long = grows * (1 + 0.55 * Math.max(0, more - 1)), line: Along[] = [{ x: 0, y: UNDER, way: 0, s: 0 }];
  for (let k = 1; k <= n; k++) { const s = k * step, way = lean(s - step / 2), was = line[k - 1]!, on = s > UNDER && s < j.turns ? step * long : step; line.push({ x: was.x + Math.sin(way) * on, y: was.y - Math.cos(way) * on, way: lean(s), s }); }
  return line;
}
/** Of these the one that comes so far beside its post. */
function beside(i: number, far: number, grows: number): Along[] { let a = 0, b = 2.4; for (let n = 0; n < 16; n++) { const m = (a + b) / 2; if (bowed(i, m, grows).at(-1)!.x < far) a = m; else b = m; } return bowed(i, (a + b) / 2, grows); }

/** How a crane stands. */
export type Stance = { readonly i: number; /** its middle, from under the head of its wall to its wrist */ readonly line: readonly Along[]; /** it leans to the other side, over the bay before its own */ readonly turned: boolean; /** where it begins to hang */ readonly bend: Spot; readonly wrist: Spot; /** the upper edge of all of it */ readonly top: number };
/** How crane `i` stands to have its wrist there. Within its own bay it is as long as it is painted; for what is higher or farther it gets longer. To the other side of its post it goes as a crane turns: it stands up, what hangs passes before the post, and it leans over there. What is out of its reach it goes as near to as it can, and its wrist is always `NEAR` under its bend. `sway`: so much more of a lean, in radians, while it rests. */
export function stance(i: number, hand: Spot, sway = 0): Stance {
  const j = JIBS[i]!, to = hand.x - j.post.x + sway * (j.hangs - UNDER) * 0.6, far = Math.abs(to), least = bowed(i, 0, 1).at(-1)!.x, under = hand.y - NEAR - j.post.y, reaches = (grows: number): Along[] => beside(i, Math.max(least, far), grows), does = (line: readonly Along[]): boolean => { const { x, y } = line.at(-1)!; return y <= under && x > Math.max(least, far) - 0.5; };
  let bow = reaches(1); if (!does(bow)) { let a = 1, b = MOST; for (let n = 0; n < 12; n++) { const m = (a + b) / 2; if (does(reaches(m))) b = m; else a = m; } const long = reaches(b), own = bow.at(-1)!; /* longer only where that brings it there, or nearer */ if (does(long) || long.at(-1)!.x > own.x + 0.5 || long.at(-1)!.y < own.y - 0.5) bow = long; }
  const side = to < 0 ? -1 : 1, wide = side * Math.min(1, far / least), line = bow.map((p): Along => ({ x: j.post.x + p.x * wide, y: j.post.y + p.y, way: side * p.way, s: p.s })), end = line.at(-1)!, bend = { x: end.x, y: end.y }, wrist = { x: end.x, y: Math.max(hand.y, end.y + NEAR) }, hangs = { ...end, way: side * Math.PI };
  return { i, turned: side < 0, bend, wrist, line: [...line.slice(0, -1), hangs, { ...hangs, y: wrist.y + 4, s: Math.min(j.long - 1, j.hangs + wrist.y + 4 - end.y) }], top: Math.min(...line.map((p) => p.y)) - 9 };
}
/** Where its wrist is as it is painted, at rest: no two alike. */
export const rests = (i: number): Spot => ({ x: JIBS[i]!.post.x + JIBS[i]!.beside, y: JIBS[i]!.wrist });

/** What is at the end of a crane: her hand, open or gripping from above, or something else that draws itself with its wrist at 0, 0. */
/** As each hand is painted at rest. */
export const LOOSE: readonly ('open' | 'grips')[] = ['open', 'open', 'grips', 'open', 'grips'];
export type End = 'open' | 'grips' | ((g: CanvasRenderingContext2D) => void);
export type Crane = Stance & { readonly end: End; /** So far what it has swings back, in radians, and its hand with that. */ readonly swings?: number; /** What it carries, behind its hand. */ readonly has?: (g: CanvasRenderingContext2D) => void };
export type Cranes = {
  /** Draws them as they stand, in dots of the painting: all of them down to the wrist, then what they have and what `between` draws, then their hands over it. */
  draw(g: CanvasRenderingContext2D, all: readonly Crane[], between?: () => void): void;
  /** Draws an arm in the same hide along a line of yours, `boom()`'s for one, in the pixels of `g` as it is: from its foot on, which fades out by itself in her, to its wrist. It lies before her and before the leaves of her doors: nothing of it needs to be hidden (asked for so, 2026-12-23). */
  along(g: CanvasRenderingContext2D, arm: Arm): void;
};
export type Arm = {
  /** Whose hide it is, 0 to 4, so that no two beside one another are alike; and a name of its own, for it is laid anew only when it is another. */ readonly i: number; readonly id: string;
  readonly line: readonly Spot[]; /** At which place of that its bend is. */ readonly bend: number;
  /** How wide it is at its wrist: 14 for a `unit` of the page. Its foot is then as wide as a post. */ readonly wrist: number;
  /** A bare post goes on upwards in it; or it comes out of her hide, on her tail and on her brow, and is broader there. */ readonly foot: 'post' | 'hide'; /** So much of the line, from its beginning, is in her; what is wanting of its foot is added straight down. */ readonly under: number;
  readonly light?: number; readonly spent?: number;
};
/** As wide as this the hanging part of each is painted; a foot that comes out of her hide is so many times as broad there, and goes over into its own breadth on so many dots. */
const WRIST = 14.6, BROAD = 1.9, OVER = 46;
/** The line of such an arm with all that is laid along it. Pure, so that it can be tested. */
export function armed({ i, line: given, bend: at_, wrist, foot, under: deep }: Arm): readonly Along[] {
  /* where it begins less deep in her than its picture does, it goes on straight down so far */ const j = JIBS[i]!, k = wrist / WRIST, more = Math.max(0, UNDER * k - deep), line = more > 0 ? [{ x: given[0]!.x, y: given[0]!.y + more }, ...given] : given, bend = more > 0 ? at_ + 1 : at_, under = deep + more, far = [0]; for (let n = 1; n < line.length; n++) far.push(far[n - 1]! + Math.hypot(line[n]!.x - line[n - 1]!.x, line[n]!.y - line[n - 1]!.y));
  const at = (n: number): number => { const a = Math.max(0, Math.min(line.length - 1, Math.floor(n))), b = Math.min(line.length - 1, a + 1); return far[a]! + (far[b]! - far[a]!) * (n - a); }, turns = at(bend), all = far.at(-1)!, mid = (j.turns + j.hangs) / 2;
  let way = 0; return line.map((p, n): Along => {
    const a = line[Math.max(0, n - 1)]!, b = line[Math.min(line.length - 1, n + 1)]!, to = Math.atan2(b.x - a.x, a.y - b.y); /* no jump from one side of straight down to the other */ way = n === 0 ? to : way + Math.atan2(Math.sin(to - way), Math.cos(to - way));
    const f = far[n]!, up = (f - under) / k, s = f <= under ? Math.max(0, UNDER + up) : f < turns ? UNDER + ((mid - UNDER) * (f - under)) / Math.max(1e-6, turns - under) : mid + ((j.long - 1 - mid) * (f - turns)) / Math.max(1e-6, all - turns), u = Math.min(1, Math.max(0, up / OVER));
    return { ...p, way, s, broad: k * (foot === 'post' ? 1 : 1 + (BROAD - 1) * (1 - u) ** 2.4) };
  });
}
const sheet = (w: number, h: number): readonly [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })!]; };
const stripOf = (im: Painting): Strip => { const [, g] = sheet(im.width, im.height); g.drawImage(im, 0, 0); return { dots: g.getImageData(0, 0, im.width, im.height).data, w: im.width, h: im.height, fine: FILE }; };
export async function cranes(): Promise<Cranes> {
  if (newBody) { const all = await Promise.all(HANDS.map((_, i) => picture(`jib-hand-${i + 1}`))), of = (which: readonly number[]): Painting[] => which.map((h) => all[h]!); return inkCranes({ open: of(OPEN), grips: of(GRIPS) }, { eye: EYE, wide: WIDE }); }
  const [jibs, hands] = await Promise.all([Promise.all(JIBS.map((_, i) => picture(`jib-${i + 1}`))), Promise.all(HANDS.map((_, i) => picture(`jib-hand-${i + 1}`)))]), strips = jibs.map(stripOf);
  /* each as it stood last: it is laid anew only when it stands otherwise */ const blank = () => { const [on, g] = sheet(1, 1); return { is: '', on, g, x: 0, y: 0, w: 0, h: 0, fine: 1 }; }, last = JIBS.map(blank), others = new Map<string, ReturnType<typeof blank>>();
  jibs.forEach((im, i) => whenSharp(im, () => { strips[i] = stripOf(im); last[i]!.is = ''; for (const it of others.values()) it.is = ''; }));
  const lays = (it: ReturnType<typeof blank>, is: string, { x, y, w, h, dots }: Laid, fine: number): void => { if (it.on.width < w || it.on.height < h) { it.on.width = Math.max(it.on.width, w); it.on.height = Math.max(it.on.height, h); } /* what is left of a larger one shows as a thin line beside it when it is drawn smaller */ it.g.clearRect(0, 0, it.on.width, it.on.height); it.g.putImageData(new ImageData(dots, w, h), 0, 0); Object.assign(it, { is, x, y, w, h, fine }); };
  const standing = ({ i, line, turned, wrist, bend, top }: Stance, fine: number): ReturnType<typeof blank> => { const it = last[i]!, is = [bend.x, bend.y, wrist.y, top, fine].map((v) => v.toFixed(1)).join(' ') + turned; if (it.is !== is) lays(it, is, laid(strips[i]!, line, fine, turned), fine); return it; };
  return {
    draw(g, all, between) {
      const { a, b } = g.getTransform(), fine = Math.min(FILE, Math.max(0.8, 1.6 * Math.hypot(a, b))); g.save(); g.imageSmoothingQuality = 'high'; for (const c of all) { const { on, x, y, w, h, fine: f } = standing(c, fine); g.drawImage(on, 0, 0, w, h, x, y, w / f, h / f); } for (const { has } of all) has?.(g); between?.();
      for (const { i, end, wrist, swings = 0 } of all) { g.save(); g.translate(wrist.x, wrist.y); g.rotate(swings); if (typeof end === 'function') end(g); else { const h = (end === 'open' ? OPEN : GRIPS)[i]!; g.drawImage(hands[h]!, -EYE.x, -EYE.y, WIDE, HANDS[h]!); } g.restore(); }
      g.restore();
    },
    along(g, arm) {
      const { light = 1, spent = 0 } = arm, { a, b } = g.getTransform(), fine = Math.min(FILE, Math.max(0.8, 1.4 * Math.hypot(a, b))), is = [arm.i, arm.wrist, arm.foot, arm.under, light, spent, fine, arm.bend, ...[0, 0.3, 0.6, 1].flatMap((t) => { const p = arm.line[Math.round((arm.line.length - 1) * t)]!; return [p.x, p.y]; })].map((v) => (typeof v === 'number' ? v.toFixed(1) : v)).join(' ');
      let it = others.get(arm.id); if (it === undefined) others.set(arm.id, (it = blank())); if (it.is !== is) lays(it, is, laid(strips[arm.i]!, armed(arm), fine, false, [light * (1 - 0.24 * spent), 0.4 * spent]), fine);
      g.save(); g.imageSmoothingQuality = 'high'; g.drawImage(it.on, 0, 0, it.w, it.h, it.x, it.y, it.w / it.fine, it.h / it.fine); g.restore();
    },
  };
}
