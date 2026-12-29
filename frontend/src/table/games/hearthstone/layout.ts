/** Where everything stands, in units: 1728 by 894 at a desk, 390 wide on a phone. One unit is `--u` on the page, and the
 *  stone is carved from the same numbers. */
import type { Opening } from './paint/room';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Trough extends Box {
  bed: [number, number];
  /** Beds in a row. */
  across: number;
}
type Two<T> = Record<'you' | 'foe', T>;

export interface Layout {
  phone: boolean;
  /** A phone on its side: each hearth stands beside the window and not over or under it, and the window has all the height there is over the hand. */
  broad?: boolean;
  W: number;
  H: number;
  /** Pixels of the page in a unit. */
  u: number;
  /** Where the wall ends and the table begins. */
  table: number;
  hero: Two<Box & { rise: number }>;
  /** Power and weapon beside their hero. */
  arms: Two<Box>;
  /** Cards nobody sees and cards that are gone. */
  piles: Two<Box>;
  trough: Two<Trough>;
  mana: Two<Box>;
  window: Box & { rise: number };
  half: Two<Box>;
  pane: [number, number];
  /** The side of one small pane of plain glass in the window. */
  quarry: number;
  kiln: Box;
  hand: Box;
  card: [number, number];
  controls: Box;
}

/** The foot of a phone on its side is its own: the bar one swipes up lies there. px. */
const OWN_FOOT = 18;

function desk(w: number, h: number): Layout {
  const foot = h < 480 ? OWN_FOOT : 0, u = Math.min(w / 1728, (h - foot) / 894), W = w / u, H = h / u, o = (W - 1728) / 2, spare = (h - foot) / u - 894, t = spare * 0.4;
  const box = (x: number, y: number, bw: number, bh: number): Box => ({ x: o + x, y: y + t, w: bw, h: bh });
  const low = (x: number, y: number, bw: number, bh: number): Box => ({ x: o + x, y: y + spare, w: bw, h: bh });
  return {
    phone: false, W, H, u, table: 692 + spare * 0.7,
    hero: { you: { ...box(24, 14, 290, 432), rise: 124 }, foe: { ...box(1414, 14, 290, 432), rise: 124 } },
    arms: { you: box(24, 456, 290, 112), foe: box(1414, 456, 290, 112) },
    piles: { you: low(1402, 708, 120, 64), foe: box(1414, 584, 290, 74) },
    trough: { you: { ...box(430, 608, 868, 78), bed: [68, 76], across: 9 }, foe: { ...box(430, 10, 868, 64), bed: [55, 61], across: 9 } },
    mana: { you: box(342, 607, 80, 80), foe: box(1306, 9, 66, 66) },
    window: { ...box(352, 100, 1024, 488), rise: 22 },
    half: { foe: box(352, 100, 1024, 240), you: box(352, 348, 1024, 240) },
    pane: [160, 208], quarry: 52,
    kiln: low(16, 580, 304, 314),
    hand: low(330, 696, 1062, 184), card: [140, 182],
    controls: low(1400, 696, 320 + (foot && o * 0.86), 194), // a phone on its side has bare wall there: a finger's room for both buttons
  };
}

/** A phone on its side. The desk's board stood in its middle with bare wall on both sides, and the minions were the smallest thing on it (2026-12-29): the heroes stand at the
 * edges, each hearth is three by three between its hero and the window, and the window goes from the strip down to the hand. Null where that leaves too little for six side by side. */
