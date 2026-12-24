import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, sides } from './kit.ts';
import { bare, chestFold, claws, foot } from './bare.ts';
import { KNEELS, drill, like } from './drill.ts';
import { face, SKINS } from './face.ts';
import { ease } from './foe-pose.ts';
import { block, cloth, folds, hard, letters, lit, loft, man, plate, rod, strap, type Hold, type Pose, type Ring } from './man.ts';
import { EASY, boot, fist, legs, open, shirt, type Look } from './mtf.ts';
import { skirt } from './staff.ts';
import { flame } from './units2.ts';
import type { Bead } from './soft.ts';
import { Soft } from './soft.ts';

// The numbers of the offices and the yard (2026-12-24), and the two men who are half on their way to being one: a Fire
// Eater, who has not been out of his mask for years, and D-9341. Each has the rule of the thing whose place it took, and
// one large part of it that shows the rule.
const { sin, cos, abs, max, min, PI, sign, floor } = Math;
const BACK = PI / 2;

// ---- Epsilon-9, Fire Eaters ---------------------------------------------------------------------------------------------

const ASHEN: Look = { cloth: cloth(0x6f7b80, .06), dark: cloth(0x4b5458), gear: hard(0x3a4146, .2), web: cloth(0x2a2f33), glove: cloth(0x26292c), boot: hard(0x1f2225, .2), hood: cloth(0xb9bfae, .08) };
const LANCED: Pose = like(EASY, {
  hips: [0, 51, 0], pelvis: [.02, -.15, 0], chest: [.05, -.05, 0], head: [.1, .1, 0], feet: [[-7.6, -3, 0, -.35, 0], [7.6, 4, 0, .25, 0]],
  tool: [-13.4, 5, 10, .95, -.2, 0], elbows: [[-1, -.4, -.7], [1, -.5, -.3]],
});
/** A Fire Eater: a long grey fire coat scorched at the hem, a pale old gas mask, and a lance with a blue flame; the dial of his bottle is as large as his face. */
const fireEater: Build = kit => {
  const him = man(kit, .6), look = ASHEN, { chest, head, tool, pelvis } = him, rubber = hard(0x2b3134, .08), pale = coat(0xc6cbb6, -.1, .08), steel = hard(0x9fabb1, .5, .06);
  legs(him, { ...look, cloth: look.dark }, { pads: false }); shirt(him, look, { pads: false, broad: 1.04, loose: 1.1, collar: false });
  const swings = skirt(kit, him, look.cloth, [[9, 10.4, 7.8], [3, 11.4, 9], [-8, 13.2, 11, .3], [-22, 15, 12.8, .3], [-36, 16.6, 14, .2]], .12, .2);
  const hems = skirt(kit, him, cloth(0x1b1917, .02), [[-31, 16.3, 13.8, .25], [-34, 16.7, 14.2, .2], [-37.4, 17, 14.4, .2]], .12, .2);
  chest.shape(look.cloth, loft([[21.6, 9.4, 6.6, -.3], [25.6, 6.8, 6.6, 0], [29.4, 7, 7, .2], [29.6, 6, 6, .2], [25, 5, 5, -.2]], { round: 30, steps: 4, fold: folds(6, .4, [.5, .4, 1]) }), 0, 0, 0);
  for (const y of [18, 11.4, 5]) { chest.shape(steel, block(6.4, 1.8, 1, .3), 0, y, 8.6 - y * .02); chest.shape(rubber, block(2, 3, 1, .3), 3, y, 8.7 - y * .02); }
  pelvis.shape(rubber, loft([[3.6, 11.2, 8.6, 0], [6.6, 11, 8.5, 0]], { round: 30, steps: 1 }), 0, 0, 0); pelvis.shape(steel, block(4.4, 3.8, 1.2, .3), 0, 5.2, 8.8);
  for (const side of sides) strap(chest, rubber, [[side * 6, 4, 8.8], [side * 7, 15, 8.8], [side * 7, 24, 4], [side * 6.4, 23.4, -5], [side * 5.4, 12, -9]], 2.6, .9, [0, 12, 0]);
  flame(chest, [-6.8, 15.4, 8.8], 3.4); flame(him.arms[1], [2.4, -4, 4.4], 3.6, .5);
  // The mask: pale rubber to his neck, two round dark glasses, the snout with its hose.
  head.shape(pale, loft([[-2.6, 4.2, 4.4, -.4], [0, 4, 4.8, .4], [3, 4.6, 5.8, .6], [7.4, 5.2, 6.2, 0], [11, 4.9, 5.8, -.2], [13.6, 3, 3.6, -.4]], { round: 32, steps: 4, fold: folds(9, .16, [.4, .4, 1]) }), 0, 0, 0);
  const seen = kit.joint(head), shut = kit.joint(head);
  for (const side of sides) { const at = (p: Piece, c: number, g: THREE.BufferGeometry): void => p.shape(c, g.rotateX(BACK).rotateY(side * .34), side * 2.5, 7.4, 5.4); at(head, rubber, new THREE.CylinderGeometry(2.5, 2.7, 1.6, 24)); at(head, steel, new THREE.TorusGeometry(2.1, .34, 7, 24).rotateX(BACK).translate(0, .9, 0)); at(seen, hard(0x0d171c, .85, .02), new THREE.SphereGeometry(2, 20, 12).scale(1, .5, 1).translate(0, .7, 0)); at(seen, lit(0xbfe9ff, .9), new THREE.SphereGeometry(.4, 8, 6).translate(-.6, 1.5, -.7)); at(shut, rubber, new THREE.CylinderGeometry(2, 2, 1.9, 20)); }
  kit.lids(seen, shut); kit.face(head);
  head.shape(rubber, new THREE.CylinderGeometry(2.1, 2.5, 3, 20).rotateX(BACK + .3), 0, 2.4, 6.4); head.shape(steel, new THREE.TorusGeometry(2.2, .4, 7, 20).rotateX(.3), 0, 1.9, 7.8);
  for (const side of sides) strap(head, rubber, [[side * 3.4, 9.4, 4.4], [side * 5.3, 9, 0], [side * 3.6, 9, -5]], 1.4, .4, [0, 8, 0]);
  // The bottle on his back, and the dial on it, turned so that you can read it past his shoulder.
  const flask: [number, number][] = [[0, -18], [5.8, -18], [6.8, -16], [6.8, 14], [5.4, 18.6], [2.4, 20.6], [2.2, 23], [0, 23]];
  chest.shape(hard(0x2d6a63, .35, .06), new THREE.LatheGeometry(flask.map(([r, y]) => new THREE.Vector2(r, y)), 28), 3.4, 15, -14.4); for (const y of [2, 24]) chest.shape(rubber, new THREE.CylinderGeometry(7.1, 7.1, 2.2, 26), 3.4, y, -14.4); chest.shape(steel, new THREE.CylinderGeometry(3.2, 3.2, 2, 16), 3.4, 39.6, -14.4);
  const dial = kit.joint(chest, 15.6, 29, -8); dial.rotation.y = .5; dial.shape(rubber, new THREE.CylinderGeometry(6.4, 6.4, 2.6, 30).rotateX(BACK), 0, 0, 0); dial.shape(steel, new THREE.TorusGeometry(6.2, .7, 8, 34), 0, 0, 1); dial.shape(lit(0xf3f6ee, .55), new THREE.CylinderGeometry(5.6, 5.6, .6, 30).rotateX(BACK), 0, 0, 1.2);
  dial.shape(lit(0x2fa35e, .6), new THREE.TorusGeometry(4.4, .8, 6, 18, PI * .62).rotateZ(-.1), 0, 0, 1.7); dial.shape(lit(0xd2342c, .6), new THREE.TorusGeometry(4.4, .8, 6, 10, PI * .34).rotateZ(PI * .78), 0, 0, 1.7); chest.cord(rubber, 1, [15.6, 23, -8.4], [12, 21, -11], [8, 24, -13]);
  const needle = kit.joint(dial, 0, 0, 2.2); needle.shape(cloth(0x111315, 0), plate([[-.5, -1], [.5, -1], [.12, 4.6], [-.12, 4.6]], .4, .05), 0, 0, 0); needle.ball(steel, 0, 0, 0, .9, .9, .5);
  // The lance: as long as he is to the shoulder, and its flame.
  rod(tool, steel, [0, 0, -14], [0, 0, 36], 1.15); rod(tool, rubber, [0, 0, -5], [0, 0, 5], 1.7); rod(tool, rubber, [0, 0, 12], [0, 0, 20], 1.7); rod(tool, hard(0x2d6a63, .35, .06), [0, 1.9, -12], [0, 1.9, 34], .6); rod(tool, steel, [0, 0, 36], [0, 0, 42], 1.8, 1.1); tool.shape(rubber, block(2, 5, 3, .5), 0, -3, -8);
  const tongue = kit.joint(tool, 0, 0, 42); for (const [r, l, c, k] of [[2.2, 15, 0x2a7bff, 0], [1.4, 11, 0x7fc4ff, .2], [.8, 7, 0xf2fbff, .4]] as const) tongue.shape(lit(c, 1.3), new THREE.LatheGeometry([[0, 0], [r * .7, .6], [r, 2.4], [r * .6, l * .55], [.05, l]].map(([a, b]) => new THREE.Vector2(a!, b!)), 14).rotateX(BACK), 0, 0, k);
  sides.forEach((side, k) => fist(him.hands[k]!, side, look.glove, null, 1.5));
  const hose = Array.from({ length: 20 }, () => { const r = kit.joint(chest); r.ball(rubber, 0, 0, 0, 1.7, 1.05, 1.7); return r; }), curve = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]), way = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const grips: readonly [Hold, Hold] = [[0, 0, 0, -.2, -.4, 1, 1, 0, .2], [0, 0, 16, -.3, .9, .3, -.6, .2, 0]], crowbar = kit.joint(him.hands[0]); crowbar.cord(steel, .8, [0, 0, 0], [-16, 0, 0], [-22, 0, 1.4], [-24, 0, 4]); crowbar.cord(steel, .8, [0, 0, 0], [12, 0, 0], [15, 0, -2]);
  drill(kit, him, {
    easy: LANCED, calm: .6,
    ready: like(LANCED, { hips: [0, 48.6, -2], pelvis: [.03, -.4, 0], chest: [.08, -.2, 0], head: [.06, .5, 0], tool: [-6, 14, 14, .1, .3, 0], feet: [[-9, -9, 0, -.6, 0], [8, 9, 0, .1, 0]] }),
    blow: like(LANCED, { hips: [0, 47, 8], pelvis: [.1, 0, 0], chest: [.28, 0, 0], head: [-.12, 0, 0], tool: [-3, 12, 22, .16, -.1, 0], feet: [[-9, -11, 0, -.3, .5], [8, 13, 0, .1, 0]] }),
    hit: like(LANCED, { hips: [-1, 49, -6], chest: [-.18, 0, -.05], head: [.2, .1, .05], tool: [-12, 12, 9, .1, -.4, .2], feet: [[-9, -12, 0, -.5, 0], [8, 3, 0, .2, 0]] }),
    runs: like(LANCED, { chest: [.26, 0, 0], head: [-.16, 0, 0], tool: [-8, 4, 13, .7, .1, 0] }),
    // The lance is down, and he takes the crowbar to the hinges.
    caged: t => { const k = max(0, sin(t * 2.7)); return like(LANCED, { hips: [0, 47, 4], pelvis: [.08, .1, 0], chest: [.26 + .1 * k, .1, 0], head: [.04, 0, 0], free: [1, 1], hands: [[-8, 14 + 5 * k, 22, -.1, .4, 1, .9, 0, .2], [5, 15 + 3 * k, 21, -.3, .4, 1, -.6, -.3, .2]], tool: [16, -40, -12, 1.5, .4, 0] }); },
    grips, before: 'braced',
  }, ({ time, attack, hit, fright, down, runs }) => {
    swings(); hems(); crowbar.visible = down > .5;
    needle.rotation.z = kit.wears('spent_gas', time) > .5 ? 1.15 : -.9 + .04 * sin(time * 9);
    const out = kit.wears('spent_gas', time) > .5 || down > .5 ? 0 : 1, big = out * (.5 + 1.1 * max(kit.stands('braced', time), attack, 0)) * (1 - .8 * max(hit, fright)); tongue.visible = big > .02; tongue.scale.set(big, big, max(.01, big * (1 + .12 * sin(time * 31)))); void runs;
    const m = new THREE.Vector3(0, 1.4, 8.4).applyEuler(head.rotation).add(head.position); curve.points[0]!.copy(m); curve.points[1]!.copy(m).add(way.set(1 + 4 * hit, -7, 5)); curve.points[2]!.set(9 + 2 * sin(time * 1.4), 16, 14); curve.points[3]!.set(11, 5, 7);
    hose.forEach((r, k) => { curve.getPoint(k / 19, r.position); curve.getTangent(k / 19, way); r.quaternion.setFromUnitVectors(up, way.normalize()); });
  });
};

