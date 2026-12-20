import type { Build, Kit } from './kit.ts';
import { coat, cream, ink, navy, pool, slate, steel, white } from './kit.ts';

// Act 1's own things (content/act1/things.ts) in the 3D cast (beast cast-3d, 2026-12-20), each a figure of its own, built
// by Codex from the art tables' words (art/tables.ts) in the kit's shapes and palette (kit.ts), by kind: the key behind
// `enemy/` and `beast_`.

// Cool colours that belong to these three Act 1 things, kept separate from the Beast's pink.
const chairGreen = coat(0x356b5d, .16, .08);
const chairGreenDark = coat(0x244f48, .2, .04);
const shoeSage = coat(0x92b89e, .05, .08);
const shoeLilac = coat(0xc7b8db, .04, .1);
const shoeBlue = coat(0x627fa1, .1, .06);
const shoeTeal = coat(0x2d9d98, .08, .12);
const shoePaleBlue = coat(0x9ccbe2, .04, .1);
const shoeCream = coat(0xf3e7c4, .02, .1);
const plaster = coat(0xb2cfb1, .02, .1);
const plasterShade = coat(0x86b59e, .03, .07);
const plasterFlake = coat(0xd0dfbf, .02, .1);
const plasterInside = coat(0x617b7b, .04, .03);
const gilt = coat(0xf2d675, .25, .18);
const giltShade = coat(0xd4b24f, .18, .08);
const oldSkin = coat(0x71818c, .08, .03);
const twinGrey = coat(0x91a6af, .1, .04);
const twinLight = coat(0xa8bbc0, .07, .06);
const twinDark = coat(0x617783, .16, .03);
const ash = coat(0xb8c1c4, .05, .04);
const ashDark = coat(0x82969c, .08, .03);
const verdigris = coat(0x5da89c, .08, .07);

const { sin, cos, PI } = Math;

/** The Third Chair — a tall green vinyl swivel chair with a scowling padded back, stiff armrests and five castors.
 * Idle rocks and swivels; attack turns and charges toward -x; hit spins back and tips away. */
const thirdChair: Build = kit => {
  kit.turn(.56);

  // The five-spoked base is intentionally broad and low so it cannot read as the first, slate office chair.
  for (let index = 0; index < 5; index++) {
    const angle = index * PI * .4;
    const left = 31 * sin(angle), depth = 31 * cos(angle);
    kit.body.cord(navy, 3.4, [0, -35, 0], [left * .62, -37, depth * .62], [left, -41, depth]);
    kit.body.ball(ink, left, -44, depth, 5.7);
    kit.body.ball(steel, left, -44, depth + 4, 3.1, 3.1, 1.9);
  }
  kit.body.cord(steel, 5.5, [0, -36, 0], [0, -12, 0]);
  kit.body.cord(navy, 7, [0, -36, 0], [0, -26, 0]);
  kit.body.ball(steel, 0, -34, 0, 8, 3.5, 8);

  const seat = kit.joint(kit.body, 0, -13, 0);
  seat.box(chairGreenDark, 0, -3, 0, 49, 8, 44);
  seat.box(chairGreen, 0, 2, 0, 51, 12, 47);
  seat.ball(chairGreen, 0, 7, 2, 26, 5.5, 24);
  seat.box(cream, -23, 5, 22, 1.5, 9, 1.3);
  seat.box(cream, 23, 5, 22, 1.5, 9, 1.3);
  seat.box(cream, 0, 8, 22, 46, 1.5, 1.3);
  for (const left of [-14, 0, 14]) seat.ball(cream, left, 4, 24, 1.7, 2.1, 1.2);

  const back = kit.joint(seat, 0, 7, -15);
  back.box(chairGreenDark, 0, 26, 0, 54, 54, 16);
  back.box(chairGreen, 0, 26, 6, 49, 50, 17);
  back.box(cream, -24, 26, 15, 1.5, 45, 1.1);
  back.box(cream, 24, 26, 15, 1.5, 45, 1.1);
  for (const left of [-15, 0, 15]) for (const up of [20, 34]) back.ball(cream, left, up, 15.5, 1.7, 2.2, 1.2);
  // A separate padded brow folds over the seat, so the chair's anger survives the small fight silhouette.
  const brow = kit.joint(back, 0, 51, 0);
  brow.box(chairGreenDark, 0, 0, 0, 55, 18, 16);
  brow.box(chairGreen, 0, 0, 6, 50, 15, 17);
  brow.box(cream, 0, 7, 15, 48, 1.5, 1.1);
  // The low centre of this seam makes the top read as a frown without giving the chair a face.
  brow.cord(cream, 1.05, [-21, 3, 15], [0, -.5, 15], [21, 3, 15]);
  for (const left of [-15, 0, 15]) brow.ball(cream, left, -1, 15.5, 1.7, 2.2, 1.2);

  const arms = [-1, 1].map(side => {
    const arm = kit.joint(seat, side * 23, 10, 2);
    arm.cord(chairGreenDark, 4.8, [0, 0, 0], [side * 7, 7, 0], [side * 13, 10, 0]);
    arm.box(chairGreen, side * 15, 12, 0, 17, 8, 13);
    arm.box(cream, side * 15, 16.2, 6, 15, 1.1, 1.2);
    arm.ball(cream, side * 22, 12, 0, 2.3, 3.1, 2.2);
    return arm;
  });

  kit.move((time, attack, hit) => {
    const rock = sin(time * 2.1) * .12;
    seat.rotation.y = sin(time * 2.3) * .24 + attack * 1.62 - hit * 1.08;
    seat.rotation.z = rock + attack * .28 - hit * .4;
    seat.position.x = -3.5 * attack + 2.5 * hit;
    seat.position.y = -13 + sin(time * 3) * .7 + attack * 2.8 - hit * 1.4;
    seat.rotation.x = attack * .08;
    back.rotation.z = .06 + attack * .18 - hit * .22;
    back.rotation.y = sin(time * 2.3) * .04 + attack * .12;
    brow.rotation.z = .2 + attack * .17 - hit * .2;
    for (const [index, arm] of arms.entries()) {
      const side = index === 0 ? -1 : 1;
      arm.rotation.z = side * (.04 * sin(time * 2.1 + index) + attack * .08 + hit * .2);
      arm.rotation.y = attack * .14;
    }
  });
};

