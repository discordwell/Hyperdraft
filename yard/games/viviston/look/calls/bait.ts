// Bait: four stacks of cargo side by side, a little too neat, and nobody near them: two of plain containers, one of a cold store with a drop on it and one of weapons. She pulls out one after the other; what is out lies close to her back, and the row over it gets shorter. The one that blows up looks like the others.
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { ICONS } from '../icons.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { type Call, type Deed, type G, hung, type Lay, shines } from './call.ts';

/** Two containers, one on the other, for two is what she gets; in the pixels of the widest page; from one stack to the next; and so far a stack is pulled down to her. */
const STACK = { wide: 158, high: 69, up: 2, next: 208, down: 162 } as const, WIDE = STACK.wide, TALL = STACK.high * STACK.up;
/** The stacks in the order she pulls them out: how their two containers are painted, and what stands on them for what is in them: blood, weapons; a missile lies on its side. */
const STACKS = [{ painted: [0, 2], mark: null, turned: false }, { painted: [4, 4], mark: ICONS.bleeds[0][0], turned: false }, { painted: [1, 1], mark: ICONS.missile[0][0], turned: true }, { painted: [3, 5], mark: null, turned: false }] as const, ALL = STACKS.length;
const xOf = (stack: number): number => (stack - (ALL - 1) / 2) * STACK.next;
function drawn(g: G, art: (name: string) => CanvasImageSource, stack: number): void {
  const { painted, mark, turned } = STACKS[stack]!; g.fillStyle = '#0d0310'; g.fillRect(2 - WIDE / 2, 2 - TALL / 2, WIDE - 4, TALL - 4);
  painted.forEach((colour, i) => {
    const top = i * STACK.high - TALL / 2; g.drawImage(art(`box-${colour}`), -WIDE / 2, top, STACK.wide, STACK.high - 1); if (mark === null) return;
    // In white paint, on the ribs of its side.
    const high = 0.62 * STACK.high, one = high / 24; g.save(); g.translate(0, top + STACK.high / 2); if (turned) g.rotate(-Math.PI / 2); g.scale(one, one); g.translate(-12, -12); g.globalAlpha *= 0.86; g.fillStyle = '#f3ece2'; g.fill(new Path2D(mark)); g.restore();
  });
}
const PICTURES = [0, 1, 2, 3, 4, 5].map((n) => `box-${n}`), ANSWERS = { desk: [[96, 252, 400], [96, 356, 400]], phone: [[16, 126, 200], [16, 184, 200]] } as const, MID = { desk: { mid: [1118, 176], unit: 1 }, phone: { mid: [574, 86], unit: 0.44 } } as const;

