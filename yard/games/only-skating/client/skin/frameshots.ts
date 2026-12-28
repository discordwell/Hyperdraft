import { C, type Kit, type PartShot } from './partkit.ts';

/**
 * What the frame round the game is made of (docs/yard/only-skating/frame.md), each cut out and laid under live words and
 * cards: her board turned over, on the reward's wall and on a run's last page; the wall, and the bolt a part hangs from on
 * it. Drawn by `render/parts.ts`, as wide as the owner's page has them.
 */

type XY = readonly [number, number];

/* A deck's outline is the same capsule used by Kit.deck, with straight sides
   and a round nose and tail. */
function capsule(long: number, wide: number, inset = 0): XY[] {
  const l = long / 2 - inset;
  const r = Math.max(.01, wide / 2 - inset);
  const side = Math.max(0, l - r);
  const pts: XY[] = [];
  for (let i = 0; i <= 28; i++) {
    const a = Math.PI / 2 + Math.PI * i / 28;
    pts.push([-side + r * Math.cos(a), r * Math.sin(a)]);
  }
  for (let i = 0; i <= 28; i++) {
    const a = -Math.PI / 2 + Math.PI * i / 28;
    pts.push([side + r * Math.cos(a), r * Math.sin(a)]);
  }
  return pts;
}

function reverse(points: readonly XY[]): XY[] { return [...points].reverse(); }

function deckRim(k: Kit, colour: number, long: number, wide: number, outer: number, inner: number, z: number): void {
  k.cut(colour, capsule(long, wide, outer), .018, { at: [0, 0, z] }, [reverse(capsule(long, wide, inner))], .004);
}

const BOARD_LONG = 3;
const BOARD_WIDE = BOARD_LONG / 6.3;

function boardTruck(k: Kit, x: number): void {
  const s = BOARD_WIDE / .92;
  const out = BOARD_WIDE * .47;
  // Baseplate, its four old bolts, the hanger and the axle.
  k.box(C.dark, .4 * s, .46 * s, .14, { at: [x, 0, .14] });
  for (const dx of [-.13 * s, .13 * s]) for (const y of [-.16 * s, .16 * s]) {
    k.ball(C.steel, .035 * s, { at: [x + dx, y, .235] });
  }
  k.box(C.steel, .2 * s, .5 * s, .2, { at: [x, 0, .32] });
  k.rod(C.steel, [x, -out - .09 * s, .38], [x, out + .09 * s, .38], .06 * s);
  for (const y of [-out, out]) {
    // The axle points across the board, so these wheels show over both long edges.
    k.rod(C.cream, [x, y - .1 * s, .38], [x, y + .1 * s, .38], .2 * s);
    k.rod(C.dark, [x, y - .115 * s, .38], [x, y + .115 * s, .38], .08 * s);
  }
}

const BOARD: PartShot = {
  from: [0, 0],
  build(k) {
    // The visible face is maple.  The very slightly wider rings expose the ply edge.
    k.cut(C.wood, capsule(BOARD_LONG, BOARD_WIDE), .05, { at: [0, 0, 0] }, [], .03);
    deckRim(k, C.ply, BOARD_LONG, BOARD_WIDE, 0, .010, .044);
    deckRim(k, C.green, BOARD_LONG, BOARD_WIDE, .010, .019, .050);
    deckRim(k, C.mud, BOARD_LONG, BOARD_WIDE, .019, .028, .056);

    // 16% and 84% from the nose.  The deck itself stays clear between them and at the right tail.
    boardTruck(k, -BOARD_LONG * .34);
    boardTruck(k, BOARD_LONG * .34);
  },
};

const WALL_W = 2.8;
/** The courses of the wall, from the top: how tall each is, in shares of its width, and where its stones meet. */
const COURSES: readonly (readonly [tall: number, joints: readonly number[]])[] = [[.168, [.34, .79]], [.175, [.14, .6]], [.22, [.42, .88]]];
const JOINT = .012;

const WALL: PartShot = {
  from: [0, 0],
  build(k) {
    const high = COURSES.reduce((n, [tall]) => n + tall * WALL_W, 0);
    k.box(C.black, WALL_W - .02, high - .02, .05, { at: [0, 0, -.06] });
    let top = high / 2;
    COURSES.forEach(([share, joints], row) => {
      const tall = share * WALL_W, ends = [0, ...joints, 1];
      for (let i = 1; i < ends.length; i++) {
        const a = (ends[i - 1]! - .5) * WALL_W, b = (ends[i]! - .5) * WALL_W;
        k.box(C.stone, b - a - JOINT, tall - JOINT, .08, { at: [(a + b) / 2, top - tall / 2, ((row * 2 + i) % 3) * .006] });
      }
      top -= tall;
    });
  },
};

const BOLT: PartShot = {
  from: [0, 0],
  build(k) {
    k.rod(C.dark, [0, 0, 0], [0, 0, .03], .5, .5, 28);
    k.ring(C.steel, .44, .03, { at: [0, 0, .035] });
    k.rod(C.steel, [0, 0, .03], [0, 0, .2], .24, .22, 6);
  },
};

/** No Brakes seen from its side, all of it round its own middle, so that it can turn: flat where it was slid on, and what was printed on it rubbed to a few lines. */
const WHEEL: PartShot = {
  from: [0, 0],
  frame: [2.08, 2.08],
  build(k) {
    const flat = Array.from({ length: 90 }, (_, i): XY => {
      const deg = i * 4, off = Math.abs(deg - 292), r = off <= 24 ? Math.min(.97, .9 / Math.cos(off * Math.PI / 180)) : .97;
      return [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)];
    });
    k.cut(C.cream, flat, .7, { at: [0, 0, -.35] }, [], .04);
    for (const [r, from, arc] of [[.87, 20, 46], [.83, 128, 24], [.88, 196, 58]] as const) k.ring(C.stone, r, .007, { at: [0, 0, .042], turn: [0, 0, from] }, arc);
    for (const [r, from, arc] of [[.7, 34, 40], [.7, 92, 18], [.7, 206, 30]] as const) k.ring(C.steel, r, .03, { at: [0, 0, .024], turn: [0, 0, from] }, arc);
    k.rod(C.dark, [0, 0, 0], [0, 0, .07], .52, .5, 48);
    k.ring(C.steel, .47, .035, { at: [0, 0, .07] });
    for (let i = 0; i < 7; i++) k.ball(C.bright, .082, { at: [Math.cos(i * Math.PI * 2 / 7) * .335, Math.sin(i * Math.PI * 2 / 7) * .335, .08] });
    k.ring(C.steel, .225, .03, { at: [0, 0, .08] });
    k.rod(C.honed, [0, 0, .06], [0, 0, .24], .19, .18, 6);
    k.rod(C.dark, [0, 0, .24], [0, 0, .3], .085, .075, 20);
  },
};

export const FRAME_SHOTS: Readonly<Record<string, PartShot>> = { 'thing.her_board': BOARD, 'thing.wall': WALL, 'thing.bolt': BOLT, 'thing.wheel': WHEEL };
