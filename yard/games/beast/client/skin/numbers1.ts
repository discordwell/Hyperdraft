import * as THREE from 'three';
import type { Build, Piece, Point } from './kit.ts';
import { sides } from './kit.ts';
import { bare, claws } from './bare.ts';
import { drill, like } from './drill.ts';
import { crop, face, SKINS } from './face.ts';
import { block, cloth, folds, hard, lit, loft, man, plate, type Pose } from './man.ts';
import { coat } from './kit.ts';
import { EASY, legs, shirt, type Look } from './mtf.ts';

// Act 1's numbers (2026-12-24): what is loose in the cell block besides the men who are after it. Each has the rule of the
// thing whose place it took, and one large part of it that shows the rule.
const { sin, cos, abs, max, min, PI, sign } = Math;
const BACK = PI / 2;

// ---- SCP-966 ------------------------------------------------------------------------------------------------------------

/** In the green of a night camera, which is all there is of it: dark where the lamp of the camera does not reach, its eyes and its claws throwing that light back. */
const GRAIN = coat(0x3f8f52, -.3, .10), GRAINY = coat(0x235c33, -.3, .07), TOOTH = lit(0xeaffe6, 1.1), EYE = lit(0xf4fff0, 2.6), GUM = lit(0x2c6638, .2);
const STARVED: Pose = like(EASY, {
  free: [1, 1], hips: [0, 50, 2], pelvis: [.3, 0, 0], chest: [.34, .1, 0], head: [-.42, .1, .08], feet: [[-5.4, -7, 0, -.1, .85], [5.4, 5, 0, .1, .85]], knees: [[-.1, 0, 1], [.1, 0, 1]],
  hands: [[-11, 6, 17, .1, -.7, .6, .5, 0, .3], [12, 9, 15, -.2, -.6, .7, -.5, 0, .3]], elbows: [[-1, 0, -.9], [1, 0, -.9]],
});
/** SCP-966: hairless, starved, up on its toes, and only ever half in the picture. */
const sleepKiller: Build = kit => {
  const him = man(kit, .72); bare(him, { skin: GRAIN, muscle: 0, lean: 1, nail: TOOTH });
  const { head } = him;
  // A long head: a skull that runs back, a muzzle that is all teeth, two points of light for eyes.
  head.shape(GRAIN, loft([[-7, 2.4, 2.6, 3], [-4, 3.8, 3.9, 6], [2, 4.4, 4.5, 6.6], [6, 3.5, 3.5, 5.2], [10, 2.7, 2.6, 4], [15, 2.1, 1.7, 3.4], [16, 1.2, .8, 3.3]], { round: 26, steps: 4 }).rotateX(BACK).scale(1, -1, 1).scale(1, -1, 1), 0, 9, 0);
  const jaw = kit.joint(head, 0, 3.2, 3);
  jaw.shape(GRAINY, loft([[-1, 2.8, 1.4, 0], [4, 2.5, 1.2, .3], [10, 1.8, .9, .4], [12, .8, .5, .2]], { round: 18, steps: 3 }).rotateX(BACK), 0, 0, 0); jaw.shape(GUM, block(3.2, .5, 9, .1), 0, 1, 5);
  for (const side of sides) for (let k = 0; k < 9; k++) {
    const z = 15.4 - k * 1.15, x = side * (1.1 + .12 * k), long = 2.2 + 1.1 * abs(sin(k * 2.1));
    head.shape(TOOTH, new THREE.ConeGeometry(.24, long, 5).rotateX(PI), x, 4.4 - long * .3, z); jaw.shape(TOOTH, new THREE.ConeGeometry(.22, long * .9, 5), x * .92, 1.4 + long * .3, z - 4);
  }
  const seen = kit.joint(head), shut = kit.joint(head);
  for (const side of sides) { seen.ball(EYE, side * 2.9, 6.6, 7.5, 1.3, 1.05, .7); shut.ball(GRAINY, side * 2.9, 6.6, 7.4, .9, .3, .6); head.ball(GRAINY, side * 4.2, 5.8, -.6, .5, 1.6, 1); }
  kit.lids(seen, shut); kit.face(head, 0);
  sides.forEach((side, k) => claws(him.hands[k]!, side, GRAIN, TOOTH, 24, { thick: .62, bend: .8 }));
  drill(kit, him, {
    easy: STARVED,
    ready: like(STARVED, { hips: [0, 48, -2], pelvis: [.1, -.2, 0], chest: [.1, -.2, 0], head: [-.1, .4, .1], hands: [[-14, 27, 9, .1, .7, .6, .2, -.6, .6], [13, 27, 10, -.1, .7, .6, -.2, -.6, .6]], elbows: [[-1, .3, -.2], [1, .3, -.2]] }),
    blow: like(STARVED, { hips: [0, 44, 9], pelvis: [.4, 0, 0], chest: [.5, 0, 0], head: [-.7, 0, 0], hands: [[-5, 13, 27, .1, -.4, 1, .2, -1, 0], [7, 9, 25, -.1, -.4, 1, -.2, -1, 0]], elbows: [[-1, .2, -.4], [1, .2, -.4]], feet: [[-5.4, -12, 0, -.1, 1], [5.4, 11, 0, .1, .6]] }),
    hit: like(STARVED, { hips: [0, 47, -7], chest: [-.05, .1, 0], head: [.2, .3, .2], hands: [[-5, 34, 13, .5, .6, .2, 0, 0, -1], [6, 32, 13, -.5, .6, .2, 0, 0, -1]], elbows: [[-1, .2, .3], [1, .2, .3]] }),
    runs: like(STARVED, { chest: [.5, 0, 0], head: [-.7, 0, 0] }),
    // Its claws along the bars.
    caged: t => like(STARVED, { hands: [[-12 + 14 * ((t * .5) % 1), 20, 22, .1, .7, .8, .1, -.3, 1], [13, 24, 18, -.1, .8, .6, -.1, -.3, 1]], elbows: [[-1, 0, -.3], [1, 0, -.3]] }),
    before: 'braced', sleeps: { hips: [0, 12, -6], chest: [.8, 0, 0], head: [.2, 0, .3] },
    // It stands quite still, and then it stands a step to the side.
    own: (p, now) => { const s = now.runs + now.down > .02 ? 0 : 3.2 * sign(sin(floorOf(now.time) * 2.4)); return { ...p, hips: [p.hips[0] + s, p.hips[1], p.hips[2]], feet: [[p.feet[0][0] + s, p.feet[0][1], p.feet[0][2], p.feet[0][3], p.feet[0][4]], [p.feet[1][0] + s, p.feet[1][1], p.feet[1][2], p.feet[1][3], p.feet[1][4]]] }; },
  }, ({ time, hit, fright, attack }) => {
    jaw.rotation.x = .12 + .5 * max(0, attack) + .5 * fright + .03 * sin(time * 2);
    // It is only ever a camera's picture of it (2026-12-25, "reads as a smooth mint-green lizard man"): every third line is missing, the picture swells and thins as it is
    // read out, now and then it tears, and where the camera does not see it there is next to nothing.
    const tear = sin(time * 7.3) * sin(time * 3.1) > .86 ? .45 : 0, reads = .3 + .1 * sin(time * 9.7) * sin(time * 2.3);
    kit.gone(max(.86 * kit.wears('unseen', time), hit * .7, time === 0 ? .3 : max(reads, .3 + tear)));
  });
};
const floorOf = (time: number): number => Math.floor(time / 2.6);

