import * as THREE from 'three';
import type { Build, Kit, Piece } from '../kit.ts';
import { coat, sides } from '../kit.ts';
import { heave } from '../foe-pose.ts';
import { block, cloth, dome, flat, hard, lit, loft, man, plate, rod, toward, type Grip, type Man, type Pose } from '../man.ts';
import { KNEELS, like } from '../drill.ts';
import { AIMED, EASY } from '../mtf.ts';
import { Spring, TURN, chance, clock, lumps, mix, put, room, step } from './coats.ts';
import { Outset } from './nap.ts';
import { Sewn } from './sewn.ts';

// SCP-3198 (2026-12-24, after its page: https://scp-wiki.wikidot.com/scp-3198): a whole task force, shrunk. An armoured car as
// long as a man's forearm, four men as high as his hand, and a wall of plain wooden blocks that they have put up. All of it
// is exact and in deadly earnest. Two of them are told apart by the car: one has the great gun, the other a whip aerial.
// Whatever is behind stands a little higher, as one sees it who looks down at them.
const { sin, cos, abs, max, min, PI, floor } = Math;
const BACK = PI / 2;

// In the colours of toy soldiers and the sand of a tray, all of them light (2026-12-24): grey on black they were not seen at all, and the soldiers beside
// them are the dark ones.
const KIT = cloth(0xc3b27c, .1), DARK = cloth(0x8f8354, .07), GEAR = hard(0x6f8246, .12, .07), WEB = cloth(0x55512f, .05), BLACK = hard(0x24282c, .22, .03), PANE = coat(0xffb84a, .1, .6), SKIN = coat(0xeeb891, -.45, .12), EYE = coat(0xffffff, .1, .3), PUPIL = coat(0x14161a, .3, 0);
const ARMOUR = coat(0xa9a873, .1, .08), PLATE = coat(0xbdbb86, .12, .08), UNDER = coat(0x34362a, .05, .02), TYRE = coat(0x2a2b2c, -.6, .04), RIM = coat(0x86864f, .2, .06), GLASS = coat(0x2f5468, .3, .1), LAMP = coat(0xffd24a, 0, 1.25), OUT = coat(0x5b5442, .1, .02), BRASS = coat(0xd9a441, .45, .12), HOT = coat(0xffc557, 0, 1.6), WHITE = coat(0xfff3c8, 0, 1.7);
/** The blocks are a child's, and so are their colours, long faded: plain wood, red, blue, yellow and green. */
const WOODS = [coat(0xe0b070, -.3, .1), coat(0xd8553f, -.25, .1), coat(0x4f8fc4, -.25, .1), coat(0xe0b070, -.3, .1), coat(0xeec04a, -.25, .1), coat(0x6aa758, -.25, .1)] as const;

// ---- a man as high as a hand, on the bones of a grown one --------------------------------------------------------------

