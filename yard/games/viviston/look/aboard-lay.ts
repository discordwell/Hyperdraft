// Where whoever would come aboard stands, how large, where their words are and where she lies then: reckoned from the page's size and their paintings alone (asked for so, 2026-12-23).
import type { CSSProperties } from 'react';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { rowsOf } from '../client/fit.ts';
import type { Stand } from '../client/her-layer.tsx';
import { UNDER_HER } from './dock-lay.ts';
import type { Shot } from './people.ts';
import type { Sized } from './row.ts';
import { NEAR } from './row.ts';
import { broad, dark, light, over } from './somebody.tsx';
import { standsOf } from './stand.ts';

/** One who asks: their painting and how broad it is for its height; whoever has none for this look is `null`, and their old picture. */
export type One = { readonly shot: Shot | null; readonly aspect: number; /** What they do, and what that costs. */ readonly says: readonly [does: string, costs: string];
  /** Which edge of the page they come in over. There is one place at each side: the next one stands between the others, and is cut off softly there. */
  readonly from: ReturnType<typeof comesFrom> };
/** A painting that has the page to itself: `across` all of it, or `tall`, as high as the page, at its right side, and `narrow` where that leaves little room beside it. She gives way to it and holds nobody; whoever is lifted out of it is in her hand, so much smaller (`grows`), and there is `at` first (asked for so, 2026-12-23). */
export type Scene = { readonly is: 'across' | 'tall' | 'narrow'; /** What of it is pressed. */ readonly press: Sized; readonly grows: number; readonly at: Spot; /** How it goes out into the dark. */ readonly fades: string | undefined; /** Where it is cut at its sides: 0 all of it at the right, 1 at the left. */ readonly middle: number };
/** `hand`: how large the hand is that has them; `foot`: the middle of the button under them that takes them aboard. */
export type Laid = { readonly thing: Sized; readonly words: CSSProperties; readonly hand: number; readonly foot: number; readonly scene?: Scene };
/** `foot`: the middle of the answers at the foot of the page, and how far up they are moved; in a narrow column one stands over the other. */
export type Asks = { readonly laid: readonly Laid[]; readonly stand: Stand; readonly foot: { readonly x: number; readonly up: number; readonly stacks: boolean } };
/** Which edge their painting goes over, if it is one that a page has at hand; whoever goes over their lower edge is behind her palm there. */
export const comesFrom = (shot: Shot | null): 'above' | 'left' | 'right' | null => (shot === null || broad(shot) ? null : (['above', 'left', 'right'] as const).find((e) => over(shot, e)) ?? null);

/** So low a painting goes down: she holds it up over her back. They are guests, and nobody comes out of her (asked for so, 2026-12-23). */
const FOOT = 0.526;
/** How high she is for her length. */
const HIGH = 0.26;
/** Under a scene across the page: their name, beside it what they do and cost, and under both the answers. */
const STRIP = 225;
/** What stands beside those words: her, the name with the room about it, and "Does". */
const strip = ({ says }: One, w: number): number => STRIP + 29 * Math.max(0, says.reduce((n, p) => n + rowsOf(p, 0.72 * w - 170 - 510, 21), 0) - 3);

/** So wide the words beside a scene are at the least. */
const COLUMN = { desk: 350, phone: 300 } as const;
/** So far in the answers begin that stand side by side: at the left of them is Undo. */
const BESIDE = { desk: 455, phone: 292 } as const;