// ---- SCP-650 ------------------------------------------------------------------------------------------------------------

/** The ways it has been found standing: nobody has seen it go from one to another. */
const FOUND: readonly Partial<Pose>[] = [
  { hips: [0, 50, 0], chest: [.3, .1, 0], head: [.3, 0, .12], hands: [[-15, 16, 24, -.2, -.3, 1, 0, -1, 0], [16, 14, 22, .2, -.3, 1, 0, -1, 0]], elbows: [[-1, .3, 0], [1, .3, 0]] },
  { hips: [0, 24, -4], pelvis: [.2, 0, 0], chest: [.5, -.2, 0], head: [-.5, .2, 0], feet: [[-9, -9, 0, -.4, .9], [9, 5, 0, .4, .9]], knees: [[-.8, .3, 1], [.8, .3, 1]], hands: [[-10, -12, 18, 0, -1, .2, 1, 0, 0], [9, 12, 26, 0, .4, 1, -1, 0, 0]], elbows: [[-1, 0, 0], [1, 0, 0]] },
  { hips: [0, 50.6, 0], pelvis: [0, 2.7, 0], chest: [.1, 0, 0], head: [.1, .5, 0], feet: [[4, 0, 0, 2.6, 0], [-4, 2, 0, 2.8, 0]], hands: [[-13, -8, 2, 0, -1, .1, 1, 0, 0], [13, -8, 2, 0, -1, .1, -1, 0, 0]], elbows: [[-1, 0, -.4], [1, 0, -.4]], knees: [[0, 0, -1], [0, 0, -1]] },
  { hips: [0, 47, 4], pelvis: [.1, .3, 0], chest: [.1, .3, .1], head: [0, -.5, -.2], feet: [[-8, 10, 0, -.2, 0], [9, -14, 0, .4, .8]], hands: [[-19, 24, 14, -.4, .8, .4, .5, 0, 1], [18, 20, -3, .7, .6, -.2, -.3, 0, 1]], elbows: [[-1, .1, 0], [1, 0, -.3]] },
];
const OBSIDIAN = coat(0x23262d, .5, .06);
/** SCP-650: a smooth black statue without a face or hands, its arms and legs run out to points. */
const statue: Build = kit => {
  const him = man(kit, .5), { chest, head, pelvis } = him, pt = (p: Piece, rings: Parameters<typeof loft>[0]): void => p.shape(OBSIDIAN, loft(rings, { round: 28, steps: 5 }), 0, 0, 0);
  pt(chest, [[-5, 7.4, 4.8], [3, 7.2, 4.8], [10, 9.4, 6], [16.4, 11.2, 6.2], [20.6, 10.6, 5], [23.6, 5.6, 4], [28.4, 3, 3.3]]);
  pt(pelvis, [[-7, 4.6, 4], [-2, 8.4, 5.8], [3, 8, 5.4], [8, 7.2, 4.8]]);
  pt(head, [[-1, 3, 3.2], [2, 3.3, 4.2, .6], [7, 4.4, 5.4, .3], [11, 4, 5], [14.2, 1.8, 2.4, -.2]]);
  sides.forEach((_, k) => {
    pt(him.arms[k]!, [[3.4, 1.6, 1.8], [1, 3.6, 3.7], [-6, 3, 3.1], [-17, 2.2, 2.3], [-18.4, 1.4, 1.5]]);
    pt(him.fores[k]!, [[1.4, 1.5, 1.6], [0, 2.3, 2.3], [-5, 2.3, 2.3], [-13, 1.2, 1.2], [-22, .14, .14]]);
    pt(him.thighs[k]!, [[4, 2.4, 2.8], [0, 5, 5.4], [-10, 4.4, 4.8], [-24, 2.8, 3], [-26, 1.8, 2]]);
    pt(him.shins[k]!, [[2, 1.8, 2], [0, 2.8, 3], [-6, 2.8, 3.2, -.5], [-17, 1.4, 1.5], [-28.4, .14, .14]]);
  });
  const EASED: Pose = like(EASY, { free: [1, 1], ...FOUND[0] }), stood = FOUND.map(f => like(EASED, f)), names = ['pose_1', 'pose_2', 'pose_3'] as const;
  kit.face(head, 0);
  kit.move((time, attack, hit) => {
    const k = 1 + names.findIndex(n => kit.wears(n, time) > .5), { down, flees } = kit.mood, asleep = kit.wears('sleeps', time) > .5;
    let p = stood[k]!;
    if (attack > .3) p = stood[(k + 1) % 4]!;
    if (flees !== 0 || down > 0) p = like(EASED, { hips: [0, 47, 0], chest: [.4, 0, 0], head: [.4, 0, 0], hands: [[-7, 37, 9, .8, .5, 0, 0, 0, -1], [7, 37, 9, -.8, .5, 0, 0, 0, -1]], elbows: [[-1, .4, .6], [1, .4, .6]] });
    if (down >= 1) p = like(EASED, { hips: [0, 49, 3], chest: [.2, k * .2 - .3, 0], hands: [[-8, 14 + k * 5, 27, 0, .1, 1, 0, -1, 0], [9, 22 - k * 4, 27, 0, .1, 1, 0, -1, 0]], elbows: [[-1, -.3, 0], [1, -.3, 0]] });
    if (asleep) p = like(EASED, { hips: [0, 8.5, -6], chest: [.4, 0, 0], head: [.5, 0, 0], feet: [[-7, 16, 0, -.2, 0], [7, 16, 0, .2, 0]], knees: [[-.4, 1, .4], [.4, 1, .4]], hands: [[-9, 2, 20, .2, -.2, 1, 0, -1, 0], [9, 2, 20, -.2, -.2, 1, 0, -1, 0]] });
    him.stand(p);
    him.stage.rotation.z += .03 * hit * sin(time * 60);
  });
};