/** The page on which so many stacks are out already. `pull` and `takes`: its answers, by their ids. */
function row(out: number, pull: string | null, takes: string | null): Call {
  const lay = (form: 'desk' | 'phone'): Lay => {
    const { mid: [mx, my], unit } = MID[form], [first, second] = ANSWERS[form], seat = (from: number, n: number, y: number): readonly [number, number, number, number, number] => [mx + (xOf(from) - WIDE / 2 - 6) * unit, my + (y - TALL / 2 - 6) * unit, ((n - 1) * STACK.next + WIDE + 12) * unit, (TALL + 12) * unit, 0];
    return { ...MID[form], ...(form === 'desk' ? { her: lies } : /* beside the first stack in a small window too (reported 2026-12-26) */ { words: 322 }), answers: { ...(takes === null ? {} : { [takes]: { at: first, thing: seat(0, out, STACK.down) } }), ...(pull === null ? {} : { [pull]: { at: takes === null ? first : second, thing: seat(out, 1, 0) } }) } };
  };
  return {
    pictures: () => PICTURES, desk: lay('desk'), phone: lay('phone'),
    at({ mid, unit, now }, t, moved) {
      const pulled = pull !== null && moved?.id === pull ? moved : null, q = comes(0, AT.there, t), sways = (i: number): number => 3 * Math.sin(now * 0.5 + i * 0.9) * unit, top = { x: mid.x + xOf(out) * unit, y: mid.y - (TALL / 2) * unit };
      const deeds: Record<string, Deed> = {};
      if (pull !== null) deeds[pull] = { takes: 'thing', from: top, r: 0.2 * TALL * unit, hangs: true, to: { x: top.x, y: top.y + STACK.down * unit }, ms: 760, rests: 240, heavy: 150, heard: 'iron' };
      if (takes !== null) deeds[takes] = { takes: 'hand', to: { x: mid.x + xOf(0) * unit, y: mid.y + (STACK.down - TALL / 2 - 20) * unit }, ms: 520, rests: 420 };
      return {
        hands: [], deeds,
        draw(g, art, _web, near) {
          const lit = (more: number): void => shines(g, mix(0.14, 1, soft(0, 620, t)) * (1 + more)), middle: P = [0, 0];
          for (let i = 0; i < ALL; i++) {
            const is = i < out ? 'out' : i === out && pull !== null ? 'next' : 'rest', at = is === 'next' && pulled !== null ? { x: pulled.at.x, y: pulled.at.y + (TALL / 2) * unit } : { x: mid.x + (xOf(i) + (out === 0 ? 260 * (1 - q) : 0)) * unit, y: mid.y + (is === 'out' ? STACK.down * unit : sways(i)) };
            lit(is === 'next' ? 0.25 * near(pull!) : is === 'out' && takes !== null ? 0.25 * near(takes) : 0);
            hung(g, at, is === 'out' ? 0 : 0.012 * Math.sin(now * 0.4 + i), unit, middle, () => drawn(g, art, i));
          }
          g.filter = 'none';
        },
      };
    },
  };
}
export const bait = row(0, 'pull', null), baitOne = row(1, 'pull', 'go'), baitTwo = row(2, 'pull', 'go'), baitAll = row(3, null, 'take');

/** A number between 0 and 1 that is always the same for this one. */
const some = (n: number): number => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
/** It was that one: what was in the stack flies off on every side, and all that was out goes with it. */
export const baitBlast: Call = {
  pictures: () => [...PICTURES, 'burst', 'hand-burnt'],
  desk: { mid: [1080, 232], unit: 1, her: lies, answers: { let: { at: ANSWERS.desk[0] } } },
  phone: { mid: [560, 112], unit: 0.44, answers: { let: { at: ANSWERS.phone[0] } } },
  at({ mid, unit, now }, t) {
    const open = 1 - (1 - Math.min(1, t / 900)) ** 3, fades = soft(260, 1500, t);
    return {
      // The hand that pulled it out is still up there; in the flash its fingertips are burnt (asked for so, 2026-12-24).
      hands: [{ near: mid.x - 150 * unit, does: (own) => ({ ...own, size: 1.5 * own.size, palm: { x: mid.x - 96 * unit, y: mid.y + mix(118, 150, fades) * unit }, on: null, lit: 1, burnt: t > 200 }) }], deeds: {},
      draw(g, art) {
        const burst = art('burst'), wide = 520 * mix(0.3, 1.25, open) * unit, high = (wide * burst.height) / burst.width;
        for (let i = 0; i < 18; i++) {
          const way = 2 * Math.PI * (i / 18 + 0.04 * some(i)), far = (60 + 330 * some(i + 40)) * open + 10 * Math.sin(now * 0.3 + i), at = { x: mid.x + Math.cos(way) * far * 1.25 * unit, y: mid.y + Math.sin(way) * far * 0.5 * unit };
          g.filter = `brightness(${mix(1.5, 0.5 + 0.35 * some(i + 9), fades).toFixed(2)})`; hung(g, at, way + (1.2 + some(i + 3)) * open + 0.05 * now * (some(i + 7) - 0.5), unit, [0, 0], () => g.drawImage(art(`box-${i % 6}`), -46, -20, 92, 40));
        }
        g.filter = 'none'; g.globalAlpha = 1 - 0.82 * fades; g.globalCompositeOperation = 'lighter'; g.drawImage(burst, mid.x - wide / 2, mid.y - high / 2, wide, high); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      },
    };
  },
};