// ---- D-9341 -------------------------------------------------------------------------------------------------------------

const CHALK = coat(0xe9e7e2, -.4, .14), BLEACHED = cloth(0xd9d5cc, .1), SCORED = cloth(0x4a4745, 0);
const COUNTS: Pose = like(EASY, {
  free: [1, 1], hips: [2, 9, -8], pelvis: [-.1, 0, 0], chest: [.46, .05, 0], head: [-.12, .1, 0], feet: [[-6, 15, 0, -.15, 0], [6, 17, 0, .15, 0]], knees: [[-.25, 1, .4], [.25, 1, .4]],
  hands: [[-5, 2, 24, .8, -.2, .4, -.2, 0, -1], [6, 6, 25, -.8, -.2, .4, .2, 0, -1]], elbows: [[-1, -.2, .1], [1, -.2, .1]],
});
/** D-9341: chalk white, folded up on the floor with no face left, ninety-nine days scored over his own arms and scalp. */
const lastDay: Build = kit => {
  const him = man(kit, .7), { chest, head, pelvis } = him; bare(him, { skin: CHALK, muscle: .1, lean: .7 });
  // What is left of his jumpsuit, washed white.
  const rags = (rings: readonly Ring[], seed: number, deep = .7): THREE.BufferGeometry => loft(rings, { round: 34, steps: 5, fold: folds(seed, deep, [.2, .3, 1], [.8, .3, 1]) });
  chest.shape(BLEACHED, rags([[-4, 8.6, 6], [4, 8.4, 5.9], [10, 9.6, 6.6], [16, 11, 7.2], [20.6, 9.4, 5.8], [22, 7, 5]], 3), 0, 0, 0); pelvis.shape(BLEACHED, rags([[-8, 6, 5.4], [-3, 9.2, 6.8], [3, 9, 6.4], [8, 8.6, 6]], 5), 0, 0, 0);
  him.thighs.forEach((t, k) => t.shape(BLEACHED, rags([[3, 4.6, 5], [0, 6, 6.4], [-10, 5.7, 6.2], [-20, 5, 5.4], [-25, 4.9, 5.3]], k + 8), 0, 0, 0)); him.shins.forEach((t, k) => t.shape(BLEACHED, loft([[1, 4.6, 4.9], [-5, 4.6, 5], [-10, 4.8, 5.2], [-11.4, 4.4, 4.8]], { round: 26, steps: 4, fold: (a, u, y) => folds(k + 2, .8, [.8, .3, 1])(a, u, y) + (u > .8 ? .9 * sin(a * 7) * (u - .8) * 5 : 0) }), 0, 0, 0));
  letters(chest, SCORED, '9341', [0, 14.4, 0], 4.6, { skin: (x) => 7.6 * max(0, 1 - (x / 11.4) ** 2) ** .5, wide: .74, thick: .8 });
  // A face with nothing in it: two shallow places where the eyes were.
  head.shape(CHALK, loft([[-2.6, 3, 3.3, -.6], [0, 3.2, 4, .3], [1.6, 3.5, 4.6, .8], [4.4, 4.1, 5.2, .4], [8, 4.4, 5.6, 0], [11.2, 4, 5, -.2], [13.6, 1.8, 2.4, -.4]], { round: 40, steps: 5, fold: (a, _t, y) => { const f = max(0, sin(a)), x = cos(a) * 4.3; return f * (-.75 * (Math.exp(-(((abs(x) - 1.7) / 1) ** 2)) * Math.exp(-(((y - 7) / 1.1) ** 2))) + .5 * Math.exp(-((x / .8) ** 2)) * Math.exp(-(((y - 5) / 1.6) ** 2))); } }), 0, 0, 0); kit.face(head, 0);
  for (const side of sides) head.ball(CHALK, side * 4.2, 6.4, -.4, .5, 1.5, 1);
  // The days: four strokes and one across, wherever there is room on him.
  const tally = (p: Piece, at: Point, turn: number, size: number, tilt = 0): void => { for (let k = 0; k < 5; k++) p.shape(SCORED, block(k === 4 ? size * 1.5 : size * .13, k === 4 ? size * .13 : size, size * .12, .01).rotateZ(k === 4 ? .5 : .06 * (k - 1)).translate(k === 4 ? 0 : (k - 1.5) * size * .32, 0, 0).rotateX(tilt).rotateY(turn), ...at); };
  for (const [a, y, r] of [[.5, 11.4, 3.9], [1.3, 11.8, 4.4], [2.2, 11.2, 4.4], [-.2, 10.8, 4], [2.9, 10.6, 4.2], [.1, 8, 4.4]] as const) tally(head, [r * cos(a), y, r * 1.18 * sin(a)], BACK - a, 1.7, -.5);
  him.arms.forEach((p, k) => { for (let j = 0; j < 3; j++) tally(p, [(k ? 1 : -1) * 1.9, -3 - j * 4, 2.9 - j * .2], (k ? 1 : -1) * .6, 1.9); }); him.fores.forEach((p, k) => { for (let j = 0; j < 3; j++) tally(p, [(k ? 1 : -1) * 1.3, -2 - j * 3.6, -2.5 + j * .3], PI - (k ? 1 : -1) * .5, 1.8); });
  sides.forEach((side, k) => claws(him.hands[k]!, side, CHALK, CHALK, 6, { thick: .72, bend: .8, tip: .75 }));
  drill(kit, him, {
    easy: COUNTS, calm: .3,
    ready: like(COUNTS, { hips: [2, 24, -4], pelvis: [.2, 0, 0], chest: [.5, 0, 0], head: [-.4, .1, 0], feet: [[-8, -9, 0, -.3, 1], [8, 10, 0, .2, 0]], knees: [[-.5, .2, 1], [.5, .6, 1]], hands: [[-10, 12, 18, .1, .2, 1, .4, -.6, 0], [10, 8, 18, -.1, -.2, 1, -.4, -.6, 0]] }),
    blow: like(COUNTS, { hips: [0, 40, 8], pelvis: [.3, 0, 0], chest: [.5, 0, 0], head: [-.7, 0, 0], feet: [[-7, -14, 0, -.2, .7], [7, 13, 0, .1, 0]], knees: [[-.2, 0, 1], [.2, 0, 1]], hands: [[-7, 17, 28, .1, .1, 1, .1, -1, 0], [7, 13, 28, -.1, .1, 1, -.1, -1, 0]] }),
    hit: like(COUNTS, { chest: [.7, 0, 0], head: [.3, 0, 0], hands: [[-3, 4, 20, .8, .1, .4, -.2, 0, -1], [4, 8, 21, -.8, .1, .4, .2, 0, -1]], feet: [[-5, 11, 0, 0, 0], [5, 12, 0, 0, 0]] }),
    runs: like(COUNTS, { chest: [.3, 0, 0], head: [-.2, 0, 0], hands: [[-10, 3, 9, .1, -.2, 1, 1, 0, 0], [10, 3, 9, -.1, -.2, 1, -1, 0, 0]], elbows: [[-1, 0, -1], [1, 0, -1]] }),
    // His whole back against the door: he has done this before.
    caged: t => { const k = .5 + .5 * sin(t * 1.4); return like(COUNTS, { hips: [0, 34 - 1.5 * k, 8 + 2 * k], pelvis: [-.3, 2.9, 0], chest: [-.05, 0, 0], head: [.3, 0, 0], feet: [[4, -14, 0, 2.9, 0], [-7, -17, 0, 3.2, 0]], knees: [[.2, .2, -1], [-.2, .2, -1]], hands: [[-15, 2, -6, -.2, -.4, -1, 0, -1, .2], [15, 2, -6, .2, -.4, -1, 0, -1, .2]], elbows: [[-1, 0, -.3], [1, 0, -.3]] }); },
    before: 'braced', sleeps: { chest: [.8, 0, 0], head: [.5, 0, 0] },
    own: (p, now) => { const back = kit.wears('back_turned', now.time); return back > 0 && now.runs < .02 && now.down === 0 ? { ...p, pelvis: [p.pelvis[0], p.pelvis[1] + 2.7 * back, 0], feet: [[p.feet[0][0] * (1 - 2 * back), p.feet[0][1] * (1 - 2 * back), 0, p.feet[0][3] + 2.7 * back, p.feet[0][4]], [p.feet[1][0] * (1 - 2 * back), p.feet[1][1] * (1 - 2 * back), 0, p.feet[1][3] + 2.7 * back, p.feet[1][4]]], knees: [[.3, 1, .4 - .9 * back], [-.3, 1, .4 - .9 * back]] } : p; },
  });
};

