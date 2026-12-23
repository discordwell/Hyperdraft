import type { Build, Kit } from './kit.ts';
import { coat, cream, ink, navy, pool, slate, steel, white } from './kit.ts';
import { CAST_AIR } from './reach.ts';

// Act 1's own things (content/act1/things.ts) in the 3D cast (beast cast-3d, 2026-12-20), each a figure of its own, built
// by Codex from the art tables' words (art/tables.ts) in the kit's shapes and palette (kit.ts), by kind: the key behind
// `enemy/` and `beast_`.

// Cool colours that belong to these three Act 1 things, kept separate from the Beast's pink.
const chairGreen = coat(0x356b5d, .16, .08);
const chairGreenDark = coat(0x244f48, .2, .04);
const piping = coat(0xc3cdb0, .04, .05);
const shoeSage = coat(0x92b89e, .05, .08);
const shoeLilac = coat(0xc7b8db, .04, .1);
const shoeBlue = coat(0x627fa1, .1, .06);
const shoeTeal = coat(0x2d9d98, .08, .12);
const shoePaleBlue = coat(0x9ccbe2, .04, .1);
const shoeCream = coat(0xf3e7c4, .02, .1);
const shoeInside = coat(0x173b4a, .12, .03);
const shoeSole = coat(0xc7d9d2, .06, .08);
const plaster = coat(0xb2cfb1, .02, .1);
const plasterShade = coat(0x86b59e, .03, .07);
const plasterFlake = coat(0xd0dfbf, .02, .1);
const plasterInside = coat(0x617b7b, .04, .03);
const gilt = coat(0xd8d9a2, .2, .13);
const giltShade = coat(0xaebc9d, .15, .06);
const oldSkin = coat(0xb4c2bb, .07, .03);
const goldVerdigris = coat(0x1d6266, .16, .05);

const { sin, cos, PI } = Math;

/**
 * The Third Chair — the Office Chair's own foot, five castors on one column, and on it green padding that has set in the
 * shape of somebody sitting in it: a head, shoulders, forearms along its rests, knees (the coordinator, 2026-12-23: "its
 * padded leather has set in the shape of somebody sitting in it (head, shoulders, forearms, knees), and nobody is
 * there"; "keeps the office chair's foot with the five wheels, so that one sees at once it is the same chair with
 * somebody's shape left in it"). It was the Office Chair again in green. All of it is upholstery: piped, and buttoned
 * where a face would be. It sits quite still; in a blow it swings round and what sits in it leans out over him.
 */
