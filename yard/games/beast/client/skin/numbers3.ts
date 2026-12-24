import * as THREE from 'three';
import type { Build, Piece } from './kit.ts';
import { coat, sides } from './kit.ts';
import { claws, foot } from './bare.ts';
import { drill, like } from './drill.ts';
import { block, cloth, flat, folds, lit, loft, man, type Fold, type Pose, type Ring } from './man.ts';
import { EASY } from './mtf.ts';
import type { Bead } from './soft.ts';
import { Soft } from './soft.ts';
import { hound } from './units3.ts';

// The largest of them (2026-12-24): SCP-173 made again of raw concrete, SCP-2662, who only wants to be left alone, and
// SCP-023, a dog as tall as a man's chest with fires for eyes.
const { sin, cos, abs, max, min, PI, floor, exp } = Math;

// ---- SCP-173 ------------------------------------------------------------------------------------------------------------

const CONCRETE = coat(0x9a958a, -.55, .05), DAMP = coat(0x726d64, -.55, .04), PIT = coat(0x3f3b36, -.6, .01), REBAR = coat(0x7a3d22, .3, .05), SPRAY = coat(0x4f6b45, -.5, .1), RUSTY = coat(0x9a3b20, -.5, .1);
/** The marks of the boards it was poured between, pits, and a skin nobody smoothed. */
const poured = (seed: number, deep = 1): Fold => (a, _t, y) => deep * (.5 * sin(a * 2 + y * .13 + seed) + .4 * sin(a * 3 - y * .21 + seed * 2) - 1.5 * max(0, sin(a * 5 + y * .9 + seed)) ** 18);
const sculpture: Build = kit => {
  const { body, joint } = kit; kit.turn(0);
  const trunk = joint(body, 0, 0, 0), head = joint(trunk, 0, 62, 5);
  trunk.shape(CONCRETE, flat(loft([[16, 14.4, 12, 0, 5], [26, 16.6, 14, 1, 5], [40, 15.4, 13.6, 1, 4.4], [54, 17.4, 13, 0, 5], [64, 16, 11.6, 0, 4.4], [68, 9, 8, 0, 3]], { round: 22, steps: 2, fold: poured(1) })), 0, 0, 0);
  trunk.shape(DAMP, loft([[16, 15.4, 12.4, 0, 3], [20, 16.4, 13.4, .3, 3], [23, 16.6, 13.8, .6, 2.9]], { round: 26, steps: 3, fold: poured(1) }), 0, 0, 0);
  // Two stubs it stands on, and two it has for arms, each with the rods come through.
  const stumps = sides.map(side => { const leg = joint(body, side * 8.6, 18, 0); leg.shape(CONCRETE, flat(loft([[4, 6, 6.6, 0, 2.6], [-4, 6.8, 7.4, 0, 2.6], [-13, 6.6, 7.6, .6, 2.8], [-18, 8, 10, 2, 3]], { round: 18, steps: 3, fold: poured(side + 3, .8) })), 0, 0, 0); leg.shape(DAMP, loft([[-15, 7.6, 9.2, 1.6, 3], [-18.2, 8.3, 10.4, 2, 3]], { round: 18, steps: 2 }), 0, 0, 0); return leg; });
  const arms = sides.map(side => { const arm = joint(trunk, side * 16, 56, 2); arm.shape(CONCRETE, flat(loft([[4, 4.6, 5, 0, 2.6], [-2, 6, 6.4, 0, 2.6], [-12, 5.2, 5.4, 1, 2.6], [-20, 4.8, 4.8, 2, 2.6]], { round: 16, steps: 3, fold: poured(side + 6, .8) })), 0, 0, 0); arm.shape(DAMP, new THREE.CylinderGeometry(4.4, 4.7, 1.2, 14), 0, -20, 2); for (const [x, z, l, b] of [[-2, 1, 6, .8], [2, 3.4, 8.4, -.6], [.6, 0, 5, 1.6]] as const) arm.cord(REBAR, .72, [x, -18, z], [x, -20 - l * .6, z], [x + b, -20 - l, z + 1.4]); return arm; });
  trunk.cord(REBAR, .8, [13, 44, 10], [17, 40, 13], [16, 34, 14], [12, 31, 13]); trunk.cord(REBAR, .8, [-9, 28, 14], [-12, 25, 16.4], [-14, 20, 15.4]);
  // A head too big and set too low, and a face somebody sprayed on it: two green rings and what was a mouth, in rust red, run while it was wet.
  head.shape(CONCRETE, flat(loft([[-12, 8, 8, 1, 3], [-8.4, 14, 12.6, 1, 3], [2, 17.6, 15.4, .6, 2.9], [14, 18.4, 15, 0, 2.9], [22, 15.4, 12.8, -.6, 2.8], [26, 9, 7.4, -1, 2.6], [27, 1, 1, -1]], { round: 26, steps: 2, fold: poured(9, .8) })), 0, 0, 0);
  for (const [x, z, l] of [[4, -2, 7], [-6, 1, 4.6], [9, -4, 5]] as const) head.cord(REBAR, .8, [x, 24, z], [x + .4, 25 + l * .7, z], [x + 2, 25 + l, z + 1]);
  const at = (x: number, y: number): number => { const w = 18.2, u = max(-1, min(1, x / w)); return 15.4 * (1 - abs(u) ** 2.7) ** (1 / 2.7) + .55 - .012 * (y - 5) ** 2; };
  const dab = (c: number, x: number, y: number, r: number, s = 1): void => { const slope = Math.atan2(at(x + .2, y) - at(x - .2, y), .4); head.shape(c, new THREE.SphereGeometry(1, 9, 6).scale(r, r * s, .28).rotateY(-slope), x, y, at(x, y)); };
  for (const side of sides) { const cx = side * 7.6, cy = 8.8 - side * 1.6; for (let k = 0; k < 58; k++) { const a = k / 58 * 2 * PI, r = 4.7 + .35 * sin(a * 2 + side) + .3 * sin(k * 5.1); dab(SPRAY, cx + r * cos(a), cy + r * 1.05 * sin(a), 1 + .35 * abs(sin(k * 2.3))); } for (const [x, l] of [[-3, 9], [.6, 14], [3.2, 6]] as const) for (let k = 0; k < l * 1.6; k++) dab(SPRAY, cx + x + .2 * sin(k), cy - 4.6 - k * .62, .52 * (1 - k / (l * 3)), 1.2); dab(PIT, cx, cy, 1.5); for (let k = 0; k < 14; k++) dab(SPRAY, cx + 7.4 * cos(k * 2.4), cy + 7 * sin(k * 2.4), .34 + .2 * abs(sin(k))); }
  for (let k = 0; k <= 46; k++) { const u = k / 46 * 2 - 1, x = u * 7.6 - .8; dab(RUSTY, x, -3.2 - 3 * u * u + .9 * sin(k * 1.9) - (k % 3) * .7, 1.1 + .5 * abs(sin(k * 2.9))); if (k % 4 === 1) for (let j = 0; j < 7 + k * 3 % 9; j++) dab(RUSTY, x + .16 * sin(j), -5.4 - 3 * u * u - j * .62, .5 * (1 - j / 24), 1.2); }
  // The scrape it leaves in the floor behind it, and what is broken off it as it is struck.
  const scrape = joint(body); for (let k = 0; k < 9; k++) scrape.shape(k % 2 ? DAMP : CONCRETE, block(3 + k % 3 * 2, .3, 2 + k % 2, .05), 18 + k * 3.6, .1, -6 + 5 * sin(k * 2.2)); for (const z of [-7, 6]) scrape.shape(PIT, block(32, .16, 1.2, .02), 32, .1, z);
  const chips = Array.from({ length: 10 }, (_, k) => { const c = joint(body); c.shape(k % 3 ? CONCRETE : DAMP, flat(new THREE.DodecahedronGeometry(1.2 + k % 3 * .7)), 0, 0, 0); return c; });
  kit.face(head, 0);
  // Nobody sees it move: it is so, and then it is otherwise; looked at, it is caught in the middle of a step.
  const ways = [[.1, .16, -.1, 0], [-.22, -.24, .14, .5], [.34, .06, .24, -.4]] as const;
  kit.move((time, attack, hit) => {
    const still = kit.stands('watched', time) > 0, grabs = attack > .54, k = still ? 1 : floor(((time + 1.9) % 9) / 3), [turn, lean, tilt, reach] = grabs ? [-.42, .2, -.08, 2.2] as const : ways[k]!;
    body.rotation.set(0, turn - .1, 0); body.position.x = grabs ? -6 : -k * 2.4;
    trunk.rotation.set(grabs ? .22 : .04, 0, lean * .5); head.rotation.set(grabs ? .12 : .05, -turn * .5, tilt);
    arms.forEach((arm, j) => arm.rotation.set(-(grabs ? 1.35 - .3 * j : max(0, reach) * (j === 0 ? 1.6 : .5) + .12), 0, (j === 0 ? -1 : 1) * (grabs ? .1 : .2 + .2 * k)));
    stumps.forEach((leg, j) => { const steps = still && j === 0; leg.rotation.x = steps ? -.5 : 0; leg.position.y = steps ? 20.6 : 18; });
    chips.forEach((c, j) => { const u = 1 - hit; c.visible = hit > 0; c.position.set((j % 2 ? 1 : -1) * (12 + (30 + 9 * sin(j * 4)) * u), 30 + j * 5 + 22 * sin(u * PI) - 30 * u, 16); c.rotation.set(j + u * 6, j * 2 + u * 4, 0); });
    scrape.visible = !still;
  });
};