type ShoeStyle = 'brogue' | 'slipper' | 'trainer' | 'boot' | 'heel' | 'sandal' | 'loafer' | 'canvas';

/** Shapes one empty left shoe. The front of every shoe points toward -x, while the style changes its upper and sole. */
function shapeShoe(shoe: ReturnType<Kit['joint']>, style: ShoeStyle, color: number) {
  // A broad sole, a rounded toe at -x and a raised heel at +x keep each one legible as footwear.
  shoe.box(navy, 0, 0, 0, 27, 3.6, 12);
  shoe.ball(color, -7, 5, 0, 14, 6.5, 10);
  shoe.box(color, 7, 6.5, 0, 8, 10, 10);
  shoe.ball(ink, 2, 9, 6, 3.8, 1.8, 2.6);
  switch (style) {
    case 'brogue':
      shoe.box(color, -4, 6, 0, 16, 7, 10, -.02);
      shoe.box(color, 7, 8, 0, 8, 12, 10);
      shoe.box(cream, -1, 9.2, 6.2, 12, 1.1, 1.1, -.08);
      for (const left of [-6, -2, 2]) shoe.ball(steel, left, 10.3, 6.7, .7);
      break;
    case 'slipper':
      shoe.ball(color, -8, 5.4, 0, 16, 6.8, 10);
      shoe.box(color, 7, 5, 0, 7, 7, 10);
      shoe.box(cream, -10, 6.3, 6, 8, 1.1, 1);
      break;
    case 'trainer':
      shoe.box(white, -1, 2.2, 6.2, 26, 3, 1.4);
      shoe.box(color, -3, 6, 0, 17, 8, 10, -.06);
      shoe.box(color, 7, 8, 0, 8, 12, 10);
      shoe.cord(white, .7, [-9, 9, 6.4], [-3, 11, 7], [4, 9, 6.6]);
      shoe.cord(white, .7, [-7, 11, 6.5], [-1, 13, 7], [5, 11, 6.6]);
      shoe.ball(pool, 8, 12, 6.2, 2.1, 2.7, 1.2);
      break;
    case 'boot':
      shoe.box(color, -3, 6, 0, 14, 8, 10);
      shoe.ball(color, -8, 5.2, 0, 15, 6.6, 10);
      shoe.box(color, 7, 17, 0, 11, 31, 11);
      shoe.box(plasterShade, 7, 32.7, 6, 9, 1.3, 1.2);
      shoe.box(cream, 7, 25, 6, 9, 1.1, 1.1);
      break;
    case 'heel':
      // The pointed toe is tipped up, with a narrow spike heel at the rear.
      shoe.box(color, -7, 6, 0, 17, 5.5, 8, -.24);
      shoe.box(color, 5, 8, 0, 8, 7, 8, -.08);
      shoe.box(color, 9, -1.5, 0, 2.4, 12, 2.6, .12);
      shoe.ball(cream, -10, 10, 5, 1.1, 1.3, .7);
      break;
    case 'sandal':
      shoe.box(color, 0, 0, 0, 28, 3.2, 10);
      shoe.cord(white, 1.1, [-11, 5, 5], [-4, 11, 6], [3, 5, 5]);
      shoe.cord(white, .9, [-5, 5, 5], [3, 10, 5], [11, 5, 5]);
      shoe.cord(white, .75, [-4, 5, 5], [-1, 12, 5], [3, 5, 5]);
      break;
    case 'loafer':
      shoe.ball(color, -7, 5.2, 0, 15, 6.5, 10);
      shoe.box(color, 7, 7, 0, 8, 11, 10);
      shoe.box(cream, -1, 9, 6.2, 10, 1.1, 1.1);
      break;
    case 'canvas':
      shoe.box(white, -4, 5.6, 0, 15, 7, 10);
      shoe.box(color, 7, 8, 0, 8, 12, 10);
      shoe.cord(steel, .75, [-9, 9, 6], [-2, 11, 6], [5, 9, 6]);
      break;
  }
}