const thirdChair: Build = kit => {
  kit.turn(.56);
  for (let index = 0; index < 5; index++) {
    const angle = index * PI * .4;
    const left = 30 * sin(angle), depth = 30 * cos(angle);
    kit.body.cord(navy, 3, [0, -34, 0], [left * .65, -35, depth * .65], [left, -39, depth]);
    kit.body.ball(ink, left, -43, depth, 5.5);
    kit.body.ball(steel, left, -43, depth + 4, 3, 3, 1.8);
    kit.body.ball(navy, left, -43, depth + 6, 1.5);
  }
  kit.body.cord(steel, 4, [0, -35, 0], [0, -12, 0]);
  kit.body.cord(navy, 6, [0, -36, 0], [0, -26, 0]);

  const seat = kit.joint(kit.body, 0, -15);
  seat.box(ink, 0, -3, 0, 46, 8, 44);
  seat.box(chairGreen, 0, 2, 0, 50, 13, 48);
  seat.box(ink, 0, 29, -21, 52, 52, 7);
  seat.box(chairGreen, 0, 29, -15, 55, 55, 12);
  seat.cord(piping, .9, [-25, 5, -9.4], [-26, 30, -9.4], [-25, 53, -9.4], [0, 55, -9.4], [25, 53, -9.4], [26, 30, -9.4], [25, 5, -9.4]);
  for (const side of [-1, 1]) {
    seat.cord(steel, 2.6, [side * 18, -3, 2], [side * 28, 2, 3], [side * 28, 20, 3]);
    // A thigh, pressed out of the cushion, and the knee over its edge.
    seat.cord(chairGreen, 9, [side * 9, 5, -10], [side * 11, 7.4, 8], [side * 12.6, 7.2, 24], [side * 13, 2, 28.6], [side * 13, -3, 28.6]);
    seat.ball(chairGreen, side * 12.6, 6, 24.6, 10, 9.8, 9.6);
    seat.ball(chairGreen, side * 13, -3, 28.4, 9, 6.6, 8.6);
    seat.cord(piping, .85, [side * 2.4, 11.6, -4], [side * 3.4, 13, 14], [side * 4, 10, 30], [side * 5, -3, 34.6]);
  }

  // What sits in it: the padding of its back.
  const sat = kit.joint(seat, 0, 8, -8);
  sat.ball(chairGreen, 0, 4, 1, 20, 13, 14);
  sat.ball(chairGreen, 0, 20, -1, 19, 25, 12.6);
  sat.ball(chairGreen, 0, 33, -2, 27, 13.6, 11.6);
  sat.cord(chairGreen, 9, [0, 36, -3], [0, 46, -1]);
  sat.cord(piping, .85, [0, 1, 15.2], [0, 12, 13.6], [0, 24, 12.9], [0, 36, 11.2], [0, 43, 9]);
  for (const side of [-1, 1]) {
    sat.cord(piping, .85, [side * 14, 45, 6], [side * 17, 38, 10.4], [side * 16.6, 27, 10.8], [side * 15, 14, 11.4]);
    for (const up of [18, 31]) {
      sat.ball(chairGreenDark, side * 8, up, 11.4, 3.4, 3, 1.4);
      sat.ball(piping, side * 8, up, 12.4, 1.8, 1.8, 1.1);
    }
  }
  const head = kit.joint(sat, 0, 43, 0);
  kit.face(head);
  head.ball(chairGreen, 0, 14, 0, 12.8, 15, 12.6);
  // One button, drawn in deep, and the creases it pulls.
  const face = -1.5;
  head.ball(chairGreenDark, face, 13.6, 11.2, 4.6, 4.8, 2.2);
  head.ball(piping, face, 13.6, 12.9, 2.1, 2.1, 1.2);
  for (let index = 0; index < 7; index++) {
    const angle = index * PI * 2 / 7 + .3;
    const reach = (share: number): [number, number, number] => {
      const x = face + 10.4 * share * cos(angle), y = 13.6 + 11.6 * share * sin(angle);
      return [x, y, 12.7 * Math.sqrt(Math.max(.05, 1 - (x / 12.8) ** 2 - ((y - 14) / 15) ** 2)) + .1];
    };
    head.cord(chairGreenDark, .95, reach(.36), reach(.55), reach(.78));
  }
  // The seam from ear to ear over its head.
  head.cord(piping, .85, [-12.6, 9, 0], [-11.4, 21, 0], [0, 29.2, 0], [11.4, 21, 0], [12.6, 9, 0]);

  // Its arms lie along the rests, and end in one blunt fold each.
  const arms = [-1, 1].map(side => {
    const arm = kit.joint(sat, side * 23, 33, -1);
    arm.ball(chairGreen, 0, 0, 0, 8.6, 9.4, 9);
    arm.cord(chairGreen, 6.7, [0, 0, 0], [side * 5, -10, -3], [side * 5.6, -18, 1], [side * 5.4, -19, 12], [side * 4.6, -19, 27]);
    arm.ball(chairGreen, side * 5.6, -17.6, -1, 7.6, 7.4, 7.6);
    arm.ball(chairGreen, side * 4.4, -19, 29, 7.8, 6, 9);
    arm.cord(piping, .85, [side * 12.4, -14, 0], [side * 12.6, -18, 12], [side * 11.8, -18.6, 26], [side * 8, -18.8, 37]);
    return arm;
  });

  kit.move((time, attack, hit) => {
    // Before a blow it is up off its base, square to him, and what sits in it has straightened.
    const up = kit.stands('tilts', time);
    const creak = sin(time * .7) ** 3;
    seat.rotation.y = (.05 * creak + attack * 1.05 - hit * .8) * (1 - up);
    seat.rotation.z = attack * .16 - hit * .26 - .1 * up;
    seat.position.x = -3.5 * attack + 2.5 * hit;
    seat.position.y = -15 + attack * 2.8 - hit * 1.4 + 8 * up;
    sat.rotation.x = .02 * creak + .62 * attack - .3 * hit + .1 * up;
    head.rotation.x = .16 + .03 * creak - .26 * attack + .5 * hit - .16 * up;
    head.rotation.z = .13 * (1 - up) - .3 * hit;
    for (const arm of arms) arm.rotation.x = -1.05 * attack + .3 * hit - .12 * up;
  });
};