// ---- SCP-058 ------------------------------------------------------------------------------------------------------------

const HEART = coat(0x9c1f24, .22, .08), HEARTY = coat(0x64101a, .22, .05), FAT = coat(0xd98a62, .1, .08), VEIN = coat(0x4a1836, .25, .07), SHELL = coat(0x7a2620, .35, .05), TIP = coat(0x2a0c0e, .5, .03);
/** SCP-058: a bull's heart grown to the size of the bull, on four jointed legs, with four spined cords and a sting that grows every turn. */
const heart: Build = kit => {
  kit.turn(.5);
  const { body, joint } = kit, stage = joint(body), mass = joint(stage, 0, 47, 0), beat = (t: number): number => { const u = (t * 1.05) % 1; return Math.exp(-(((u - .1) / .06) ** 2)) + .6 * Math.exp(-(((u - .32) / .07) ** 2)); };
  mass.shape(HEART, loft([[-31, 1.4, 1.4, 5, 2, -8], [-26, 7, 7, 4, 2, -6], [-16, 17, 15, 2, 2, -3], [-3, 24, 21, 0, 2, 0], [9, 25, 22, -1, 2, 1], [19, 19, 17, -2, 2, 1], [24, 11, 10, -2, 2, 0], [26, 3, 3, -2]], { round: 46, steps: 5, fold: (a, _t, y) => 1.1 * sin(a * 2 + y * .16) * sin(y * .12) + .5 * sin(a * 9 + y * .4) - 1.6 * Math.exp(-((sin(a - 1.1 - y * .02) / .1) ** 2)) * (cos(a - 1.1) > 0 ? 1 : 0), shade: (a, _t, f) => .86 + .11 * f + .07 * sin(a * 21) }), 0, 0, 0);
  mass.shape(HEARTY, loft([[4, 8, 9, 6, 2, -20], [14, 12, 12, 5, 2, -17], [21, 8, 8, 3, 2, -13], [24, 2, 2, 2, 2, -12]], { round: 28, steps: 4 }), 0, 0, 0); mass.shape(HEARTY, loft([[5, 8, 9, 2, 2, 21], [14, 11, 11, 1, 2, 18], [21, 7, 7, 0, 2, 14], [24, 2, 2, 0, 2, 13]], { round: 28, steps: 4 }), 0, 0, 0);
  // Its own blood runs over it: fat in the groove, and veins that branch.
  for (const [k, c, w] of [[0, FAT, 1.9], [1, VEIN, 1.3], [2, VEIN, 1.1], [3, FAT, 1.4], [4, VEIN, .9], [5, VEIN, .8]] as const) { const path = Array.from({ length: 6 }, (_, j): Point => { const y = 18 - j * 8.4, r = 25.4 * Math.sqrt(max(.03, 1 - (max(0, 4 - y) / 33) ** 2 - (max(0, y - 6) / 24) ** 2)), a = .5 + k * .42 + .16 * sin(j * 1.7 + k) + j * .06; return [r * cos(a) - .22 * (18 - y) * .5, y, r * .88 * sin(a) + .6]; }); mass.cord(c, w, ...path); mass.cord(c, w * .55, path[2]!, [path[3]![0] + 6, path[3]![1] + 2, path[3]![2] + .4], [path[4]![0] + 9, path[4]![1], path[4]![2] - .4]); }
  // Two valves on top: each is open while one more card still reaches it.
  const valves = ([[-7, 25, 3, .22], [6, 26, -3, -.18]] as const).map(([x, y, z, lean], k) => { const v = joint(mass, x, y, z); v.rotation.z = lean; v.shape(HEART, new THREE.LatheGeometry([[5.6, -5], [4.6, 2], [5, 8], [6, 10.6], [5.4, 11.6], [4.4, 9.6], [3.9, 4]].map(([r, h]) => new THREE.Vector2(r!, h!)), 30), 0, 0, 0); v.shape(coat(0x1c0406, 0, .01), new THREE.CylinderGeometry(4.2, 4.2, .4, 24), 0, 7, 0); const open_ = joint(v); open_.shape(lit(0xff5a3c, .9), new THREE.TorusGeometry(4.6, .5, 7, 28).rotateX(BACK), 0, 10.4, 0); const lid = joint(v, 0, 10, 0); for (let j = 0; j < 3; j++) lid.shape(FAT, new THREE.SphereGeometry(3.6, 14, 8, 0, 2 * PI, 0, 1.2).scale(1, .5, .8).translate(1.6, 0, 0).rotateY(j * 2.1), 0, 0, 0); void k; return { open_, lid }; });
  type Leg = { readonly hip: Point; readonly foot: Point; readonly a: Piece; readonly b: Piece; readonly c: Piece };
  const legs4: Leg[] = ([[-17, -8, 14, -44, 32], [17, -8, 14, 42, 34], [-14, -8, -12, -34, -30], [16, -8, -12, 40, -26]] as const).map(([x, y, z, fx, fz]) => { const a = joint(stage), b = joint(stage), c = joint(stage), seg = (p: Piece, l: number, w: number, tip = w * .7): void => { p.shape(SHELL, loft([[2, w * .7, w * .7], [0, w * 1.3, w * 1.2], [-2.4, w * .8, w * .8], [-l * .5, w * 1.05, w], [-l + 2, w * .8, w * .8], [-l, tip, tip]], { round: 14, steps: 3 }), 0, 0, 0); }; seg(a, 23, 3.4); seg(b, 27, 2.7); c.shape(TIP, loft([[1.4, 1.8, 1.8], [0, 2.2, 2.2], [-9, 1.4, 1.4], [-18, .14, .14]], { round: 12, steps: 4 }), 0, 0, 0); return { hip: [x, y, z], foot: [fx, 0, fz], a, b, c }; });
  // Four cords with thorns, and the sting: laid anew every frame.
  const soft = joint(stage), skin = new Soft(soft), cords = [0, 1, 2, 3].map(() => skin.limb(HEARTY, 26, 7)), stalk = skin.limb(SHELL, 30, 10), thorns = Array.from({ length: 32 }, () => { const t = joint(stage); t.shape(TIP, new THREE.ConeGeometry(.5, 3.4, 5).translate(0, 1.7, 0), 0, 0, 0); return t; }), rings = Array.from({ length: 13 }, () => { const r = joint(stage); r.shape(SHELL, new THREE.TorusGeometry(3.4, .9, 7, 18).rotateX(BACK), 0, 0, 0); return r; }), sting = joint(stage); sting.shape(TIP, loft([[-3, 2, 2], [0, 3.4, 3.4], [4, 2.6, 2.6], [16, .1, .1, 3.4]], { round: 14, steps: 4 }), 0, 0, 0);
  const V = () => new THREE.Vector3(), way = V(), from = V(), to = V(), mid = V(), pole = V(), down = new THREE.Vector3(0, -1, 0), up = new THREE.Vector3(0, 1, 0), sway = new THREE.Quaternion(), e = new THREE.Euler(), p0 = V(), p1 = V();
  kit.move((time, attack, hit) => {
    const { down: caged, flees, eyes } = kit.mood, ready = kit.stands('crouches', time), hides = kit.stands('hides', time), blow = max(0, attack), runs = abs(flees), fright = max(0, eyes - 1), quick = 1 + fright * 1.4 + runs, pulse = beat(time * quick) * (1 - hit), stage_ = 1 + kit.wears('sting_2', time) + kit.wears('sting_3', time) + kit.wears('sting_4', time), sleeps = kit.stands('sleeps', time);
    sway.setFromEuler(e.set(0, body.rotation.y, 0)); stage.quaternion.copy(body.quaternion).invert().multiply(sway);
    const step = time * 13;
    mass.position.set(-6 * blow, 47 - 7 * ready + 3 * blow - 5 * hit - 20 * sleeps + 1.6 * runs * sin(step * 2) + (time === 0 ? 0 : .7 * sin(time * 1.1)), 9 * blow - 4 * hit); mass.rotation.set(.1 + .24 * blow - .14 * ready, 0, .04 * sin(time * .8) + .12 * hit); mass.scale.set(1 + .05 * pulse, 1 - .03 * pulse, 1 + .06 * pulse);
    mass.updateMatrix();
    valves.forEach(({ open_, lid }, k) => { const shut = max(hides, kit.wears(k === 0 ? 'eye_2' : 'eye_1', time)); open_.visible = shut < .5; lid.scale.setScalar(.35 + .65 * shut); lid.position.y = 8 + 3 * shut; });
    legs4.forEach(({ hip, foot: at, a, b, c }, k) => {
      const phase = step + (k === 0 || k === 3 ? 0 : PI), lift = runs * max(0, cos(phase)), swing = runs * sin(phase) * 12;
      from.set(...hip).applyMatrix4(mass.matrix); to.set(at[0] * (1 + .1 * ready) - 6 * blow * (k < 2 ? 1 : 0), 17 + 10 * lift + 30 * hides, at[2] * .82 + swing + (k === 0 ? 8 * blow : 0));
      way.copy(to).sub(from); const far = way.length(), one = 23, two = 27, l = min(far, (one + two) * .995); way.normalize(); const x = (one * one - two * two + l * l) / (2 * l), h = Math.sqrt(max(0, one * one - x * x)); pole.set(sign(at[0]) * .45, 1, 0).addScaledVector(way, -pole.dot(way)).normalize(); mid.copy(from).addScaledVector(way, x).addScaledVector(pole, h); to.copy(from).addScaledVector(way, l);
      a.position.copy(from); a.quaternion.setFromUnitVectors(down, way.copy(mid).sub(from).normalize()); b.position.copy(mid); b.quaternion.setFromUnitVectors(down, way.copy(to).sub(mid).normalize()); c.position.copy(to); c.quaternion.setFromUnitVectors(down, way.set(at[0] * 1.08 - 6 * blow * (k < 2 ? 1 : 0), 10 * lift + 30 * hides, at[2] + swing).sub(to).normalize());
    });
    let thorn = 0;
    cords.forEach((n, k) => { const side = k % 2 ? 1 : -1, high = k < 2 ? 1 : -.4, whip = time * (1.5 + k * .2) + k * 1.7, beads = Array.from({ length: 6 }, (_, j): Bead => { const u = j / 5, a = side * (.4 + 2.5 * u) + .3 * sin(whip + u * 4) + (side < 0 ? 0 : 0), r = 21 + 26 * sin(u * PI * .8) * (1 - .3 * caged) + 9 * blow * u; return [mass.position.x + r * sin(a) * (side < 0 ? 1 : 1) * 1.05 - 22 * blow * u, mass.position.y + high * 8 + 10 * u * high + 6 * sin(whip * 1.2 + u * 5) + 6 * u, r * cos(a) * .8 + 4, 1.7 * (1 - .75 * u) + .1, 1.7 * (1 - .75 * u) + .1]; }); skin.lay(n, beads); for (let j = 0; j < 8; j++) { const t = thorns[thorn++]!, u = .12 + j * .115, r = skin.on(beads, u); t.position.set(r[0]!, r[1]!, r[2]!); t.quaternion.setFromUnitVectors(up, way.set(cos(j * 2.4), sin(j * 2.4), .4).normalize()); t.scale.setScalar(1 - .5 * u); } });
    // The sting: up over its back, one bone longer each turn, and down over him as it strikes.
    const long = .62 + .19 * (stage_ - 1), root = p0.set(15, 13, -13).applyMatrix4(mass.matrix), tail: Bead[] = Array.from({ length: 7 }, (_, j): Bead => { const u = j / 6, a = -.5 + u * (3.1 + .3 * sin(time * .9) * (1 - blow) - .5 * ready), r = 30 * long; return [root.x + (r * sin(a) * .5 + 8 * u) * (1 - blow) - blow * u * u * 58 * long - 34 * u * u * long * (1 - blow), root.y + (r * (1 - cos(min(a, 2.2))) + 26 * u * long) * (1 - .3 * blow) - blow * u * u * 14, root.z + 6 * u + blow * u * 46, 3.5 - 1.7 * u, 3.5 - 1.7 * u]; });
    skin.lay(stalk, tail); rings.forEach((r, k) => { const u = (k + .6) / 13.4, a = skin.on(tail, u); p0.set(a[0]!, a[1]!, a[2]!); const w = a[3]!; const b = skin.on(tail, u + .03); p1.set(b[0]!, b[1]!, b[2]!).sub(p0).normalize(); r.position.copy(p0); r.quaternion.setFromUnitVectors(up, p1); r.scale.setScalar(w / 3.1); });
    const end = skin.on(tail, 1); p0.set(end[0]!, end[1]!, end[2]!); const near = skin.on(tail, .95); p1.set(near[0]!, near[1]!, near[2]!); sting.position.copy(p0); sting.quaternion.setFromUnitVectors(up, p0.sub(p1).normalize()); sting.scale.setScalar(.72 + .16 * (stage_ - 1));
  });
};

