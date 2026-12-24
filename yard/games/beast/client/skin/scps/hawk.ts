import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-4384, a stand-in: a young red-tailed hawk that sits stock-still on a loudspeaker.
const BACK = 0x6b4a2e, PALE = 0xe9dcc0, SPOT = 0x8a5f3a, TAIL = 0xb0552c, FOOT = 0xe2b23a, BEAK = 0x2b2d31, CASE = 0x2a2c33, CONE = 0x50535c;
const { sin, PI } = Math;
export const hawk: Build = kit => {
  kit.body.box(CASE, 2, 26, -2, 40, 52, 28);
  for (const [y, r] of [[17, 13], [40, 7]] as const) kit.body.shape(CONE, new THREE.CylinderGeometry(r, r, 2, 28).rotateX(PI / 2), 2, y, 12.4);
  const bird = kit.joint(kit.body, 0, 52, 2);
  bird.ball(BACK, 2, 20, -2, 11.5, 19, 11); bird.ball(PALE, -2, 19, 3.4, 9.4, 16, 8);
  for (const [x, y] of [[-6, 14], [-1, 11], [3, 15], [-3, 20], [2, 23], [-7, 22]] as const) bird.ball(SPOT, x, y, 10.6, .9, 1.9, .8);
  bird.box(TAIL, 12, 1, -6, 7, 17, 3, .4);
  for (const side of sides) { bird.cord(FOOT, 1.3, [side * 4, 5, 3], [side * 4, 0, 5]); bird.ball(FOOT, side * 4, .8, 7, 2.4, 1.1, 3.4); }
  const head = kit.joint(bird, -2, 41, 1);
  head.ball(BACK, 0, 0, 0, 7.4, 7.2, 7.4); head.ball(PALE, -1, -3, 3, 5.4, 4, 5); head.cord(BEAK, 1.7, [-5, 0, 5], [-9, -1, 6], [-10, -4, 6]);
  for (const side of sides) head.ball(0x120d08, side * 3.4 - 1.6, 1.6, 6, 1.4);
  kit.face(head);
  for (const side of sides) {
    const wing = kit.joint(bird, side * 10, 30, -2);
    wing.ball(BACK, side * 1.4, -12, 0, 3.6, 16, 9);
    kit.move((time, attack, hit) => { wing.rotation.z = side * (.04 + 1.3 * attack + .6 * hit + 1.2 * kit.mood.flees); });
  }
  kit.move((time, attack, hit) => { const s = 1 + .012 * sin(time * 7) - .3 * hit; bird.scale.set(s, 1 + .06 * attack - .25 * hit, s); head.rotation.z = .3 * attack; });
};
