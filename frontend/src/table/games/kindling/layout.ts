/** Where everything stands on the table, for a desk and for a phone. Points are in the units of a board `w` by `h`; they
 * spread with the window, while sizes grow with the smaller of its two sides (`--u`, one unit). */
import { createContext, useContext, useEffect, useState, type CSSProperties } from 'react';
import type { Who } from '../../types';
import type { Size } from './types';

type Point = readonly [number, number];

type Shade = readonly [number, number, number];

export interface HalfPlan {
  /** Where the table ends and the wall begins. */
  edge: number;
  /** Which way its creatures look. */
  faces: 1 | -1;
  front: Point;
  bench: (i: number) => Point;
  /** How tall creatures are: in front, and on the bench. */
  tall: Record<Size, number>;
  small: Record<Size, number>;
  candle: (i: number) => Point;
  candles: readonly number[];
  /** `over`: how high they hang, smaller and in one line, while a vast one stands in front: what is thrown there then has its cups under them. */
  ghosts: { from: number; to: number; y: number; h: number; over: number };
  /** The shadows on the wall: centre, height, and how far down from the crown the wall is free for the cups; with one there is only the first. */
  shadows: readonly Shade[];
  /** Where the inner one is cast while the picture of a place hangs beside it, clear of that with four cups. */
  beside: number;
  /** Where they are cast while one of the vast stands over there: further out, or its wings hide the name of the inner one. */
  yields?: readonly Shade[];
  /** Where they rise instead while a vast one stands in front: small, over the bench, for nothing is thrown over that one. */
  aside: readonly Shade[];
  /** And while the card of the hand that throws them is held up to be read: it lay over their cups (a new player, 2026-12-27). */
  read: readonly Shade[];
  /** How far down from a shadow's crown nothing stands before it: its cups hang there. */
  clear: number;
  hand: Point;
}

export interface Plan {
  wide: boolean;
  w: number;
  h: number;
  /** Half a candle's width; numbers, cups and signs in front and on the bench. */
  wax: number;
  num: { front: number; bench: number };
  /** `least`: on the bench a row that would have them smaller is two. */
  cup: { front: number; bench: number; least: number; room: Record<'front' | 'bench', number> };
  sign: { front: number; bench: number };
  ring: { front: number; bench: number };
  /** From the feet of the one in front to its heart, its paw and its cups; on the bench they stand under it, heart and paw so far from its middle. */
  heart: Point;
  paw: Point;
  cups: Point;
  under: { heart: number; cups: number; apart: number };
  /** Where one feeds, when a card can also be played on the creature: so far over its feet, so far under them, so wide. In front it ends above the hand: what is let go over the hand goes back into it. */
  part: { front: readonly [number, number, number]; bench: readonly [number, number, number] };
  /** So wide is the body of one of the vast for what is played on the wall: past that its wings are the wall. */
  belly: number;
  /** The seal of a card that is played on one: how large in front and on the bench, and how far over its head. One of the vast has it beside its shoulder. */
  seal: { front: number; bench: number; over: number };
  place: Point;
  /** The foot of the question who comes to the front: it stands on the empty place it asks about. Over the shadows it lay on the cups one was to compare (2026-12-24). */
  asks: Point;
  frame: number;
  /** No shadow is wider, on the open wall, beside a vast one and beside a card. */
  widest: Record<'shadows' | 'aside' | 'read', number>;
  half: Record<Who, HalfPlan>;
}

export const DESK: Plan = {
  wide: true, w: 1728, h: 894, wax: 19, num: { front: 72, bench: 41 }, cup: { front: 40, bench: 23, least: 18, room: { front: 212, bench: 94 } }, sign: { front: 34, bench: 24 },
  ring: { front: 150, bench: 47 }, heart: [150, 14], paw: [150, 10], cups: [0, 20], under: { heart: 26, cups: 52, apart: 21 }, part: { front: [76, 66, 300], bench: [22, 84, 106] }, belly: 340, seal: { front: 78, bench: 62, over: 40 }, place: [864, 102], asks: [622, 640], frame: 56, widest: { shadows: 440, aside: 172, read: 226 },
  half: {
    you: {
      edge: 552, faces: 1, front: [622, 630], bench: (i) => [72 + i * 101, 656], tall: { small: 270, grown: 350, vast: 560 }, small: { small: 122, grown: 146, vast: 164 },
      candle: (i) => [46 + i * 52, 562], candles: [150, 186, 162, 204, 172, 140], ghosts: { from: 88, to: 330, y: 190, h: 196, over: 168 }, shadows: [[416, 470, -30], [752, 470, 84]], beside: 692, yields: [[268, 440, -30], [572, 440, 20]], aside: [[92, 226, 0], [270, 226, 0]], read: [[122, 250, 0], [342, 250, 0]], clear: 208, hand: [850, 800],
    },
    foe: {
      edge: 552, faces: -1, front: [1106, 630], bench: (i) => [1656 - i * 101, 656], tall: { small: 270, grown: 350, vast: 560 }, small: { small: 122, grown: 146, vast: 164 },
      candle: (i) => [1682 - i * 52, 562], candles: [150, 186, 162, 204, 172, 140], ghosts: { from: 1640, to: 1398, y: 190, h: 196, over: 168 }, shadows: [[1312, 470, 32], [976, 470, 84]], beside: 1036, yields: [[1460, 440, 32], [1156, 440, 40]], aside: [[1636, 226, 0], [1458, 226, 0]], read: [], clear: 208, hand: [1420, 40],
    },
  },
};