// ---- SCP-610 ------------------------------------------------------------------------------------------------------------

const RAW = coat(0x9c2f2b, -.1, .07), SCAR = coat(0xc56a58, -.15, .06), SINEW = coat(0x6a1a1c, .1, .05), BRICK = cloth(0x8c4a36), MORTAR = cloth(0x8b8379);
/** SCP-610: several people and the wall they leaned on, grown into one mass, with one more arm out of it for every card. */
const flesh: Build = kit => {
  kit.turn(.3);
  const { body, joint } = kit, mass = joint(body, 0, 0, 0), noise = (a: number, up: number): number => 3.4 * sin(a * 3 + up * .13) * sin(a * 2 - up * .09 + 1) + 2 * sin(a * 7 + up * .3) + 1.2 * sin(a * 11 - up * .5);
  mass.shape(RAW, loft([[0, 58, 32, 0], [5, 57, 33, 0], [16, 50, 31, 2], [30, 38, 27, 3], [43, 25, 20, 2], [53, 13, 12, 0], [58, 3, 3, 0]], { round: 60, steps: 6, fold: (a, _t, up) => noise(a, up) * (up < 1 ? .3 : 1), shade: (a, _t, f) => .82 + .07 * f + .1 * sin(a * 23) }), 0, 0, 0);
  // Sinews over it, from one of them to the next.
  for (let k = 0; k < 15; k++) { const a = .1 + k * .205, r = (u: number): Point => { const up = 6 + 46 * u, w = 57 - 44 * u ** 1.3, t = a + .5 * sin(k * 2 + u * 3) * .5; return [w * cos(t) * 1.02, up + 2 * sin(u * 9 + k), 1.02 * (w * .56 + 4) * sin(t) + 1]; }; mass.cord(k % 3 ? SCAR : SINEW, 1.3 + .5 * (k % 2), r(0), r(.25), r(.5), r(.75), r(1)); }
  // The wall they leaned on.
  for (const [x, y, z, w, lean] of [[-41, 21, 13, 10, .2], [-33, 30, 14, 10, .3], [36, 26, 13, 11, -.2], [28, 36, 12, 10, -.35], [44, 14, 14, 11, -.1], [-26, 9, 28, 11, .06], [14, 7, 32, 11, -.05]] as const) { mass.shape(BRICK, block(w, 5, 6, .6).rotateZ(lean), x, y, z); mass.shape(MORTAR, block(w * 1.08, 1.2, 6.2, .3).rotateZ(lean), x + 3 * lean, y - 3, z - .4); mass.shape(BRICK, block(w * .8, 5, 6, .6).rotateZ(lean * 1.4), x + 3, y - 6, z - 1); }
  // Half a face, still awake.
  const awake = joint(mass, -9, 13, 27); awake.rotation.set(-.34, -.28, .24); awake.scale.setScalar(2.15);
  const speaks = face(kit, awake, { skin: SCAR, lean: .6, jaw: .5, brows: 0x6a1a1c, stern: -1, iris: 0x5f7f8c });
  // Its arms: six it has always, and six more it puts out.
  type Arm = { readonly at: Point; readonly to: Point; readonly side: number; readonly late: number };
  const arms: readonly Arm[] = [
    { at: [-46, 13, 16], to: [-68, 9, 32], side: -1, late: 0 }, { at: [-30, 9, 27], to: [-40, 8, 46], side: 1, late: 0 }, { at: [30, 9, 27], to: [38, 8, 46], side: -1, late: 0 }, { at: [46, 14, 14], to: [70, 9, 28], side: 1, late: 0 }, { at: [-32, 36, 10], to: [-52, 66, 20], side: -1, late: 0 }, { at: [2, 7, 32], to: [6, 8, 52], side: 1, late: 0 },
    { at: [-18, 46, 10], to: [-46, 82, 16], side: 1, late: 1 }, { at: [22, 44, 10], to: [48, 66, 16], side: -1, late: 2 }, { at: [4, 53, 6], to: [8, 92, 14], side: 1, late: 3 }, { at: [38, 31, 10], to: [68, 46, 18], side: 1, late: 4 }, { at: [-8, 50, 8], to: [-24, 92, 20], side: -1, late: 5 }, { at: [14, 50, 6], to: [30, 88, 8], side: 1, late: 6 },
  ];
  const drawn = arms.map(({ side, late }) => {
    const upper = joint(body), lower = joint(body), hand = joint(body), skin = late % 2 ? SCAR : RAW;
    upper.shape(skin, loft([[4, 3.4, 3.4], [0, 3.8, 3.8], [-9, 3, 3.2], [-17, 2.3, 2.5], [-18.6, 1.6, 1.8]], { round: 18, steps: 4, fold: folds(side + late, .4, [.3, .4, 1]) }), 0, 0, 0); lower.shape(skin, loft([[1.6, 1.8, 1.8], [0, 2.4, 2.5], [-5, 2.8, 2.6], [-16, 1.7, 1.6]], { round: 18, steps: 4 }), 0, 0, 0);
    claws(hand, side, skin, SCAR, 7.6, { thick: .95, bend: .9, tip: .5, wide: 1.6 });
    return { upper, lower, hand };
  });
  const from = new THREE.Vector3(), to = new THREE.Vector3(), way = new THREE.Vector3(), mid = new THREE.Vector3(), pole = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0), names = ['arm_1', 'arm_2', 'arm_3', 'arm_4', 'arm_5', 'arm_6'] as const;
  kit.move((time, attack, hit) => {
    const { down: caged, flees, eyes } = kit.mood, still = 1 - caged, out = names.map(n => (time === 0 && kit.wears('arm_1', 0) === 0 ? 0 : kit.wears(n, time))), grown = out.reduce((n, x) => n + x, 0), up = kit.stands('heaps', time), sleeps = kit.stands('sleeps', time);
    const swell = 1 + .055 * grown + .06 * up, stir = .012 * sin(time * 1.3) * (1 + hit * 6);
    mass.scale.set(1 + .02 * grown - stir + .06 * hit, swell + stir - .1 * hit, 1 + .02 * grown);
    awake.rotation.z = .24 + .08 * sin(time * .6) * still; speaks(max(.02, eyes - 1, .8 * max(0, attack), .16 * (1 - sleeps)), time);
    arms.forEach((arm, k) => {
      const { upper, lower, hand } = drawn[k]!, have = arm.late === 0 ? 1 : out[arm.late - 1]!, wave = arm.late === 0 && arm.to[1] < 12 ? .3 : 1;
      upper.visible = lower.visible = hand.visible = have > .02; if (have <= .02) return;
      from.set(arm.at[0] * mass.scale.x, arm.at[1] * mass.scale.y, arm.at[2]);
      to.set(arm.to[0] + wave * 4 * sin(time * 1.4 + k * 2) * still, arm.to[1] * (arm.to[1] > 12 ? swell : 1) + wave * 3 * cos(time * 1.1 + k) * still, arm.to[2]);
      // At him with all of them; in at once, when it is struck; and through the bars, when it is shut in.
      to.x -= max(0, attack) * (26 + (arm.to[1] > 12 ? 12 : 0)); to.y += max(0, attack) * 14 * (arm.to[1] > 12 ? -.4 : .5) + up * 9; to.z += max(0, attack) * 8;
      to.lerp(from, .55 * hit + .25 * abs(flees) + .5 * sleeps * (arm.late ? 1 : .3)); if (caged > 0) to.lerp(way.set(-58 + 10 * k, 26 + 20 * (k % 3) + 3 * sin(time * 2 + k), 34), .8 * caged);
      way.copy(to).sub(from); const far = way.length(), one = 17 * have, two = 14.6 * have, l = min(far, (one + two) * .99); way.normalize();
      const a = (one * one - two * two + l * l) / (2 * l || 1), h = Math.sqrt(max(0, one * one - a * a));
      pole.set(sign(arm.at[0]) * .5, 1, .3).addScaledVector(way, -pole.dot(way)).normalize(); mid.copy(from).addScaledVector(way, a).addScaledVector(pole, h); to.copy(from).addScaledVector(way, l);
      upper.position.copy(from); upper.scale.setScalar(have); upper.quaternion.setFromUnitVectors(down, way.copy(mid).sub(from).normalize());
      lower.position.copy(mid); lower.scale.setScalar(have); lower.quaternion.setFromUnitVectors(down, way.copy(to).sub(mid).normalize());
      hand.quaternion.copy(lower.quaternion).multiply(FLIP); hand.position.copy(to).addScaledVector(way, 5 * have); hand.scale.setScalar(have);
    });
  });
};
const FLIP = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), PI);

