/**
 * How a held card moves, and one that goes down: pure sums, so that every game's hand weighs the same. `Held` in Over.tsx
 * draws the first, motion.tsx the second.
 */

/** A thing on its way to a point: where it is, how fast it goes, and how large it is against its own size. */
export interface Carried {
  x: number;
  y: number;
  vx: number;
  vy: number;
  grown: number;
}

/** How tightly it hangs on the pointer (1/s): at a quick 1000 px a second it is some 45 px behind. */
const PULL = 38;
const STEP = 1 / 120;

/** A little later, on the way to where the pointer is: it lags, catches up, and hardly swings over. */
export function follow(at: Carried, to: { x: number; y: number }, seconds: number): Carried {
  let { x, y, vx, vy, grown } = at;
  for (let left = Math.min(seconds, 0.1); left > 1e-6; left -= STEP) {
    const dt = Math.min(left, STEP);
    vx += ((to.x - x) * PULL * PULL - vx * 1.75 * PULL) * dt;
    vy += ((to.y - y) * PULL * PULL - vy * 1.75 * PULL) * dt;
    x += vx * dt;
    y += vy * dt;
    grown += (1 - grown) * Math.min(1, 14 * dt);
  }
  return { x, y, vx, vy, grown };
}

const within = (v: number, most: number) => Math.max(-most, Math.min(most, v));
/** How a card leans that is pulled along: its foot trails behind, its leading edge dips. */
export const lean = ({ vx, vy }: Pick<Carried, 'vx' | 'vy'>, much = 1): { x: number; y: number; z: number } => ({
  x: within(-vy * 0.014, 20) * much, y: within(vx * 0.014, 22) * much, z: within(vx * 0.006, 9) * much,
});

/** How heavy a card is, 0 to 1, by what it costs or how strong it is: a big thing goes down harder. */
export function heavyOf(card: Record<string, unknown> | undefined): number {
  if (!card) return 0.4;
  const mana = [card.cost, card.mana_cost].find((v): v is string => typeof v === 'string' && v.includes('{'));
  const n = mana ? [...mana.matchAll(/\{(\w+)[^}]*\}/g)].reduce((sum, [, sign]) => sum + (Number(sign) || (sign === '0' || sign === 'X' ? 0 : 1)), 0)
    : [card.cost, card.value, card.level, card.power, card.attack].find((v): v is number => typeof v === 'number');
  return n === undefined ? 0.4 : Math.max(0.1, Math.min(1, n / 8));
}

/** A movement and when in it the thing touches down (ms). */
export interface Moves {
  frames: Keyframe[];
  ms: number;
  lands: number;
}

/** Over the table and down on it: from (x, y) away and so much larger, to where it stands. Let go close over its place it only drops.
 * `off`: how far its middle lies from the point it grows from. A board that puts its things in place by `transform` has them far
 * off, and what grows by a tenth is a tenth of that further away: every moment of the way makes up for it. `under`: how far below the board's upper edge
 * it stands, and how tall it is: it hangs over its place whole, and a monster that came to the furthest row came without its head (29 December 2026). */
export function goesDown(x: number, y: number, grown: number, heavy: number, off = { x: 0, y: 0 }, under = { room: Infinity, tall: 0 }): Moves {
  const far = Math.hypot(x, y), near = far < 60, gives = 0.018 + 0.05 * heavy;
  const ms = near ? 230 : Math.min(460, 330 + far * 0.12), lands = near ? 0.3 : 0.62;
  const high = near ? 0 : Math.min(46, far * 0.1), over = Math.max(grown, 1.1 + 0.06 * heavy), hangs = Math.max(y * 0.12 - high, ((over - 1) * under.tall) / 2 - under.room);
  const at = (dx: number, dy: number, wide: number, tall = wide) => ({ translate: `${dx - (wide - 1) * off.x}px ${dy - (tall - 1) * off.y}px`, scale: wide === tall ? String(wide) : `${wide} ${tall}`, zIndex: 40 });
  return {
    ms, lands: ms * lands,
    frames: [
      { ...at(x, y, grown), easing: near ? 'ease-in' : 'cubic-bezier(.3,.1,.4,1)' },
      ...(near ? [] : [{ ...at(x * 0.12, hangs, over), offset: lands * 0.66, easing: 'cubic-bezier(.6,0,1,.7)' }]),
      { translate: '0 0', scale: '1', zIndex: 40, offset: lands, easing: 'ease-out' },
      { ...at(0, 1 + 3 * heavy, 1 + gives * 0.5, 1 - gives), offset: lands + (1 - lands) * 0.3, easing: 'ease-in-out' },
      { translate: '0 0', scale: '1', zIndex: 40 },
    ],
  };
}

