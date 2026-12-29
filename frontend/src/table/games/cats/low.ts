/**
 * The room on a phone held sideways, where the height is what is short: the grass, the walls and the heads give up theirs to the six places (`whole`). While one place is fought for,
 * nothing but that one is looked at, in both houses: then it stands there alone, theirs beside yours, and of the others the number is left (`near`). Three drafts were filmed on a table
 * with a dozen cats (29 December 2026): in this one a number of theirs is 16 to 24 pixels high and was 8. In units of which 700 are the height of the room.
 */
import type { HouseAt, Layout } from './layout';
import type { PlaceName } from './types';

const PLACES = ['couch', 'sunbeam', 'bowl'] as const;
export const LOW = 700;
type Plan = Omit<Layout, 's'>;

/** What lies the same whatever is looked at. */
function ground(W: number) {
  const lap = 528;
  return {
    phone: false, low: true, W, H: LOW, k: 1, paper: 1, skirt: 18, plant: null, vy: 150,
    lap: { y: lap, amp: 12, mid: W / 2, len: 420, folds: [[W * 0.17, 90, 0.3], [W * 0.8, 110, 0.3]] as [number, number, number][], stitch: [10.8, 8.4] as [number, number] },
    hand: { x: 220, y: lap - 6, w: W - 220 - 340, h: LOW - lap + 6, base: LOW - 58, u: 1.16, step: 190 },
    basket: { x: 104, y: LOW - 14, w: 150 },
    tools: { x: W - 338, y: LOW - 134, w: 312, h: 126 },
    tag: 29,
  };
}

/** All six places. */
export function whole(W: number): Plan {
  const f = W / 1688, right = 250, win = { x: 12, y: 4, w: W - 12 - right, h: 290 }, floor = 312, sill = 294, wall = W - right + 14;
  const at = (order: readonly PlaceName[], from: number, to: number) => Object.fromEntries(order.map((p, i) => [p, { mid: from + ((to - from) * (i + 0.5)) / 3, w: (to - from) / 3 }])) as Record<PlaceName, { mid: number; w: number }>;
  const F = at(['couch', 'sunbeam', 'bowl'], 34, win.x + win.w - 380 * f), Y = at(['bowl', 'sunbeam', 'couch'], 8, W - 8);
  const fc = 312 * f, yc = 452 * f, fb = 122, yb = 172, fs = 240 * f, ys = 500 * f, couch = Math.min(W - 10 - yc, Y.couch.mid - yc / 2);
  const headX = win.x + win.w - 300 * f;
  return {
    ...ground(W), floor, vx: W * 0.4, win, sill: { x: 0, y: sill, w: win.w + 26, h: 20 },
    opp: { x: 28, y: 8, w: win.w - 32, h: 206, floor: 104 }, hedge: { y: 206, h: 30 },
    curtains: [{ x: -16, y: 0, w: 46, h: 304 }, { x: win.x + win.w - 26, y: 0, w: 46, h: 304 }],
    you: {
      couch: { x: couch, y: 520, w: yc },
      beam: [[Y.sunbeam.mid - ys * 0.52, floor], [Y.sunbeam.mid + ys * 0.22, floor], [Y.sunbeam.mid + ys * 0.62, 526], [Y.sunbeam.mid - ys * 0.4, 526]], beamFrom: 0.24, beamTo: 0.66,
      bowl: { x: Y.bowl.mid, y: 470, w: yb }, sun: { x: Y.sunbeam.mid - 240 * f, y: floor + 6, w: 490 * f, h: 156 },
      head: { x: wall + 62, y: 154, u: 0.96 }, shelf: { x: wall + 62, y: 154, w: 130 }, score: { x: wall + 156, y: 90, h: 98 }, next: [wall + 112, 40], rule: { x: wall, y: 190, w: 226, h: 60 },
      signs: { couch: { x: couch + yc / 2, y: 490 }, sunbeam: { x: Y.sunbeam.mid + ys * 0.1, y: 494 }, bowl: { x: Y.bowl.mid, y: 446 } },
      sign: 58,
      touch: { bowl: { x: Y.bowl.mid - Y.bowl.w / 2, y: floor, w: Y.bowl.w - 8, h: 214 }, sunbeam: { x: Y.sunbeam.mid - Y.sunbeam.w / 2, y: floor, w: Y.sunbeam.w - 8, h: 214 }, couch: { x: Y.couch.mid - Y.couch.w / 2, y: 290, w: Y.couch.w, h: 236 } },
      u: 1.02,
    },
    foe: {
      couch: { x: F.couch.mid - fc / 2, y: 192, w: fc },
      beam: [[F.sunbeam.mid - fs * 0.45, 108], [F.sunbeam.mid + fs * 0.3, 108], [F.sunbeam.mid + fs * 0.58, 202], [F.sunbeam.mid - fs * 0.5, 202]], beamFrom: 0.4, beamTo: 0.92,
      bowl: { x: F.bowl.mid, y: 180, w: fb }, sun: { x: F.sunbeam.mid - 168 * f, y: 110, w: 336 * f, h: 94 },
      head: { x: headX + 44, y: 150, u: 0.86 }, shelf: { x: headX + 44, y: 150, w: 110 }, score: { x: headX + 172, y: 62, h: 84 }, next: [headX - 34, 60], rule: { x: headX + 104, y: 142, w: 172, h: 56 },
      signs: { couch: { x: F.couch.mid, y: 174 }, sunbeam: { x: F.sunbeam.mid - fs * 0.06, y: 86 }, bowl: { x: F.bowl.mid, y: 158 } },
      sign: 48,
      touch: { couch: { x: F.couch.mid - F.couch.w / 2, y: 20, w: F.couch.w - 6, h: 194 }, sunbeam: { x: F.sunbeam.mid - F.sunbeam.w / 2, y: 84, w: F.sunbeam.w - 6, h: 134 }, bowl: { x: F.bowl.mid - F.bowl.w / 2, y: 84, w: F.bowl.w - 6, h: 134 } },
      u: 0.66,
    },
    ears: { x: win.x + win.w * 0.5, y: 226, w: 560 * f, u: 0.6 },
    lamps: { you: { x: wall + 62, y: 0, w: 74 }, foe: { x: F.couch.mid + fc * 0.3, y: 8, w: 48 } },
    portrait: { x: wall + 4, y: 60, w: 216, h: 144 }, wall: { x: wall - 10, y: 0, w: right, h: 250 },
    stand: { foe: { x: 400 * f, y: 302 }, you: { x: 1010 * f, y: 302 } }, standU: 1.18,
    stake: { x: 610 * f, y: 212, w: 190, h: 88 },
    marks: { foe: { x: 400 * f, y: 330 }, you: { x: 1010 * f, y: 330 }, high: 50, wide: 200, hand: 50 },
    rivals: { open: { x: 30, y: 208, w: 560 * f, h: 88 }, covered: { x: 490 * f, y: 196, w: 220 * f, h: 104 } },
    tally: { foe: { x: 1040 * f, y: 306 }, you: { x: 1184 * f, y: 306 }, u: 1.5, plate: 74, words: { x: 60, y: 206, w: 520 * f, h: 96 } }, // between their bowl and your couch
  };
}

