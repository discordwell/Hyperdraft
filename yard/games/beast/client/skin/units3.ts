import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { sides } from './kit.ts';
import { ease } from './foe-pose.ts';
import { KNEELS, drill, like } from './drill.ts';
import { block, cloth, dome, folds, hanging, hard, letters, lit, loft, man, plate, rod, strap, type Hold, type Pose, type Ring, shown } from './man.ts';
import { barefaced } from './body/mask.ts';
import { BROAD, STANDS, withHammer } from './big/scp_035.ts';
import { EASY, FOX, carrier, fist, goggles, helmet, hood, legs, open, shirt, type Look } from './mtf.ts';
import { fox } from './units1.ts';

// Who holds the Yard (2026-12-24): Mole Rats in the ducts, Angle Grinders on his bars, and Hammer Down, the biggest unit
// the Foundation has, with its medics; and the Foxhounds, which go on four feet.
const { sin, cos, abs, max, min, PI } = Math;
const BACK = PI / 2;

// ---- Zeta-9, Mole Rats --------------------------------------------------------------------------------------------------

const DUST: Look = { cloth: cloth(0x9d9f9a, .06), dark: cloth(0x7d807c), gear: hard(0x5b6066, .08), web: cloth(0x4a4e53), glove: cloth(0x4a4e53), boot: hard(0x34383d, .08), hood: cloth(0x84878a) };
/** Flat on his belly, on his elbows. */
const PRONE: Pose = like(EASY, {
  hips: [0, 9, -20], pelvis: [1.46, 0, 0], chest: [-.42, 0, 0], head: [-.98, 0, 0], feet: [[-9, -72, 0, -.5, 1.5], [9, -74, 0, .5, 1.5]], free: [1, 1],
  hands: [[-9, 17, 25, .3, .55, .2, .2, .7, -.4], [9, 20, 23, -.3, .6, .2, -.2, .7, -.4]], elbows: [[-1, .4, .9], [1, .4, .9]], knees: [[-.6, -1, .2], [.6, -1, .2]],
});
const moleRat: Build = kit => {
  const him = man(kit, 1.12), look = DUST, { chest, head, pelvis } = him;
  legs(him, look, { loose: .9 }); shirt(him, look, { broad: .94, loose: .95 });
  // Everything on him is flat: a tool roll down his back, a coil of line, and no more.
  chest.shape(look.gear, block(12, 17, 2.4, .7), 0, 12, -7.4); for (const y of [6, 12, 18]) chest.shape(look.web, block(12.4, 1.3, 2.9, .3), 0, y, -7.5);
  for (const side of sides) strap(chest, look.web, [[side * 5, 3, 6.4], [side * 6, 14, 7.8], [side * 6.4, 22.6, 4.4], [side * 6, 22, -4], [side * 5, 12, -7.6]], 2.4, .7, [0, 12, 0]);
  pelvis.shape(look.web, loft([[3.4, 9.7, 7, -.1], [6.2, 9.5, 6.9, -.1]], { round: 28, steps: 1 }), 0, 0, 0);
  for (let k = 0; k < 3; k++) pelvis.shape(cloth(0xd7b23c, .12), new THREE.TorusGeometry(3.6 - k * .3, .55, 7, 24).rotateX(.1), 5, -1 + k * .2, -7.4 - k * .7);
  hood(head, look.hood);
  head.shape(look.gear, dome(5.7, 7.2, 6.9, a => 1.3 + .5 * max(0, -sin(a)), .6), 0, 8.2, -.3);
  // The breather over his mouth, two small panes for his eyes, and the lamp, as big as his face.
  const dark = hard(0x24272c, .25), steel = hard(0xa9b4bb, .5, .08);
  head.shape(dark, loft([[-.6, 2.4, 2, 3.4], [2, 3.4, 3, 3.6], [4.6, 3, 2.6, 3.4], [5.4, 1.6, 1.4, 3.2]], { round: 22 }), 0, 0, 0);
  for (const side of sides) { head.shape(dark, new THREE.CylinderGeometry(1.7, 1.9, 2.4, 16).rotateX(BACK).rotateY(side * .8), side * 3, 1.6, 5.4); head.shape(steel, new THREE.CylinderGeometry(1.2, 1.2, .5, 16).rotateX(BACK).rotateY(side * .8), side * 3.9, 1.6, 6.3); }
  const seen = kit.joint(head), shut = kit.joint(head);
  for (const side of sides) { seen.shape(lit(0xcfe6ee, .4), block(2.5, 1.7, .8, .4), side * 1.75, 7.2, 5.6); shut.shape(dark, block(2.5, 1.7, .8, .4), side * 1.75, 7.2, 5.5); }
  head.shape(look.gear, block(8, 3.2, 1.2, .4, 6), 0, 7.2, 5);
  const lamp = kit.joint(head, 0, 13.4, 6.2);
  lamp.shape(dark, new THREE.CylinderGeometry(4.6, 3.6, 4, 26).rotateX(BACK), 0, 0, 0); lamp.shape(steel, new THREE.TorusGeometry(4.5, .6, 8, 30), 0, 0, 2);
  const glow = kit.joint(lamp); glow.shape(lit(0xfff6d6, 1.5), new THREE.SphereGeometry(4, 24, 12).scale(1, 1, .3), 0, 0, 1.9); seen.add(glow);
  glow.position.set(0, 13.4, 6.2);
  kit.lids(seen, shut); kit.face(head, 0);
  sides.forEach((side, k) => { open(him.hands[k]!, side, look.glove, .3); });
  const crawl = (t: number, much: number): Partial<Pose> => ({ hands: [[-9, 17 + 5 * sin(t) * much, 25, .3, .55, .2, .2, .7, -.4], [9, 20 - 5 * sin(t) * much, 23, -.3, .6, .2, -.2, .7, -.4]], feet: [[-9 - 5 * max(0, sin(t)) * much, -72 + 12 * max(0, sin(t)) * much, 0, -.5, 1.5], [9 + 5 * max(0, -sin(t)) * much, -74 + 12 * max(0, -sin(t)) * much, 0, .5, 1.5]] });
  drill(kit, him, {
    easy: PRONE, calm: .7, sleeps: { ...PRONE, chest: [-.05, 0, 0], head: [-.1, .9, 0], hands: [[-4, 32, 6, .7, .5, 0, .1, .2, -1], [4, 32, 6, -.7, .5, 0, -.1, .2, -1]] },
    ready: like(PRONE, { hips: [0, 13, -24], pelvis: [1.24, 0, 0], chest: [-.62, 0, 0], head: [-.72, 0, 0], hands: [[-10, 12, 24, .3, .8, .2, .2, .5, -.6], [10, 15, 22, -.3, .8, .2, -.2, .5, -.6]] }),
    blow: like(PRONE, { hips: [0, 14, -12], pelvis: [1.2, 0, 0], chest: [-.2, 0, 0], head: [-1, 0, 0], hands: [[-6, 33, 16, .1, 1, .2, .2, .5, -1], [9, 12, 22, -.3, .6, .2, -.2, .7, -.4]] }),
    hit: like(PRONE, { hips: [0, 7.6, -24], pelvis: [1.56, 0, 0], chest: [-.1, 0, 0], head: [-.5, .2, 0], hands: [[-6, 38, 2, .7, .5, 0, .1, .2, -1], [6, 38, 2, -.7, .5, 0, -.1, .2, -1]] }),
    runs: PRONE,
    // Breathes out, turns his head on its side, and feeds one shoulder between two bars.
    caged: t => { const u = .5 + .5 * sin(t * .8); return like(PRONE, { hips: [0, 9, -20 + 3 * u], chest: [-.42, .3 * u, .5 * u], head: [-.9, .1, .9 * u], hands: [[-7, 28 + 5 * u, 22, .1, 1, .2, .6, .5, -.4], [10, 8, 21, -.3, .3, .2, -.2, .7, -.4]] }); },
    before: 'braced',
    own: (p, now) => (now.runs > .02 ? like(PRONE, crawl(now.time * 26, now.runs)) : p),
  }, ({ time, fright, hit }) => { glow.scale.setScalar(fright > .2 || hit > .2 ? .72 + .28 * sin(time * 60) : 1); });
};