/** How much of a man's measure one of them is here. */
const TINY = .29;
/** And how much too big his head is for him, as a toy soldier's is: a face that can be told from where one sits. */
const HEAD = 1.42;
const LOW = { round: 10, steps: 1 } as const;
type Who = { readonly him: Man; /** Where he stands in the picture, and which way he looks there: 0 to the lens, a quarter turn to him. */ readonly post: Piece; readonly flash: Piece | null };
function soldier(kit: Kit, all: Sewn, { rifle = true, glasses = false, radio = false, seated = false }: { rifle?: boolean; glasses?: boolean; radio?: boolean; seated?: boolean }): Who {
  const post = all.joint(all.body);
  post.scale.setScalar(TINY);
  const him = man({ ...kit, body: post, joint: (parent: THREE.Group, x?: number, y?: number, z?: number) => all.joint(parent, x, y, z), turn: () => {} } as Kit, 0), { pelvis, chest, head, tool } = him;
  // A little stouter than a man is, so that he holds at the size he is.
  pelvis.shape(KIT, loft([[-7, 7, 6], [-2, 11, 8.4], [3, 11, 8.2], [8, 9.6, 7]], LOW), 0, 0, 0);
  pelvis.shape(WEB, loft([[2.6, 11.4, 8.7], [6.4, 10.8, 8.2]], LOW), 0, 0, 0);
  for (const side of sides) { pelvis.shape(GEAR, block(4, 7, 6.4, .8), side * 11, 2.4, 1); pelvis.shape(GEAR, block(6, 6, 3.6, .8), side * 5.6, 3, -8); }
  chest.shape(KIT, loft([[-3, 9.6, 7], [4, 10, 7.4], [13, 13, 8.4], [20, 13.4, 7.4, 0, 2.3], [25, 6.4, 5.4]], { round: 12, steps: 2 }), 0, 0, 0);
  // His plates, and what hangs on them.
  chest.shape(GEAR, block(17, 19, 4, 1.4, 14, .82), 0, 12, 8.4);
  chest.shape(GEAR, block(17, 19, 4, 1.4, 14, .82).rotateY(PI), 0, 12, -8.6);
  for (const x of [-5.4, 0, 5.4]) { chest.shape(WEB, block(4.8, 7.6, 3.4, .7), x, 5.4, 11.2); chest.shape(GEAR, block(5, 2.8, 3.8, .6), x, 8.4, 11.3); }
  chest.shape(DARK, block(17, 18, 8, 1.8), 0, 12, -13.4); chest.shape(WEB, block(12, 7, 3, 1), 0, 9, -18);
  if (radio) { chest.shape(BLACK, block(5, 9, 4, .8), 8, 15, -17); rod(chest, BLACK, [8, 18, -17], [10.6, 48, -20], .8, .5, 5); }
  sides.forEach((side, k) => {
    const [arm, fore, hand, thigh, shin, foot] = [him.arms[k]!, him.fores[k]!, him.hands[k]!, him.thighs[k]!, him.shins[k]!, him.feet[k]!];
    arm.shape(KIT, loft([[4, 2.4, 2.6], [1, 5, 5.2], [-5, 5.2, 5.4], [-17, 4.2, 4.6]], { round: 8, steps: 2 }), 0, 0, 0); arm.shape(DARK, block(1.6, 6, 6, .6), side * 5, -4, 0);
    fore.shape(KIT, loft([[2, 3.4, 3.4], [-1, 4.6, 4.6], [-13, 3.3, 3.4]], { round: 8, steps: 1 }), 0, 0, 0); fore.shape(GEAR, block(6.4, 7, 2.4, .8), 0, 0, -4.4);
    hand.shape(BLACK, block(5.6, 8.4, 4.4, 1.3), 0, -.6, .4); hand.shape(BLACK, block(6, 4.4, 5.4, 1.4), 0, 2.4, 1.6);
    thigh.shape(KIT, loft([[4, 3.4, 4], [1, 7, 7.4], [-9, 6.8, 7.2], [-23, 5.4, 5.8], [-26, 3.4, 3.8]], { round: 9, steps: 1 }), 0, 0, 0); if (seated) return;
    thigh.shape(DARK, block(2.6, 10, 8, .8), side * 6.6, -13, 0); if (k === 0) thigh.shape(BLACK, block(3, 9, 5, .8), -7.6, -4, 1);
    shin.shape(KIT, loft([[3, 3, 3.4], [0, 5.6, 5.8], [-9, 5.4, 6], [-17, 5, 5.4]], { round: 9, steps: 1 }), 0, 0, 0); shin.shape(GEAR, block(8.4, 9.4, 2.8, .9), 0, -.6, 6);
    foot.shape(BLACK, loft([[-4.2, 3.4, 3], [0, 3.8, 4, 0, 2.6], [6, 4.2, 3.2, .6, 2.6], [11.6, 3.4, 2.2, 1.2, 2.4]], { round: 8, steps: 1 }).rotateX(BACK), 0, -1.6, 0); foot.shape(BLACK, loft([[-3, 3.6, 4.6], [7.6, 4.4, 4.9, -.5]], { round: 8, steps: 1 }), 0, 0, 0);
  });
  // A face with two round eyes under a helmet too big for it, his lit goggles pushed up on that.
  head.scale.setScalar(HEAD);
  head.shape(SKIN, loft([[-4, 4.6, 5, -.6], [-1, 6.2, 6, .4], [4, 7, 6.6, .4], [9, 6.6, 6.2]], { round: 12, steps: 2 }), 0, 0, 0); head.shape(SKIN, block(2.2, 2.4, 2.4, .9), 0, 2.4, 7);
  head.shape(GEAR, dome(8.2, 9.2, 9.4, a => 1.34 + .3 * max(0, -sin(a)) + .05 * max(0, sin(a)), 1, 14, 5), 0, 8, -.3); head.shape(WEB, block(1.2, 9, 1.2, .4), -6.8, 2.6, 1.6); head.shape(WEB, block(1.2, 9, 1.2, .4), 6.8, 2.6, 1.6);
  head.shape(BLACK, block(11.6, 4.4, 2.4, 1.1, 7), 0, 11.6, 7); head.shape(PANE, block(10, 3, 1.6, .9, 6.6), 0, 11.6, 7.9);
  if (!glasses) for (const side of sides) { head.shape(EYE, new THREE.SphereGeometry(2.3, 12, 9).scale(1, 1.1, .6), side * 2.8, 5.8, 6.1); head.shape(PUPIL, new THREE.SphereGeometry(1.15, 10, 7).scale(1, 1.1, .6), side * 2.6, 5.7, 7.2); }
  head.shape(PUPIL, block(3.6, 1, .8, .4), 0, -.6, 6.4);
  let flash: Piece | null = null;
  if (glasses) {
    for (const side of sides) { tool.shape(BLACK, new THREE.CylinderGeometry(2.5, 3.3, 9.4, 10).rotateX(BACK), side * 3.3, 0, 0); tool.shape(PANE, new THREE.CylinderGeometry(2.8, 2.8, .6, 10).rotateX(BACK), side * 3.3, 0, 4.8); }
    tool.shape(BLACK, block(4, 3, 4, .7), 0, .8, 0);
  } else if (rifle) {
    tool.shape(BLACK, block(3, 5.6, 9, .8), 0, 0, -11); tool.shape(GEAR, block(3.4, 5, 17, .8), 0, 1, 1); tool.shape(BLACK, block(3.6, 4, 13, .8), 0, 1.6, 15);
    tool.shape(BLACK, block(2.6, 11, 4.4, .7).rotateX(-.25), 0, -6, 6); tool.shape(BLACK, block(2.4, 6, 3, .6).rotateX(.35), 0, -4, -3.4);
    rod(tool, BLACK, [0, 1.8, 20], [0, 1.8, 33], 1, 1, 7); rod(tool, BLACK, [0, 1.8, 31], [0, 1.8, 36], 1.5, 1.5, 7);
    tool.shape(BLACK, block(2, 2.4, 6, .5), 0, 3.6, 1.5); rod(tool, BLACK, [0, 5.4, -4], [0, 5.4, 7], 1.5, 1.7, 8); tool.shape(PANE, new THREE.CylinderGeometry(1.4, 1.4, .4, 8).rotateX(BACK), 0, 5.4, 7.1);
    flash = flare(all, tool, [0, 1.8, 37], 1.7);
  }
  return { him, post, flash };
}
/** What stands before a gun as it goes off. */
function flare(all: Sewn, on: Piece, at: readonly [number, number, number], size: number): Piece {
  const f = all.joint(on, ...at);
  f.shape(WHITE, new THREE.ConeGeometry(3.6, 26, 6).rotateX(BACK).translate(0, 0, 12), 0, 0, 0);
  for (let k = 0; k < 5; k++) f.shape(HOT, new THREE.ConeGeometry(2.2, 15, 5).translate(0, 7.5, 0).rotateX(BACK - .75).rotateZ(k * TURN / 5), 0, 0, 0);
  f.scale.setScalar(1e-4);
  f.userData['size'] = size;
  return f;
}
/** Its shots on their way, bright, one behind the other: `from` the gun to the middle of whoever they are for, or across the room to him where the stage says nobody. */
function tracers(kit: Kit): (time: number, on: boolean, from: readonly [number, number], aim: Kit['mood']['aim']) => void {
  const at = kit.joint(kit.body), glow = new THREE.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending });
  const all = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.75, .3, 1, 7).rotateZ(BACK), glow); m.visible = false; m.scale.setScalar(.01); at.add(m); return m; });
  return (time, on, [x, y], aim) => {
    at.quaternion.copy(kit.body.quaternion).invert();
    const [far, high] = aim === null ? [-6.6 * HIGHEST, .95 * HIGHEST] : [aim.across * HIGHEST, (aim.up + .56 * aim.tall) * HIGHEST], long = Math.hypot(far - x, high - y), slope = Math.atan2(high - y, far - x);
    all.forEach((m, k) => {
      const u = (time * 6.4 + k / all.length) % 1, length = min(26, long * .3), gone = u * (long - length) + length / 2;
      m.visible = on && time !== 0;
      m.scale.set(m.visible ? length : .01, m.visible ? 1.5 : .01, m.visible ? 1.5 : .01);
      // One that is not to be seen lies among them, so that nothing measures the figure with it.
      if (!m.visible) { m.position.set(0, 10, 0); return; }
      m.position.set(x + cos(slope) * gone, y + sin(slope) * gone + (k % 3 - 1) * 1.6, 40);
      m.rotation.z = slope;
    });
  };
}
/** Its box from the floor to the top of the aerial, which is one height of it (`room` below). */
const HIGHEST = 63.4;
const fires = (f: Piece | null, on: boolean, time: number, k: number): void => { if (f === null) return; const s = on ? (.75 + .5 * chance(floor(time * 30), k)) * (f.userData['size'] as number) : 1e-4; f.scale.setScalar(s); f.rotation.z = on ? floor(time * 30) * 2.1 + k : 0; };

