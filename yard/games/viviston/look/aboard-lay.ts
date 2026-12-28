// Where whoever would come aboard is seen, how large, where their words are and where she lies: reckoned from the page's size and their pictures alone.
// One manner for all of them (asked for so, 2026-12-23): one alone has the whole height of the page under the bar, at the edge that the picture names or at the right, and the words stand beside it on the black of the page.
// Several are side by side from the bar down, all of one height, with the words and the answer under each. No hand holds them, and a picture ends where it ends.
import type { CSSProperties } from 'react';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import { rowsOf } from '../client/fit.ts';
import type { Stand } from '../client/her-layer.tsx';
import { UNDER_HER } from './dock-lay.ts';
import type { Shot } from './people.ts';
import type { Sized } from './row.ts';
import { over } from './somebody.tsx';

/** One who asks: their picture and how broad it is for its height; whoever has none for this look is `null`, and their old picture. `says`: what they do, and what that costs where it costs something. */
export type One = { readonly shot: Shot | null; readonly aspect: number; readonly says: readonly string[] };
/** `thing`: what is seen of the picture, and `middle`: where it is cut at its sides, 0 all of it at the right, 1 at the left. `answer`: where the button under it begins, if there is one under each. */
export type Laid = { readonly thing: Sized; readonly middle: number; readonly words: CSSProperties; readonly answer?: { readonly left: number; readonly top: number } };
/** `foot`: the middle of the answers at the foot of the page, and how far up they are moved; in a narrow column one stands over the other. `edge`: the picture stands at the left, where Undo is elsewhere. `back`: she is not seen, and there at the lower edge one comes to her. */
export type Asks = { readonly laid: readonly Laid[]; readonly stand: Stand; readonly foot: { readonly x: number; readonly up: number; readonly stacks: boolean; /** So wide the line under the answers is at the most. */ readonly wide: number }; readonly edge: 'left' | 'right' | null; readonly narrow: boolean; readonly back: Sized | null };

/** So wide the words beside a picture are at the least; so far in the answers begin that stand beside Undo; so much black is round an object, which is never cut. */
const COLUMN = { desk: 350, phone: 300 } as const, BESIDE = { desk: 455, phone: 312 } as const, ROUND = { desk: 28, phone: 8 } as const;

/** `under`: the line under the answers. */
export const layOf = (box: DesignBox, all: readonly One[], bar: number, refuse: boolean, under: string): Asks => (all.length === 1 ? alone(all[0]!, box, bar, under) : together(all, box, bar, refuse));

function alone({ shot, aspect }: One, { size: { w, h }, form }: DesignBox, bar: number, under: string): Asks {
  const phone = form === 'phone', at = phone ? 'phone' : 'desk', round = shot?.whole === 'object' ? ROUND[at] : 0, most = Math.min(w - COLUMN[at], (2 / 3) * w) - 2 * round;
  // At the most two thirds of the page: what is broader is cut at its sides, and where all of it has to be seen it is less high (asked for so, 2026-12-23).
  const [from, , must] = shot === null || shot.whole !== undefined ? [0, 0, 1] : (shot.body ?? shot.clear), full = (h - bar - 2 * round) * aspect, /* but not for a strip of black */ k = most / must > 0.84 * full && round === 0 ? full : Math.min(full, most / must), wide = Math.min(k, Math.max(most, must * k)), high = k / aspect, out = k - wide, middle = out < 1 ? 0.5 : Math.max(0, Math.min(1, ((from + must / 2) * k - wide / 2) / out));
  const left = shot !== null && over(shot, 'left') && !over(shot, 'right'), thing: Sized = { x: left ? round + wide / 2 : w - round - wide / 2, y: (bar + h) / 2, w: wide, h: high };
  const free = w - wide - 2 * round, begins = left ? w - free : 0, narrow = free < (phone ? 400 : 620), /* beside one another they would lie on the picture */ stacks = free < (phone ? 510 : 840);
  // One answer over the other stands over Undo too on a desk.
  const mid = begins + free / 2, aside = stacks ? (phone ? 184 : 0) : BESIDE[at], x = left ? Math.min(mid, w - aside) : Math.max(mid, aside), room = 2 * Math.min(x - begins, begins + free - x) - (phone ? 16 : 48), size = phone ? 12 : 17, /* where the line takes two, she and the words stand so much higher */ more = under === '' ? 0 : (rowsOf(under, room, size) - 1) * 1.36 * size, below = (phone ? (stacks ? 107 : 62) : stacks ? 238 : 104) + more, long = Math.min((phone ? 0.42 : 0.46) * w, 0.86 * free);
  const [near, far] = phone ? [20, 12] : narrow ? [58, 26] : [90, 40], pad = left ? { before: phone ? 16 : 40, after: near } : { before: near, after: far }, words: CSSProperties = { left: begins + pad.before, top: phone ? 46 : h * 0.14 - more, width: Math.min(phone ? 360 : 640, free - pad.before - pad.after) };
  return { laid: [{ thing, middle, words }], stand: { x: mid, y: Math.min(h * 0.7, h - below - UNDER_HER * long), w: long }, foot: { x, up: stacks && !phone ? 84 : 0, stacks, wide: room }, edge: left ? 'left' : 'right', narrow, back: null };
}