// ---- Theta-90, Angle Grinders -------------------------------------------------------------------------------------------

const FORGE: Look = { cloth: cloth(0x4d4a48), dark: cloth(0x383534), gear: hard(0x3a3c40, .2), web: cloth(0x2a2826), glove: cloth(0x8a5a34, .05), boot: hard(0x2b241f, .1), hood: cloth(0x2a2826) };
const LEATHER = cloth(0x9a6236, .05);
const GROUND: Pose = like(EASY, {
  hips: [0, 49.6, 0], pelvis: [.03, -.1, 0], chest: [.12, 0, 0], head: [.08, .1, 0], feet: [[-9.6, 5, 0, -.35, 0], [9.6, -5, 0, .45, 0]],
  tool: [2, 6, 18, .25, -.15, .12], elbows: [[-1, -.4, -.5], [1, -.35, -.6]],
});
const grinder: Build = kit => {
  const him = man(kit, .62), look = FORGE, { chest, head, tool, pelvis } = him;
  legs(him, look); shirt(him, look, { pads: false, broad: 1.08 });
  // A leather apron over the plates, from his chest to his knees, burnt at the hem.
  chest.shape(look.gear, plate([[-7, -8], [-8, 4], [-4.6, 9], [4.6, 9], [8, 4], [7, -8]], 3, .8).rotateY(PI), 0, 11.6, -8.2);
  chest.shape(LEATHER, hanging([[20, 6.4, 7.6, .4], [12, 10.4, 8.6, .4], [2, 11, 8.8, .4], [-3, 11.4, 9, .4]], [.22, PI - .22], { round: 20, thick: .9, fold: folds(3, .3, [.4, .4, 1]) }), 0, 0, 0);
  const apron = kit.joint(pelvis);
  apron.shape(LEATHER, hanging([[5, 11.4, 9.2, .4], [-6, 12, 10, .8], [-20, 12.6, 10.4, 1.2], [-29, 12.8, 10.6, 1.4]], [.3, PI - .3], { round: 22, thick: .9, fold: (a, t) => .55 * t * sin(a * 6) + folds(5, .3, [.3, .3, 1])(a, t, 0) }), 0, 0, 0);
  for (const side of sides) strap(chest, look.web, [[side * 6, 19, 8.2], [side * 6.6, 23.4, 4], [side * 6, 23, -4], [side * 4, 16, -8.8]], 2.6, .8, [0, 12, 0]);
  for (const [x, y] of [[-6, 18.6], [6, 18.6]] as const) chest.shape(hard(0xb39a5c, .5, .06), new THREE.CylinderGeometry(1, 1, 1, 14).rotateX(BACK), x, y, 8.9);
  strap(chest, look.web, [[-11.4, 3, 0], [-9, 3, 8.4], [0, 3, 10.2], [9, 3, 8.4], [11.4, 3, 0]], 2, .6, [0, 3, 0]);
  sides.forEach((side, k) => {
    him.fores[k]!.shape(look.glove, loft([[1.4, 3.8, 4], [0, 5.4, 5.6], [-3, 4.9, 5], [-11, 3.5, 3.7], [-13.6, 3, 3.2]], { round: 20, steps: 3, fold: folds(side + 3, .4, [.4, .4, 1]) }), 0, 0, 0);
    him.arms[k]!.shape(look.gear, loft([[3, 3.6, 3.8], [1, 5.6, 5.8], [-4, 5.4, 5.6], [-5, 4.8, 5]], { round: 12, steps: 2 }), 0, 0, 0);
    fist(him.hands[k]!, side, look.glove, null, 1.5);
  });
  // The mask: one curved plate from his brow to below his chin, and one lit green pane in it. Off his face it is up on his crown.
  hood(head, look.hood);
  head.shape(look.gear, dome(5.6, 7.1, 6.8, a => 1.5 + .4 * max(0, -sin(a)), .5), 0, 8, -.3);
  const mask = kit.joint(head, 0, 10, 0), black = hard(0x1d1f23, .3, .03);
  mask.shape(black, hanging([[4.6, 4.6, 5.4, .6], [2, 6, 7, .6], [-4, 6.2, 7.6, .6], [-9, 5.4, 7, .6], [-13.4, 3.4, 5, 1]], [-.18, PI + .18], { round: 26, thick: .8 }), 0, 0, 0);
  mask.shape(black, block(9, 6, 1.4, .5, 8), 0, -2.6, 7.6); 
  const seen = kit.joint(mask), shut = kit.joint(mask); seen.shape(lit(0x58ff8d, .95), block(7, 3.6, 1.2, .4, 8), 0, -2.6, 8.2); shut.shape(hard(0x123020, .3, 0), block(7, 3.6, 1.2, .4, 8), 0, -2.6, 8.1);
  kit.lids(seen, shut); kit.face(head);
  for (const side of sides) mask.shape(hard(0x9aa5ad, .5), new THREE.CylinderGeometry(1.4, 1.4, 1.2, 14).rotateZ(BACK), side * 6.2, 0, .4);
  // The grinder: two handles, a motor, and a disc as wide as his chest.
  const orange = hard(0xd9641f, .12, .08), dark = hard(0x25272b, .3), steel = hard(0xc2ccd1, .65, .08);
  rod(tool, orange, [0, 0, -14], [0, 0, 4], 3.6, 3.4, 18); rod(tool, dark, [0, 0, -20], [0, 0, -13], 2.4, 3.2, 16); tool.shape(dark, block(6, 7, 7, 1.2), 0, 0, 7);
  for (let k = 0; k < 4; k++) tool.shape(dark, new THREE.TorusGeometry(3.6, .3, 6, 20), 0, 0, -11 + k * 2);
  rod(tool, dark, [-2, 0, 7], [-13, 1, 7], 1.4, 1.4); tool.cord(dark, .7, [0, 0, -20], [3, -4, -26], [6, -16, -24], [9, -26, -20]);
  const disc = kit.joint(tool, 0, -1.4, 17);
  disc.shape(steel, new THREE.CylinderGeometry(11, 11, .9, 48).rotateZ(BACK), 0, 0, 0); disc.shape(dark, new THREE.CylinderGeometry(4.4, 4.4, 1.6, 28).rotateZ(BACK), 0, 0, 0); disc.shape(orange, new THREE.CylinderGeometry(2, 2, 2.2, 6).rotateZ(BACK), 0, 0, 0);
  for (let k = 0; k < 12; k++) disc.shape(dark, block(1.1, 1.6, 4, .2).rotateX(k * PI / 6), 0, 8 * sin(-k * PI / 6 + BACK), 8 * cos(-k * PI / 6 + BACK));
  tool.shape(orange, new THREE.CylinderGeometry(12.2, 12.2, 2.8, 30, 1, false, PI * .62, PI * .86).rotateZ(BACK).rotateX(-.5), 0, -1.4, 17);
  // Sparks: a fan of them off the disc's edge, back past him.
  const sparks = Array.from({ length: 26 }, (_, k) => { const s = kit.joint(tool); s.shape(lit(k % 3 ? 0xffb13c : 0xfff0a8, 1.4), new THREE.ConeGeometry(.62, 7 + k % 4 * 2.4, 4), 0, 0, 0); return s; }), way = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const grips: readonly [Hold, Hold] = [[-10.6, 1, 7, .2, .6, .8, .2, -.7, .6], [0, 0, -16, -.4, .2, 1, -1, 0, 0]];
  drill(kit, him, {
    easy: GROUND,
    ready: like(GROUND, { hips: [0, 47, -3], pelvis: [.02, .2, 0], chest: [0, .2, -.04], head: [.1, -.3, 0], tool: [4, 17, 14, -.35, -.35, .1], feet: [[-9.6, 9, 0, -.15, 0], [9.6, -10, 0, .6, 0]] }),
    blow: like(GROUND, { hips: [0, 46.6, 8], pelvis: [.1, -.05, 0], chest: [.32, -.05, 0], head: [-.12, .1, 0], tool: [1, 9, 25, .3, -.05, .1], feet: [[-9.6, 13, 0, -.1, 0], [9.6, -11, 0, .4, .5]] }),
    hit: like(GROUND, { hips: [-1, 48, -6], chest: [-.18, .1, -.05], head: [.2, 0, .05], feet: [[-9.6, 2, 1, -.3, -.1], [9.6, -13, 0, .6, 0]], tool: [3, 14, 14, -.7, -.3, .4] }),
    runs: like(GROUND, { chest: [.26, 0, 0], head: [-.2, 0, 0], tool: [3, 6, 16, .1, .1, .2] }),
    caged: t => { const u = (t % 6) / 6, changes = u > .72; return like(GROUND, { hips: [0, 46, 4], pelvis: [.06, 0, 0], chest: [.26, 0, 0], head: [.02, 0, 0], feet: [[-9.6, 10, 0, -.2, 0], [9.6, -10, 0, .45, .3]], tool: changes ? [2, 14, 13, -.6, -.2, 0] : [1, 10 + 3 * sin(t * 1.6), 23, .1, -.05 + .1 * sin(t * .8), .05] }); },
    grips, before: 'braced',
  }, ({ time, attack, down, runs, hit, ready, fright }) => {
    const cuts = max(max(0, attack), down * ((time % 6) / 6 > .72 ? 0 : 1), kit.stands('leans', time)), spins = max(cuts, ready, runs, .3 * max(0, sin(time * .7)) ** 3);
    disc.rotation.x = time * (6 + 34 * spins);
    // His mask is up a little while he waits, and shut for the work, or for a fright.
    mask.rotation.x = -.16 * (1 - max(cuts, ready, min(1, fright + hit), down));
    apron.rotation.x = -.12 * sin(time * 1.1) * .3 - .5 * runs;
    sparks.forEach((s, k) => {
      if (!shown(s, cuts > .3)) return;
      const u = (time * (2.2 + k % 5 * .22) + k * .137) % 1, a = -.5 + (k % 7) * .13 + .1 * sin(k * 5), far = 6 + 46 * u;
      way.set(sin(k * 2.4) * .28, sin(a) + .55 - 1.5 * u, -cos(a)).normalize();
      s.position.set(way.x * far, -11 + far * (sin(a) + .55) - 26 * u * u, 20 - far * cos(a));
      s.quaternion.setFromUnitVectors(up, way); s.scale.setScalar((1 - u) * 1.15);
    });
  });
};