/** Left Shoes — a compact mound of eight empty left shoes, each with its own sole, toe, heel and open top.
 * Idle hops fall out of step; attack kicks toward -x and one boot stamps; hit scatters the shoes up and tumbling. */
const shoes: Build = kit => {
  kit.turn(.16);
  const styles: readonly ShoeStyle[] = ['brogue', 'slipper', 'trainer', 'boot', 'heel', 'sandal', 'loafer', 'canvas'];
  const colours: readonly number[] = [slate, shoeCream, shoeTeal, shoeSage, shoeLilac, shoePaleBlue, navy, cream];
  const positions: readonly [number, number, number][] = [
    [-23, -30, -4], [-11, -31, 4], [0, -20, 13], [4, -17, -8],
    [-7, -12, 16], [13, -18, 11], [21, -30, 2], [-17, -18, 9],
  ];
  positions.forEach(([left, up, depth], index) => {
    const shoe = kit.joint(kit.body, left, up, depth);
    shapeShoe(shoe, styles[index]!, colours[index]!);
    kit.move((time, attack, hit) => {
      const hop = Math.max(0, sin(time * 5.1 + index * 1.87));
      const raised = index === 2 || index === 4 || index === 7 ? 5 : 0;
      const stamp = index === 3 ? attack * 10 : 0;
      shoe.position.x = left - attack * (6 + index % 3 * 1.2) + hit * (index % 2 ? 3 : -2.5);
      shoe.position.y = up + hop * 4.5 + raised + attack * (index === 3 ? -3 : 4) + hit * (19 + index % 3 * 2) - stamp;
      shoe.position.z = depth + sin(time * 3.4 + index) * .8;
      shoe.rotation.z = .05 * sin(time * 4 + index) + attack * (index % 2 ? .25 : -.16) + hit * (index % 2 ? .5 : -.42);
      shoe.rotation.y = .04 * cos(time * 3 + index) + attack * .08 + hit * (index % 2 ? -.35 : .3);
      shoe.rotation.x = hit * (index % 2 ? .6 : -.52);
    });
  });
};

/** The Thing in the Wall — a pale green slab with crumbly edges, a cream skirting strip, pushing knuckles and cracks.
 * Idle taps in a slow rhythm; attack punches the knuckles out and leans toward -x; hit shudders and flattens them. */