// ---- SCP-738 ------------------------------------------------------------------------------------------------------------

const VELVET: Look = { cloth: coat(0xa31b22, -.35, .08), dark: coat(0x74121a, -.35, .05), gear: hard(0xd2a544, .6, .14), web: coat(0x74121a, -.35, .05), glove: SKINS.pale, boot: hard(0x1a1214, .5), hood: cloth(0x1a1214) };
const GOLD = coat(0xe0b24a, .6, .18), WOOD = hard(0x5a2a1a, .28, .05), WOODEN = hard(0x3f1c12, .28, .04), PURPLE = coat(0x5a2a78, -.4, .07), PAPER = coat(0xf6efdc, -.3, .2), INKED = cloth(0x2a1a2e, 0);
const LEANS: Pose = like(EASY, {
  free: [1, 1], hips: [6, 50, -16], pelvis: [.12, .1, 0], chest: [.34, .12, .04], head: [-.24, 0, .06], feet: [[-1, -20, 0, -.2, 0], [13, -16, 0, .2, 0]],
  hands: [[-31, 17, 33, -.55, .12, .9, .2, .9, .2], [13, -3, 22, -.3, -.6, .8, 0, -.8, -.5]], elbows: [[-.6, -1, 0], [1, .1, -.4]],
});
/** SCP-738: whoever sits at that desk is somebody you can't refuse. One of his arms is much too long, and it holds your own card out to you. */
const deal: Build = kit => {
  const him = man(kit, .42, { ...ARMED }), { chest, head } = him, desk = kit.joint(him.stage, 0, 0, 0);
  legs(him, VELVET, { pads: false, shoes: null }); shirt(him, VELVET, { pads: false, loose: 1.02, collar: false });
  const speaks = face(kit, head, { skin: SKINS.pale, lean: .5, jaw: .7, nose: .6, old: .5, brows: 0x20161a, stern: .3 }); crop(head, 0x1b1418, { thick: .55, brow: .45, parted: 1.6 }); kit.face(head);
  // A very good smile.
  const smile = kit.joint(head, 0, 2.7, 4.9); smile.shape(coat(0xfffdf4, .1, .5), plate([[-1.9, .55], [-1, .16], [0, .04], [1, .16], [1.9, .55], [1.2, -.5], [0, -.86], [-1.2, -.5]], .5, .1), 0, 0, 0); for (let k = -2; k <= 2; k++) smile.shape(cloth(0xb8a99a), block(.07, 1, .54, .01), k * .55, -.2, .04);
  chest.shape(PAPER, plate([[-2.6, 23], [2.6, 23], [.4, 8], [-.4, 8]], .8, .15), 0, 0, 7.3); chest.shape(PURPLE, plate([[-.8, 22], [.8, 22], [1.2, 11], [0, 9], [-1.2, 11]], .7, .14), 0, 0, 8);
  for (const side of sides) { chest.shape(GOLD, plate(side > 0 ? [[.5, 7], [6.2, 17], [5, 19], [6, 21], [3, 24]] : [[-3, 24], [-6, 21], [-5, 19], [-6.2, 17], [-.5, 7]], .8, .2), 0, 0, 8); chest.shape(GOLD, block(8.6, 1.6, 9, .4), side * 9.6, 21.6, -.4, side * -.16); }
  for (const y of [5, 1]) chest.ball(GOLD, 0, y, 7, .8, .8, .4);
  // The desk: mahogany, brass at the corners, purple velvet on top, and a bill on it that a quill writes by itself.
  desk.shape(WOOD, block(66, 34, 24, 1.2), 0, 17.6, 8); desk.shape(WOODEN, block(71, 3.4, 29, 1), 0, 36, 8); desk.shape(PURPLE, block(64, .8, 22, .2), 0, 38, 8); desk.shape(WOODEN, block(69, 4, 27, 1), 0, 2, 8);
  for (const side of sides) { for (const [w, h, y] of [[18, 26, 19]] as const) { desk.shape(WOODEN, block(w, h, 1.2, .4), side * 20, y, 20.4); desk.shape(GOLD, new THREE.TorusGeometry(2, .5, 7, 18), side * 20, y, 21.6); } for (const z of [21, -5]) desk.shape(GOLD, block(3, 35, 3, .6), side * 33.4, 18, z); }
  desk.shape(WOODEN, block(18, 26, 1.2, .4), 0, 19, 20.4); desk.shape(GOLD, new THREE.CylinderGeometry(4.4, 4.4, 1, 28).rotateX(BACK), 0, 20, 21.2); desk.shape(WOODEN, new THREE.TorusGeometry(2.6, .4, 7, 24), 0, 20, 21.9);
  const bill = kit.joint(desk, 13, 38.6, 20); bill.shape(PAPER, block(13, .3, 14, .05), 0, 0, -6); const falls = kit.joint(bill, 0, 0, 1); falls.shape(PAPER, block(13, 10, .3, .05), 0, -5, 0); for (let k = 0; k < 5; k++) falls.shape(INKED, block(9 - k % 2 * 2, .5, .34, .05), -.6, -1.6 - k * 1.7, .05);
  const quill = kit.joint(bill, 1, 0, -5); quill.cord(PAPER, .34, [0, 0, 0], [2, 7, -1], [5, 13, -1]); quill.shape(coat(0xf2eee2, -.4, .16), plate([[.6, 3], [3.4, 6], [7.4, 14.6], [4.6, 13], [1.6, 9]], .3, .05), 0, 0, -1);
  sides.forEach((side, k) => { claws(him.hands[k]!, side, SKINS.pale, SKINS.pale, 7, { thick: .74, bend: .4, tip: .6 }); him.hands[k]!.ball(GOLD, side * .5, 3.6, .2, .9, .5, .9); him.fores[k]!.shape(PAPER, loft([[-12, 3, 3.2], [-14, 3, 3.2]], { round: 18, steps: 1 }), 0, 0, 0); });
  // Your own card, between two fingers.
  const card = kit.joint(him.hands[0], 0, 11.6, 1); card.shape(coat(0xf4f1e6, -.3, .3), block(9, 12.6, .5, .1), 0, 0, 0); card.shape(coat(0x7a3d8c, -.3, .1), block(7.4, 5.4, .54, .1), 0, 2.4, .04); for (let k = 0; k < 3; k++) card.shape(INKED, block(7 - k, .6, .54, .05), 0, -2 - k * 1.5, .04);
  drill(kit, him, {
    easy: LEANS, calm: .5,
    ready: like(LEANS, { hips: [6, 50, -19], chest: [.05, .3, 0], head: [.05, -.2, 0], hands: [[-16, 25, 24, -.1, .5, 1, .2, .6, .3], [12, 12, 16, -.3, .7, .6, -.4, 0, 1]] }),
    blow: like(LEANS, { hips: [4, 47, -9], chest: [.66, .05, 0], head: [-.5, 0, 0], hands: [[-14, 24, 50, -.1, -.1, 1, .1, -1, 0], [13, -3, 22, -.3, -.6, .8, 0, -.8, -.5]] }),
    // The smile stays, and the eyes go.
    hit: like(LEANS, { chest: [-.1, .1, 0], head: [.1, .1, 0], hips: [6, 50, -20], hands: [[-16, 16, 25, -.2, .4, 1, .2, .9, .3], LEANS.hands[1]] }),
    runs: like(LEANS, { hips: [0, 50, 0], chest: [.22, 0, 0], hands: [[-10, 6, 12, .1, .2, 1, 1, 0, 0], [8, 6, 9, -.6, .2, .9, -.6, 0, .8]] }),
    caged: t => like(LEANS, { hips: [0, 50, 0], pelvis: [0, .1, 0], chest: [.12, .1, 0], head: [.02, .4 * sin(t * .5), 0], feet: [[-6, -2, 0, -.2, 0], [6, 2, 0, .2, 0]], hands: [[-15, 18, 28 + 3 * sin(t * .9), -.3, .1, 1, .2, .9, .3], [13, 8, 12, -.3, .4, .9, -.5, .5, .6]] }),
    before: 'braced', sleeps: { hips: [6, 26, -18], chest: [.95, .1, 0], head: [.1, .5, 0], feet: [[-1, -8, 0, -.2, 0], [13, -6, 0, .2, 0]], hands: [[-12, 10, 27, -.3, .1, 1, .1, -1, 0], [10, 12, 24, -.6, .2, .8, 0, -1, 0]] },
  }, ({ time, fright, runs, down }) => {
    speaks(.3 * fright, time); smile.visible = true;
    desk.visible = runs < .02 && down < .5;
    quill.position.set(1 + 3.4 * sin(time * 3.1), .2 * abs(sin(time * 12)), -5 + 2 * sin(time * .7)); quill.rotation.z = .12 * sin(time * 12);
    falls.scale.y = 1 + .8 * (.5 + .5 * sin(time * .35)); card.visible = kit.wears('has_card', time) > .5 || time === 0;
  });
};
const ARMED = { hip: [5.4, -1.2, 0], thigh: 24, shin: 22.4, ankle: 5.2, waist: 7, shoulder: [11.7, 18.9, -.4], arm: 21, fore: 21, wrist: 4.6, neck: 26.6 } as const;