// ---- ●●|●●●●●|●●|● -------------------------------------------------------------------------------------------------------

const FLATTER = coat(0x14171d, -.9, .01), EDGE = coat(0x20252e, -.6, .03);
const BENDS: Pose = like(EASY, {
  free: [1, 1], hips: [6, 53, -10], pelvis: [.5, 0, 0], chest: [.85, 0, 0], head: [-.1, .1, .1], feet: [[-6, -4, 0, -.2, 0], [7, 6, 0, .2, 0]],
  hands: [[-13, 13, 45, .1, .3, 1, .1, 1, 0], [11, 6, 48, -.1, .3, 1, -.1, 1, 0]], elbows: [[-1, .2, -.4], [1, .2, -.4]],
});
const LONG = { hip: [4.6, -1.2, 0], thigh: 25, shin: 25, ankle: 3.4, waist: 9, shoulder: [9.6, 25, -.4], arm: 27, fore: 29, wrist: 4, neck: 31 } as const;
/** ●●|●●●●●|●●|●: a flat black figure bent under the ceiling, faceless, arms to the floor, strands down its back; it takes what is said and draws it in. */
const taker: Build = kit => {
  const him = man(kit, .85, LONG), { chest, head, pelvis, stage } = him, s = (p: Piece, rings: readonly Ring[]): void => p.shape(FLATTER, loft(rings, { round: 26, steps: 5 }), 0, 0, 0);
  s(chest, [[-6, 5, 3.6], [4, 5.4, 4], [15, 8, 5.4], [22, 9.4, 5.4], [27, 6, 4.2], [32, 2.6, 2.8]]); s(pelvis, [[-6, 3.6, 3.4], [-1, 6.4, 4.8], [4, 6, 4.4], [10, 5, 3.6]]); s(head, [[-3, 2.4, 2.6], [2, 3.2, 4, .8], [7, 4, 5.2, .6], [11, 3.4, 4.4], [14, 1.4, 1.8]]); kit.face(head, 0);
  sides.forEach((_, k) => { s(him.arms[k]!, [[2.6, 1.6, 1.6], [0, 2.6, 2.6], [-13, 1.7, 1.8], [-27, 1.5, 1.6], [-28.4, 1, 1]]); s(him.fores[k]!, [[1.4, 1, 1], [0, 1.7, 1.8], [-12, 1.6, 1.6], [-29, 1, 1]]); s(him.thighs[k]!, [[3, 2, 2.2], [0, 3.6, 4], [-12, 2.6, 2.9], [-25, 1.8, 2], [-26.4, 1.2, 1.4]]); s(him.shins[k]!, [[1.4, 1.2, 1.4], [0, 1.9, 2.1], [-10, 1.7, 2, -.3], [-25, 1.1, 1.2]]); foot(him.feet[k]!, k ? 1 : -1, FLATTER, EDGE); him.feet[k]!.scale.setScalar(.86); });
  sides.forEach((side, k) => claws(him.hands[k]!, side, FLATTER, FLATTER, 13, { thick: .62, bend: .75, tip: .4, wide: 1.3 }));
  // Strands from the back of its head and along its spine.
  const hair = kit.joint(stage), soft = new Soft(hair), strands = Array.from({ length: 16 }, () => soft.limb(EDGE, 12, 5)), root = new THREE.Vector3();
  // What it closes round: the rings of your last noise, smaller and smaller, into its palms.
  const waves = [0, 1, 2, 3].map(() => { const w = kit.joint(stage); w.shape(lit(0xffd59a, .8), new THREE.TorusGeometry(10, .3, 6, 44).scale(.5, 1, 1), 0, 0, 0); return w; });
  drill(kit, him, {
    easy: BENDS, calm: .35,
    ready: like(BENDS, { hips: [6, 56, -12], pelvis: [.24, 0, 0], chest: [.5, 0, 0], head: [.1, .1, 0], hands: [[-28, 30, 24, -.2, .7, .7, .4, 0, 1], [26, 30, 24, .2, .7, .7, -.4, 0, 1]] }),
    blow: like(BENDS, { hips: [0, 50, 4], pelvis: [.6, 0, 0], chest: [.7, 0, 0], head: [-.4, 0, 0], hands: [[-8, 34, 54, .1, 0, 1, .4, -.6, 0], [8, 28, 54, -.1, 0, 1, -.4, -.6, 0]], feet: [[-6, -10, 0, -.2, .4], [7, 11, 0, .1, 0]] }),
    hit: like(BENDS, { hips: [10, 47, -16], pelvis: [1, 0, 0], chest: [1, 0, 0], head: [.5, 0, 0], hands: [[-4, 6, 26, .4, .5, .4, 0, 0, -1], [4, 8, 26, -.4, .5, .4, 0, 0, -1]] }),
    runs: like(BENDS, { pelvis: [.5, 0, 0], chest: [.6, 0, 0], hands: [[-9, 4, 34, .1, -.3, 1, .4, -.6, 0], [9, 4, 34, -.1, -.3, 1, -.4, -.6, 0]] }),
    // Its arms out between the bars with the palms up, waiting for a sound.
    caged: t => like(BENDS, { hands: [[-16, 24 + sin(t * .7), 52, .1, .1, 1, 0, 1, -.1], [14, 18 + sin(t * .7 + 1), 52, -.1, .1, 1, 0, 1, -.1]] }),
    before: 'looms', sleeps: { hips: [4, 11, -8], pelvis: [.1, 0, 0], chest: [1, 0, 0], head: [.6, 0, 0] },
  }, ({ time, attack, hit, runs, down }) => {
    strands.forEach((n, k) => { const u = k / 15, side = (k % 3 - 1) * .5; root.copy(him.at(k < 6 ? 'head' : 'chest', k < 6 ? [side * 5, 11 - k * .8, -3.4] : [side * 6, 27 - (k - 6) * 2.6, -4])); const beads = Array.from({ length: 5 }, (_, j): Bead => { const v = j / 4, w = .52 * (1 - .8 * v) + .06; return [root.x + v * (24 + 12 * u + 14 * runs) * (1 - .7 * hit) + 3 * sin(time * .9 + k + v * 3), root.y + v * (12 - 26 * u) - 18 * v * v * u + 3.4 * sin(time * .7 + k * 1.3 + v * 4), root.z - v * (20 + 8 * sin(k)) * (1 - .7 * hit), w, w]; }); soft.lay(n, beads); });
    const eats = max(0, attack), l = him.at('chest', [-1, 12, 52]);
    waves.forEach((w, k) => { const v = 1 - ((time * .55 + k / 4) % 1); w.visible = eats < .3 && runs < .1 && hit < .1; w.position.set(l.x - 40 * v * v, l.y + 4 * v, l.z + 14 * v); w.scale.setScalar(max(.05, 2.6 * v * v)); w.rotation.y = -.5; void down; });
  });
};