// ---- the ways they stand ------------------------------------------------------------------------------------------------

const GRIPS: readonly [Grip, Grip] = [[0, -3.4, -3.6, 0, .5, 1, 1, 0, 0], [0, -1, 15, .1, .9, .5, -1, .3, 0]];
const EMPTY = [null, null] as const;
/** Down behind the wall with the rifle over it. */
const OVER: Pose = like(AIMED, { ...KNEELS, hips: [0, 27.5, -1], pelvis: [.1, -.2, 0], chest: [.24, -.16, 0], head: [-.12, .42, -.12], tool: [-3.6, 19, 16.5, -.2, .4, 0] });
const STANDS: Pose = like(EASY, { chest: [.05, -.1, 0] });
/** Field glasses at his eyes, on one knee. */
const GLASSES: Pose = like(EASY, { ...KNEELS, hips: [0, 27.5, -2], chest: [0, 0, 0], head: [0, 0, 0], tool: [0, 33.4, 15.5, 0, 0, 0], hands: [[-6.6, 32, 15, .5, .6, .4, .3, 0, 1], [6.6, 32, 15, -.5, .6, .4, -.3, 0, 1]], free: [1, 1], elbows: [[-1, -.5, .2], [1, -.5, .2]] });
/** One arm out at whoever it is, the other hand at his radio. */
const POINTS: Pose = like(EASY, { hips: [0, 50, 2], pelvis: [.05, -.2, 0], chest: [.1, -.25, .05], head: [-.05, .1, 0], feet: [[-9, 9, 0, -.2, 0], [9, -8, 0, .5, 0]], hands: [[-13, 23, 31, 0, .1, 1, 0, -1, .1], [9, 18, 9, -.6, .8, .1, -.4, 0, 1]], free: [1, 1], elbows: [[-.8, -.6, 0], [1, -.8, .1]] });
/** Flat behind the blocks. */
const DUCKED: Pose = like(EASY, { hips: [0, 16, -6], pelvis: [.5, 0, 0], chest: [.85, 0, 0], head: [-.3, 0, 0], feet: [[-9, 6, 0, -.3, 0], [9, -9, 0, .3, .7]], knees: [[-.6, .4, 1], [.6, .2, 1]], hands: [[-8, 25, 12, .6, .7, -.1, 0, -.3, -1], [8, 25, 12, -.6, .7, -.1, 0, -.3, -1]], tool: [-2, 12, 16, .3, 1.2, .2] });
const LIES: Pose = like(EASY, { hips: [0, 7, 0], pelvis: [-1.52, 0, 0], chest: [.05, 0, 0], head: [.06, .25, 0], feet: [[-7, 46, 1, -.3, -1.35], [7, 45, 1, .4, -1.35]], knees: [[-.4, 1, 0], [.4, 1, 0]], hands: [[-7, 6, 11, .8, -.3, 0, 0, 0, -1], [7, 3, 11, -.8, -.2, 0, 0, 0, -1]], free: [1, 1], tool: [15, 0, 2, 1.4, 0, 0] });
/** On his behind with his back to a wheel: the last of them awake. */
const NODS: Pose = like(EASY, { hips: [0, 8.5, -4], pelvis: [-.1, 0, 0], chest: [.3, 0, 0], head: [.5, .1, .1], feet: [[-10, 24, 0, -.3, 0], [9, 19, 0, .3, 0]], knees: [[-.5, 1, .4], [.4, 1, .4]], hands: [[-8, 2, 16, .5, -.2, .8, .3, -1, 0], [8, 2, 16, -.5, -.2, .8, -.3, -1, 0]], free: [1, 1], tool: [0, 4, 18, 0, 1.5, 0] });
const RUNNING: Pose = like(EASY, { tool: [-3, 11, 14, -.2, 1.1, .25], chest: [.32, 0, 0], head: [-.2, 0, 0] });
/** His legs at a run, `at` round of two steps. */
function runs(at: number): Pose {
  const leg = (k: 0 | 1): Pose['feet'][0] => { const a = at + k * PI, ahead = sin(a), lifts = max(0, cos(a)); return [k === 0 ? -4.6 : 4.6, 2 + 22 * ahead, 16 * lifts + 2 * max(0, -ahead), 0, .95 * max(0, -ahead + .35 * lifts)]; };
  return like(RUNNING, { hips: [0, 46.5 + 2.6 * abs(cos(at)), 2], pelvis: [.14, .22 * sin(at), 0], feet: [leg(0), leg(1)], knees: [[-.12, 0, 1], [.12, 0, 1]] });
}