// ---- SCP-2662 -----------------------------------------------------------------------------------------------------------

const WET = coat(0x6c7a5e, .12, .06), BELLY = coat(0x8f987a, .1, .06), SUCKER = coat(0xb9a98f, .05, .1), KNIT = cloth(0x6a5a48, .05), SHIRTED = cloth(0xb9b29c, .06), SLACK = cloth(0x4a4438, .04), PAPERY = coat(0xe6e2d4, -.4, .12), PRINT = cloth(0x4a4a4e, 0);
const BULK = { hip: [10.4, -1, 0], thigh: 19, shin: 18, ankle: 5.6, waist: 9, shoulder: [22, 24, 0], arm: 23, fore: 21, wrist: 6, neck: 27 } as const;
const STOOPS: Pose = like(EASY, {
  free: [1, 1], hips: [2, 40.6, -4], pelvis: [.24, 0, 0], chest: [.42, 0, 0], head: [-.2, .2, .12], feet: [[-12, -2, 0, -.35, 0], [12, 3, 0, .35, 0]], knees: [[-.5, 0, 1], [.5, 0, 1]],
  hands: [[-17, 13, 27, .5, .55, .1, .1, 0, -1], [20, 2, 24, -.7, .1, .7, -.6, 0, -.6]], elbows: [[-1, -.4, -.2], [1, -.5, -.3]],
});
/** SCP-2662: four metres of grey-green giant in a cardigan, twenty tentacles on his back, and today's paper under one arm. */
const giant: Build = kit => {
  const him = man(kit, .5, BULK), { chest, head, pelvis, stage } = him, body = (p: Piece, c: number, rings: readonly Ring[], seed: number, deep = .8): void => p.shape(c, loft(rings, { round: 40, steps: 5, fold: folds(seed, deep, [.2, .3, 1], [.8, .3, .8]) }), 0, 0, 0);
  pelvis.shape(SLACK, loft([[-9, 14, 12], [-3, 20, 17], [5, 21, 18, 1], [12, 20, 17, 1]], { round: 36, steps: 4, fold: folds(3, 1, [.3, .4, 1]) }), 0, 0, 0);
  body(chest, SHIRTED, [[-5, 20, 18, 2], [4, 22, 21, 4], [12, 21.6, 19, 3], [20, 21, 15.6, 0], [26, 17, 12, -2], [30, 9, 8, -1]], 1);
  // A cardigan that no longer meets, and what he has round his neck of his own.
  chest.shape(KNIT, loft([[-9, 23, 18, -1], [0, 24.6, 20, -.6], [10, 24, 19.4, -1], [19, 24.4, 16.6, -2.6], [26, 20, 13.4, -4], [31, 10.6, 9, -3]], { round: 44, steps: 5, fold: (a, t, y) => folds(5, 1, [.1, .2, 1], [.7, .3, .8])(a, t, y) + .3 * sin(a * 40) - 7 * exp(-(((a - PI / 2) / .5) ** 2)) }), 0, 0, 0);
  for (const [x, y] of [[-10, 14], [-10.6, 6], [-10.4, -2]] as const) chest.ball(coat(0x3a2c20, .2, .03), x, y, 19.4, 1.4, 1.4, .7);
  sides.forEach((side, k) => {
    body(him.arms[k]!, KNIT, [[6, 5, 5.6], [2, 9.6, 10], [-8, 8.6, 9], [-20, 7.4, 7.8], [-24, 6, 6.4]], side + 7, 1.2); body(him.fores[k]!, KNIT, [[2, 5, 5.4], [0, 7.6, 7.8], [-9, 7.2, 7.2], [-12, 7.6, 7.6], [-13, 6, 6]], side + 9, 1.1); him.fores[k]!.shape(WET, loft([[-10, 5.6, 5.4], [-16, 5.4, 5], [-21, 4.2, 3.8]], { round: 20, steps: 4 }), 0, 0, 0);
    body(him.thighs[k]!, SLACK, [[5, 5, 6], [1, 10.6, 11.4], [-9, 10, 10.8], [-18, 8.6, 9.2], [-21, 6, 6.6]], side + 5, 1.2); body(him.shins[k]!, SLACK, [[3, 5, 5.4], [0, 8.4, 9], [-8, 8.2, 8.8], [-13.6, 8.8, 9.4], [-15, 7, 7.6]], side + 11, 1.2); him.shins[k]!.shape(WET, loft([[-12, 6, 6.4], [-19, 5.2, 6]], { round: 20, steps: 3 }), 0, 0, 0);
    foot(him.feet[k]!, side, WET, SUCKER); him.feet[k]!.scale.set(2.3, 1.12, 1.35); claws(him.hands[k]!, side, WET, WET, 9.4, { thick: 1.9, bend: .7, tip: .55, wide: 1.6 }); him.hands[k]!.scale.setScalar(1.16);
  });
  // His face: a high soft skull, heavy lids over small tired eyes, and a beard of feelers.
  head.shape(WET, loft([[-6, 9, 9, 1], [-1, 11, 12, 4], [6, 11.6, 13, 4], [14, 11, 12, 1], [22, 9.4, 11, -3], [28, 5, 7, -6], [30, 1, 2, -7]], { round: 40, steps: 5, fold: (a, _t, y) => .4 * sin(a * 6 + y * .5) + (y > 8 && y < 12 && sin(a) > .3 ? .9 : 0) }), 0, 0, 0);
  const seen = kit.joint(head), shut = kit.joint(head), lids = kit.joint(head);
  for (const side of sides) { seen.ball(lit(0xe7d9a0, .5), side * 5, 8, 14.6, 1.9, 1.5, 1.4); seen.ball(coat(0x1a1a14, .5, 0), side * 5.3, 7.9, 15.8, .8, .9, .5); shut.ball(WET, side * 5, 8, 14.4, 2.4, 1.8, 1.7); lids.ball(WET, side * 5, 9.4, 14.6, 2.8, 1.3, 1.9, side * -.2); lids.ball(BELLY, side * 5, 5.8, 14, 2.7, 1.1, 1.5, side * .16); }
  kit.lids(seen, shut); kit.face(head, 0);
  // The paper, folded, under his left arm.
  const paper = kit.joint(chest, 22, 8, 15); paper.rotation.set(.2, .3, .5); paper.shape(PAPERY, block(5, 17, 13, .6), 0, 0, 0); paper.shape(PAPERY, block(5.6, 16, 1, .1), 0, 0, 6.6); for (let k = 0; k < 5; k++) paper.shape(PRINT, block(.3, k === 0 ? 2 : .6, 9 - k % 2 * 2, .05), 2.7, 6 - k * 2.4, 0); const read = kit.joint(chest); for (const side of sides) { read.shape(PAPERY, block(17, 24, .5, .1).rotateY(side * -.22), side * 8.4, 26, 36); for (let k = 0; k < 7; k++) read.shape(PRINT, block(13 - k % 3 * 2, k === 0 ? 2.2 : .7, .2, .02).rotateY(side * -.22), side * 8.4, 34 - k * 3, 36.4); }
  // Twenty tentacles on his back, across the whole row: whatever is thrown at the others hits one of them.
  const soft = kit.joint(stage), skin = new Soft(soft), arms = Array.from({ length: 20 }, () => skin.limb(WET, 20, 9, u => [1 + .12 * u, 1 + .06 * u, 1])), under = Array.from({ length: 20 }, () => skin.limb(SUCKER, 14, 5)), beard = Array.from({ length: 9 }, () => skin.limb(WET, 9, 7)), root = new THREE.Vector3(), chin = new THREE.Vector3();
  drill(kit, him, {
    easy: STOOPS, calm: .9,
    ready: like(STOOPS, { hips: [2, 42, -6], pelvis: [.05, -.1, 0], chest: [.14, -.1, 0], head: [.1, .1, 0], hands: [[-30, 14, 20, -.3, .1, 1, .3, 0, 1], [30, 12, 18, .3, .1, 1, -.3, 0, 1]] }),
    blow: like(STOOPS, { hips: [-2, 38, 6], pelvis: [.3, 0, 0], chest: [.5, 0, 0], head: [-.4, 0, 0], hands: [[-16, 14, 42, .1, 0, 1, .3, -1, 0], [18, 10, 40, -.1, 0, 1, -.3, -1, 0]], feet: [[-13, 10, 0, -.2, 0], [13, -8, 0, .3, .3]] }),
    hit: like(STOOPS, { hips: [4, 39, -10], chest: [.3, .1, 0], head: [.1, .3, 0], hands: [[-10, 27, 24, .5, .5, .2, 0, 0, 1], [12, 25, 24, -.5, .5, .2, 0, 0, 1]] }),
    // His face in his hands, and backwards in.
    runs: like(STOOPS, { chest: [.6, 0, 0], head: [.2, 0, 0], hands: [[-6, 35, 24, .4, .6, -.2, 0, 0, -1], [6, 35, 24, -.4, .6, -.2, 0, 0, -1]], elbows: [[-1, -.2, .3], [1, -.2, .3]] }),
    // With his back to you and the paper up. He is the only one here who is glad of the door.
    caged: t => like(STOOPS, { hips: [0, 24, -4], pelvis: [.1, 2.5, 0], chest: [.2, 0, 0], head: [.1 + .02 * sin(t), .12 * sin(t * .5), 0], feet: [[13, -14, 0, 2.8, 0], [-13, -12, 0, 2.2, 0]], knees: [[.5, .6, -1], [-.5, .6, -1]], hands: [[-16, 24, 34, .4, .6, .3, .8, 0, .4], [16, 24, 34, -.4, .6, .3, -.8, 0, .4]] }),
    before: 'looms', sleeps: { hips: [0, 21, -6], pelvis: [0, 0, 0], chest: [.5, 0, 0], head: [.3, 0, .2], feet: [[-15, 20, 0, -.3, 0], [15, 17, 0, .3, 0]], knees: [[-.6, .8, .5], [.6, .8, .5]] },
    own: (p, now) => (now.runs > .02 ? { ...p, hips: [0, 37 + 2 * abs(cos(now.time * 9)), 0], feet: [[-12, 13 * sin(now.time * 9), 7 * max(0, cos(now.time * 9)), 0, .2], [12, -13 * sin(now.time * 9), 7 * max(0, -cos(now.time * 9)), 0, .2]] } : p),
  }, ({ time, attack, hit, runs, down, ready }) => {
    const blow = max(0, attack); lids.position.y = -.5 - .3 * (1 - ready) + .2 * sin(time * .4) - .6 * down; paper.visible = down < .5 && blow < .3 && runs < .3; read.visible = down >= .5; read.scale.setScalar(down >= .5 ? 1 : 1e-4);
    root.copy(him.at('chest', [0, 23, -10]));
    arms.forEach((n, k) => {
      const u = k / 19, a = -2.05 + 4.1 * u, back = (k % 2 ? 1 : .55), long = (56 + 15 * sin(k * 2.3)) * (1 - .55 * hit) * (1 - .4 * runs) * (1 - .35 * down) * (1 + .12 * ready), beads = Array.from({ length: 7 }, (_, j): Bead => {
        const v = j / 6, curl = 1.35 * v * v * (k % 2 ? 1 : -1) + .24 * sin(time * 1.1 + k * 1.9 + v * 3.4) * v, dir = a + curl * (1 - .7 * blow), r = long * v, w = 4 * (1 - .82 * v) + .35;
        return [root.x + 13 * sin(a) + r * sin(dir) * (1 - .15 * blow) - blow * 50 * v * v * (1 - .3 * abs(u - .3)), root.y + 9 * cos(a) - 4 + r * cos(dir) * .86 - blow * 18 * v * v, root.z - 7 * back + 10 * v * (blow > 0 ? 1 + 3 * blow : 1), w, w];
      });
      skin.lay(n, beads); skin.lay(under[k]!, beads.slice(2).map((b): Bead => [b[0], b[1], b[2] + b[3] * .62, b[3] * .55, b[4] * .55]));
    });
    beard.forEach((n, k) => { const u = k / 8 * 2 - 1; chin.copy(him.at('head', [u * 8, 1.6 - 2 * abs(u), 14.4 - 3.4 * u * u])); skin.lay(n, Array.from({ length: 5 }, (_, j): Bead => { const v = j / 4; return [chin.x + u * 4 * v + 2.4 * sin(time * 1.3 + k * 1.7 + v * 3) * v, chin.y - (13 - 3 * abs(u)) * v, chin.z + 3 * v - 5 * v * v, 1.9 * (1 - .7 * v) + .1, 1.9 * (1 - .7 * v) + .1]; })); });
  });
};
export const NUMBERS_THREE: Readonly<Record<string, Build>> = { scp_173: sculpture, runner: giant, a3_runner: giant, a3_extra_dog: kit => hound(kit, { wild: true, sits: true }), a3_extra_dog_up: kit => hound(kit, { wild: true, sits: false }) };