// ---- SCP-3008-2 ---------------------------------------------------------------------------------------------------------

const SHOP: Look = { cloth: cloth(0xf0c21c, .12), dark: cloth(0xc79a0e, .08), gear: hard(0x1f4e9e, .1, .06), web: cloth(0x1c3f82, .08), glove: coat(0xd8b7a2, -.3, .06), boot: hard(0x24262b, .3), hood: cloth(0x1c3f82) };
const TALL = { hip: [5, -1.2, 0], thigh: 47, shin: 47, ankle: 5.2, waist: 7, shoulder: [11.4, 18.9, -.4], arm: 28, fore: 29, wrist: 4.6, neck: 26.6 } as const;
const SERVES: Pose = like(EASY, {
  free: [1, 1], hips: [0, 97, 0], pelvis: [.04, 0, 0], chest: [.16, 0, 0], head: [.1, .05, .2], feet: [[-6, -4, 0, -.2, 0], [6, 5, 0, .25, 0]], knees: [[-.2, 0, 1], [.2, 0, 1]],
  hands: [[-3, -4, 14, .5, -.5, .4, 0, .2, -1], [3.4, -3, 15.4, -.5, -.5, .4, 0, .2, -1]], elbows: [[-1, -.1, -.2], [1, -.1, -.2]],
});
/** SCP-3008-2: the staff of the endless furniture store, polite the whole time, with no face, and legs twice as long as they should be. */
const staff: Build = kit => {
  const him = man(kit, .55, TALL), { chest, head, pelvis } = him, blue = cloth(0x2458b0, .1), look = SHOP, skin = look.glove;
  pelvis.shape(blue, loft([[-7, 5, 4.6], [-3, 8.6, 6.2, -.2], [2, 8.8, 6.2], [7.5, 8.4, 5.8]], { round: 30, steps: 5, fold: folds(3, .6, [.3, .4, 1]) }), 0, 0, 0); pelvis.shape(look.boot, loft([[5, 8.8, 6.2], [7, 8.7, 6.1]], { round: 28, steps: 1 }), 0, 0, 0);
  sides.forEach((side, k) => {
    him.thighs[k]!.shape(blue, loft([[4, 2, 2.4], [1, 5, 5.4], [-10, 4.8, 5.2], [-30, 3.9, 4.2], [-46, 3.6, 3.9], [-49, 2, 2.2]], { round: 24, steps: 6, fold: folds(side + 5, .7, [.06, .1, .9], [.95, .12, 1.2]) }), 0, 0, 0); him.shins[k]!.shape(blue, loft([[2, 2, 2.2], [0, 3.6, 3.9], [-14, 3.8, 4.1, -.3], [-34, 3.7, 4.1], [-44, 4, 4.6, .3], [-45, 3, 3.4, .3]], { round: 24, steps: 6, fold: folds(side + 11, .7, [.04, .12, 1], [.9, .16, 1]) }), 0, 0, 0); boot(him.feet[k]!, look.boot);
    him.fores[k]!.shape(skin, loft([[1.4, 1.6, 1.7], [0, 2.4, 2.5], [-8, 2.4, 2.3], [-29, 1.6, 1.5]], { round: 18, steps: 5 }), 0, 0, 0);
    him.arms[k]!.shape(skin, loft([[-8, 2.4, 2.6], [-20, 2.3, 2.5], [-28, 2.2, 2.4], [-29.4, 1.4, 1.6]], { round: 18, steps: 4 }), 0, 0, 0); him.arms[k]!.shape(look.cloth, loft([[3.4, 1.6, 1.8], [1, 4, 4.1], [-5, 4.2, 4.4], [-10, 4.1, 4.3], [-10.8, 3.4, 3.6]], { round: 24, steps: 4, fold: folds(side + 7, .5, [.8, .3, 1]) }), 0, 0, 0);
    claws(him.hands[k]!, side, skin, skin, 9, { thick: .8, bend: .5, tip: .7 });
  });
  chest.shape(look.cloth, loft([[-3, 8.6, 6], [3, 8.4, 6], [9, 9.4, 6.6, .2], [15, 11, 7, .3], [19.4, 11.6, 6.2], [22.4, 8.8, 5, -.3], [24.8, 4.8, 4.4, -.3]], { round: 34, steps: 5, fold: folds(1, .6, [.12, .2, 1.1], [.75, .2, .5]) }), 0, 0, 0);
  chest.shape(blue, loft([[23.4, 5.8, 5.2, -.4], [26.6, 4.3, 4.6, -.4], [26.7, 3.7, 4, -.4]], { round: 26, steps: 2 }), 0, 0, 0); chest.shape(blue, block(2, 10, .6, .1), 0, 18.6, 7.2, 0);
  // A badge with nothing on it, and a lanyard.
  chest.shape(hard(0xf7f8f4, .1, .3), block(6.4, 3.6, .7, .2), 5.2, 14.4, 7.6); chest.shape(blue, block(6.4, 1, .74, .1), 5.2, 15.7, 7.6); strap(chest, blue, [[-3.6, 24, 3], [-3, 17, 7.6], [0, 9, 7.8], [3, 17, 7.8], [3.6, 24, 3]], 1, .3, [0, 14, 0]); chest.shape(hard(0xf7f8f4, .1, .3), block(4, 5.4, .5, .1), 0, 6.6, 7.6);
  // A smooth head. There is no face on it, and it is listening.
  head.shape(skin, loft([[-3, 2.8, 3], [0, 3.1, 4, .4], [2, 3.8, 5, .7], [6, 4.6, 5.8, .4], [10, 4.4, 5.6, 0], [13.6, 2.2, 3, -.3], [14, .8, 1, -.3]], { round: 34, steps: 5 }), 0, 0, 0); for (const side of sides) head.ball(skin, side * 4.5, 6.4, -.4, .6, 1.7, 1.1); kit.face(head, 0);
  drill(kit, him, {
    easy: SERVES, calm: .8,
    ready: like(SERVES, { hips: [0, 92, -6], chest: [.1, 0, 0], head: [.1, 0, .3], feet: [[-7, 12, 30, -.1, -.25], [7, -8, 0, .3, 0]], knees: [[-.1, .4, 1], [.2, 0, 1]], hands: [[-26, 8, 14, -.4, .2, .8, .2, -1, 0], [26, 10, 10, .4, .2, .8, -.2, -1, 0]] }),
    blow: like(SERVES, { hips: [0, 86, 16], pelvis: [.14, 0, 0], chest: [.3, 0, 0], head: [-.06, 0, 0], feet: [[-7, 48, 0, 0, 0], [7, -18, 0, .2, .7]], hands: [[-22, 12, 16, -.4, .2, .9, .2, -1, 0], [22, 12, 12, .4, .2, .9, -.2, -1, 0]] }),
    // Bows from the waist.
    hit: like(SERVES, { hips: [0, 94, -10], pelvis: [.5, 0, 0], chest: [.6, 0, 0], head: [.2, 0, 0] }),
    // Backwards, both palms up: by all means.
    runs: like(SERVES, { hips: [0, 90, 0], chest: [-.05, 0, 0], hands: [[-18, 12, 24, -.2, .3, 1, 0, 1, -.2], [18, 12, 24, .2, .3, 1, 0, 1, -.2]] }),
    // One shoe already on the top bar.
    caged: t => like(SERVES, { hips: [0, 78, -8], pelvis: [.2, 0, 0], chest: [.62, 0, 0], head: [-.1, .3 * sin(t * .6), .1], feet: [[-9, 28, 58 + 1.5 * sin(t * 1.3), 0, -.2], [8, -8, 0, .3, 0]], knees: [[-.6, .6, 1], [.3, 0, 1]] }),
    before: 'braced', sleeps: { hips: [0, 10, -14], chest: [.5, 0, 0], head: [.5, 0, .1], feet: [[-9, 34, 0, -.2, 0], [9, 31, 0, .2, 0]], knees: [[-.6, 1, .3], [.6, 1, .3]] },
    own: (p, now) => (now.runs > .02 ? { ...p, hips: [0, 88 + 4 * abs(cos(now.time * 9)), 0], feet: [[-6, 34 * sin(now.time * 9), 14 * max(0, cos(now.time * 9)), 0, .3], [6, -34 * sin(now.time * 9), 14 * max(0, -cos(now.time * 9)), 0, .3]] } : p),
  });
};