// ---- Nu-7, Hammer Down --------------------------------------------------------------------------------------------------

const STEELY: Look = { cloth: cloth(0x7f8a92), dark: cloth(0x616b73), gear: hard(0x525b63, .14), web: cloth(0x363c42), glove: cloth(0x2d3237), boot: hard(0x2a2e33, .12), hood: cloth(0x363c42) };
const CROSS = lit(0xf6f8f8, .5), YELLOW = lit(0xffcf2e, .55);

/** A cross on a round, as wide as `size`. */
function cross(piece: Piece, at: Point, size: number, turn = 0): void {
  for (const [w, h] of [[size, size * .34], [size * .34, size]] as const) piece.shape(CROSS, block(w, h, .5, .1).rotateY(turn), ...at);
}
/** Kneels with the line in his hands. */
const LINED: Pose = like(EASY, {
  hips: [0, 48.6, -1], pelvis: [.04, -.1, 0], chest: [.14, .1, 0], head: [.04, 0, 0], feet: [[-9, 7, 0, -.25, 0], [9, -6, 0, .5, 0]],
  tool: [0, -3, 14, 0, 0, 0], elbows: [[-1, -.6, -.4], [1, -.5, -.6]],
});
const medic: Build = kit => {
  const him = man(kit, .55), look = STEELY, { chest, head, tool, pelvis } = him;
  legs(him, look); shirt(him, look); carrier(him, look, { pouches: false });
  hood(head, look.hood); helmet(head, look); goggles(kit, head, 0xd8ecf4, look.web); kit.face(head);
  // The cross: on his helmet, his shoulder and his back.
  cross(head, [-3.6, 12.6, 5.4], 4, -.6); cross(head, [4.2, 12.6, 4.9], 4, .7); cross(him.arms[1], [2.2, -4, 4.3], 4.6, .45); cross(chest, [0, 13, -10.2], 9, PI);
  // A trauma pack open down his front: rolls of bandage, shears, a red strap.
  chest.shape(cloth(0xb23a2e, .1), block(13, 15, 1.4, .5), 0, 9, 10.2); chest.shape(look.gear, block(14, 3, 2.4, .5), 0, 17.6, 10.2);
  for (const [x, y] of [[-3.8, 12.6], [0, 12.6], [3.8, 12.6], [-3.8, 7.4], [0, 7.4]] as const) { chest.shape(cloth(0xf0eee4, .12), new THREE.CylinderGeometry(1.6, 1.6, 4, 16), x, y, 11.6); chest.shape(cloth(0xb7b3a6), new THREE.CylinderGeometry(.6, .6, 4.1, 10), x, y, 11.6); }
  chest.shape(hard(0xb9c4ca, .6, .08), block(.8, 5, .5, .1).rotateZ(.2), 3.2, 7.6, 11.4); chest.shape(hard(0xb9c4ca, .6, .08), block(.8, 5, .5, .1).rotateZ(-.2), 4.4, 7.6, 11.4);
  cross(chest, [0, 3, 11.2], 3.4);
  // The winch at his belt, and the line on it: through his hands, and a hook at its end.
  const steel = hard(0xa9b4bb, .6, .06), dark = hard(0x25292e, .3);
  pelvis.shape(dark, block(9, 7.4, 5, .9), 0, 4, 9); pelvis.shape(YELLOW, new THREE.CylinderGeometry(2.6, 2.6, 6.4, 20).rotateZ(BACK), 0, 4.4, 12); for (const side of sides) pelvis.shape(steel, new THREE.CylinderGeometry(3.4, 3.4, .8, 20).rotateZ(BACK), side * 3.6, 4.4, 12);
  sides.forEach((side, k) => fist(him.hands[k]!, side, look.glove, look.gear, .8));
  const line = kit.joint(him.stage), long = kit.joint(him.stage), hook = kit.joint(him.stage), a = new THREE.Vector3(), b = new THREE.Vector3(), z = new THREE.Vector3(0, 0, 1);
  line.shape(YELLOW, new THREE.CylinderGeometry(.62, .62, 1, 8).rotateX(BACK).translate(0, 0, .5), 0, 0, 0); long.shape(YELLOW, new THREE.CylinderGeometry(.62, .62, 1, 8).rotateX(BACK).translate(0, 0, .5), 0, 0, 0);
  hook.cord(steel, 1.1, [0, 4, 0], [0, 0, 0], [0, -4, 2.4], [0, -6.4, 0], [0, -4.6, -2.6]); hook.shape(steel, new THREE.TorusGeometry(1.4, .5, 7, 14), 0, 4.6, 0);
  /** Lays a length of line from one point to another. */
  const lay = (part: Piece, from: THREE.Vector3, to: THREE.Vector3): void => { part.position.copy(from); b.copy(to).sub(from); part.scale.set(1, 1, max(.01, b.length())); part.quaternion.setFromUnitVectors(z, b.normalize()); };
  const grips: readonly [Hold, Hold] = [[-6, 9, 12, .5, .3, .9, .3, .8, -.2], [7, 5, 3, -.7, .5, .6, -.3, .6, -.4]], end = new THREE.Vector3();
  drill(kit, him, {
    easy: LINED,
    ready: like(LINED, { hips: [0, 47, -4], pelvis: [0, -.35, 0], chest: [0, -.35, -.05], head: [.05, .6, 0], tool: [-6, 16, 6, 0, -.2, 0], elbows: [[-1, .1, -.5], [1, -.4, -.3]] }),
    blow: like(LINED, { hips: [0, 46, 7], pelvis: [.1, .15, 0], chest: [.34, .15, 0], head: [-.16, -.2, 0], feet: [[-9, 12, 0, -.1, 0], [9, -10, 0, .4, .5]], tool: [-2, 4, 20, 0, 0, 0] }),
    hit: like(LINED, { hips: [0, 40, -9], pelvis: [-.1, 0, 0], chest: [-.2, 0, 0], head: [.3, 0, 0], feet: [[-10, 8, 2, -.3, -.3], [10, 4, 1, .4, -.2]], tool: [2, 6, 12, 0, 0, 0] }),
    // Along his own line, hand over hand.
    runs: like(LINED, { chest: [.24, 0, 0], head: [-.2, 0, 0], tool: [0, 2, 17, 0, 0, 0] }),
    // Down beside whoever is worst off, a bandage going round and round.
    caged: t => like(LINED, { ...KNEELS, chest: [.36, .1, 0], head: [.14, .05 * sin(t), 0], free: [1, 1], hands: [[-3 + 3 * sin(t * 3), 10 + 3 * cos(t * 3), 24, .3, .2, 1, .6, -.6, 0], [6, 6, 22, -.3, .3, 1, -.6, .4, 0]], elbows: [[-1, -.5, -.3], [1, -.6, -.3]] }),
    grips, before: 'braced',
  }, ({ time, attack, down, runs, hit }) => {
    // From the winch through his two hands, and on: to whoever has his hook in him, or down to the floor before him.
    const near = him.at('tool', [7, 5, 3]), far = him.at('tool', [-6, 9, 12]);
    a.copy(him.at('pelvis', [0, 4.6, 14.4])); lay(line, a, near); lay(long, near, far);
    const thrown = max(0, attack) * (1 - down), taut = kit.stands('has_line', time) * (1 - thrown), slack = 1 - .5 * hit;
    end.set(-12 - 4 * sin(time * 1.2), 20 * slack, 34).lerp(new THREE.Vector3(-20, 48, 96), thrown).lerp(new THREE.Vector3(-30, 40, 230), taut);
    if (runs > .3) end.set(0, 40, 70);
    rope.visible = down < .5; hook.visible = down < .5 && taut < .5;
    lay(rope, far, end); hook.position.copy(end).y -= 4; hook.rotation.set(.3 * sin(time * 1.6), .6, .2 * sin(time * 1.2));
  });
  const rope = kit.joint(him.stage); rope.shape(YELLOW, new THREE.CylinderGeometry(.62, .62, 1, 8).rotateX(BACK).translate(0, 0, .5), 0, 0, 0);
};