// ---- the car ------------------------------------------------------------------------------------------------------------

/** Its side as one sees it, its nose to the left: a point each, and how far it draws in to the roof. */
function car(all: Sewn): { readonly at: Piece; readonly wheels: readonly Piece[]; readonly turret: Piece; readonly sprung: Piece } {
  const at = all.joint(all.body), sprung = all.joint(at, 0, 9, 0), WIDE = 10.6;
  // Hull, bonnet and cabin, each a slab of plate with its edges cut off.
  const slab = (color: number, outline: readonly (readonly [number, number])[], thick: number, edge: number, z = 0): void => {
    const g = plate(outline, thick, edge), p = g.getAttribute('position'), tint = new Float32Array(p.count * 3);
    // The dust of the floor is on it, the thicker the lower.
    for (let i = 0; i < p.count; i++) { const low = step(9, -3, p.getY(i)), spot = .94 + .12 * lumps(p.getX(i) * .3, p.getY(i) * .4 + p.getZ(i)); tint.set([spot * (1 + .42 * low), spot * (1 + .24 * low), spot * (1 - .04 * low)], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(tint, 3));
    sprung.shape(color, g, 0, 0, z);
  };
  slab(ARMOUR, [[-27, -.5], [-28, 5.5], [-26.6, 7.6], [27, 7.6], [28, 5], [27, -.5], [19, -2.6], [-20, -2.6]], WIDE * 2, 1.1);
  slab(ARMOUR, [[-26.6, 7], [-25.6, 11], [-9.6, 13.4], [-9, 7]], WIDE * 1.72, .8);
  slab(ARMOUR, [[-10.5, 7], [-4.4, 19.6], [22.6, 19.6], [27, 9], [27, 7]], WIDE * 1.78, 1.2);
  slab(PLATE, [[-3.6, 19.2], [-3, 20.6], [21.6, 20.6], [22.4, 19.2]], WIDE * 1.6, .4);
  // Its panes, deep in their frames: two before, two at each side.
  for (const side of sides) {
    const w = plate([[-3.6, -3.4], [3.6, -3.4], [3.4, 3.4], [-3.4, 3.4]], 1, .25).rotateY(-BACK).rotateZ(-.46);
    sprung.shape(GLASS, w, -7.9, 13.8, side * 4.4);
    for (const [x, wide, back] of [[1.2, 7.4, 0], [11.4, 8, 0], [20.2, 4.4, 1.2]] as const) sprung.shape(GLASS, plate([[-wide / 2, -2.6], [wide / 2, -2.6], [wide / 2 - back - .3, 2.6], [-wide / 2 + (x < 2 ? 2 : .3), 2.6]], .8, .2), x, 14.7, side * (WIDE * .89 + .1));
    // A white ring on its door, as all that is theirs has it.
    sprung.shape(coat(0xf4ecd2, -.2, .16), new THREE.CylinderGeometry(3.3, 3.3, .5, 20).rotateX(BACK), 1.6, 4.2, side * (WIDE + .1)); sprung.shape(ARMOUR, new THREE.CylinderGeometry(2.1, 2.1, .6, 18).rotateX(BACK), 1.6, 4.2, side * (WIDE + .12)); sprung.shape(coat(0xf4ecd2, -.2, .16), new THREE.CylinderGeometry(1, 1, .7, 12).rotateX(BACK), 1.6, 4.2, side * (WIDE + .14));
    // Doors, their hinges and handles, a step under them, and boxes on the back.
    for (const x of [-3.9, 6.2, 16.6]) { sprung.shape(UNDER, block(.4, 7.4, .3, .05), x, 3.6, side * (WIDE + .02)); if (x > 0) sprung.shape(UNDER, block(.4, 11, .3, .05), x, 13.4, side * (WIDE * .89 + .02)); }
    // Bolts along its seams.
    for (let k = 0; k < 13; k++) sprung.shape(PLATE, new THREE.CylinderGeometry(.26, .3, .24, 6).rotateX(BACK), -24 + k * 4.1, 6.9, side * (WIDE + .08));
    for (let k = 0; k < 9; k++) sprung.shape(PLATE, new THREE.CylinderGeometry(.24, .28, .22, 6).rotateX(BACK), -2.4 + k * 2.9, 18.6, side * (WIDE * .89 + .06));
    for (const x of [4.2, 14.4]) sprung.shape(BLACK, block(2.6, .8, .9, .2), x, 9.4, side * (WIDE + .3));
    for (const [x, y] of [[-3, 5], [-3, 10.6], [7.2, 5], [7.2, 10.6]] as const) sprung.shape(PLATE, block(1.4, 1.6, .9, .2), x, y, side * (WIDE + .1));
    sprung.shape(BLACK, block(18, 1.1, 3.2, .3), 2, -3.4, side * (WIDE + .6));
    // Its arches over the wheels, and a mirror.
    for (const x of [-17.4, 17]) sprung.shape(BLACK, arch(9.7, 7.9, 4.6), x, -1.6, side * (WIDE - .3));
    rod(sprung, BLACK, [-7, 11.4, side * WIDE], [-8.4, 13.4, side * (WIDE + 3)], .4, .4, 5); sprung.shape(BLACK, block(1, 4, 2.4, .4), -8.6, 14.2, side * (WIDE + 3.4));
    // Its lamps, in cages.
    sprung.shape(BLACK, block(2, 4.8, 5.2, .5), -27.2, 5.4, side * 7);
    rod(sprung, BLACK, [-29, 3.2, side * 4.6], [-29, 7.6, side * 4.6], .3, .3, 5); rod(sprung, BLACK, [-29, 3.2, side * 9.4], [-29, 7.6, side * 9.4], .3, .3, 5);
    sprung.shape(coat(0xff4a2c, 0, .8), block(.6, 2.2, 1.6, .2), 28, 5.6, side * 8.4);
  }
  for (let k = 0; k < 5; k++) sprung.shape(UNDER, block(.6, .7, 8.4, .15), -28, 3.4 + k * 1.05, 0);
  // A bar before it with a winch, cans on its back, a spare wheel, a hatch.
  sprung.shape(BLACK, block(2.4, 3.4, 19, .7), -29.4, .4, 0); sprung.shape(RIM, new THREE.CylinderGeometry(1.3, 1.3, 5, 9).rotateX(BACK), -31, .6, 0); for (const side of sides) { sprung.shape(RIM, block(1.8, 1.8, 1, .3), -31, -.9, side * 6.6); rod(sprung, BLACK, [-29.4, 1.6, side * 5], [-28.2, 7, side * 4.4], .55, .55, 6); }
  sprung.shape(KIT, block(4.6, 7, 6, 1), 29.6, 8.6, 5.6); sprung.shape(TYRE, new THREE.CylinderGeometry(6, 6, 3.4, 18).rotateZ(BACK), 30, 10, -4.4); sprung.shape(RIM, new THREE.CylinderGeometry(3, 3, 3.8, 10).rotateZ(BACK), 30, 10, -4.4);
  sprung.shape(UNDER, new THREE.CylinderGeometry(5.6, 6, 1.1, 18), 7, 21, 0);
  for (const [x, z] of [[17.6, 4.4], [17.6, -4.4]] as const) sprung.shape(DARK, block(6.6, 3.2, 7, 1), x, 22.2, z);
  const wheels = [[-17.4, 1], [17, 1], [-17.4, -1], [17, -1]].map(([x, side]) => {
    const w = all.joint(at, x, 7.4, side! * (WIDE - .8));
    w.shape(TYRE, new THREE.CylinderGeometry(6.6, 6.6, 5.4, 22).rotateX(BACK), 0, 0, 0); w.shape(TYRE, new THREE.TorusGeometry(6.2, 1.15, 6, 22), 0, 0, side! * 1.9); w.shape(TYRE, new THREE.TorusGeometry(6.2, 1.15, 6, 22), 0, 0, side! * -1.9);
    for (let k = 0; k < 16; k++) w.shape(TYRE, block(1.3, .9, 5.8, .25).translate(0, 7.1, 0).rotateZ(k * TURN / 16), 0, 0, 0);
    w.shape(RIM, new THREE.CylinderGeometry(3.7, 3.9, .8, 16).rotateX(BACK), 0, 0, side! * 2.7); w.shape(BLACK, new THREE.CylinderGeometry(1.3, 1.5, 1.6, 10).rotateX(BACK), 0, 0, side! * 3);
    for (let k = 0; k < 6; k++) w.shape(BLACK, new THREE.CylinderGeometry(.42, .42, .6, 6).rotateX(BACK), 2.6 * cos(k * TURN / 6), 2.6 * sin(k * TURN / 6), side! * 3.2);
    return w;
  });
  return { at, wheels, turret: all.joint(sprung, 7, 21.4, 0), sprung };
}
/** Half a ring of plate over a wheel. */
function arch(wide: number, open: number, deep: number): THREE.BufferGeometry {
  const s = new THREE.Shape(); s.absarc(0, 0, wide, -.12, PI + .12, false); s.absarc(0, 0, open, PI + .12, -.12, true);
  return flat(new THREE.ExtrudeGeometry(s, { depth: deep, bevelEnabled: false, curveSegments: 9 }).translate(0, 0, -deep / 2));
}

// ---- the wall -----------------------------------------------------------------------------------------------------------

type Brick = { readonly x: number; readonly y: number; readonly along: number; readonly wide: number };
const HIGH = 5;
/** Two rows and a bit, laid as bricks are. */
const WALL: readonly Brick[] = [
  ...[-21.5, -11, 0, 10.6, 21.2].map((along, k): Brick => ({ x: 0, y: 0, along, wide: [9.6, 10, 10.6, 9.8, 10.4][k]! })),
  ...[-16.4, -6.4, 4.2, 14.6].map((along, k): Brick => ({ x: .3 * (k % 2), y: 1, along, wide: [9.6, 9, 10.2, 9][k]! })),
  { x: -.2, y: 2, along: -19, wide: 5.6 },
];
/** A block of plain wood, its grain along it. */
function timber(wide: number, salt: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(wide, HIGH, HIGH * .98, 11, 4, 4), p = g.getAttribute('position'), n = g.getAttribute('normal'), tint = new Float32Array(p.count * 3), own = .86 + .24 * chance(salt, 1);
  const X = wide / 2 - .3, Y = HIGH / 2 - .3, Z = HIGH * .49 - .3;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], end = abs(n.getX(i)) > .5;
    const grain = end ? .72 + .2 * sin(Math.hypot(y + 2, z - 1) * 4.4 + salt) : 0.92 + .42 * (lumps(x * .22 + salt * 3, (y + z * 1.3) * 1.7 + salt) - .5) - .2 * step(.7, .9, lumps(x * .1 + salt, (y - z) * 2.6));
    // Its edges are rounded off and worn light.
    const edge = [abs(x) > X, abs(y) > Y, abs(z) > Z].filter(Boolean).length > 1 ? 1.12 : 1;
    p.setXYZ(i, min(X + (edge > 1 ? .12 : .3), max(-X - (edge > 1 ? .12 : .3), x)), min(Y + (edge > 1 ? .12 : .3), max(-Y - (edge > 1 ? .12 : .3), y)), min(Z + (edge > 1 ? .12 : .3), max(-Z - (edge > 1 ? .12 : .3), z)));
    tint.fill(own * grain * edge, i * 3, i * 3 + 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(tint, 3));
  return g;
}

