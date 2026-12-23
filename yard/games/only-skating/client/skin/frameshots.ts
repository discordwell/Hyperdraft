import { C, type Kit, type PartShot } from './partkit.ts';

/**
 * What the frame round the game is made of (docs/yard/only-skating/frame.md), each cut out and laid under live words and
 * cards: her board turned over, on the reward's wall and in his glass; the wall, and the bolt a part hangs from on it; his
 * plinth of dark stone; his brass plate. Drawn by `render/parts.ts`, as wide as the owner's page has them.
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

const PLINTH_FACE_W = 2.8;
const PLINTH_FACE_H = PLINTH_FACE_W * 316 / 1300;
const PLINTH_CORNICE_W = PLINTH_FACE_W * 1348 / 1300;
const PLINTH_CORNICE_H = PLINTH_FACE_W * 28 / 1300;

const PLINTH: PartShot = {
  from: [0, 0],
  build(k) {
    const faceY = -PLINTH_FACE_H / 2;
    const corniceY = PLINTH_CORNICE_H / 2;
    k.box(C.slate, PLINTH_FACE_W, PLINTH_FACE_H, .18, { at: [0, faceY, 0] });
    k.box(C.dark, PLINTH_CORNICE_W, PLINTH_CORNICE_H, .22, { at: [0, corniceY, .015] });
    // A worn upper edge and a few chips at the outer ends keep the stone from looking new.
    k.box(C.stone, PLINTH_FACE_W * .97, .012, .025, { at: [0, -.012, .105] });
    for (const [x, y, w] of [
      [-PLINTH_CORNICE_W / 2 + .08, .026, .09],
      [PLINTH_CORNICE_W / 2 - .12, .018, .07],
      [-PLINTH_FACE_W / 2 + .06, -.48, .06],
      [PLINTH_FACE_W / 2 - .05, -.60, .05],
    ] as const) k.box(C.stone, w, .018, .035, { at: [x, y, .11] });
  },
};

function plateOutline(w: number, h: number, r: number): XY[] {
  const pts: XY[] = [];
  for (const [cx, cy, start] of [
    [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90],
    [-w / 2 + r, -h / 2 + r, 180], [w / 2 - r, -h / 2 + r, 270],
  ] as const) for (let i = 0; i <= 6; i++) {
    const a = (start + i * 90 / 6) * Math.PI / 180;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

const PLATE_W = 2.8;
const PLATE_H = PLATE_W * 206 / 700;

const PLATE: PartShot = {
  from: [0, 0],
  build(k) {
    k.cut(C.brass, plateOutline(PLATE_W, PLATE_H, .07), .06, { at: [0, 0, .01] }, [], .012);
    k.cut(C.gold, plateOutline(PLATE_W, PLATE_H, .07), .022, { at: [0, 0, .065] }, [reverse(plateOutline(PLATE_W - .16, PLATE_H - .16, .055))], .006);
    // A level inner field leaves room for live type to be laid over it.
    k.box(C.brass, PLATE_W - .19, PLATE_H - .19, .018, { at: [0, 0, .055] });
    for (const x of [-PLATE_W / 2 + .16, PLATE_W / 2 - .16]) for (const y of [-PLATE_H / 2 + .14, PLATE_H / 2 - .14]) {
      k.rod(C.steel, [x, y, .085], [x, y, .135], .052, .052, 16);
      k.ring(C.dark, .056, .009, { at: [x, y, .138] });
    }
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

export const FRAME_SHOTS: Readonly<Record<string, PartShot>> = { 'thing.her_board': BOARD, 'thing.wall': WALL, 'thing.bolt': BOLT, 'thing.plinth': PLINTH, 'thing.brass_plate': PLATE };