/** One place alone, theirs beside yours, with the two that meet before them; of the others only the number is left. */
export function near(W: number, view: PlaceName): Plan {
  const f = W / 1688, half = W * 0.5, win = { x: 12, y: 6, w: half - 32, h: 318 }, floor = 338, others = PLACES.filter((p) => p !== view);
    const chips = (x: number, y: number, step: number) => Object.fromEntries(others.map((p, i) => [p, { x: x + i * step, y }])) as Partial<Record<PlaceName, { x: number; y: number }>>;
  const fChips = chips(half - 232, 222, 122), yChips = chips(half + 326, 62, 146), part = (all: Partial<Record<PlaceName, { x: number; y: number }>>, w: number, h: number) => Object.fromEntries(others.map((p) => [p, { x: all[p]!.x - w * 0.62, y: all[p]!.y - h / 2, w, h }]));
  const signs = (own: Record<PlaceName, { x: number; y: number }>, chip: typeof fChips) => ({ ...own, ...chip }) as HouseAt['signs'], size = (own: number, chip: number) => Object.fromEntries(PLACES.map((p) => [p, p === view ? own : chip])) as Record<PlaceName, number>;
  /** Whoever lies at a place that is not looked at is where its number is, and comes from there. */
  const at = (chip: typeof fChips, p: PlaceName) => chip[p] ?? { x: 0, y: 0 }, away = (chip: typeof fChips) => ({ couch: { x: at(chip, 'couch').x - 30, y: at(chip, 'couch').y + 20, w: 60 }, bowl: { x: at(chip, 'bowl').x, y: at(chip, 'bowl').y + 10, w: 40 }, beam: [[-30, -10], [30, -10], [30, 20], [-30, 20]].map(([x, y]) => [at(chip, 'sunbeam').x + x, at(chip, 'sunbeam').y + y]) as HouseAt['beam'] });
  const mine = away(yChips), theirs = away(fChips), uOf = (n: number) => Object.fromEntries(PLACES.map((p) => [p, p === view ? n : 0.3])) as Record<PlaceName, number>;
  const right = half + (W - half) / 2 + 20;
  return {
    ...ground(W), floor, vx: W * 0.55, win, sill: { x: 0, y: 320, w: win.w + 26, h: 20 },
    opp: { x: 26, y: 10, w: win.w - 28, h: 266, floor: 150 }, hedge: { y: 266, h: 34 },
    curtains: [{ x: -16, y: 0, w: 46, h: 332 }, { x: win.x + win.w - 26, y: 0, w: 46, h: 332 }],
    you: {
      couch: view === 'couch' ? { x: right - 345 * f, y: 520, w: 690 * f } : mine.couch,
      beam: view === 'sunbeam' ? [[right - 270 * f, floor], [right + 120 * f, floor], [right + 380 * f, 526], [right - 360 * f, 526]] : mine.beam, beamFrom: 0.2, beamTo: 0.6,
      bowl: view === 'bowl' ? { x: right, y: 462, w: 270 * f } : mine.bowl, ...(view === 'sunbeam' ? { sun: { x: right - 330 * f, y: floor + 4, w: 680 * f, h: 152 } } : {}),
      head: { x: half + 62, y: 140, u: 0.88 }, shelf: { x: half + 62, y: 140, w: 124 }, score: { x: half + 176, y: 72, h: 108 }, next: [half + 116, 30], rule: { x: half + 20, y: 152, w: 220, h: 62 },
      signs: signs({ couch: { x: right, y: 482 }, sunbeam: { x: right + 20, y: 494 }, bowl: { x: right, y: 428 } }, yChips), sign: 84, signOf: size(84, 62), away: others,
      touch: { couch: { x: half, y: 220, w: W - half, h: 304 }, sunbeam: { x: half, y: 300, w: W - half, h: 224 }, bowl: { x: half, y: 300, w: W - half, h: 224 }, ...part(yChips, 130, 76) } as HouseAt['touch'],
      u: 1.36, uOf: uOf(1.36),
    },
    foe: {
      couch: view === 'couch' ? { x: 56, y: 252, w: 440 * f } : theirs.couch,
      beam: view === 'sunbeam' ? [[120 * f, 150], [420 * f, 150], [540 * f, 260], [70 * f, 260]] : theirs.beam, beamFrom: 0.36, beamTo: 0.92,
      bowl: view === 'bowl' ? { x: 290 * f, y: 238, w: 180 * f } : theirs.bowl, ...(view === 'sunbeam' ? { sun: { x: 64, y: 172, w: 500 * f, h: 90 } } : {}),
      head: { x: half - 244, y: 140, u: 0.84 }, shelf: { x: half - 244, y: 140, w: 116 }, score: { x: half - 130, y: 74, h: 92 }, next: [half - 316, 50], rule: { x: half - 240, y: 126, w: 190, h: 56 },
      signs: signs({ couch: { x: 56 + 150 * f, y: 226 }, sunbeam: { x: 290 * f, y: 146 }, bowl: { x: 290 * f, y: 206 } }, fChips), sign: 72, signOf: size(72, 54), away: others,
      touch: { couch: { x: 30, y: 20, w: 520 * f, h: 256 }, sunbeam: { x: 30, y: 130, w: 540 * f, h: 150 }, bowl: { x: 30, y: 130, w: 540 * f, h: 150 }, ...part(fChips, 116, 66) } as HouseAt['touch'],
      u: 0.92, uOf: uOf(0.92),
    },
    ears: { x: win.x + win.w * 0.4, y: 292, w: 480 * f, u: 0.6 },
    lamps: { you: { x: half + 62, y: 0, w: 74 }, foe: { x: 380 * f, y: 10, w: 56 } },
    portrait: { x: W - 236, y: 60, w: 216, h: 144 }, wall: { x: half, y: 0, w: 250, h: 230 },
    stand: { foe: { x: 170 * f, y: 518 }, you: { x: 640 * f, y: 518 } }, standU: 1.56, tag: 34,
    stake: { x: 300 * f, y: 350, w: 190, h: 100 },
    marks: { foe: { x: 356 * f, y: 494 }, you: { x: 800 * f, y: 500 }, high: 54, wide: 180, hand: 50 },
    rivals: { open: { x: 30, y: 230, w: 300 * f, h: 92 }, covered: { x: 270 * f, y: 350, w: 280 * f, h: 160 } },
    tally: whole(W).tally,
  };
}