/** Both hands on the end of the handle, the head of it on the floor. */
const STANDS_BY: Pose = like(EASY, {
  hips: [0, 50, 0], pelvis: [.02, 0, 0], chest: [.12, 0, 0], head: [.02, .1, 0], feet: [[-13, 0, 0, -.4, 0], [13, 0, 0, .4, 0]],
  tool: [0, 5.4, 23, -.12, 0, 0], elbows: [[-1, -.1, -.2], [1, -.1, -.2]], knees: [[-.45, 0, 1], [.45, 0, 1]],
});
/** Hammer Down: the biggest human there is, as broad as a door, in bomb-disposal plate, and a sledgehammer with a head like an anvil. */
const hammer: Build = kit => {
  // He is the man SCP-035 wears, before it has him (2026-12-25): the same body out of the same painting, his face a bare pane.
  const him = man(kit, .5, BROAD), look = STEELY, { chest, head, tool, pelvis } = him, deep = hard(0x3c444b, .16), white = lit(0xf6f8f8, .5);
  legs(him, look, { loose: 1.36 }); shirt(him, look, { broad: 1.34, loose: 1.2, collar: false });
  // Plates as thick as a hand: chest, belly, hips, thighs, shins.
  chest.shape(look.gear, plate([[-13.4, -8], [-14.6, 5], [-9, 11], [9, 11], [14.6, 5], [13.4, -8]], 4.6, 1.2), 0, 12.6, 9.6); chest.shape(look.gear, plate([[-13, -9], [-14, 5], [-9, 11], [9, 11], [14, 5], [13, -9]], 4.6, 1.2).rotateY(PI), 0, 12, -9.8);
  letters(chest, white, 'NU-7', [0, 15.4, 12.1], 7, { wide: .84, thick: .5 }); letters(chest, white, 'NU-7', [0, 15, -12.3], 7, { wide: .84, thick: .5, behind: true });
  for (let k = 0; k < 3; k++) chest.shape(deep, block(23 - k * 1.4, 4, 3.4, .9, 13), 0, 3.4 - k * 3.6, 9 - k * .3);
  chest.shape(deep, loft([[1, 13.6, 9.6, 0, 2.6], [10, 15, 10.4, 0, 2.6]], { round: 30, steps: 1 }), 0, 0, 0);
  // A collar as high as his ears, that his helmet sits down in.
  chest.shape(look.gear, loft([[19, 14.6, 10.4, 0, 2.4], [23, 13.6, 10.6, 0, 2.3], [28.4, 10.6, 10, .4], [33, 9.8, 9.4, .6], [33.4, 8.6, 8.2, .6], [27, 8, 7.4, .2]], { round: 36, steps: 4 }), 0, 0, 0);
  pelvis.shape(deep, plate([[-7, 6], [7, 6], [5, -8], [0, -12], [-5, -8]], 3.4, .9), 0, 0, 9.4); pelvis.shape(look.web, loft([[4, 13.4, 9.6, 0, 2.4], [8, 13, 9.4, 0, 2.4]], { round: 30, steps: 1 }), 0, 0, 0);
  sides.forEach((side, k) => {
    him.thighs[k]!.shape(look.gear, block(12.4, 17, 3, 1, 9, .94), 0, -9, 8.4); him.shins[k]!.shape(look.gear, block(10.4, 16, 3, 1, 7, 1.12), 0, -9.4, 6.4); him.shins[k]!.shape(deep, block(10, 8, 3.4, 1, 6, 1), 0, .6, 6.8);
    him.arms[k]!.shape(look.gear, loft([[5, 4, 4.4], [2.6, 7.6, 7.8], [-4, 7.6, 7.8], [-8, 6.4, 6.6], [-8.4, 5.6, 5.8]], { round: 14, steps: 2 }), 0, 0, 0);
    him.arms[k]!.shape(deep, loft([[-3, 7.9, 8.1], [-4.6, 7.9, 8.1]], { round: 14, steps: 1 }), 0, 0, 0);
    him.fores[k]!.shape(look.gear, loft([[1.6, 4.8, 5], [.4, 6, 6.2], [-7, 5.4, 5.6], [-12.6, 4.4, 4.6], [-13, 3.8, 4]], { round: 12, steps: 2 }), 0, 0, 0);
    him.hands[k]!.scale.setScalar(1.22); fist(him.hands[k]!, side, look.glove, look.gear, 1.35);
  });
  // The shield before his face: flat and bare, its edge lit. SCP-035 sits there when it wears him.
  hood(head, look.hood); head.shape(look.gear, dome(8.2, 8.6, 9, a => 1.5 + .3 * max(0, -sin(a)), .9), 0, 8.6, 0);
  const visor = kit.joint(head, 0, 12, 4), pane = [[-6.4, -5], [-7.4, 6], [-5.4, 9.4], [5.4, 9.4], [7.4, 6], [6.4, -5], [3.6, -8.4], [-3.6, -8.4]] as const;
  visor.shape(hard(0x20262c, .65, .03), plate(pane, 1.2, .3), 0, -3, 5.4); visor.shape(deep, plate(pane.map(([x, y]) => [x * 1.1, y * 1.08] as [number, number]), 3, .6), 0, -3, 3.8);
  const seen = kit.joint(visor); kit.lids(seen, kit.joint(visor));
  for (let k = 0; k < pane.length; k++) { const [x0, y0] = pane[k]!, [x1, y1] = pane[(k + 1) % pane.length]!; rod(seen, lit(0xf0fbff, .85), [x0 * 1.01, y0 * 1.01 - 3, 5.9], [x1 * 1.01, y1 * 1.01 - 3, 5.9], .42, .42, 6); }
  for (const side of sides) head.shape(deep, new THREE.CylinderGeometry(2.2, 2.2, 1.6, 16).rotateZ(BACK), side * 8.2, 12, 2);
  kit.face(head);
  // The hammer: its shaft along its own height, its head at the foot.
  const steel = hard(0x8c979e, .55, .05), wood = hard(0x4d3524, .08), worn = hard(0xc9d3d8, .7, .12);
  rod(tool, wood, [0, 8, 0], [0, -52, 0], 1.7, 1.9); rod(tool, look.web, [0, 7, 0], [0, -12, 0], 2.1); tool.shape(steel, new THREE.CylinderGeometry(2.6, 2.6, 2, 14), 0, 8, 0);
  tool.shape(steel, block(14, 15, 24, 1.8), 0, -53, 0); tool.shape(deep, block(14.8, 6, 6, 1), 0, -53, 0); for (const side of sides) { tool.shape(worn, block(15, 16, 3, 1.2), 0, -53, side * 11.6); }
  const grips: readonly [Hold, Hold] = [[0, 3.4, 0, .85, -.4, .4, 0, -.4, -1], [0, -3, 0, -.85, -.4, .4, 0, -.4, -1]].map((h, k) => (k === 0 ? [0, 4, 0, .95, .05, .3, .25, 0, -1] : [0, -3.6, 0, -.95, .05, .3, -.25, 0, -1])) as unknown as [Hold, Hold];
  // Up on his shoulder, as soon as anyone is in the cage and your bars count no more.
  const UP: Pose = like(STANDS_BY, { hips: [0, 49.4, 0], pelvis: [.02, -.15, 0], chest: [.04, -.1, 0], head: [.02, .2, 0], tool: [4, 9, 13, -3.86, 0, .24], elbows: [[-1, -.6, 0], [1, -.7, 0]] });
  const swung = (k: number): Pose => { const hits = k < .6 ? -.35 * sin(k / .6 * BACK) : -.35 + 1.35 * ease(k, .6, .74) - ease(k, .82, 1); return like(STANDS_BY, { hips: [0, 47 - 2 * max(0, hits), 3 * hits], pelvis: [.05, -.2 + .5 * max(0, hits), 0], chest: [.1 + .3 * max(0, hits), -.2 + .5 * hits, 0], head: [0, .2 - .4 * hits, 0], feet: [[-12, 9, 0, -.2, 0], [12, -8, 0, .5, 0]], tool: [-3, 13 + 3 * hits, 15 + 6 * hits, -2.3 + 1.5 * hits, .1, .3] }); };
  barefaced(him);
  him.rests = () => { him.fists[0] = him.fists[1] = 0; him.stand(withHammer(STANDS), [null, null], 0); };
  drill(kit, him, {
    easy: STANDS_BY, calm: .5,
    ready: like(UP, { hips: [0, 47, -4], pelvis: [0, -.45, 0], chest: [-.04, -.35, 0], head: [.05, .7, 0], feet: [[-13, -8, 0, -.8, 0], [13, 6, 0, .1, 0]], tool: [-3, 17, 9, -2.75, .2, .2], elbows: [[-1, -.2, 0], [1, -.4, .3]] }),
    blow: like(STANDS_BY, { hips: [0, 43, 8], pelvis: [.15, .1, 0], chest: [.55, .1, 0], head: [-.3, -.1, 0], feet: [[-13, 14, 0, -.1, 0], [13, -10, 0, .4, .4]], tool: [0, 17, 25, -1.32, 0, 0] }),
    hit: like(STANDS_BY, { hips: [0, 48, -5], chest: [-.1, .05, -.03], head: [.12, 0, .04], feet: [[-13, -6, 0, -.4, 0], [13, 5, 3, .4, -.15]], tool: [2, 7, 22, 0, 0, .12] }),
    runs: like(UP, { chest: [.2, 0, 0], head: [-.16, 0, 0] }),
    // The same bar, once a second.
    caged: t => swung((t % 1.05) / 1.05),
    grips, before: 'braced', sleeps: { tool: [27, -7, 24, -.32, 0, -1.57], free: [1, 1], hands: [[-7, 2, 20, .5, -.3, .8, .2, -1, 0], [8, 1, 20, -.5, -.3, .8, -.2, -1, 0]], elbows: [[-1, -.5, 0], [1, -.5, 0]] },
    own: (p, now) => { const up = kit.wears('shoulders', now.time) * (now.ready > 0 || now.attack > 0 || now.down > 0 || now.hit > 0 ? 0 : 1); return up > 0 && now.runs < .02 ? { ...p, tool: p.tool.map((v, k) => v + (UP.tool[k]! - v) * up) as unknown as Pose['tool'], elbows: UP.elbows } : now.runs > .02 && now.attack > 0 ? { ...p, tool: swung(.76).tool } : p; },
  }, ({ fright, time }) => { visor.rotation.x = .02 * sin(time) - .5 * (1 - min(1, fright * 2 + 1)); });
};