/** Somebody whose painting goes over both sides has the page: across it with the words under them, or as high as it is with the words beside them, whichever is larger (asked for so, 2026-12-23). */
function sceneOf(one: One, { size: { w, h }, form }: Pick<DesignBox, 'size' | 'form'>, bar: number): Asks | null {
  const { shot, aspect } = one; if (shot === null || shot.is !== 'place' || !broad(shot)) return null;
  const phone = form === 'phone', clean = light(shot), top = clean ? bar : 0, column = phone ? COLUMN.phone : COLUMN.desk, smaller = (t: Sized): number => Math.min((0.26 * w) / t.w, (0.34 * h) / t.h) / 0.86;
  // Beside the words: what goes over the sides may be cut there, but nothing that has to be seen.
  const [from, , must] = shot.body ?? [0, 0, 1], tall = Math.min((h - top) * aspect, (w - column) / must);
  // Over the words: of a painting that does not say what has to be seen of it, that is all but its last tenth.
  const [, y, , deep] = shot.body ?? (clean ? [0, 0, 1, 1 / aspect] : [0, shot.clear[1], 1, 0.9 / aspect - shot.clear[1]]), across = phone || aspect <= 1 ? 0 : Math.min(w, (h - bar - 8 - strip(one, w)) / deep);
  if (across > tall) {
    const k = across, up = clean ? bar + 8 : Math.min(0, bar + 8 - y * k), foot = up + (y + deep) * k, long = Math.min(0.28 * w, (h - foot - 40) / HIGH), stand = { x: w - 40 - long / 2, y: h - 22 - UNDER_HER * long, w: long }, thing: Sized = { x: w / 2, y: up + k / aspect / 2, w: k, h: k / aspect };
    const fades = clean ? undefined : [`linear-gradient(to bottom, #000 ${((100 * (foot - up)) / thing.h).toFixed(1)}%, transparent)`, ...(k < w ? ['linear-gradient(to right, transparent, #000 7% 93%, transparent)'] : [])].join(', ');
    return { laid: [{ thing, hand: 0.45, words: { left: 90, top: foot + 12, width: w - long - 170 }, foot: BESIDE.desk, scene: { is: 'across', press: { x: w / 2, y: (bar + foot) / 2, w: k, h: foot - bar }, grows: smaller(thing), at: { x: stand.x, y: foot + 10 }, fades, middle: 0.5 } }], stand, foot: { x: BESIDE.desk, up: 0, stacks: false } };
  }
  const k = tall, high = k / aspect, wide = Math.min(k, w - column), out = k - wide, free = w - wide, thing: Sized = { x: w - wide / 2, y: top + high / 2, w: wide, h: high }, narrow = free < (phone ? 400 : 620), left = phone ? 20 : narrow ? 58 : 90, long = Math.min((phone ? 0.42 : 0.46) * w, 0.86 * free);
  // In a narrow column one answer stands over the other, on a desk over Undo too.
  const foot = { x: narrow ? Math.max(free / 2, phone ? 197 : 0) : Math.max(free / 2, BESIDE[phone ? 'phone' : 'desk']), up: narrow && !phone ? 84 : 0, stacks: narrow }, below = phone ? (narrow ? 107 : 62) : narrow ? 238 : 104, words = { left, top: phone ? 46 : h * 0.14, width: Math.min(phone ? 360 : 640, free - left - (phone ? 12 : narrow ? 26 : 40)) };
  const scene: Scene = { is: narrow ? 'narrow' : 'tall', press: { x: thing.x, y: (bar + top + high) / 2, w: wide, h: top + high - bar }, grows: smaller(thing), at: { x: free + 0.22 * wide, y: h * 0.6 }, middle: out < 1 ? 0.5 : Math.max(0, Math.min(1, ((from + must / 2) * k - wide / 2) / out)), fades: clean ? undefined : `linear-gradient(to right, transparent, #000 ${Math.max(8, 100 * shot.clear[0]).toFixed(1)}%)` };
  return { laid: [{ thing, hand: phone ? 0.3 : 0.45, words, foot: foot.x, scene }], stand: { x: free / 2, y: Math.min(h * 0.7, h - below - UNDER_HER * long), w: long }, foot };
}
/** Where each of them stands, how large, and where the words are: beside one alone, and beside whoever hangs down from above; over each of several otherwise. The painting decides (asked for so, 2026-12-23). */
export function layOf(box: DesignBox, all: readonly One[], bar: number): Asks {
  const { size: { w, h }, form } = box, n = all.length, phone = form === 'phone', hand = (t: Sized): number => Math.min(n === 1 ? 0.96 : 0.62, Math.max((0.52 * Math.min(t.h, t.w * 1.5)) / 200, t.w / 520));
  if (n === 1) { const scene = sceneOf(all[0]!, box, bar); if (scene !== null) return scene; }
  const held = (laid: readonly Laid[]): Asks => ({ laid, stand: standsOf(box), foot: { x: w / 2, up: 0, stacks: false } });
  /** Their place goes on in the dark of the page: so words may begin over its edge. */
  const place = (one: One): boolean => one.shot?.is === 'place', deep = (one: One): boolean => one.shot !== null && dark(one.shot), clean = (one: One): boolean => one.shot !== null && light(one.shot), room = (one: One, t: Sized): number => t.w * (deep(one) ? 0.42 : 0.5);
  /** Of a painting with a place only her fingertips are seen, on its lower edge. */
  const holds = (one: One, t: Sized): number => (place(one) ? (n === 1 ? 0.6 : 0.42) * (phone ? 0.5 : 1) : hand(t));
  /** From the edge of the page they come in over, or with their foot at `foot`. */
  const at = (one: One, x: number, foot: number, most: { readonly w: number; readonly h: number }): Sized => {
    const { from } = one, wide = Math.min(most.w, (from === 'above' ? foot : most.h) * one.aspect), high = wide / one.aspect, out = clean(one) ? 0 : 20;
    return { x: from === 'left' ? wide / 2 - out : from === 'right' ? w - wide / 2 + out : x, y: from === 'above' ? high / 2 - 4 : Math.min(foot - high / 2, /* a side of the page is cut by the bar */ n === 1 && from !== null && place(one) ? high / 2 + (clean(one) ? bar : 30) : Infinity), w: wide, h: high };
  };
  /** Under each of several, but clear of Undo. */
  const foot = (x: number): number => Math.max(x, phone ? 197 : 330);
  if (n === 1) {
    const [one] = all as readonly [One], right = one.from === 'right', thing = at(one, w * (right ? 0.65 : place(one) ? 0.33 : 0.375), h * (place(one) ? FOOT : 0.505), place(one) ? { w: w * 0.58, h: h * FOOT - (clean(one) ? bar + 6 : 0) } : { w: w * 0.36, h: h * 0.42 }), left = right ? w * 0.06 : Math.max(w * (phone ? 0.53 : 0.6), thing.x + room(one, thing) + 40);
    return held([{ thing, hand: holds(one, thing), foot: w / 2, words: { left, top: h * 0.14, width: (right ? thing.x - room(one, thing) - 40 : w - (phone ? 24 : 90)) - left } }]);
  }
  // On a phone there is no room over them: the words stand beside each, clear of the hand, which is 1.2 times as broad as they are high and reaches further to the side its arm comes from.
  if (phone) {
    const gap = 10, col = Math.min(330, (w - 20 - gap * (n - 1)) / n), left = (w - col * n - gap * (n - 1)) / 2, high = Math.min(h * 0.33, col * 0.345);
    return held(all.map((one, i) => { const from = left + i * (col + gap), /* a painting with edges of its own ends before the words */ edges = clean(one), room = edges ? col * 0.5 : high * 1.26, thing = at(one, edges ? from + (room - 8) / 2 : from + high * (from + room / 2 > w * 0.55 ? 0.5 : 0.72), h * 0.52, edges ? { w: (room - 8) / NEAR, h: high * 1.35 } : place(one) ? { w: room * 1.15, h: high * 1.35 } : { w: high, h: high }); return { thing, hand: 0.0026 * high, foot: foot(from + col / 2), words: { left: from + room, top: 46, width: col - room } }; }));
  }
  /* Their words are over them and as long as they are: whoever stands there is no higher than that leaves room for. */ const under = (one: One, wide: number): number => (clean(one) ? 150 : 128) + 22.1 * one.says.reduce((n, p) => n + rowsOf(p, wide - 60, 17), 0);
  const gap = 36, col = Math.min(520, (w - 120 - gap * (n - 1)) / n), left = (w - col * n - gap * (n - 1)) / 2;
  return held(all.map((one, i) => {
    const from = left + i * (col + gap), hangs = one.from === 'above', thing = at(one, from + col / 2, h * FOOT, { w: col * (hangs ? 0.46 : deep(one) ? 1.04 : place(one) ? 1 : 0.76), h: hangs ? h * 0.25 : Math.min(h * (place(one) ? 0.32 : 0.25), ((deep(one) ? 1.08 : 1) * (h * FOOT - under(one, col))) / /* pointed at, it is so much larger */ NEAR) });
    if (hangs) return { thing: { ...thing, x: from + thing.w / 2 }, hand: holds(one, thing), foot: foot(from + col / 2), words: { left: from + thing.w + 14, top: 66, width: col - thing.w - 14 } };
    return { thing, hand: holds(one, thing), foot: foot(from + col / 2), words: { left: from, top: 66, width: col } };
  }));
}