type ShoeStyle = 'boot' | 'heel' | 'sandal' | 'brogue' | 'slipper';

/** Shapes one side-on left shoe. Soles and heels are bevelled boxes, while the dark top is a small opening behind the upper. */
function shapeShoe(shoe: ReturnType<Kit['joint']>, style: ShoeStyle, color: number, sole: number) {
  const opening = (left: number, up: number, width = 4.5) => shoe.ball(shoeInside, left, up, 6.4, width, 1.05, 2.2);
  switch (style) {
    case 'boot':
      shoe.box(sole, 0, 1.4, 0, 24, 2.8, 11);
      shoe.box(sole, 8, 4, 0, 5, 5.5, 10);
      shoe.box(color, -7, 6, 0, 14, 8, 10.5, -.04);
      shoe.box(color, 5, 17.5, 0, 14, 24, 11);
      shoe.box(sole, 5, 29.5, 5.5, 14, 1.3, 1.3);
      opening(5, 28.7, 6);
      break;
    case 'heel':
      // A low pump has a pointed toe, a sloping sole and a short spike under its back.
      shoe.box(sole, 7, 6, 0, 8, 2.8, 6, .12);
      shoe.box(sole, 0, 3, 0, 12, 2.4, 8, -.08);
      shoe.box(sole, -7, 0, 0, 12, 2, 8, -.2);
      shoe.box(color, -4, 5.1, 0, 19, 5.8, 8, -.18);
      opening(2.5, 8.5, 4.5);
      shoe.box(color, 8, 3.5, 0, 2.4, 9, 2.7, .04);
      break;
    case 'sandal':
      shoe.box(sole, 0, 1.5, 0, 26, 3, 10);
      shoe.box(color, 0, 4.2, 0, 23, 1.7, 9);
      opening(0, 5.2);
      shoe.cord(white, .78, [-10, 5, 5.5], [-5, 13, 6.3], [1, 5, 5.5]);
      shoe.cord(white, .72, [-4, 5, 5.6], [3, 12, 6.3], [10, 5, 5.5]);
      shoe.cord(white, .62, [3, 5, 5.8], [8, 10, 6.4], [12, 6, 5.8]);
      break;
    case 'brogue':
      shoe.box(sole, 0, 1.7, 0, 27, 3.4, 11);
      shoe.box(sole, 9, 4.2, 0, 5, 5, 10);
      shoe.box(color, -7, 6.7, 0, 16, 9, 10.5, -.04);
      shoe.box(color, 6, 9, 0, 9, 14, 10.5, -.06);
      shoe.box(color, 1, 10, 5, 9, 10, 1.6, -.06);
      opening(5, 16);
      for (const left of [-7, -3, 1]) {
        shoe.cord(cream, .78, [left - 3, 9, 6.5], [left, 12, 7], [left + 3, 9, 6.5]);
        shoe.ball(steel, left, 10.3, 7, .78);
      }
      shoe.cord(cream, .72, [2, 11, 7], [7, 15, 7], [12, 11.8, 7]);
      shoe.cord(cream, .72, [2, 11, 7], [8, 8.2, 7], [13, 7.5, 7]);
      break;
    case 'slipper':
      shoe.box(sole, 0, 1.5, 0, 26, 3, 11);
      shoe.box(sole, 9, 4, 0, 5, 5, 10);
      shoe.box(color, -4, 6.5, 0, 19, 8, 10.5, -.08);
      shoe.tuft(color, -4, 7.5, 0, 8, 9, -.05);
      opening(1, 11.5, 4.5);
      shoe.ball(color, -10, 11.5, 6, 3.8, 3.8, 3.4);
      break;
  }
}

/** Left Shoes — five large side-on shoes in a row, evenly apart, every toe to him, as if five people stood in them.
 * They stand still, and once in a while one bends at the toe as a foot in it would; attack lifts two or three while the
 * heel and boot stay readable (2026-12-22).
 * `air` (2026-12-22): the whole heap is off the floor, while his next card misses it; it leaps up there and hangs. */
