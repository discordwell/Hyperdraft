import type { Build, Kit } from './kit.ts';
import { coat, cream, ink, navy, pool, slate, steel, white } from './kit.ts';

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
const gilt = coat(0xd2bf83, .72, .08);
const giltShade = coat(0xb99f66, .56, .04);
const oldSkin = coat(0x71818c, .08, .03);
const twinGrey = coat(0x91a6af, .1, .04);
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

type ShoeStyle = 'brogue' | 'slipper' | 'trainer' | 'boot' | 'heel' | 'sandal' | 'loafer' | 'canvas' | 'work' | 'rain' | 'court' | 'mule';

/** Shapes one empty left shoe. The front of every shoe points toward -x, while the style changes its upper and sole. */
function shapeShoe(shoe: ReturnType<Kit['joint']>, style: ShoeStyle, color: number) {
  shoe.box(navy, 0, 0, 0, 25, 3.2, 11);
  shoe.ball(color, -5, 4.5, 0, 12, 5.5, 9);
  shoe.box(color, 5, 5, 0, 9, 8, 9);
  switch (style) {
    case 'brogue':
      shoe.box(cream, -1, 7.3, 5.1, 11, 1.1, 1.1, -.08);
      for (const left of [-6, -2, 2]) shoe.ball(steel, left, 8.5, 5.5, .7);
      break;
    case 'slipper':
      shoe.ball(color, -6, 5.5, 0, 13, 6.2, 9.5);
      shoe.box(cream, -9, 4.5, 5.5, 7, 1.1, 1);
      break;
    case 'trainer':
      shoe.box(white, -1, 1.9, 5.3, 23, 2, 1.2);
      shoe.box(white, 1, 7.1, 5, 13, 1.2, 1.1, -.18);
      shoe.ball(pool, 6, 8.2, 5, 2.1, 2.7, 1.2);
      break;
    case 'boot':
      shoe.box(color, 6, 11, 0, 10, 19, 10);
      shoe.ball(color, -3, 5.5, 0, 12, 7, 9);
      shoe.box(plasterShade, 6, 20.8, 5.2, 8, 1.2, 1.1);
      break;
    case 'heel':
      shoe.box(color, -3, 5.5, 0, 15, 6, 8);
      shoe.box(color, 6, 8, 0, 7, 7, 7);
      shoe.box(color, 8, -1.5, 0, 3, 7, 3, -.18);
      shoe.ball(cream, -4, 8.2, 5, 1.1, 1.3, .7);
      break;
    case 'sandal':
      shoe.ball(color, -6, 4, 0, 10, 3, 8);
      shoe.cord(white, 1.1, [-10, 5, 5], [-3, 10, 6], [5, 5, 5]);
      shoe.cord(white, .9, [-4, 4, 5], [3, 8, 5], [10, 4, 5]);
      break;
    case 'loafer':
      shoe.ball(color, -4, 5, 0, 13, 5.5, 9);
      shoe.box(cream, -2, 7.5, 5.1, 9, 1.1, 1.1);
      break;
    case 'canvas':
      shoe.box(white, -5, 5.3, 0, 13, 6.5, 9);
      shoe.box(color, 5, 7, 0, 8, 9, 9);
      shoe.cord(steel, .75, [-8, 8, 5], [-2, 10, 5], [4, 8, 5]);
      break;
    case 'work':
      shoe.ball(color, -4, 5.5, 0, 13, 6.5, 9.5);
      shoe.box(steel, -6, 7.5, 5.2, 7, 1.1, 1.1);
      break;
    case 'rain':
      shoe.box(color, 5, 12, 0, 11, 21, 10);
      shoe.ball(color, -4, 5.5, 0, 13, 7, 9);
      shoe.box(cream, 5, 21.5, 5.2, 9, 1.1, 1.1);
      break;
    case 'court':
      shoe.box(white, 0, 5.4, 0, 21, 9, 10);
      shoe.box(color, 5, 8, 5.2, 8, 1.1, 1.1);
      shoe.cord(steel, .7, [-7, 9, 5], [-1, 11, 5], [5, 9, 5]);
      break;
    case 'mule':
      shoe.ball(color, -5, 5, 0, 12, 5.5, 9);
      shoe.box(color, 7, 5.5, 0, 7, 8, 9);
      shoe.box(cream, -4, 7.6, 5.2, 10, 1, 1.1);
      break;
  }
  // A loose lace or strap on every shoe makes the bunch lively without suggesting a foot inside it.
  if (style !== 'sandal' && style !== 'heel' && style !== 'rain') {
    shoe.cord(cream, .55, [-7, 8.5, 5.3], [-1, 10.2, 6], [5, 8.4, 5.4]);
  }
}

