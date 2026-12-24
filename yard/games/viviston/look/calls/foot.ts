// Where the button at the foot of an event stands: nothing of her is under it, nor of who has come (asked for so, 2026-12-24).
import type { DesignBox } from '../../../../packages/shell/src/game.ts';
import { BELLY, lies } from '../flank.ts';
import type { Fitted, Lay, Somebody } from './call.ts';

/** In pixels of the page: how wide and high the button is, how far it stands over the foot and from the right edge, and how far Undo goes from the left. */
export const FOOT = { desk: { w: 206, h: 46, up: 20, right: 34, undo: 214 }, phone: { w: 158, h: 38, up: 5, right: 14, undo: 92 } } as const;
/** So much is free on each side of it. */
const CLEAR = 4;
/** About so high the words of an answer are, in the pixels of the page the scene is laid for. */
const WORDS = { desk: 130, phone: 74 } as const;
/** As wide as somebody cut free is, in dots of a picture 1000 high, where nothing is said of it. */
const BROAD = 763;
type Span = readonly [from: number, to: number];

/** From where to where her body reaches below this height. */
function belly({ stand }: Fitted, y: number): Span | null {
  const { x: ox, y: oy, k } = lies(stand, stand.w), low = BELLY.map(([, at]) => oy + at * k > y), first = low.indexOf(true), last = low.lastIndexOf(true);
  return first < 0 ? null : [ox + BELLY[Math.max(0, first - 1)]![0] * k, ox + BELLY[Math.min(BELLY.length - 1, last + 1)]![0] * k];
}
/** The same for who has come. */
function takes(who: Somebody, { x, y, k }: Fitted, over: number, wide: number): Span | null {
  if ('to' in who) return who.over === true ? null : [0, k * who.to];
  if ('from' in who) return [x + k * who.from, wide];
  const [left, top, high] = who.at; return y + k * (top + high) > over ? [x + k * left, x + k * (left + ((who.whole ?? who.turned ?? BROAD) * high) / 1000)] : null;
}
/** The middle of the button, in pixels of the page: in the middle of what a painting leaves free, or in the lower right corner, or beside Undo. */
export function footAt(box: DesignBox, lay: Lay, scene: Fitted): number {
  const { size: { w, h } } = box, { w: wide, h: high, up, right, undo } = FOOT[box.form ?? 'desk'], over = h - up - high - CLEAR, { x, y, k } = scene, { who, too } = lay;
  const things = Object.values(lay.answers).flatMap(({ thing }): Span[] => { if (thing === undefined) return []; const [l, t, tw, th, deg] = thing, a = Math.abs(Math.cos((deg * Math.PI) / 180)), b = Math.abs(Math.sin((deg * Math.PI) / 180)), half = (tw * a + th * b) / 2; return y + k * (t + th / 2 + (tw * b + th * a) / 2) > over ? [[x + k * (l + tw / 2 - half), x + k * (l + tw / 2 + half)]] : []; });
  const words = Object.values(lay.answers).flatMap(({ at: [l, t, aw] }): Span[] => (y + k * (t + WORDS[box.form ?? 'desk']) > over ? [[x + k * l, x + k * (l + aw)]] : []));
  const taken = [belly(scene, over), ...[who, too].map((one) => (one === undefined ? null : takes(one, scene, over, w))), ...things, ...words].filter((one) => one !== null);
  const [from, to] = who === undefined || ('cut' in who && who.whole === undefined) ? [0, w] : 'to' in who ? [who.over === true ? 0 : k * who.to, w] : [0, x + k * ('from' in who ? who.from : who.at[0])], middle = (from + to) / 2;
  // Where none of the three is free, the free place nearest to the middle.
  const half = wide / 2 + CLEAR, free = (at: number): boolean => at - half >= 0 && at + half <= w && taken.every(([a, b]) => at + half <= a || at - half >= b), beside = taken.flatMap(([a, b]) => [a - half, b + half]).toSorted((a, b) => Math.abs(a - middle) - Math.abs(b - middle));
  return [middle, w - right - wide / 2, Math.max(undo, from + CLEAR) + wide / 2, ...beside.filter((at) => at - half >= undo)].find(free) ?? middle;
}