// ---- the Foxhounds ------------------------------------------------------------------------------------------------------

/** What sort of dog: a Foxhound in its vest; or SCP-023, who has none, a shaggy black one with fires for eyes, sitting (`sits`) or up. */
export type Hound = { readonly wild?: true; readonly sits?: boolean };
/** A dog on four feet: two bones to a leg, from a hip to a paw. */
export function hound(kit: Kit, { wild, sits: seated }: Hound = {}): void {
  kit.turn(1.08);
  const { body, joint } = kit, coat_ = wild ? cloth(0x24232a, .05) : cloth(0x4b4f58, .06), black = wild ? cloth(0x17161b, .03) : cloth(0x2c2f36, .04), tan = wild ? cloth(0x2d2a31, .05) : cloth(0x9a7450, .05), vest = FOX.gear, web = cloth(0x20252d), claw = hard(0x1a1c20, .3);
  const stage = joint(body), trunk = joint(stage, 0, 33, 0), chest = joint(trunk, 0, 0, 13), neck = joint(chest, 0, 5, 8), head = joint(neck, 0, 8.4, 7), tail = joint(trunk, 0, 4, -17);
  // Along his length: +z is ahead.
  const along = (rings: readonly Ring[], round = 26, seed = 1, deep = .5): THREE.BufferGeometry => loft(rings, { round, steps: 4, fold: folds(seed, deep, [.5, .6, .6]) }).rotateX(BACK);
  trunk.shape(coat_, along([[-19, 3, 4, -1], [-15, 6.6, 7.6, -1.4], [-6, 6.4, 7, .2], [4, 7.4, 8.6, 1.4], [13, 7.8, 10, 1.6], [20, 6.4, 8.6, .4], [24, 3.6, 5, -1.4]]), 0, 0, 0);
  trunk.shape(black, along([[-17, 4.6, 3.4, -4.6], [-6, 5, 3.4, -4.4], [8, 6, 4, -4.4], [18, 5, 4, -4.6]], 20, 3), 0, 0, 0);
  if (!wild) {
  // The vest: plates down both sides, a handle on the back, the fox, and a small lamp.
    trunk.shape(vest, along([[-7, 7.4, 8.2, .4, 2.4], [-5, 8.2, 9.2, .6, 2.4], [13, 9, 11, 1.6, 2.4], [15, 8, 10, 1.6, 2.4]], 28, 5, .12), 0, 0, 0);
    for (const z of [-2, 5, 12]) trunk.shape(web, along([[z - .9, 9.1, 11, 1.2, 2.4], [z + .9, 9.2, 11.1, 1.3, 2.4]], 28, 5, 0), 0, 0, 0);
    trunk.cord(web, .9, [0, 9.8, -1], [0, 13, 1], [0, 13, 7], [0, 9.8, 9]); for (const side of sides) { trunk.shape(vest, block(2, 6.4, 7, .6), side * 9, -1, 8.6); trunk.shape(vest, block(2, 5.4, 5, .6), side * 8.6, -.6, .4); }
    fox(trunk, [10, .4, 8.6], 3.6, BACK);
    const lampy = joint(trunk, 6, 9, 13); lampy.shape(hard(0x1b1e23, .3), new THREE.CylinderGeometry(1.4, 1.4, 3.4, 14).rotateX(BACK), 0, 0, 0); lampy.shape(lit(0x9dffbe, 1.2), new THREE.SphereGeometry(1.2, 14, 8), 0, 0, 1.7);
  }
  neck.shape(coat_, loft([[-8, 5.8, 7.6, -2.4], [0, 5.6, 6.8, .2], [6, 4.8, 5.6, 3.6], [11, 4, 4.6, 6]], { round: 24, steps: 4, fold: folds(9, .5, [.5, .6, 1]) }), 0, 0, 0); if (!wild) neck.shape(web, loft([[1, 5.9, 7, .8], [3.4, 5.6, 6.6, 2.2]], { round: 24, steps: 1 }), 0, 0, 0);
  if (wild) shag(trunk, neck, head, coat_, black);
  // The skull, the long jaws, and the ears.
  head.shape(coat_, along([[-5, 3, 3, .4], [-1, 4.6, 4.6, .2], [4, 4.2, 4, .4], [8, 2.9, 2.6, 1.1], [14, 2.3, 1.9, 1.4], [16.4, 1.6, 1.3, 1.4], [17, .6, .6, 1.2]], 24, 7, .2), 0, 0, 0);
  head.shape(black, along([[2, 3, 2, -1.8], [8, 2.2, 1.4, -.4], [15, 1.9, 1.2, .2]], 18, 2, .1), 0, 0, 0); head.ball(claw, 0, .2, 16.6, 1.3, 1, 1);
  const jaw = joint(head, 0, -2.4, 4), tooth = coatWhite(), tongue = cloth(0xb5525c, .08);
  jaw.shape(coat_, along([[-1, 2.6, 1.6, .2], [4, 2.3, 1.3, .3], [10, 1.8, 1, .2], [12, .9, .6, 0]], 18, 4, .1), 0, 0, 0); jaw.shape(tongue, along([[0, 1.5, .6, -1], [6, 1.5, .5, -1.1], [11, 1.1, .4, -1]], 14, 1, 0), 0, 0, 0);
  for (const side of sides) for (let k = 0; k < 5; k++) { const big = k === 0 ? 2.6 : 1.3; head.shape(tooth, new THREE.ConeGeometry(.46, big, 7).rotateX(PI), side * (1.5 + .12 * k), -2.2 - big * .1, 15 - k * 2.1); jaw.shape(tooth, new THREE.ConeGeometry(.42, big * .9, 7), side * (1.2 + .16 * k), 1.6, 10.4 - k * 2); }
  // The steel muzzle, off one side of it, by a strap.
  const muzzle = joint(neck, 3.6, 3, 8.6), wire = hard(0xaeb9c2, .6, .1);
  muzzle.visible = !wild;
  for (const z of [0, 3.4, 6.6]) muzzle.shape(wire, new THREE.TorusGeometry(3.4 - z * .16, .32, 6, 20), 0, -8 - z, 0); for (let k = 0; k < 6; k++) muzzle.cord(wire, .28, [3.4 * cos(k), -8, 3.4 * sin(k)].map((v, i) => (i === 1 ? -7.4 : v)) as unknown as Point, [2.9 * cos(k), -12, 2.9 * sin(k)], [1.6 * cos(k), -15.4, 1.6 * sin(k)]);
  muzzle.cord(web, .5, [0, 0, 0], [1, -4, 1], [0, -7.6, 0]);
  const ears = sides.map(side => { const ear = joint(head, side * 3.2, 3.6, -.6); ear.shape(black, plate([[-1.9, 0], [-1.5, 4.4], [0, 8.4], [1.5, 4.4], [1.9, 0]], 1.1, .3), 0, 0, 0); ear.shape(tan, plate([[-1.1, .6], [0, 6], [1.1, .6]], .6, .1), 0, 0, .5); return ear; });
  const eyes = joint(head), shut = joint(head); for (const side of sides) { eyes.ball(lit(0xffc85a, .9), side * 2.9, 1.9, 4.6, .85, .8, .8); eyes.ball(claw, side * 3.3, 1.9, 5, .42, .5, .5); shut.ball(black, side * 2.9, 1.8, 4.6, .95, .5, .8); } kit.lids(eyes, shut); kit.face(head);
  // Where its eyes were they burn: two fires in their sockets, and the smoke off them.
  const fires = wild ? sides.map(side => { const f = joint(eyes, side * 3.2, 2, 5); f.shape(lit(0xffd27a, 1.4), new THREE.SphereGeometry(1.5, 14, 10), 0, 0, 0); f.shape(lit(0xff7a1e, 1.2), new THREE.ConeGeometry(1.3, 7, 9).translate(0, 3.4, 0).rotateX(-.8), 0, .4, -.4); f.shape(cloth(0x4a3a3c, .1), new THREE.ConeGeometry(.9, 15, 7).translate(0, 7, 0).rotateX(-1), 0, 1, -1.4); return f; }) : [];
  tail.cord(coat_, 1.9, [0, 1, 3], [0, -1, -4], [0, -7, -12], [0, -14, -16], [0, -19, -17]); tail.cord(black, 2.2, [0, -9, -13], [0, -14.4, -16], [0, -21, -17], [0, -25, -16]);
  // Four legs of two bones and a paw each, from a hip to where the paw stands.
  type Leg = { readonly upper: Piece; readonly lower: Piece; readonly paw: Piece; readonly hip: Point; readonly bend: number; readonly one: number; readonly two: number };
  const legs_: Leg[] = [];
  for (const [front, z] of [[true, 14], [false, -14]] as const) for (const side of sides) {
    const upper = joint(stage), lower = joint(stage), paw = joint(stage), one = front ? 15 : 16, two = front ? 15.4 : 17;
    upper.shape(coat_, loft([[4, 2.4, 3.6], [0, 4, 6.4], [-6, 3.6, 5.4], [-one, 2.3, 2.8], [-one - 2, 1.6, 2]], { round: 18, steps: 4 }), 0, 0, 0); lower.shape(coat_, loft([[1.6, 1.8, 2.2], [0, 2.3, 2.7], [-6, 1.8, 2.1], [-two, 1.6, 1.8]], { round: 16, steps: 4 }), 0, 0, 0); lower.shape(black, loft([[-two * .55, 1.95, 2.2], [-two, 1.75, 2]], { round: 16, steps: 2 }), 0, 0, 0);
    paw.shape(black, along([[-2, 1.8, 1.4, .2], [1.6, 2.4, 1.6, .4], [4.4, 2.2, 1.2, .8], [5.4, 1, .6, 1.2]], 16, 1, 0), 0, 0, 0); for (const x of [-1.3, 0, 1.3]) paw.ball(claw, x, -1, 5.2, .4, .4, .9);
    legs_.push({ upper, lower, paw, hip: [side * 5.4, front ? 30 : 32, z], bend: front ? -1 : 1, one, two });
  }
  const sway = new THREE.Quaternion(), e = new THREE.Euler(), from = new THREE.Vector3(), to = new THREE.Vector3(), way = new THREE.Vector3(), pole = new THREE.Vector3(), mid = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), zed = new THREE.Vector3(), m = new THREE.Matrix4();
  const bone = (part: Piece, at: THREE.Vector3, d: THREE.Vector3, ahead: THREE.Vector3): void => { y.copy(d).negate(); zed.copy(ahead).addScaledVector(d, -ahead.dot(d)).normalize(); x.crossVectors(y, zed); part.position.copy(at); part.quaternion.setFromRotationMatrix(m.makeBasis(x, y, zed)); };
  kit.move((time, attack, hit) => {
    const { flees, down, eyes: wide, across } = kit.mood, ready = kit.stands('braced', time), sits = seated ? 1 - max(0, attack) : seated === false ? 0 : kit.wears('listens', time), runs = min(1, abs(flees)), barks = max(0, attack), fright = min(1, max(0, wide - 1) / .5);
    sway.setFromEuler(e.set(0, body.rotation.y + (flees < 0 ? 1.45 - body.rotation.y : flees > 0 ? -1.45 - body.rotation.y : 0) * runs, 0)); stage.quaternion.copy(body.quaternion).invert().multiply(sway);
    const low = 7 * ready + 9 * down + 4 * fright * (1 - runs) + 6 * hit, beat = time * 17, pull = down * max(0, sin(time * 3.2)), rear = 15 * sits;
    trunk.position.set(0, 34.8 - low + .4 * sin(time * 2.2) - .5 * rear + 5 * runs * sin(beat), 3 * barks - 2.4 * pull);
    trunk.rotation.set(-.02 * sin(time * 2.2) - .55 * sits + .22 * ready + .3 * down - .16 * barks + .28 * runs * cos(beat) - .3 * hit, 0, 0);
    // His ears turn to every sound, and his head after them.
    const hears = sin(time * .8) * .3 * (1 - ready) * (1 - runs) * (1 - down);
    neck.rotation.set(.1 + .5 * ready + .42 * sits - .4 * barks + .5 * runs + .75 * down - .2 * hit, hears * .6, 0);
    head.rotation.set(-.12 - .3 * ready + .18 * sits + .1 * barks - .4 * down + .1 * hit, hears * .5 + down * .25 * sin(time * 9) * (pull > .1 ? 1 : 0), 0);
    jaw.rotation.x = .34 + .06 * sin(time * 5) + .62 * barks + .3 * ready + .1 * fright;
    muzzle.rotation.set(.2 * sin(time * 2.3) + .5 * runs, 0, .15 * sin(time * 1.9) + .4 * barks);
    ears.forEach((ear, k) => ear.rotation.set(-.2 - 1.1 * max(fright, runs, down * .6) - .3 * ready, (k === 0 ? 1 : -1) * (.2 + .5 * max(0, sin(time * 1.3 + k * 2)) * (1 - runs)), (k === 0 ? .18 : -.18)));
    tail.rotation.set(-.5 + .4 * ready + 1.5 * max(fright, runs) * .6 + .5 * sits, .3 * sin(time * 3) * (1 - ready) * (1 - fright), 0);
    fires.forEach((f, k) => f.scale.setScalar((1 + .14 * sin(time * 13 + k * 2)) * (1 + .7 * hit) * (1 - .5 * fright)));
    trunk.updateMatrix();
    legs_.forEach((leg, k) => {
      const front = k < 2, side = k % 2 === 0 ? -1 : 1, gallops = beat + (front ? 0 : 2.3) + (side > 0 ? .5 : 0), swing = sin(gallops), lifts = max(0, cos(gallops));
      from.set(leg.hip[0], leg.hip[1] - 33, leg.hip[2]).applyMatrix4(trunk.matrix);
      const ahead = front ? 17 + 3 * ready + 5 * down : -17 - 4 * ready + 9 * sits - 5 * down;
      to.set(side * (5.6 + 1.4 * ready), 3 + runs * 11 * lifts + (front ? 5 * barks * (side > 0 ? 1 : .3) : 0), ahead + (side > 0 ? 2.4 : -1.6) * (1 - runs) + runs * 15 * swing - 26 * across * 0);
      way.copy(to).sub(from); const far = way.length(), most = (leg.one + leg.two) * .995, l = min(far, most); way.divideScalar(far || 1);
      const a = (leg.one ** 2 - leg.two ** 2 + l * l) / (2 * l), h = Math.sqrt(max(0, leg.one ** 2 - a * a));
      pole.set(0, 0, leg.bend).addScaledVector(way, -leg.bend * way.z).normalize();
      mid.copy(from).addScaledVector(way, a).addScaledVector(pole, h);
      to.copy(from).addScaledVector(way, l);
      zed.set(0, 0, 1); const ahead_ = new THREE.Vector3(0, 0, 1);
      bone(leg.upper, from, way.copy(mid).sub(from).normalize(), ahead_); bone(leg.lower, mid, way.copy(to).sub(mid).normalize(), ahead_);
      leg.paw.position.copy(to).y -= 1.2; leg.paw.rotation.set(runs * .9 * max(0, -swing), 0, 0);
    });
  });
}
/** Long hair in locks over a dog: down its back and its flanks, a ruff, a brow. */
function shag(trunk: Piece, neck: Piece, head: Piece, one: number, two: number): void {
  const lock = (p: Piece, at: Point, to: Point, wide: number, c: number): void => { const a = new THREE.Vector3(...at), b = new THREE.Vector3(...to), way = b.clone().sub(a), l = way.length(), g = new THREE.ConeGeometry(wide, l, 6).translate(0, l / 2, 0).scale(1, 1, .55); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize())); p.shape(c, g, ...at); };
  for (let k = 0; k < 90; k++) { const z = -17 + (k * 7.3 % 38), a = (k * 2.399) % (2 * PI), w = 6.6 + 2 * sin((z + 17) / 38 * PI), h = 8 + 2.4 * sin((z + 17) / 38 * PI), x = w * cos(a), y = h * sin(a); lock(trunk, [x * .8, y * .8, z], [x * 1.25, y * (y > 0 ? 1.1 : 1.35) - 4, z - 7 - k % 4], 1.7 + k % 3 * .3, k % 3 ? one : two); }
  for (let k = 0; k < 44; k++) { const a = (k * 2.399) % (2 * PI), y = -6 + (k * 3.1 % 15); lock(neck, [5 * cos(a), y, 5.4 * sin(a) + y * .35], [9 * cos(a), y - 6, 9 * sin(a) + y * .35 - 2], 1.8, k % 3 ? one : two); }
  for (let k = 0; k < 14; k++) { const a = (k / 13 - .5) * 2.4; lock(head, [3.6 * sin(a), 3.4, 1 - abs(a)], [6 * sin(a), 5.4 - abs(a) * 2, -6], 1.3, k % 2 ? one : two); }
}
const coatWhite = (): number => hard(0xf3ecd8, .1, .16);

export const UNITS_THREE: Readonly<Record<string, Build>> = { a3_crawler: moleRat, a3_big_moth: grinder, a3_storm_arm: medic, a3_gate_guard: hammer, kennel_dog: kit => hound(kit), a3_kennel_dog: kit => hound(kit) };