const tapper: Build = kit => {
  kit.turn(.08);
  const slab = kit.joint(kit.body, 0, 0, 0);
  slab.box(plasterShade, 0, 0, 0, 62, 96, 11);
  slab.box(plaster, 0, 1, 6, 58, 92, 10);
  // Broken pieces interrupt the otherwise square wall cut-out without making it a creature's outline.
  slab.ball(plaster, -31, 35, 0, 3.4, 6, 5.8);
  slab.ball(plasterShade, 30, 23, -1, 3.1, 7, 5.2);
  slab.ball(plasterFlake, -30, -25, 1, 4, 5, 5.2);
  slab.box(plasterFlake, 28, -39, 1, 7, 4, 5);
  slab.box(cream, 0, -43.5, 7, 60, 6, 4);
  slab.box(plasterFlake, -22, -38.5, 8, 10, 2, 1.1, -.08);
  slab.box(plasterFlake, 20, 27, 8, 7, 2.2, 1.1, .18);
  // A shallow dome of plaster is pushed up around the knuckles, with the darker wall showing at its torn edge.
  slab.ball(plasterShade, 0, 10, 6.5, 25, 16, 3.2);
  slab.ball(plasterInside, -13, 10, 8.2, 7.5, 8.5, 1.8);
  slab.ball(plasterInside, -4, 14, 8.2, 8.5, 9.5, 1.8);
  slab.ball(plasterInside, 5, 14, 8.2, 9, 10, 1.8);
  slab.ball(plasterInside, 14, 9, 8.2, 7.5, 8, 1.8);
  slab.ball(plasterInside, 16, 1, 8.2, 5.2, 5.5, 1.7);

  const cracks = kit.joint(slab, 0, 0, 0);
  const crack = (points: [number, number, number][]) => cracks.cord(ink, .62, ...points);
  // Jagged branches of different lengths keep the marks from reading as a spider's even legs.
  crack([[-13, 10, 8.7], [-20, 15, 8.8], [-19, 23, 8.7], [-28, 27, 8.6]]);
  crack([[-20, 23, 8.7], [-16, 30, 8.8], [-22, 37, 8.7]]);
  crack([[-4, 14, 8.7], [-9, 21, 8.8], [-5, 28, 8.7], [-12, 34, 8.6]]);
  crack([[-5, 28, 8.7], [2, 31, 8.8], [4, 39, 8.7]]);
  crack([[5, 14, 8.7], [11, 20, 8.8], [8, 27, 8.7], [17, 31, 8.6]]);
  crack([[11, 20, 8.8], [18, 17, 8.8], [25, 20, 8.7]]);
  crack([[14, 9, 8.7], [22, 13, 8.8], [24, 6, 8.7], [31, 3, 8.6]]);
  crack([[16, 2, 8.7], [21, -5, 8.8], [28, -8, 8.7]]);
  for (const [left, up, tilt] of [[-25, 8, -.31], [26, 12, .28], [-18, -18, .18], [25, -2, -.2], [-8, 36, -.18]] as const) {
    cracks.box(plasterFlake, left, up, 9, 5, 2.4, 1, tilt);
  }

  const knuckles = kit.joint(slab, 0, 0, 0);
  // Four knuckles rise in a gentle arc. The middle two are larger, and a fifth small bump sits low at the thumb side.
  for (const [left, up, width, height] of [[-13, 10, 5.8, 7], [-4, 14, 7.2, 9], [5, 14, 7.6, 9.5], [14, 10, 5.8, 7.2], [17, 2, 4.2, 5]] as const) {
    knuckles.ball(plasterShade, left, up, 9.5, width, height, 5.8);
    knuckles.ball(plaster, left, up + 1.2, 11.6, width * .68, height * .75, 2.4);
  }

  kit.move((time, attack, hit) => {
    const tap = Math.max(0, sin(time * 2.55)) + .42 * Math.max(0, sin(time * 5.1 + .9));
    slab.scale.y = 1 + .012 * sin(time * 1.25) - .02 * hit;
    slab.position.x = sin(time * 14) * .7 * hit - 4.5 * attack;
    slab.rotation.z = .015 * sin(time * 1.3) + .14 * attack - .08 * hit;
    cracks.position.z = 6 + attack * 1.5;
    cracks.scale.x = 1 + attack * .52;
    knuckles.position.z = 7 + tap * 2.2 + attack * 12 - hit * 4;
    knuckles.scale.x = 1 + attack * .1;
    knuckles.scale.y = (1 + attack * .08) * (1 - .9 * hit);
    knuckles.scale.z = 1 + attack * .2;
  });
};