const PHONE: Plan = {
  wide: false, w: 390, h: 804, wax: 9.5, num: { front: 35, bench: 22.4 }, cup: { front: 18, bench: 14, least: 11, room: { front: 84, bench: 39 } }, sign: { front: 17, bench: 13 },
  ring: { front: 70, bench: 19 }, heart: [69, 16], paw: [64, 14], cups: [0, 18], under: { heart: 13, cups: 27.4, apart: 10.1 }, part: { front: [40, 44, 138], bench: [12, 54, 41] }, belly: 140, seal: { front: 42, bench: 36, over: 20 }, place: [358, 64], asks: [122, 580], frame: 21, widest: { shadows: 196, aside: 70, read: 70 },
  half: {
    you: {
      edge: 520, faces: 1, front: [122, 578], bench: (i) => [242 + i * 40.5, 570], tall: { small: 118, grown: 150, vast: 226 }, small: { small: 50, grown: 58, vast: 64 },
      candle: (i) => [376 - i * 23, 526], candles: [70, 58, 74, 62, 78, 60], ghosts: { from: 362, to: 256, y: 380, h: 84, over: 358 }, shadows: [[82, 184, -14], [226, 178, -14]], beside: 226, aside: [[353, 92, 0], [281, 92, 0]], read: [[353, 92, 0], [281, 92, 0]], clear: 86, hand: [195, 730],
    },
    foe: {
      edge: 222, faces: -1, front: [268, 280], bench: (i) => [28 + i * 43, 286], tall: { small: 110, grown: 142, vast: 206 }, small: { small: 48, grown: 56, vast: 62 },
      candle: (i) => [14 + i * 23, 228], candles: [62, 74, 58, 78, 60, 70], ghosts: { from: 28, to: 134, y: 80, h: 80, over: 64 }, shadows: [[300, 172, 34], [176, 172, -14]], beside: 176, aside: [[37, 92, 0], [109, 92, 0]], read: [], clear: 78, hand: [300, 14],
    },
  },
};

const NARROW = '(max-width: 700px)';
export const isNarrow = () => typeof matchMedia === 'function' && matchMedia(NARROW).matches;
export function usePlanOfWindow(): Plan {
  const [narrow, set] = useState(isNarrow);
  useEffect(() => {
    const m = matchMedia(NARROW);
    const on = () => set(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return narrow ? PHONE : DESK;
}

export const PlanHere = createContext<Plan>(DESK);
export const usePlan = () => useContext(PlanHere);

/** So many units long. */
export const u = (n: number) => `calc(${+n.toFixed(2)} * var(--u))`;
/** So many units long, and never less than so many px: a number on the bench is read on the smallest phone, and on one on its side. */
export const least = (n: number, px: number) => `max(${u(n)}, ${px}px)`;
/** What stands under a creature of the bench, in px at the least: how large its numbers are, how far down they and its cups, how far they from its middle. */
export const LEAST = { num: 22.2, heart: 11.5, cups: 23.2, apart: 9.4 };
/** At a point of the board. */
export const at = (plan: Plan, [x, y]: Point): CSSProperties => ({ left: `${((x / plan.w) * 100).toFixed(3)}%`, top: `${((y / plan.h) * 100).toFixed(3)}%` });
/** Below the lights of the bench, two rows of them. */
export const underLights = (plan: Plan): string => `calc(${at(plan, plan.half.you.bench(0)).top} + ${least(plan.under.cups, LEAST.cups)} + ${u(2.4 * plan.cup.bench)})`;