/** Left Shoes — a low, wide bunch of a dozen empty left shoes, every one an odd cool colour and shape.
 * Idle hops fall out of step; attack kicks toward -x and one boot stamps; hit scatters the shoes up and tumbling. */
const shoes: Build = kit => {
  kit.turn(.16);
  const styles: readonly ShoeStyle[] = ['brogue', 'slipper', 'trainer', 'boot', 'heel', 'sandal', 'loafer', 'canvas', 'work', 'rain', 'court', 'mule'];
  const colours: readonly number[] = [shoeBlue, shoeCream, shoeTeal, shoeSage, shoeLilac, pool, navy, shoeCream, slate, shoeSage, steel, shoeBlue];
  const positions: readonly [number, number, number][] = [
    [-49, -34, -4], [-39, -31, 4], [-28, -35, 8], [-17, -30, -5], [-6, -34, 5],
    [6, -32, -2], [17, -35, 7], [28, -31, -7], [39, -34, 3], [49, -30, -5],
    [-20, -18, 13], [20, -17, 15],
  ];
  positions.forEach(([left, up, depth], index) => {
    const shoe = kit.joint(kit.body, left, up, depth);
    shapeShoe(shoe, styles[index]!, colours[index]!);
    kit.move((time, attack, hit) => {
      const hop = Math.max(0, sin(time * 5.1 + index * 1.87));
      const raised = index % 4 === 1 ? 3.2 : 0;
      const stamp = index === 3 ? attack * 10 : 0;
      shoe.position.x = left - attack * (8 + index % 3 * 2) + hit * (index % 2 ? 13 : -11);
      shoe.position.y = up + hop * 5 + raised + attack * (index === 3 ? -4 : 5) + hit * (15 + index % 3 * 3) - stamp;
      shoe.position.z = depth + sin(time * 3.4 + index) * .8;
      shoe.rotation.z = .05 * sin(time * 4 + index) + attack * (index % 2 ? .25 : -.16) + hit * (index % 2 ? 1.1 : -.9);
      shoe.rotation.y = .04 * cos(time * 3 + index) + attack * .08 + hit * (index % 2 ? -.7 : .55);
      shoe.rotation.x = hit * (index % 2 ? .55 : -.42);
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

  const cracks = kit.joint(slab, 0, 0, 0);
  const crack = (points: [number, number, number][]) => cracks.cord(ink, .62, ...points);
  crack([[-5, 10, 7], [-12, 18, 7.4], [-18, 26, 7.3]]);
  crack([[4, 9, 7], [13, 17, 7.4], [21, 20, 7.2]]);
  crack([[-3, 5, 7], [-1, -5, 7.4], [6, -15, 7.2]]);
  crack([[2, 5, 7], [9, -1, 7.4], [16, -10, 7.2]]);
  crack([[-8, 11, 7], [-20, 8, 7.4], [-27, 1, 7.2]]);
  for (const [left, up, tilt] of [[-25, 8, -.31], [23, 8, .28], [-18, -18, .18], [25, -2, -.2]] as const) {
    cracks.box(plasterFlake, left, up, 9, 5, 2.4, 1, tilt);
  }

  const knuckles = kit.joint(slab, 0, 0, 0);
  for (const [left, up, width, height] of [[-10, 9, 6.5, 8], [0, 12, 7.2, 9], [10, 8, 6.4, 8]] as const) {
    knuckles.ball(plasterShade, left, up, 9, width, height, 5.8);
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

export const ACT_ONE_FIGURES: Readonly<Record<string, Build>> = {
  third_chair: thirdChair,
  shoes,
  tapper,
};