/** The Thing in Gold — a hunched child-size gilt thing with a round head, dark eyes and long fingers by its face.
 * Idle trembles and peeks; attack reaches toward -x on tiptoe; hit curls up with its shoulders to its ears. */
const gold: Build = kit => {
  kit.turn(.1);
  const legs: readonly [number, number][] = [[-7, -1], [7, 1]];
  for (const [side, depth] of legs) {
    kit.body.cord(oldSkin, 3.2, [side, -27, depth], [side * 1.35, -36, depth + 1], [side * .7, -43, depth + 2]);
    kit.body.ball(giltShade, side * .7, -44, depth + 3, 4.4, 3.8, 4.5);
    kit.body.ball(oldSkin, side * .8, -43, depth + 5, 2.2, 1.8, 1.4);
  }

  const torso = kit.joint(kit.body, 0, -15, 0);
  torso.ball(giltShade, 0, -1, 0, 17, 17, 13);
  torso.ball(gilt, -4, 4, 6, 16, 15, 12);
  torso.cord(gilt, 4.2, [-7, -8, 8], [-10, 0, 8], [-8, 9, 8]);
  torso.cord(giltShade, 4.4, [7, -8, 8], [10, 0, 8], [7, 9, 8]);
  torso.ball(oldSkin, 8, -4, 12, 4.2, 5.8, 1.8);
  torso.box(oldSkin, -8, 5, 12, 4, 5, 1.4, -.18);
  torso.box(oldSkin, 4, -8, 11, 4, 4, 1.4, .22);

  const head = kit.joint(torso, -1, 24, 5);
  head.ball(giltShade, 0, 0, 0, 23, 22, 15);
  head.ball(gilt, -2, 1, 5, 21, 20, 14);
  head.ball(oldSkin, 9, 6, 16, 4.3, 5.2, 1.6);
  head.box(oldSkin, -8, -3, 14, 4.5, 5.5, 1.5, -.18);
  kit.eyes(head, 2, 18, 6, 4.8);
  const face = kit.joint(head, 0, 0, 0);
  for (const side of [-1, 1]) {
    face.ball(navy, side * 6, 2, 20, 4.4, 5, 1.6);
    face.ball(white, side * 5.2, 3.5, 21.3, 1.05, 1.25, .45);
  }
  face.cord(ink, .75, [-5, -7, 21], [0, -5.7, 21], [5, -7, 21]);

  const flakes = kit.joint(torso, 0, 0, 0);
  flakes.ball(gilt, -12, 7, 8, 2.2, 3.5, 1.2);
  flakes.ball(giltShade, 11, -2, 8, 2.3, 3.2, 1.2);
  flakes.box(gilt, -8, -10, 8, 3, 1.5, 1, -.32);
  flakes.box(gilt, 8, 9, 8, 3, 1.5, 1, .25);

  const arms = [-1, 1].map(side => {
    const arm = kit.joint(torso, side * 11, 7, 10);
    arm.cord(giltShade, 2.5, [0, 0, 0], [side * 2, 8, 2], [side, 15, 3]);
    arm.cord(gilt, 1.8, [0, 0, 8], [side * 2, 8, 9], [side, 16, 10]);
    const palm = kit.hand(arm, [side * 5, 16, 11], .48, gilt, -side, 5);
    palm.rotation.z = -side * .8;
    return { arm, palm, side };
  });

  kit.move((time, attack, hit) => {
    const tremble = sin(time * 9) * .045;
    kit.body.position.y = attack * 3 - hit * 1.5;
    torso.position.y = -15 + sin(time * 2.2) * .8 - hit * 1.5;
    torso.rotation.z = .09 * sin(time * 1.8) + .04 + attack * .08 + hit * .24;
    head.position.x = -1 + sin(time * 1.55) * 1.4 - attack * 2.5;
    head.position.y = 24 + sin(time * 2.1) * .8 - hit * 5;
    head.rotation.z = tremble + .07 * sin(time * 1.3) + hit * .24;
    face.scale.y = 1 - .9 * hit;
    face.position.z = attack * 1.2;
    flakes.position.x = sin(time * 2.4) * .6;
    flakes.position.y = sin(time * 3.7) * 1.1 + attack * 2;
    flakes.rotation.z = .08 * sin(time * 4.1);
    for (const { arm, palm, side } of arms) {
      arm.position.x = side * 11 - attack * 11 + hit * side * 2;
      arm.position.y = 8 + attack * 4 - hit * 5;
      arm.rotation.z = side * (.12 + .04 * sin(time * 2 + side)) - attack * .12 + hit * side * .35;
      palm.rotation.z = -side * .8 + attack * (side < 0 ? -.18 : .12) + hit * side * .2;
      palm.rotation.x = attack * .9 + hit * .7;
    }
  });
};