// ---- SCP-076-2 ----------------------------------------------------------------------------------------------------------

const ABLE = coat(0xb98a68, -.15, .05), TATTOO = cloth(0x3a2a26, 0), VOID = coat(0x020203, -1, 0);
const BORED: Pose = like(EASY, {
  hips: [2, 50.4, 0], pelvis: [0, -.1, .07], chest: [-.02, .05, -.06], head: [-.06, .15, .08], feet: [[-9, 3, 0, -.4, 0], [6, -3, 0, .5, 0]], free: [0, 1],
  tool: [-9, 25, 6, -.1, 1.25, 0], hands: [[-14, 0, 6, 0, 0, 1, 1, 0, 0], [13, -5, 5, -.3, -.9, .5, -.6, 0, .6]], elbows: [[-1, -.5, .1], [1, .1, -.6]],
});
/** SCP-076-2, Able: lean, black-haired, faces tattooed all over him, and a sword as long as he is that takes no light. */
const able: Build = kit => {
  const him = man(kit, .5), { chest, head, tool, pelvis } = him, trousers = cloth(0x2c2b2e, .04); bare(him, { skin: ABLE, muscle: 1, lean: .25, nail: coat(0x8a5f45, -.1, .03) });
  // Loose trousers with a sash, and his feet bare.
  pelvis.shape(trousers, loft([[-7, 6, 5.4], [-3, 9.4, 7], [2, 9.2, 6.8], [6, 8.6, 6]], { round: 30, steps: 5, fold: folds(3, .8, [.3, .4, 1]) }), 0, 0, 0); pelvis.shape(cloth(0x55504a), loft([[3.6, 9.2, 6.6], [7, 8.9, 6.4]], { round: 28, steps: 2, fold: folds(5, .3, [.5, .5, 1]) }), 0, 0, 0); strap(pelvis, cloth(0x55504a), [[-3, 4, 6.8], [-3.6, -4, 8], [-3, -13, 8.4]], 2.4, .5, [0, 0, 0]); strap(pelvis, cloth(0x55504a), [[-2, 4, 6.9], [-1, -3, 8], [-1.6, -9, 8.4]], 2.2, .5, [0, 0, 0]);
  sides.forEach((side, k) => { him.thighs[k]!.shape(trousers, loft([[4.4, 2, 2.4], [1.6, 5.8, 6.4], [-8, 6.4, 7], [-19, 5.6, 6.2], [-25, 5.2, 5.8], [-27.6, 2.6, 3]], { round: 30, steps: 6, fold: folds(side + 5, 1.05, [.12, .16, .9], [.9, .2, 1.1]) }), 0, 0, 0); him.shins[k]!.shape(trousers, loft([[3, 2.4, 2.6], [.6, 5, 5.6], [-8, 5, 5.8, -.4], [-17, 5, 5.8, 0], [-20.4, 4.4, 5, 0], [-20.8, 3, 3.6]], { round: 30, steps: 6, fold: folds(side + 11, 1.1, [.06, .16, .9], [.86, .2, 1.3]) }), 0, 0, 0); });
  const speaks = face(kit, head, { skin: ABLE, lean: .75, jaw: .8, nose: .6, brows: 0x0e0c0d, iris: 0x8f9aa3, stern: 1.2 }); kit.face(head);
  // Black hair to his collarbones, laid in locks.
  const black = coat(0x121014, .12, .03); for (let k = 0; k < 26; k++) { const a = -.35 + (k / 25) * (PI + .7) + PI, side = cos(a), back = sin(a), w = .95 + .3 * sin(k * 3); head.cord(black, w, [side * 1.6, 13.4, back * 1.6 - .4], [side * 4.6, 11, back * 5.4 - .2], [side * 5.3, 5, back * 6 - .4], [side * (5.2 + .7 * sin(k)), -2 - 2.6 * abs(sin(k * 1.7)), back * 5.8 - .6 + (abs(side) > .8 ? 1.4 : 0)]); } for (const x of [-2.4, -1, .6, 2]) head.cord(black, .8, [x * .4, 13.6, 1], [x * 1.3, 12.4, 4.4], [x * 2, 9.4 + abs(x) * .3, 5.4]); head.shape(black, loft([[10.4, 4.7, 5.6, -.5], [12.6, 3.6, 4.4, -.5], [14.2, 1.4, 1.8, -.4]], { round: 26, steps: 3 }), 0, 0, 0);
  // Leering faces, inked over chest, arms and belly: two eyes and a grin, over and over.
  const leer = (p: Piece, at: Point, size: number, turn: number, tilt = 0): void => { const put = (g: THREE.BufferGeometry): void => p.shape(TATTOO, g.rotateX(tilt).rotateY(turn), ...at); for (const s of sides) { put(plate([[-.34, 0], [0, .2], [.34, .04], [0, -.1]].map(([x, y]) => [x! * size, y! * size] as [number, number]), .2, .03).rotateZ(s * -.35).translate(s * size * .42, size * .3, 0)); put(block(size * .5, size * .1, .2, .02).rotateZ(s * -.5).translate(s * size * .44, size * .6, 0)); } put(new THREE.TorusGeometry(size * .6, size * .1, 5, 14, PI).scale(1, .62, 1).rotateZ(PI).translate(0, -.08 * size, 0)); for (let k = -2; k <= 2; k++) put(block(size * .07, size * .26, .2, .02).translate(k * size * .2, -.28 * size + abs(k) * .05 * size, 0)); };
  const fold = chestFold(1, .25), skinAt = (x: number, y: number): number => { const w = 11.6 * (y > 13 ? 1 : .84), a = Math.acos(max(-1, min(1, x / w))); return (y > 12 ? 7.2 : 5.6) * sin(a) + sin(a) * fold(a, 0, y) + .2; };
  for (const [x, y, s] of [[-5, 17, 3], [5.4, 16.6, 3], [0, 20.6, 1.9], [-3, 8.6, 2.2], [3.4, 8, 2.2], [0, 3, 2]] as const) leer(chest, [x, y, skinAt(x, y)], s, x * .07);
  him.arms.forEach((p, k) => { leer(p, [(k ? 1 : -1) * 1.8, -3, 4.1], 2.2, (k ? 1 : -1) * .5); leer(p, [(k ? 1 : -1) * 1.4, -9, 3.6], 1.8, (k ? 1 : -1) * .5); }); him.fores.forEach((p, k) => leer(p, [(k ? 1 : -1) * 1.3, -4, -2.7], 1.7, PI - (k ? 1 : -1) * .4));
  sides.forEach((side, k) => (k === 0 ? fist(him.hands[0], side, ABLE, null, 1) : open(him.hands[1], side, ABLE, .5)));
  // The sword: no shine on it anywhere, as if it were cut out of the picture.
  tool.shape(VOID, plate([[-1.7, 6], [1.7, 6], [1.9, 74], [.4, 88], [-1.5, 76]], .7, .2).rotateX(BACK), 0, 0, 0); tool.shape(VOID, block(6.4, 2, 1.6, .3).rotateX(BACK), 0, 0, 6); rod(tool, VOID, [0, 0, -9], [0, 0, 6], 1, 1);
  const grips: readonly [Hold, null] = [[0, 0, -.6, .3, .5, .4, .8, 0, -.4], null];
  drill(kit, him, {
    easy: BORED, calm: .8,
    ready: like(BORED, { hips: [0, 47, -4], pelvis: [.05, -.5, 0], chest: [.06, -.4, 0], head: [0, .8, 0], feet: [[-9, -11, 0, -.8, 0], [8, 10, 0, .1, 0]], tool: [-11, 27, 1, -1.2, 2.4, 0], elbows: [[-1, .3, -.3], [1, -.3, .3]], hands: [BORED.hands[0], [10, 17, 20, -.2, .4, 1, -.5, 0, 1]] }),
    blow: like(BORED, { hips: [0, 45, 9], pelvis: [.12, .2, 0], chest: [.4, .3, 0], head: [-.2, -.4, 0], feet: [[-8, -13, 0, -.3, .6], [8, 15, 0, .1, 0]], tool: [-4, 12, 25, .45, -.4, 0], elbows: [[-1, -.2, -.2], [1, -.1, -.8]] }),
    // Tilts his head and waits for more.
    hit: like(BORED, { hips: [2, 50.2, -2], head: [-.05, .3, .42], chest: [-.05, .05, -.05] }),
    runs: like(BORED, { chest: [.1, 0, 0], head: [0, 0, 0], tool: [-10, 8, 13, -.7, .2, 0], elbows: [[-1, -.2, -.6], [1, -.2, -.8]] }),
    // One bar, always in the same place.
    caged: t => { const u = (t % 1.3) / 1.3, cut = u < .5 ? -sin(u * PI) : sin((u - .5) * 2 * PI) * 1.2; return like(BORED, { hips: [0, 49, 2], pelvis: [.03, .1 * cut, 0], chest: [.12, .3 * cut, 0], head: [.04, -.1, 0], tool: [-5 + 3 * cut, 15 - 5 * cut, 18, -.55 + .8 * cut, .1 - .5 * cut, 0], free: [0, 1] }); },
    grips, before: 'braced', sleeps: { tool: [-3, 13, 13, -1.05, .2, 0], hands: [BORED.hands[0], [3, 11, 16, -.6, .5, .4, -.4, 0, -1]] },
  }, ({ time, fright }) => speaks(max(.001, .5 * fright), time));
};
void ease; void floor; void KNEELS; void SKINS; void (null as unknown as Kit);
export const NUMBERS_TWO: Readonly<Record<string, Build>> = { a2_masked: fireEater, a2_white: lastDay, a2_vents: heart, a2_quiet: taker, fence_walker: staff, a3_fence_walker: staff, a3_pole: able };
