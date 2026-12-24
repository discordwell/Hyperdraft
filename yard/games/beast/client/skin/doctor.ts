import * as THREE from 'three';
import type { Build } from './kit.ts';
import { coat, sides } from './kit.ts';
import { drill, like } from './drill.ts';
import { block, cloth, folds, hanging, hard, loft, man, type Hold, type Pose } from './man.ts';
import { EASY, legs, open, shirt, type Look } from './mtf.ts';
import { skirt } from './staff.ts';

// SCP-049, the plague doctor (2026-12-24, on a grown man's bones): a robe to the floor, a hood under a flat hat, a face of
// old ivory that he does not take off, his bag, and one gloved finger, which is the cure.
const { sin, max, min, PI } = Math;
const ROBE = cloth(0x1b1a26, .05), CAPE = cloth(0x262433, .06), IVORY = coat(0xe6d6b0, .06, .09), SEAM = cloth(0x5a3d28, 0), GLASS = coat(0x0c0d16, .55, .05), BRASS = hard(0xb48a3c, .6, .07), GLOVE = hard(0x17161f, .3, .04), BAG = hard(0x4a2c22, .25, .05), WINE = cloth(0x6e2a34, .05);
const LOOK: Look = { cloth: ROBE, dark: CAPE, gear: GLOVE, web: CAPE, glove: GLOVE, boot: hard(0x14131a, .3), hood: ROBE };
/** His bag hangs from his far hand by its handle. */
const BY: readonly [null, Hold] = [null, [0, 1.6, 0, 0, -1, .12, -1, 0, .1]];
const CALLS: Pose = like(EASY, {
  free: [1, 0], hips: [0, 51, 0], pelvis: [.01, -.1, 0], chest: [.06, -.06, 0], head: [.1, .22, .06], feet: [[-5, -2, 0, -.2, 0], [5, 3, 0, .2, 0]],
  hands: [[-9.6, 12, 14, .3, .42, .86, .2, -.86, .4], [17, -10, 3, 0, -1, .1, -1, 0, 0]], elbows: [[-1, -.7, -.3], [1, -.3, -.6]], tool: [17.6, -12, 3, .02, .3, 0],
});
export const doctor: Build = kit => {
  const him = man(kit, .5), { chest, head, tool } = him;
  legs(him, LOOK, { pads: false, loose: .96 });
  shirt(him, LOOK, { pads: false, broad: .92, loose: 1.12, collar: false });
  // The robe: from his belt to the floor, closed down the front with brass, a sash under it.
  const swings = skirt(kit, him, ROBE, [[10, 9.2, 7], [3, 11, 8.8], [-10, 13.4, 11, .4], [-26, 15.6, 13, .5], [-45, 18.4, 15.6, .5]], .04, .02);
  chest.shape(WINE, loft([[-4.4, 9.6, 7.3], [-1, 9.4, 7.1], [.6, 9.3, 7]], { round: 34, steps: 2, fold: folds(3, .35, [.5, .4, 1]) }), 0, 0, 0);
  for (let k = 0; k < 4; k++) { chest.shape(BRASS, block(3.4, .8, .7, .2), 0, 2.8 + k * 3.1, 7.7 + .12 * k); chest.ball(BRASS, 1.9, 2.8 + k * 3.1, 7.9 + .12 * k, .65); }
  // A cape over his shoulders, a chain across it, and a glass on the chain.
  chest.shape(CAPE, loft([[11.4, 15.4, 10.4, .2], [14, 15.2, 10, .2], [19, 14, 8.6, 0, 2.3], [23, 9.6, 6.6, -.4], [26, 5.8, 5.4, -.4]], { round: 48, steps: 5, fold: (a, t) => (1 - t) * (.9 * sin(a * 9 + 1) + .5 * sin(a * 4)) + .1 }), 0, 0, 0);
  chest.cord(BRASS, .34, [-7.4, 19.4, 7.4], [-4, 16.6, 10.2], [0, 15.4, 11], [4, 16.6, 10.2], [7.4, 19.4, 7.4]);
  for (const side of sides) chest.ball(BRASS, side * 7.4, 19.4, 7.4, 1);
  const vial = kit.joint(chest, 0, 15.2, 11.2);
  vial.shape(BRASS, new THREE.CylinderGeometry(.9, .9, 1.2, 14), 0, -.6, 0); vial.shape(coat(0x57d6b4, .2, .7), new THREE.CylinderGeometry(1, 1.3, 3.4, 16), 0, -2.9, 0);
  // His hood, open round his face.
  head.shape(ROBE, hanging([[-6, 8.8, 7.6, -.9], [-1, 6.4, 6.8, -.6], [5, 6, 7, -.5], [10, 5.6, 6.6, -.7], [13.4, 3.4, 4.4, -1]], [PI / 2 + .62, PI * 2.5 - .62], { round: 34, steps: 5, fold: folds(6, .4, [.1, .25, 1]) }), 0, 0, 0);
  // His face: a bald ivory brow, two round glasses let into it, and the beak, sewn down both its sides.
  head.shape(IVORY, loft([[-1, 2.6, 3, 1.4], [1.4, 3.7, 4.5, 1.2], [5, 4.4, 5.4, .9], [9, 4.4, 5.3, .6], [12.4, 3.2, 4, .3]], { round: 36, steps: 4 }), 0, 0, 0);
  head.shape(IVORY, loft([[3.6, 3.5, 3.4, -5.2], [6.6, 3.1, 2.9, -5.1], [11, 2.3, 2.1, -4.5], [15.6, 1.4, 1.35, -3.2], [19, .72, .75, -1.6], [20.4, .2, .25, -.7]], { round: 28, steps: 5 }).rotateX(PI / 2), 0, 0, 0);
  for (const side of sides) {
    const eye = kit.joint(head, side * 2.35, 7.9, 5.2); eye.rotation.y = side * .42;
    eye.shape(BRASS, new THREE.TorusGeometry(1.75, .42, 9, 26), 0, 0, 0); eye.shape(GLASS, new THREE.SphereGeometry(1.7, 22, 12).scale(1, 1, .42), 0, 0, -.05); eye.ball(coat(0xf4fbff, 0, .9), -.55, .6, .62, .34, .26, .14);
    head.cord(SEAM, .16, [side * 3.3, 4.6, 5.6], [side * 2.7, 4.3, 9.4], [side * 1.7, 3.5, 14], [side * .8, 2.2, 18]);
    for (let k = 0; k < 7; k++) { const u = k / 6; head.cord(SEAM, .14, [side * (3.35 - 2.4 * u), 5.2 - 2.4 * u ** 1.7, 6 + 11 * u], [side * (3.25 - 2.4 * u), 4 - 2.3 * u ** 1.7, 6.2 + 11 * u]); }
    head.ball(cloth(0x2a2118, 0), side * .62, 3.9, 14.4, .26, .3, .5);
  }
  kit.face(head);
  // The hat: flat, wide, its band the colour of wine.
  const hat = kit.joint(head, 0, 11.4, -.4);
  hat.shape(ROBE, new THREE.LatheGeometry([[0, -.4], [6, -.4], [11, -.5], [13.6, .1], [14, .6], [13.4, .9], [8, .7], [6.5, .9], [6.3, 3.4], [6.1, 6.4], [5.4, 7.2], [0, 7.4]].map(([x, y]) => new THREE.Vector2(x, y)), 48), 0, 0, 0);
  hat.shape(WINE, new THREE.CylinderGeometry(6.45, 6.62, 2, 36), 0, 1.9, 0); hat.shape(BRASS, block(2.8, 2.2, .6, .2), 0, 1.9, 6.6); hat.shape(WINE, block(1.6, 1.1, .7, .1), 0, 1.9, 6.7);
  // His bag, its mouth shut with a clasp, a saw's handle out of it.
  tool.cord(BAG, .75, [-3, -3.4, 0], [-2.6, 0, 0], [0, 1.2, 0], [2.6, 0, 0], [3, -3.4, 0]);
  tool.shape(BAG, loft([[-14.6, 5.4, 8.6, 0, 5], [-12, 5.6, 8.8, 0, 4], [-7, 4.6, 8.2, 0, 4], [-3.6, 2, 7.4, 0, 5], [-2.8, 1.6, 7.2, 0, 5]], { round: 32, steps: 3, fold: folds(8, .25, [.6, .3, 1]) }).rotateY(PI / 2), 0, 0, 0);
  tool.shape(BRASS, block(15.4, 1, 2.6, .2), 0, -3, 0); tool.shape(BRASS, block(2.4, 2.6, .8, .2), 0, -4.8, 3); for (const side of sides) tool.shape(BRASS, block(1.8, 2, 1.8, .3), side * 7.6, -13.6, 4.6);
  tool.cord(cloth(0x7a5230, .03), .8, [5.4, -3, -.4], [7, 1.6, -.6], [5.6, 3.6, -.6], [4, 1.4, -.5]);
  sides.forEach((side, k) => open(him.hands[k]!, side, GLOVE, k === 0 ? .14 : .9));
  const page = (t: number): Hold => [-6 + 4.5 * sin(t * 9), 13.4 + 1.2 * sin(t * 1.4), 18.6, .25, -.35, .9, .1, -.9, -.3];
  drill(kit, him, {
    easy: CALLS, calm: .5, grips: BY,
    ready: like(CALLS, { hips: [0, 50.6, 1], chest: [.14, -.2, 0], head: [.12, .3, -.08], hands: [[-10, 19, 23, .12, .1, 1, .1, -1, .1], CALLS.hands[1]] }),
    // One finger, a step nearer.
    blow: like(CALLS, { hips: [0, 49, 9], pelvis: [.1, .2, 0], chest: [.24, .22, 0], head: [-.06, -.1, 0], feet: [[-6, -10, 0, -.2, .5], [6, 13, 0, .1, 0]], hands: [[-5, 19, 35, .04, .04, 1, .1, -1, .05], CALLS.hands[1]], elbows: [[-1, -.5, 0], [1, -.3, -.6]] }),
    // Offended: his hand is at the brim of his hat.
    hit: like(CALLS, { hips: [-1, 50, -6], pelvis: [-.04, -.1, 0], chest: [-.16, -.1, -.04], head: [-.14, .1, .1], feet: [[-6, -10, 0, -.3, 0], [5, 3, 0, .2, 0]], hands: [[-10, 42.6, 9, .5, .4, .5, .3, -.6, -.6], CALLS.hands[1]], elbows: [[-1, .3, .2], [1, -.3, -.6]] }),
    runs: like(CALLS, { chest: [.14, 0, 0], head: [.02, .1, 0], hands: [[-8, 6, 13, .3, .2, .9, .4, -.7, .3], CALLS.hands[1]] }),
    // He looks the lock over, bends to it, and shakes his head at it.
    caged: t => { const bends = .5 + .5 * sin(t * .7); return like(CALLS, { hips: [0, 50.6, 2], chest: [.12 + .16 * bends, -.1, 0], head: [.16, .1 + .3 * max(0, sin(t * .35)) * sin(t * 4), 0], hands: [[-8, 14 - 4 * bends, 22, .1, .2, 1, .3, -.8, 0], CALLS.hands[1]] }); },
    // Writing a full slip down (2026-12-23; mechanics/cage/foes/scp_049.ts): his beak over it, his finger along its lines.
    own: (p, now) => { const writes = kit.wears('writes', now.time); return writes < .01 ? p : { ...p, head: [p.head[0] + .3 * writes, p.head[1] - .12 * writes, p.head[2]], hands: [p.hands[0].map((v, k) => v + (page(now.time)[k]! - v) * writes) as unknown as Hold, p.hands[1]] }; },
  }, ({ time, hit, fright }) => {
    swings();
    vial.rotation.z = .16 * sin(time * 2.1) - .5 * hit; hat.rotation.set(-.2 * hit, 0, -.03 - .14 * hit); hat.position.y = 11.4 + 1.6 * hit + .8 * min(1, fright);
  });
};