/** One card's way out of the deck, ms. */
export const DRAWN_MS = 440;
const DEALT_MS = 900;
const APART_MOST = 115;
/** When the nth card of a dealt hand leaves the deck, ms: however many they are, all of them lie there after nine tenths of a second at the latest. */
export const leavesDeck = (nth: number, of: number): number => nth * Math.min(APART_MOST, (DEALT_MS - DRAWN_MS) / Math.max(1, of - 1));

/** So long a first hand stands in the middle (`GameModule.looksAtHand`), and so long it takes from there to its place, ms. */
export const LOOKED_MS = 1100, HOME_MS = 380;
/** Where a thing stands: how far its middle is from its place, and how large. */
export interface Stands { x: number; y: number; grown: number }
const LARGEST = 1.7, SPACED = 1.09;
/** The middles and the size of `n` cards laid out in the middle of `room`: in one row, or in two where that makes them clearly larger. */
export function laidOut(n: number, card: { width: number; height: number }, room: { left: number; top: number; width: number; height: number }): Stands[] {
  const [one, two] = [1, 2].map((rows) => {
    const row = Math.ceil(n / rows);
    return { row, rows, grown: Math.min(LARGEST, room.width / (row * SPACED * card.width), room.height / (rows * SPACED * card.height)) };
  });
  const { row, rows, grown } = two.grown > one.grown * 1.15 ? two : one, wide = card.width * grown * SPACED, high = card.height * grown * SPACED;
  return Array.from({ length: n }, (_, i) => {
    const at = Math.floor(i / row), many = Math.min(row, n - at * row);
    return { x: room.left + room.width / 2 + (i - at * row - (many - 1) / 2) * wide, y: room.top + room.height / 2 + (at - (rows - 1) / 2) * high, grown };
  });
}

const PARTS = 12;
/** Drawn: out of the deck in a bow, its back first, and halfway it turns over. `back` is seen for the first half of the time, `face` after it.
 * `open`: it lay there face up already, and there is nothing to turn over. `rest`: where it comes to stand, if that is not its place. */
export function drawn(x: number, y: number, grown: number, open = false, rest: Stands = { x: 0, y: 0, grown: 1 }): { face: Keyframe[]; back: Keyframe[]; ms: number } {
  const bow = 70 * Math.min(1, Math.hypot(x - rest.x, y - rest.y) / 500);
  const at = (i: number, turn: number, offset: number): Keyframe => {
    const t = i / PARTS, left = (1 - t) ** 2.2;
    return { translate: `${rest.x + (x - rest.x) * left}px ${rest.y + (y - rest.y) * left - bow * Math.sin(Math.PI * t)}px`, scale: String(rest.grown + (grown - rest.grown) * left), rotate: `0 1 0 ${turn}deg`, offset, zIndex: 40 };
  };
  if (open) return { ms: DRAWN_MS, back: [], face: Array.from({ length: PARTS + 1 }, (_, i) => at(i, 0, i / PARTS)) };
  const half = PARTS / 2, steps = Array.from({ length: half + 1 }, (_, i) => i);
  return {
    ms: DRAWN_MS,
    back: steps.map((i) => at(i, (i / half) * 90, i / half)),
    face: [{ ...at(half, -90, 0), opacity: 0, easing: 'step-end' }, ...steps.map((i) => ({ ...at(half + i, (i / half) * 90 - 90, 0.5 + i / PARTS), opacity: 1 }))],
  };
}

/** Where a hand's cards make room beside the one that is up: px to the side for a card `i`, `up` being the raised one. */
export function makesRoom(i: number, up: number, card: number): number {
  const far = i - up;
  return up < 0 || far === 0 ? 0 : Math.sign(far) * card * (0.14 / Math.abs(far) ** 1.2);
}