/** The Same Thing — a tall thin blank-faced grey figure standing inside an open steel cell-door frame.
 * Idle sways in its doorway; attack leans far out and reaches; hit pulls back as the upright frame shudders. */
const twin: Build = kit => {
  kit.turn(.22);
  const frame = kit.joint(kit.body, 0, 0, 0);
  frame.box(navy, -26, 4, 0, 7, 100, 8);
  frame.box(navy, 26, 4, 0, 7, 100, 8);
  frame.box(slate, 0, 51, 0, 59, 8, 9);
  frame.box(steel, 0, 48, 5, 51, 2, 2);
  frame.box(navy, 0, -45, 0, 58, 5, 9);
  for (const left of [-26, 26]) {
    for (const up of [-35, -10, 15, 40]) frame.ball(steel, left, up, 5, 1.8, 2.1, 1.4);
  }
  const door = kit.joint(frame, 27, 4, -8);
  door.box(navy, 1, 0, 0, 45, 94, 5);
  door.box(slate, -1, 0, 3, 39, 88, 4);
  door.box(steel, -20, 0, 5, 2, 84, 1.5);

  const figure = kit.joint(kit.body, 0, -1, 4);
  figure.box(twinDark, 0, -5, 0, 18, 39, 12);
  figure.box(twinGrey, 0, -4, 5, 14, 36, 11);
  figure.cord(twinGrey, 3.2, [-5, -22, 0], [-6, -35, 1], [-7, -45, 2]);
  figure.cord(twinGrey, 3.2, [5, -22, 0], [6, -35, 1], [7, -45, 2]);
  const head = kit.joint(figure, -1, 27, 2);
  head.ball(twinGrey, 0, 0, 0, 16, 22, 12);
  head.ball(twinLight, 0, 1, 5, 14, 19, 10);

  const arms = [-1, 1].map(side => {
    const arm = kit.joint(figure, side * 7, 14, 2);
    arm.cord(twinGrey, 2.4, [0, 0, 0], [side * .8, -21, 1], [side * 1.2, -37, 2]);
    const palm = kit.hand(arm, [side * 1.2, -40, 3], .5, twinGrey, side, 5);
    palm.rotation.z = PI;
    return { arm, palm, side };
  });

  kit.move((time, attack, hit) => {
    const sway = .045 * sin(time * 1.45);
    frame.rotation.z = .015 * sin(time * 2.4) + hit * sin(time * 24) * .045;
    door.rotation.y = .58;
    figure.position.x = sway * 2 - attack * 5 + hit * 4;
    figure.position.y = hit * 2;
    figure.rotation.z = -.025 + sway + attack * .34 - hit * .2;
    figure.rotation.y = attack * .08;
    head.rotation.z = .04 * sin(time * 1.2) + attack * .1 - hit * .14;
    for (const { arm, palm, side } of arms) {
      const reaching = side < 0 ? 9 : 3;
      arm.position.x = side * 7 - attack * reaching + hit * (-side * 2);
      arm.position.y = 14 + attack * (side < 0 ? 4 : 1) + hit * 3;
      arm.rotation.z = side * .025 + (side < 0 ? -.06 : -.015) * attack + hit * side * .24;
      palm.rotation.z = PI + side * .08 - attack * (side < 0 ? .25 : .05) + hit * side * .2;
      palm.rotation.x = attack * (side < 0 ? .8 : .3) + hit * .5;
    }
  });
};

/** The Thing in the Old Wing — a bent ash-grey tree-shape with a small-eyed head and seven root-fingered arms.
 * Idle arms sway like branches and the head turns; attack fans the arms toward -x; hit draws them round the trunk. */