// ---- the squad ----------------------------------------------------------------------------------------------------------

const ABOVE = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), .24);
/** Where each of the four has his post, and which way he looks there: 0 is out of the picture, a quarter turn is at him. */
const POSTS: readonly { readonly x: number; readonly z: number; readonly way: number }[] = [{ x: -31, z: -13, way: 1.25 }, { x: -16.5, z: -16, way: 1.1 }, { x: -20.5, z: -3, way: 1.12 }, { x: -7, z: 9.5, way: 1.05 }];
const HOME: { readonly x: number; readonly z: number; readonly way: number } = { x: 27, z: -9, way: .46 };

export const scout: Build = kit => {
  kit.turn(0);
  const which = kit.who % 2, all = new Sewn(kit, `scout ${which}`), { body } = all;
  // Seen from a little above, so whatever is further off is higher.
  room(kit.body, [-48, -5.4, -10], [58, 58, 10]);
  const { at, wheels, turret, sprung } = car(all);
  const men = [soldier(kit, all, { glasses: true }), soldier(kit, all, { rifle: false, radio: true }), soldier(kit, all, {}), soldier(kit, all, {})];
  // The one who gives the word looks into the lens.
  kit.face(men[1]!.him.head, 0);
  let gunner: Who | null = null, mouth: Piece | null = null, whip: Piece[] = [];
  if (which === 0) {
    // The great gun on a ring in the roof, a shield before it, and one of them behind it.
    turret.shape(BLACK, new THREE.CylinderGeometry(4.8, 5.2, 1.8, 16), 0, .6, 0); turret.shape(PLATE, plate([[-6, 0], [6, 0], [5.4, 6.8], [-5.4, 6.8]], .9, .2).rotateY(-BACK).rotateZ(.12), -5.8, 1, 0);
    turret.shape(BLACK, block(3, 4, 2.4, .5), -5, 4, 0); turret.shape(GEAR, block(9, 2.8, 2.6, .5), -4.6, 6.6, 0); rod(turret, BLACK, [-8, 6.8, 0], [-24, 6.8, 0], .9, .8, 9); rod(turret, GEAR, [-10, 6.8, 0], [-17, 6.8, 0], 1.35, 1.35, 9); rod(turret, BLACK, [-23, 6.8, 0], [-27, 6.8, 0], 1.3, 1.5, 9);
    turret.shape(KIT, block(4, 4.4, 3, .5), -4, 5, 3.4); for (let k = 0; k < 5; k++) turret.shape(BRASS, new THREE.CylinderGeometry(.34, .34, 1.8, 6).rotateX(BACK), -4.6 + .2 * k, 7.4 - .55 * k * (k - 3) * .3, 1.6 + k * .3);
    gunner = soldier(kit, all, { rifle: false, seated: true });
    turret.add(gunner.post); gunner.post.position.set(5.4, -9.6, 0); gunner.post.rotation.y = -BACK;
    mouth = flare(all, turret, [-28, 6.8, 0], .85); mouth.rotation.order = 'YXZ'; mouth.rotation.y = -BACK;
  } else {
    // Boxes of signals on the roof and one long whip.
    turret.shape(PLATE, block(9, 4.4, 8, .8), 2, 1.8, 0); turret.shape(BLACK, block(6, 2.6, .6, .2), 2, 2, 4.2); for (const x of [0, 2, 4]) turret.shape(PANE, block(.9, .9, .3, .1), x, 2.2, 4.6);
    turret.shape(GEAR, new THREE.SphereGeometry(3.6, 12, 6, 0, TURN, 0, BACK), -6, .2, 0); turret.shape(BLACK, new THREE.CylinderGeometry(1.3, 1.7, 2.4, 9), 14, 1, 5);
    let on = turret, y = 2.2; whip = Array.from({ length: 5 }, (_, k) => { const w = all.joint(on, k === 0 ? 14 : 0, y, k === 0 ? 5 : 0); rod(w, BLACK, [0, 0, 0], [0, 4.9, 0], .5 - .06 * k, .45 - .06 * k, 6); on = w; y = 4.7; return w; });
  }
  // The lamp they have put up for themselves lies warm on the floor under all of them, so that they are seen on a dark one.
  const pool = kit.joint(kit.body), warm = new THREE.MeshBasicMaterial({ color: 0xffdf9c, vertexColors: true, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending });
  { const g = new THREE.CircleGeometry(1, 40), p = g.getAttribute('position'), tint = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) tint.fill(Math.hypot(p.getX(i), p.getY(i)) < .5 ? 1 : 0, i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(tint, 3)); const m = new THREE.Mesh(g, warm); m.scale.set(52, 14, 1); m.position.set(5, 9, -34); pool.add(m); }
  const shots = tracers(kit);
  // Its lamps: lit while anybody is awake.
  const on = kit.joint(sprung), off = kit.joint(sprung), beams = kit.joint(sprung);
  for (const side of sides) { on.shape(LAMP, new THREE.SphereGeometry(2, 12, 8).scale(.5, 1, 1.05), -28.3, 5.4, side * 7); off.shape(OUT, new THREE.SphereGeometry(2, 12, 8).scale(.4, 1, 1.05), -28.3, 5.4, side * 7); }
  kit.lids(on, off);
  const light = new THREE.MeshBasicMaterial({ color: 0xffd98a, vertexColors: true, transparent: true, opacity: .24, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (const side of sides) { const g = new THREE.CylinderGeometry(1.8, 6.6, 25, 14, 4, true).translate(0, -12.5, 0).rotateZ(-BACK), p = g.getAttribute('position'), tint = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) tint.fill((1 - abs(p.getX(i)) / 25) ** 2, i * 3, i * 3 + 3); g.setAttribute('color', new THREE.BufferAttribute(tint, 3)); const m = new THREE.Mesh(g, light); m.position.set(-28.6, 5.2, side * 7); m.rotation.z = .07; beams.add(m); }

  // The wall, between them and him, and how each block of it lies when it is down.
  const wall = all.joint(body, -23.5, 0, 5); wall.rotation.y = -.78;
  const bricks = WALL.map((b, k) => { const p = all.joint(wall); p.shape(WOODS[(k * 5 + 1) % WOODS.length]!, timber(b.wide, k + 2), 0, 0, 0); return { ...b, p, up: new Spring(1), late: chance(k, 8), fly: { x: -9 * chance(k, 9) - 3, z: (chance(k, 10) - .5) * 12, spin: (chance(k, 11) - .5) * 4 } }; });

  const outset = new Outset(), dt = clock(), drives = new Spring(), jolt = new Spring(), turns = new Spring(-.12), ways = men.map(() => new Spring()), ups = men.map(() => new Spring());
  let rolled = 0, was = HOME.x, phase = 0, down = -99, behind = 0, seen: number | null = null, anew = false;
  kit.move((at_, attack, hit) => {
    // No two of them are at the same thing at the same moment.
    const d = dt(at_), time = at_ === 0 ? 0 : at_ + 3.3 * which, blow = max(0, attack), braced = max(kit.stands('braced', time), kit.stands('braced_2', time)), great = kit.stands('braced_3', time), ready = max(braced, great), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time), pens = max(kit.stands('penned', time), kit.mood.down, shoves), flees = max(0, kit.mood.flees), out = max(0, -kit.mood.flees), fright = min(1, max(0, kit.mood.eyes - 1) / .5), fight = min(1, blow * 1.3), panic = max(flees, out, fright * (1 - pens));
    // The kit leans and tips a whole body: this one is a floor with things on it, and stays as it lies.
    body.quaternion.copy(kit.body.quaternion).invert().multiply(ABOVE);
    phase += d * 21;
    // Struck, the wall goes over; they put it up again block by block.
    if (hit > .5 && time !== 0) down = time;
    if (time === 0) down = -99;
    const since = time - down;

    // The car: creeps to and fro; before a blow it is still; frightened it goes first, at full speed; in the cage it noses along the bars.
    const goal = (1 - ready) * (1 - fight) * (1 - pens) * (1 - sleeps) * 2.4 * sin(time * .7) - 24 * flees + 9 * out - pens * (4 + 3 * sin(time * .8)) - shoves * 7 * heave(time * 1000) + 1.2 * fight * sin(time * 60);
    const x = HOME.x + drives.to(goal, d, flees > 0 ? 9 : 5, .5);
    rolled -= (x - was) / 7.4 + d * 22 * flees * -1; was = x;
    if (time === 0) rolled = 0;
    const jump = jolt.to(hit > .3 ? 1 : 0, d, 26, .7);
    at.position.set(x, 4.5 * max(0, jump) + .5 * panic * abs(sin(time * 31)), HOME.z + 5 * flees); at.rotation.y = HOME.way * (1 - .6 * flees);
    sprung.rotation.z = .05 * jump + .04 * flees * sin(time * 23) + .012 * fight * sin(time * 70); sprung.position.y = 9 + .22 * sin(time * 9) * (1 - sleeps) * .4 - .9 * sleeps;
    wheels.forEach(w => { w.rotation.z = rolled; });
    beams.visible = sleeps < .5; beams.scale.setScalar(beams.visible ? 1 : 1e-4);
    turret.rotation.y = turns.to(which === 0 ? (.42 - .1) * (1 - ready) * sin(time * .5) * (1 - fight) * (1 - pens) + .42 * max(ready, fight) + 1.1 * panic * sin(time * 9) + .4 * pens * sin(time * .9) : 0, d, 9, .5);
    turret.position.x = 7 + (which === 0 ? .9 * fight * abs(sin(time * 60)) : 0);
    whip.forEach((w, k) => { w.rotation.z = (.03 + .012 * k) * sin(time * 2.1 - k * .4) + .16 * jump * sin(time * 26 - k) + .1 * panic * sin(time * 17 - k) + .02; });
    // At him they shoot from where they stand, which the stage tells as hardly a blow at all (nap.ts `Outset`); at another it is an act with somebody to aim at.
    const setOut = outset.since(time, blow, ready), lit_ = kit.mood.aim !== null ? fight > .3 : !outset.brought && setOut >= 0 && setOut < .42;
    // What they fire is seen all the way, from the gun into the back of whom it is for: the great gun's from the roof, theirs from over the wall.
    pool.quaternion.copy(kit.body.quaternion).invert();
    shots(time, lit_, which === 0 ? [x - 20, 37] : [-26, 19], kit.mood.aim);
    if (mouth !== null) { fires(mouth, lit_ && sin(time * 57) > -.2, time, 5); mouth.rotation.y = -BACK; }
    if (gunner !== null) {
      gunner.post.scale.setScalar(TINY * 1.04);
      const nods = sleeps, low = max(great * .7, hit * .8, panic * .5);
      gunner.him.stand(like(EASY, { hips: [0, 44 - 13 * low, 0], pelvis: [0, 0, 0], chest: [.12 + .1 * fight * sin(time * 60) + .45 * nods, 0, 0], head: [-.05 + .5 * nods, .25 * sin(time * .8) * (1 - ready) * (1 - nods), 0], hands: [[-6.4, 15 + 13 * low, 27, .1, .2, 1, 0, -1, .1], [6.4, 15 + 13 * low, 27, -.1, .2, 1, 0, -1, .1]], free: [1, 1], elbows: [[-1, -.6, 0], [1, -.6, 0]], feet: [[-7, 0, 0, 0, 0], [7, 0, 0, 0, 0]] }), EMPTY);
    }

    // The wall. They run from it, so it stays where it fell while the room goes by; in the cage they have others.
    const e = kit.body.matrixWorld.elements, unit = Math.hypot(e[0]!, e[1]!, e[2]!) || 1, here = e[12]! / unit;
    const off = max(flees, out);
    if (off > .02 && pens < .5 && d > 0 && seen !== null && abs(here - seen) < 40) { behind -= here - seen; anew = true; }
    if (off <= .02 || pens >= .5 || time === 0) behind = 0;
    if (time === 0) anew = false;
    seen = time === 0 ? null : here;
    wall.position.x = -23.5 + behind;
    bricks.forEach((b, k) => {
      // In the cage they take it down and put it up again there; run in, it is left behind.
      const built = since < .25 ? 0 : since < 9 ? step(.55 + (b.y * .5 + b.late * .4), .85 + (b.y * .5 + b.late * .4), since) : 1, shaken = shoves * .5 * heave(time * 1000), left = off;
      const u = b.up.to(min(built, 1 - left), d, built > .5 ? 9 : 16, .2), lies = 1 - u, y = HIGH / 2 + b.y * HIGH;
      b.p.position.set(b.along + b.fly.z * lies * .6, mix(y, HIGH / 2, min(1, lies * 1.3)) + 5 * sin(min(1, max(0, lies)) * PI) * (b.y + .3), b.x + (b.fly.x * -1) * lies + shaken * sin(k * 3 + time * 30));
      b.p.rotation.set(lies * (b.y === 0 ? .1 : BACK * (k % 2 ? 1 : 0)), (chance(k, 12) - .5) * .09 + b.fly.spin * lies * .5, lies * (b.y === 0 ? 0 : (k % 3 - 1) * .25));
      b.p.scale.setScalar(anew && behind === 0 ? max(.001, step(.02, .5, u)) : 1);
      if (anew && k === bricks.length - 1 && behind === 0 && u > .98 && off === 0) anew = false;
    });

    // The four: one looks out through his glasses, one points and shouts, two have their rifles over the wall.
    const orders = max(0, sin(time * .9)) ** 3;
    men.forEach(({ him, post, flash }, k) => {
      const spot = POSTS[k]!, own = [GLASSES, POINTS, OVER, OVER][k]!, beat = time * (1.2 + .13 * k) + k * 2.1;
      let p: Pose = own;
      const calm = (1 - ready) * (1 - fight) * (1 - pens) * (1 - sleeps) * (1 - hit);
      if (k === 0) p = like(p, { chest: [.02 * sin(beat), .55 * sin(time * .43) * calm + .1, 0] });
      if (k === 1) p = toward(STANDS, like(p, { head: [-.05 - .16 * abs(sin(time * 11)) * orders, .1, 0], chest: [.1, -.25 + .1 * sin(time * 5) * orders, .05] }), max(fight, .25 + .75 * orders, ready * .9));
      if (k > 1) p = like(p, { chest: [.24 + .012 * sin(beat), -.16 + .1 * sin(beat * .4) * calm, 0], tool: [-3.6, 19, 16.5 - 2.6 * fight * max(0, sin(time * (58 + k * 5))), -.2, .4 + .13 * sin(beat * .4) * calm, 0] });
      // Ready for it they are down behind the blocks, all but the one who gives the word.
      const ducks = k === 1 ? .55 * great : ready * (1 - fight) * (.75 + .25 * great);
      if (ducks > .01) p = toward(p, DUCKED, ducks);
      if (hit > .01) p = toward(p, DUCKED, min(1, hit * 1.2));
      // Frightened they go round the car twice, one after another, and one of them is up on its bonnet; and into the cage after it.
      const goes = ways[k]!.to(max(flees, out), d, 14, .1), turn = phase * .33 - k * 1.35, round = goes > .02 && k !== 1 ? goes : 0;
      if (goes > .02) p = toward(p, k === 1 ? like(DUCKED, { hips: [0, 14, -4] }) : runs(phase + k * 1.6), min(1, goes * 1.4));
      const cx = x + 2, cz = HOME.z + 5;
      let [px, pz, way, up] = [spot.x, spot.z, spot.way, 0];
      if (round > 0) { px = mix(px, cx + 34 * cos(turn) + 6 * flees, round); pz = mix(pz, cz + 14 * sin(turn), round); way = mix(way, -turn, round); }
      if (k === 1 && goes > 0) { px = mix(px, x - 15, goes); pz = mix(pz, at.position.z + 3, goes); up = 19.5 * goes + 26 * goes * (1 - goes); }
      // In the cage: a wall again, and out over it; the one with the glasses looks along the top of the bars.
      if (pens > .01 && k !== 1) p = toward(p, like(own, k === 0 ? { chest: [-.28, .7 * sin(time * .7), 0] } : { chest: [.24, -.16 + .3 * sin(time * .8 + k), 0] }), pens * (1 - goes));
      if (pens > .01 && k === 1) { const lifts = .5 + .5 * sin(time * 1.6); p = toward(p, like(DUCKED, { hips: [0, 24 + 14 * lifts, -3], chest: [.75 - .4 * lifts, 0, 0], hands: [[-7, 8 + 7 * lifts, 22, .6, -.2, .8, 1, 0, 0], [7, 8 + 7 * lifts, 22, -.6, -.2, .8, -1, 0, 0]] }), pens * (1 - goes)); }
      if (sleeps > .01) {
        const s = min(1, max(0, sleeps * 1.6 - .15 * k)), last = k === 0;
        p = toward(p, last ? like(NODS, { head: [.42 + .16 * max(0, sin(time * .6)) ** 5, .1, .1], chest: [.3 + .02 * sin(beat), 0, 0] }) : like(LIES, { chest: [.05 + .025 * sin(beat), 0, 0] }), s);
        px = mix(px, last ? -4 : -3 + 13 * k, s); pz = mix(pz, last ? 13 : 17 + k % 2, s); way = mix(way, last ? .5 : -1.05 + .06 * k, s);
      }
      up += ups[k]!.to(hit > .5 ? 2.6 + k % 2 * 1.4 : 0, d, 24, .6);
      post.position.set(px, up, pz); post.rotation.y = -way;
      him.stand(p, flash === null ? EMPTY : GRIPS);
      fires(flash, lit_ && ducks < .3 && sin(time * (44 + 7 * k) + k) > .1, time, k);
    });
    if (time === 0) phase = 0;
  });
};