const shoesOf = (air: number): Build => kit => {
  kit.turn(.16);
  if (air > 0) {
    let from: number | null = null;
    kit.goes(time => {
      // A stage held still draws it up.
      if (time === 0) return [0, air];
      from ??= time;
      const leap = Math.min(1, (time - from) / .24);
      return [0, air * (1 - (1 - leap) ** 3) + .035 * sin((time - from) * 5) * leap];
    });
  }
  const styles: readonly ShoeStyle[] = ['boot', 'sandal', 'brogue', 'heel', 'slipper'];
  const colours: readonly number[] = [shoeSage, shoePaleBlue, slate, shoeLilac, shoeCream];
  const soles: readonly number[] = [white, slate, shoeCream, steel, navy];
  const positions: readonly [number, number, number][] = [
    [-12, -35, -7], [2, -35, 15], [-4, -35, -11], [12, -35, 6], [18, -35, 4],
  ];
  positions.forEach(([left, up, depth], index) => {
    const shoe = kit.joint(kit.body, left, up, depth);
    shapeShoe(shoe, styles[index]!, colours[index]!, soles[index]!);
    shoe.scale.x = .9;
    kit.move((time, attack, hit) => {
      // Its heel comes off the floor and goes down again, one shoe's and then, a while on, another's.
      const bend = Math.max(0, sin(time * .8 - index * 2.5)) ** 14 * (1 - attack) * (1 - hit);
      const attackLift = index === 2 ? 10 : index === 3 ? 0 : index === 4 ? 8 : index === 0 ? -8 : 0;
      const kick = index === 2 ? 2 : index === 3 ? 2 : index === 4 ? 1 : 0;
      // Every one of them back on its heel, its toe up at him.
      const heel = kit.stands('heels', time);
      shoe.position.x = left - attack * kick + hit * (index % 2 ? 2 : -2) + 4 * heel;
      shoe.position.y = up + 1.6 * bend * (1 - heel) + attack * attackLift + hit * (16 + index % 2 * 3) + 7 * heel;
      shoe.position.z = depth;
      shoe.rotation.z = (air > 0 ? (index % 2 ? .16 : -.2) : 0) + .16 * bend * (1 - heel) + attack * (index % 2 ? .09 : -.07) + hit * (index % 2 ? .18 : -.16) - .72 * heel;
      shoe.rotation.y = attack * .05 + hit * (index % 2 ? -.16 : .14);
      shoe.rotation.x = hit * (index % 2 ? .28 : -.25);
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
    knuckles.position.z = 7 + tap * 2.2 * (1 - kit.stands('tilts', time)) + attack * 12 - hit * 4;
    knuckles.scale.x = 1 + attack * .1;
    knuckles.scale.y = (1 + attack * .08) * (1 - .9 * hit);
    knuckles.scale.z = 1 + attack * .2;
  });
};

/** The Thing in Gold — a hunched child-size thing that gold has been poured over: it has set in runs down a round head with
 * no face in it, and the thing's own green hands lie flat where the eyes would be. It had two (2026-12-22), and looked
 * out between its fingers. At rest it keeps still behind its hands; before a grab one of them goes up over its head, longer
 * than it was, and there is nothing under it; it reaches with both toward -x. */
const gold: Build = kit => {
  kit.turn(.1);
  const legs: readonly [number, number][] = [[-7, -1], [7, 1]];
  for (const [side, depth] of legs) {
    kit.body.cord(oldSkin, 3.2, [side, -27, depth], [side * 1.35, -36, depth + 1], [side * .7, -43, depth + 2]);
    kit.body.ball(giltShade, side * .7, -44, depth + 3, 4.4, 3.8, 4.5);
    kit.body.ball(oldSkin, side * .8, -43, depth + 5, 2.2, 1.8, 1.4);
  }

  const torso = kit.joint(kit.body, 0, -15, 0);
  torso.ball(oldSkin, 0, -1, 0, 17, 17, 13);
  torso.ball(gilt, -4, 4, 6, 16, 15, 12);
  torso.cord(gilt, 4.2, [-7, -8, 8], [-10, 0, 8], [-8, 9, 8]);
  torso.cord(giltShade, 4.4, [7, -8, 8], [10, 0, 8], [7, 9, 8]);
  torso.ball(goldVerdigris, 8, -4, 12, 4.2, 5.8, 1.8);
  torso.box(goldVerdigris, -8, 5, 12, 4, 5, 1.4, -.18);
  torso.box(oldSkin, 4, -8, 11, 4, 4, 1.4, .22);

  const head = kit.joint(torso, -1, 24, 5);
  kit.face(head);
  head.ball(oldSkin, 0, 0, 0, 23, 22, 15);
  head.ball(gilt, -2, 1, 5, 21, 20, 14);
  // Two shallow places where eyes were, filled to the brim, and the runs it set in.
  for (const side of [-1, 1]) head.ball(giltShade, -2 + side * 7, 2, 17.2, 4.6, 5, 1.7);
  for (const [x, from, to, thick] of [[-17, 3, -13, 2.2], [-11, -9, -20, 2.5], [-4, -13, -22.5, 2.1], [3, -13, -21, 2.4], [10, -9, -23, 2.2], [18, 7, -11, 2]] as const) {
    const z = (y: number): number => 4 + 14.6 * Math.sqrt(Math.max(.04, 1 - ((x + 2) / 21) ** 2 - ((y - 1) / 21) ** 2)), low = z(Math.max(to, -16)) + 1;
    head.cord(gilt, thick, [x, from, z(from) - 1], [x + .8, (from + to) / 2, z((from + to) / 2) + .4], [x, to, low]);
    head.ball(gilt, x, to, low, thick * 1.08, thick * 1.5, thick * 1.08);
  }

  const flakes = kit.joint(torso, 0, 0, 0);
  flakes.ball(goldVerdigris, -12, 7, 8, 2.2, 3.5, 1.2);
  flakes.ball(giltShade, 11, -2, 8, 2.3, 3.2, 1.2);
  flakes.box(goldVerdigris, -8, -10, 8, 3, 1.5, 1, -.32);
  flakes.box(gilt, 8, 9, 8, 3, 1.5, 1, .25);

  const arms = [-1, 1].map(side => {
    const arm = kit.joint(torso, side * 11, 7, side > 0 ? 13 : 10);
    arm.cord(giltShade, 2.5, [0, 0, 0], [side * 2, 8, 2], [side, 15, 3]);
    arm.cord(goldVerdigris, 1.8, [0, 0, 8], [side * 2, 7, 11], [-side * 2.5, 13, 13]);
    const palm = kit.hand(arm, [-side * 2, 12, 13], .74, goldVerdigris, -side, 5);
    return { arm, palm, side };
  });

  kit.move((time, attack, hit) => {
    const tremble = sin(time * 27) * .02 * Math.max(0, sin(time * .7)) ** 8;
    kit.body.position.y = attack * 4 - hit * 1.5;
    torso.position.y = -15 + sin(time * 1.1) * .5 + attack * 1.5 - hit * 1.5;
    torso.scale.y = (1 + .15 * attack) * (1 - .08 * hit);
    torso.rotation.z = .04 + attack * .3 + hit * .24;
    torso.position.x = -attack * 4;
    head.position.x = -1 - attack * 5;
    head.position.y = 24 + attack * 8 - hit * 5;
    head.rotation.z = tremble + attack * .08 + hit * .24;
    // Before a grab the hand nearer to him is off its face and up over its head.
    const up = kit.stands('cocks', time);
    flakes.position.y = attack * 2;
    for (const { arm, palm, side } of arms) {
      const high = side < 0;
      arm.position.x = side * 11 - attack * 8 + hit * side * 2;
      arm.position.y = 8 + attack * (high ? 12 : 2) - hit * 5;
      arm.scale.y = 1 + (high ? 1.25 * up : 0);
      arm.position.z = 10 + attack * (high ? 2 : 14) + hit * 2;
      const reachTilt = high ? .95 : 1.35;
      arm.rotation.z = side * .06 + attack * reachTilt + hit * side * .35 + (high ? .42 * up : 0);
      palm.scale.y = .74 / arm.scale.y ** .7;
      palm.rotation.z = side * .12 - attack * reachTilt + hit * side * .2;
      palm.rotation.x = attack * .35 + hit * .7;
    }
  });
};

export const ACT_ONE_FIGURES: Readonly<Record<string, Build>> = {
  third_chair: thirdChair,
  shoes: shoesOf(0),
  shoes_up: shoesOf(CAST_AIR["enemy/beast_shoes"]!),
  tapper,
  gold,
};