const oldWing: Build = kit => {
  kit.turn(.18);
  const trunk = kit.joint(kit.body, 0, -2, 0);
  // A narrow curved trunk carries its weight at the shoulders, with no round belly or bottom lump.
  trunk.cord(ashDark, 7.4, [1, -42, 0], [4, -15, 0], [1, 19, 1], [-12, 49, 3]);
  trunk.cord(ash, 5.8, [1, -39, 5], [3, -14, 5], [0, 18, 6], [-11, 46, 7]);
  trunk.ball(ash, -4, 20, 2, 19, 17, 10);
  trunk.ball(ashDark, -12, 30, 3, 10, 17, 9);
  trunk.cord(verdigris, .72, [-7, -22, 9], [-2, -7, 9], [-5, 8, 9], [-11, 19, 9]);
  trunk.cord(verdigris, .65, [4, -10, 8], [1, 2, 9], [5, 14, 9], [1, 28, 9]);
  trunk.cord(verdigris, .62, [-1, 25, 9], [-9, 31, 9], [-13, 39, 8.5]);

  const head = kit.joint(trunk, -13, 50, 5);
  head.ball(ash, 0, 0, 0, 10, 12, 9);
  kit.eyes(head, 1, 10, 3, .8);
  const eyeDots = kit.joint(head, 0, 0, 0);
  for (const side of [-1, 1]) eyeDots.ball(ink, side * 2.5, 1, 14, 1.5, 1.7, .7);

  for (const side of [-1, 1]) {
    kit.body.cord(ashDark, 2.7, [side * 3, -38, -1], [side * 5, -45, 0]);
    kit.body.ball(ash, side * 5, -46, 1, 4.2, 3.2, 4);
  }

  const shoulderData: readonly [number, number, number, number][] = [
    [-12, 22, -4, -18], [-8, 24, 2, -13], [-4, 25, 8, -8], [0, 26, 14, -3],
    [4, 25, 8, 6], [8, 24, 2, 12], [12, 22, -4, 18],
  ];
  const arms = shoulderData.map(([shoulderX, shoulderY, depth, reach], index) => {
    const arm = kit.joint(trunk, shoulderX, shoulderY, depth);
    const bend = index % 2 ? -2 : 2;
    arm.cord(ashDark, 2.35, [0, 0, 0], [bend, -18, 0], [reach * .55, -34, 1], [reach, -45, 2]);
    arm.cord(verdigris, .45, [bend, -11, 3], [reach * .42, -26, 4], [reach * .72, -38, 4]);
    arm.ball(ash, reach, -45, 3, 3.4, 4.2, 3);
    for (const finger of [-1, 0, 1]) {
      const start = reach + finger * 1.4;
      arm.cord(verdigris, .52, [start, -45, 4], [start + finger * 1.3, -49, 4], [start + finger * 1.8, -52, 4]);
    }
    return { arm, shoulderX, shoulderY, index };
  });

  kit.move((time, attack, hit) => {
    trunk.rotation.z = .035 * sin(time * 1.2) + .16 * attack - .12 * hit;
    trunk.rotation.y = .06 * sin(time * 1.1);
    trunk.scale.y = 1 + .05 * attack - .08 * hit;
    head.position.x = -13 - attack * 5;
    head.position.y = 50 - hit * 5;
    head.rotation.z = .08 * sin(time * 1.4) + .1 * attack + .22 * hit;
    head.rotation.y = .16 * sin(time * 1.25);
    eyeDots.scale.y = 1 - .9 * hit;
    for (const { arm, shoulderX, shoulderY, index } of arms) {
      const sway = .06 * sin(time * 1.25 + index * .9);
      arm.position.x = shoulderX * (1 - .45 * hit) - attack * (2 + index * .9);
      arm.position.y = shoulderY + attack * (index % 2 ? 10 : 13) + hit * 3;
      arm.rotation.z = sway - attack * (.1 + index * .035) - Math.sign(shoulderX || 1) * .34 * hit;
      arm.rotation.x = .04 * cos(time * 1.7 + index) + attack * .12;
      arm.scale.y = 1 - .24 * hit;
    }
  });
};

export const ACT_ONE_FIGURES: Readonly<Record<string, Build>> = {
  third_chair: thirdChair,
  shoes,
  tapper,
  gold,
  twin,
  old_wing: oldWing,
};