function broad(w: number, h: number): Layout | null {
  const u = (h - OWN_FOOT) / 894, W = w / u, wide = W - 2 * 600;
  if (h >= 480 || wide < 860) return null;
  const at = desk(w, h), box = (x: number, y: number, bw: number, bh: number): Box => ({ x, y, w: bw, h: bh }), half = 334;
  return {
    ...at, broad: true,
    hero: { you: { ...box(20, 14, 290, 432), rise: 124 }, foe: { ...box(W - 310, 14, 290, 432), rise: 124 } },
    arms: { you: box(20, 456, 290, 112), foe: box(W - 310, 456, 290, 112) },
    piles: { you: at.piles.you, foe: box(W - 310, 584, 290, 74) },
    trough: { you: { ...box(334, 440, 246, 246), bed: [70, 78], across: 3 }, foe: { ...box(W - 580, 14, 246, 222), bed: [62, 69], across: 3 } },
    mana: { you: box(414, 344, 86, 86), foe: box(W - 494, 246, 74, 74) },
    window: { ...box(600, 14, wide, half * 2 + 8), rise: 22 },
    half: { foe: box(600, 14, wide, half), you: box(600, 14 + half + 8, wide, half) },
    pane: [226, 294], quarry: 62,
    kiln: box(14, 580, 304, 314),
    hand: box(334, 696, at.controls.x - 350, 184),
  };
}

function phone(w: number, h: number): Layout {
  const u = w / 390, H = h / u, f = Math.min(1.12, Math.max(0.55, (H - 298) / 502)); // what can grow and shrink does
  const row = 114 * f, hand = 124 * f, box = (x: number, y: number, bw: number, bh: number): Box => ({ x, y, w: bw, h: bh });
  const top = 154, mid = top + row, near = mid + 4 + row + 8, fan = near + 106, foot = fan + hand + 10, left = Math.max(96, H - foot - 6);
  const paneH = row - 9, cardW = (hand / 190) * 146;
  return {
    phone: true, W: 390, H, u, table: near + 100,
    hero: { you: { ...box(8, foot, 106, left), rise: 42 }, foe: { ...box(8, 4, 92, 94), rise: 38 } },
    arms: { you: box(120, foot, 62, left), foe: box(106, 6, 124, 56) },
    piles: { you: box(188, foot, 90, 46), foe: box(106, 64, 276, 34) },
    trough: { you: { ...box(140, near - 2, 244, 98), bed: [45, 47], across: 5 }, foe: { ...box(48, 104, 336, 42), bed: [35, 40], across: 9 } },
    mana: { you: box(92, near + 24, 48, 48), foe: box(5, 105, 40, 40) },
    window: { ...box(8, top, 374, row * 2 + 4), rise: 8 },
    half: { foe: box(8, top, 374, row), you: box(8, mid + 4, 374, row) },
    pane: [(paneH / 208) * 160, paneH], quarry: 26,
    kiln: box(0, near - 6, 94, 104),
    hand: box(8, fan, 374, hand), card: [cardW, hand],
    controls: box(186, foot, 200, left),
  };
}

/** A small phone on its side is narrower than 700 too: it had the upright board, of which half was under the page's edge (667 by 375, 2026-12-29). */
export const layout = (w: number, h: number): Layout => (w < 700 && h > w * 0.7 ? phone(w, h) : broad(w, h) ?? desk(w, h));

/** The middle of each bed of a trough, from its corner. */
export function beds({ w, h, across, bed }: Trough, count: number): [number, number][] {
  const rows = Math.ceil(count / across), step = (w - 8) / across;
  return Array.from({ length: count }, (_, i): [number, number] => [
    4 + step * ((i % across) + 0.5 + (rows > 1 && Math.floor(i / across) === rows - 1 ? (across - (count % across || across)) / 2 : 0)),
    rows === 1 ? h / 2 : h / 2 + (Math.floor(i / across) - (rows - 1) / 2) * (bed[1] + 1),
  ]);
}

/** The holes in the stone. */
export function openings(l: Layout): Opening[] {
  return [
    { ...l.hero.you, frame: 'arch' }, { ...l.hero.foe, frame: 'arch' }, { ...l.window, frame: 'arch' },
    { ...l.trough.you, frame: 'rect', lip: 0.55 }, { ...l.trough.foe, frame: 'rect', lip: 0.5 },
  ];
}