// ---- SCP-303 ------------------------------------------------------------------------------------------------------------

const RUST = coat(0x8a4032, -.2, .05), RUSTY = coat(0x64281f, -.2, .04), TEETH = coat(0xf0e6cc, .15, .2), MAW = coat(0x2a0708, 0, .02), DOORS = hard(0x5a636c, .4, .05), DOORED = hard(0x3a4149, .4, .04), LIGHT = lit(0xeafcff, 1.2);
const PEERS: Pose = like(EASY, {
  free: [1, 1], hips: [3, 43, -6], pelvis: [.2, .3, .1], chest: [.5, .1, .34], head: [-.3, -.1, .26], feet: [[-3, 9, 0, -.2, 0], [9, -9, 0, .5, 0]], knees: [[-.2, 0, 1], [.5, 0, 1]],
  hands: [[-9, -1, 20, .1, -.9, .4, .8, 0, .3], [15.4, 23, 10, .3, .3, .5, -.6, 0, .5]], elbows: [[-1, 0, -.6], [1, .2, -.4]],
});
/** SCP-303: starved and red-brown, without eyes, seen round the edge of a lit steel door frame; its head is all mouth. */
const behindDoor: Build = kit => {
  const him = man(kit, .5); bare(him, { skin: RUST, dark: RUSTY, muscle: .2, lean: .95 });
  const { head, stage, pelvis } = him, frame = kit.joint(stage, 1, 0, -2);
  frame.rotation.y = -.16;
  // The frame, and the dark in it that is no room.
  for (const side of sides) { frame.shape(DOORS, block(6.4, 108, 8, .9), side * 25, 54, -5); frame.shape(LIGHT, block(1.1, 98, 1, .2), side * 21.2, 50, -.6); for (let k = 0; k < 7; k++) frame.ball(DOORED, side * 25, 8 + k * 15, -.8, .9, .9, .6); }
  frame.shape(DOORS, block(57, 8, 8, .9), 0, 107, -5); frame.shape(LIGHT, block(43, 1.1, 1, .2), 0, 99.4, -.6); frame.shape(cloth(0x050608, 0), block(45, 102, .6, .1), 0, 51, -8);
  frame.shape(DOORED, block(57, 2.4, 9, .5), 0, 1, -5);
  // The mouth: gums the width of its head, human teeth far too big, and what is behind them.
  head.shape(RUST, loft([[-2, 3.4, 3.6], [1, 4.4, 4.6, .6], [5, 6, 6, .6], [10, 6.6, 6.6, -.2], [14.6, 5.4, 5.6, -.8], [17.4, 2.4, 2.8, -1]], { round: 32, steps: 4, fold: (a, _t, up) => .22 * sin(a * 9 + up) }), 0, 0, 0);
  const upper = kit.joint(head, 0, 9.4, 1.2), lower = kit.joint(head, 0, 5, 1.2);
  upper.shape(MAW, new THREE.SphereGeometry(1, 26, 14).scale(6.1, 3, 5.6), 0, -1.6, .8);
  for (const [part, up, dir] of [[upper, 0, -1], [lower, 0, 1]] as const) {
    part.shape(RUSTY, new THREE.TorusGeometry(5.9, 1.25, 9, 34, PI).rotateX(BACK).scale(1, 1.1, 1), 0, up, .4);
    for (let k = 0; k < 10; k++) { const a = .3 + k * (PI - .6) / 9; part.shape(TEETH, block(1.62, 3.1, 1, .3).rotateX(-.12 * dir).rotateY(BACK - a), 6 * cos(a), up + dir * 1.7, .4 + 6 * sin(a)); }
  }
  kit.face(head, 0);
  sides.forEach((side, k) => claws(him.hands[k]!, side, RUST, RUSTY, 11, { thick: .8, bend: .9, tip: .5, wide: .7 }));
  pelvis.shape(cloth(0x3a3630), loft([[5, 7.4, 5.4], [2, 8, 6], [-6, 8.6, 6.6], [-15, 9, 7], [-16, 7, 5]], { round: 30, steps: 4, fold: (a, t) => .9 * t * sin(a * 9) + folds(4, .5, [.3, .4, 1])(a, t, 0) }), 0, 0, 0);
  drill(kit, him, {
    easy: PEERS, calm: .4,
    ready: like(PEERS, { hips: [4, 42, -8], chest: [.4, .2, .2], head: [-.2, -.1, .12], hands: [[-10, 12, 19, .1, .2, 1, .6, 0, .5], PEERS.hands[1]] }),
    blow: like(PEERS, { hips: [-4, 40, 6], pelvis: [.3, .1, .1], chest: [.8, 0, .1], head: [-.8, 0, 0], feet: [[-8, 19, 0, -.1, 0], [9, -8, 0, .4, .5]], hands: [[-10, 16, 33, 0, .1, 1, .3, -1, 0], [15, 20, 12, .3, .3, .5, -.6, 0, .5]] }),
    hit: like(PEERS, { hips: [8, 43, -9], chest: [.3, .3, 0], head: [.1, .2, 0], hands: [[-5, 14, 11, .4, .6, .2, 0, 0, 1], [9, 16, 11, -.3, .6, .2, 0, 0, 1]] }),
    runs: like(PEERS, { chest: [.5, 0, 0], head: [-.5, 0, 0], hands: [[-9, 5, 16, .1, .1, 1, .8, 0, 0], [9, 5, 16, -.1, .1, 1, -.8, 0, 0]] }),
    caged: () => PEERS, before: 'braced', sleeps: { ...PEERS, hips: [2, 12, -6], chest: [.7, 0, .2], head: [.3, 0, .3] },
  }, ({ time, attack, fright, hit, runs }) => {
    const wide = .28 + .14 * sin(time * 1.9) + .8 * max(0, attack) + .3 * fright - .5 * hit;
    lower.position.y = 5.2 - 2.6 * max(0, wide); upper.rotation.x = -.16 * max(0, wide); lower.rotation.x = .2 * max(0, wide);
    frame.visible = runs < .3;
  });
};