function together(all: readonly One[], { size: { w, h }, form }: DesignBox, bar: number, refuse: boolean): Asks {
  const n = all.length, phone = form === 'phone', gap = phone ? 14 : 40, side = phone ? 14 : 58, room = w - 2 * side - gap * (n - 1), /* the longest answer stands under its own picture and touches none beside it */ least = Math.min(phone ? 236 : 330, room / n), sum = (of: readonly number[]): number => of.reduce((a, b) => a + b, 0);
  /** What stands under the answers: whether nobody comes, and what becomes of the others. */
  const foot = phone ? 40 + (refuse ? /* on a phone both are in one line */ 36 : 18) : 46 + 40 + (refuse ? 54 : 0), size = phone ? 12 : 17, /* so much of the lower edge stays free for whoever is pulled to it */ shown = phone ? 26 : 50;
  const at = (high: number): { readonly high: number; readonly cols: readonly number[]; readonly under: number; readonly answers: number } => {
    const cols = all.map((one) => Math.max(least, high * one.aspect)), under = bar + high + (phone ? 6 : 16), tall = Math.max(...all.map(({ says }, i) => (phone ? 34 : 64) + size * (phone ? 1.18 : 1.3) * sum(says.map((p) => rowsOf(p, 0.88 * (cols[i]! - (phone ? 34 : 60)), size)))));
    return { high, cols, under, answers: under + tall + /* the last line touches no button */ (phone ? 11 : 20) };
  };
  // As high as they can be side by side, with everything that stands under them still on the page.
  let it = at((h - bar) * (phone ? 0.36 : 0.5)); while (it.high > 60 && (sum(it.cols) > room + 1 || it.answers + foot > h - (phone ? shown : 0))) it = at(it.high - 2);
  // What is left at the foot is where they are pulled to, and before it the words under the answers.
  const { high, cols, under, answers } = it, back = Math.min(answers + foot, h - shown), long = 0.72 * w;
  let x = (w - sum(cols) - gap * (n - 1)) / 2;
  const laid = cols.map((col, i): Laid => { const wide = high * all[i]!.aspect, from = x; x += col + gap; return { thing: { x: from + wide / 2, y: bar + high / 2, w: wide, h: high }, middle: 0.5, words: { left: from, top: under, width: col }, answer: { left: from, top: answers } }; });
  return { laid, /* all of her or nothing: she lies below the page, cranes and all, and whoever is pulled to its lower edge goes to her */ stand: { x: w / 2, y: h + 0.5 * long, w: long }, foot: { x: w / 2, up: h - back - (phone ? 0 : 8), stacks: false, wide: w - 2 * side }, edge: null, narrow: false, back: { x: w / 2, y: (back + h) / 2, w: 0.62 * w, h: h - back } };
}