// ---- SCP-4975 -----------------------------------------------------------------------------------------------------------

const HORN = coat(0x8d9290, .06, .05), HORNY = coat(0x656b6c, .1, .04), BONE = coat(0xcdc9b4, .12, .1);
/** SCP-4975: long and thin and grey, folded up under the ceiling, its neck a row of bones that turn one after another with a click. */
const clicks: Build = kit => {
  kit.turn(.62);
  const { body, joint } = kit, stage = joint(body), hips = joint(stage, 6, 62, -16), chest = joint(hips, 0, 16, 9);
  hips.shape(HORN, loft([[-6, 4, 4], [-1, 6.4, 5.2], [6, 5, 4.4, 2], [14, 5.6, 5, 6]], { round: 22, steps: 4, fold: (a, _t, up) => .4 * sin(up * 1.8) * abs(cos(a)) }), 0, 0, 0);
  chest.shape(HORN, loft([[-4, 5.4, 5, -3], [4, 8, 7.4, 1], [12, 8.4, 7.6, 5], [18, 5.4, 5.6, 9], [21, 3, 3.4, 11]], { round: 26, steps: 4, fold: (a, _t, up) => .6 * sin(up * 1.35) * abs(cos(a)) ** .6 }), 0, 0, 0);
  for (let k = 0; k < 7; k++) chest.shape(HORNY, new THREE.ConeGeometry(1, 4.4, 7).rotateX(-1.2), 0, 1 + k * 3, -5 + k * 1.7);
  // The neck: eleven bones on a line that is laid anew every frame, each turned a little further than the last.
  const bones = Array.from({ length: 11 }, (_, k) => { const b = joint(stage), w = 3.5 - .09 * k; b.shape(BONE, loft([[-2.4, w * .72, w * .72], [-1.2, w, w], [1.2, w, w], [2.4, w * .72, w * .72]], { round: 12, steps: 2 }), 0, 0, 0); for (const a of [0, 2.1, 4.2]) b.shape(HORNY, new THREE.ConeGeometry(.7, 3.6, 6).translate(0, 1.4, 0).rotateZ(-BACK).rotateY(a), w * .8 * cos(a), 0, -w * .8 * sin(a)); return b; });
  const skull = joint(stage); skull.shape(HORN, loft([[-6, 2.4, 2.6], [-2, 4.4, 4.6, .4], [4, 4.2, 4.2, .2], [8, 2.9, 2.8, 0], [10, 1.6, 1.6, -.1]], { round: 22, steps: 4 }).rotateX(BACK), 0, 0, 0);
  const beak = joint(skull, 0, .3, 7), under = joint(skull, 0, -1, 6);
  beak.shape(HORNY, loft([[-1, 3, 2.4, -.4], [6, 2, 1.6, -.1], [15, 1, .8, .6], [22, .15, .15, 1.7]], { round: 14, steps: 4 }).rotateX(BACK), 0, 0, 0); under.shape(HORNY, loft([[-1, 2.5, 1.1, .5], [6, 1.6, .8, .5], [14, .8, .5, .3], [18, .12, .12, .1]], { round: 14, steps: 4 }).rotateX(BACK), 0, 0, 0);
  const seen = joint(skull), shut = joint(skull); for (const side of sides) { seen.ball(lit(0xffe9a8, 1.1), side * 3.7, 1.4, 3.4, .9, .9, 1.1); shut.ball(HORNY, side * 3.7, 1.4, 3.4, 1, .4, 1.1); } kit.lids(seen, shut); kit.face(skull, 0);
  // Two arms and two legs of three bones that run out to points.
  const limb = () => ({ a: joint(stage), b: joint(stage), c: joint(stage) });
  const limbs = [limb(), limb(), limb(), limb()], long = [[27, 34, 22], [27, 34, 22], [40, 40, 9], [40, 40, 9]] as const;
  limbs.forEach(({ a, b, c }, k) => { const [x, y, z] = long[k]!, w = k < 2 ? 2.6 : 3.4; a.shape(HORN, loft([[2, w * .7, w * .7], [0, w * 1.2, w * 1.2], [-x * .5, w * .8, w * .8], [-x, w * .9, w * .9], [-x - 2, w * .5, w * .5]], { round: 16, steps: 4 }), 0, 0, 0); b.shape(HORN, loft([[2, w * .5, w * .5], [0, w * .95, w * .95], [-y * .4, w * .72, w * .72], [-y, w * .6, w * .6], [-y - 1.6, w * .3, w * .3]], { round: 16, steps: 4 }), 0, 0, 0); c.shape(HORNY, loft([[1.4, w * .4, w * .4], [0, w * .66, w * .66], [-z * .5, w * .4, w * .4], [-z, .12, .12]], { round: 12, steps: 4 }), 0, 0, 0); });
  const V = () => new THREE.Vector3(), from = V(), to = V(), way = V(), mid = V(), pole = V(), down = new THREE.Vector3(0, -1, 0), up = new THREE.Vector3(0, 1, 0), sway = new THREE.Quaternion(), e = new THREE.Euler(), turn = new THREE.Quaternion();
  const lay = (k: number, start: THREE.Vector3, wrist: THREE.Vector3, tip: THREE.Vector3, bend: Point): void => {
    const { a, b, c } = limbs[k]!, [one, two] = long[k]!; way.copy(wrist).sub(start); const far = way.length(), l = min(far, (one + two) * .995); way.normalize();
    const x = (one * one - two * two + l * l) / (2 * l || 1), h = Math.sqrt(max(0, one * one - x * x)); pole.set(...bend).addScaledVector(way, -pole.dot(way)).normalize(); mid.copy(start).addScaledVector(way, x).addScaledVector(pole, h); const end = V().copy(start).addScaledVector(way, l);
    a.position.copy(start); a.quaternion.setFromUnitVectors(down, way.copy(mid).sub(start).normalize()); b.position.copy(mid); b.quaternion.setFromUnitVectors(down, way.copy(end).sub(mid).normalize()); c.position.copy(end); c.quaternion.setFromUnitVectors(down, way.copy(tip).sub(end).normalize());
  };
  const neck = new THREE.CatmullRomCurve3([V(), V(), V(), V()]);
  kit.move((time, attack, hit) => {
    const { down: caged, flees, eyes } = kit.mood, ready = kit.stands('winds_up', time) + kit.stands('cocks', time), blow = max(0, attack), runs = abs(flees), fright = max(0, eyes - 1), sleeps = kit.stands('sleeps', time);
    sway.setFromEuler(e.set(0, body.rotation.y, 0)); stage.quaternion.copy(body.quaternion).invert().multiply(sway);
    const breath = sin(time * .9), step = time * 11;
    hips.position.set(6 - 4 * blow + 3 * hit, 62 + .8 * breath + 5 * ready - 8 * blow - 26 * sleeps - 6 * caged + 3 * runs * sin(step * 2), -16 + 10 * blow - 6 * hit); hips.rotation.set(.34 + .3 * blow - .18 * ready - .3 * hit + .3 * sleeps, 0, 0); chest.rotation.set(.36 + .24 * blow - .2 * ready + .2 * sleeps, .05 * breath, 0);
    hips.updateMatrix(); chest.updateMatrix(); const at = (x: number, y: number, z: number): THREE.Vector3 => V().set(x, y, z).applyMatrix4(chest.matrix).applyMatrix4(hips.matrix), hip = (x: number, y: number, z: number): THREE.Vector3 => V().set(x, y, z).applyMatrix4(hips.matrix);
    // Where its neck goes: an S that draws back before it strikes, and is out straight as it does.
    const root = at(0, 20, 11), head = V().set(-3 + 5 * sin(time * .7) * (1 - blow) * (1 - ready), 88 - 24 * blow + 10 * ready + 8 * hit - 42 * sleeps - 18 * caged, 34 + 30 * blow - 22 * ready - 12 * hit + 6 * caged);
    neck.points[0]!.copy(root); neck.points[1]!.copy(root).add(way.set(0, 13 - 6 * blow, 3 - 12 * ready)); neck.points[2]!.copy(head).add(way.set(0, 9 * (1 - blow), -11 - 2 * ready)); neck.points[3]!.copy(head);
    // Bone by bone: click, click. Faster the nearer it is to a blow or a fright, and not at all as it strikes.
    const rate = 1.1 + 5 * ready + 6 * min(1, fright + runs), clicking = time * rate, which = Math.floor(clicking) % 11, snap = min(1, (clicking % 1) * 6) * (1 - blow);
    bones.forEach((b, k) => { const u = (k + .5) / 11.4; neck.getPoint(u, b.position); neck.getTangent(u, way); b.quaternion.setFromUnitVectors(up, way.normalize()); const turned = k < which ? 1 : k === which ? snap : 0; b.quaternion.multiply(turn.setFromAxisAngle(up, k * .16 + 1.05 * turned + .8 * hit)); });
    skull.position.copy(head); skull.rotation.set(.16 + .3 * ready - .1 * blow + .5 * sleeps, .16 * sin(time * .7), .3 * sin(time * .31) + 2.4 * hit * (hit > .5 ? 1 : 0), 'YXZ'); under.rotation.x = .1 + .4 * blow + .12 * (snap > .5 ? 1 : 0) + .2 * fright;
    for (const [k, side] of [[0, -1], [1, 1]] as const) {
      // Its points stand on the floor like stilts, or come up over him.
      const lifts = side < 0 ? blow : .35 * blow, w = to.set(side * (19 + 3 * ready) - 6 * blow, 24 + 26 * ready + 14 * lifts - 10 * sleeps + 2 * breath * (1 - ready), 30 + 22 * lifts - 12 * ready + 6 * runs * sin(step + k * PI)).clone(), tip = V().set(side * 21 - 8 * blow, 2 + 30 * ready + 4 * lifts + runs * 8 * max(0, cos(step + k * PI)), 36 + 34 * lifts - 2 * ready + 10 * runs * sin(step + k * PI));
      if (caged > 0) { w.lerp(way.set(side * 15, 46 + 3 * sin(time + k), 30), caged); tip.lerp(way.set(side * 11, 62 + 4 * sin(time + k), 42), caged); }
      lay(k, from.copy(at(side * 8, 13, 6)).clone(), w, tip, [side * 1, .9, -.7]);
    }
    for (const [k, side] of [[2, -1], [3, 1]] as const) { const swing = runs * sin(step + (k === 2 ? PI : 0)), lift = runs * max(0, cos(step + (k === 2 ? PI : 0))); lay(k, hip(side * 5, -2, 0), V().set(side * 13, 8 + 10 * lift, -14 + (side < 0 ? 9 : -7) + 17 * swing), V().set(side * 13.6, .2 + 9 * lift, -8 + (side < 0 ? 9 : -7) + 17 * swing), [side * .5, .5, 1]); }
  });
};

export const NUMBERS_ONE: Readonly<Record<string, Build>> = { shoes: sleepKiller, tapper: statue, rat_swarm: flesh, gold: deal, twin: behindDoor, old_wing: clicks };
