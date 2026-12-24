import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { sides } from '../kit.ts';

// SCP-1661, a stand-in: aircraft parts in the air round one wet eye, built on a propeller, a wheel or a wing tip.
const METAL = 0x9aa3a8, GREEN = 0x55684c, EYE = 0xe8e2c8, PUPIL = 0x0b0b10, RED = 0xff4a34;
const { sin, cos, PI } = Math;
export const scrap: Build = kit => {
  const it = kit.joint(kit.body, 0, 62, 0);
  it.box(GREEN, 4, 0, -5, 22, 15, 12, .2); it.box(METAL, -6, 7, -4, 15, 8, 9, -.4);
  it.ball(EYE, -5, 0, 8, 9, 9, 6); it.box(PUPIL, -5, 0, 13.6, 8, 2.4, 1.4);
  const part = kit.joint(it, 14, 6, -3);
  if (kit.who % 3 === 0) for (const k of [0, 1, 2]) part.box(METAL, 15 * cos(k * 2.1), 15 * sin(k * 2.1), 0, 30, 6, 1.6, k * 2.1);
  else if (kit.who % 3 === 1) { part.cord(METAL, 1.8, [0, 0, 0], [6, -16, 0]); part.shape(0x1a1b1e, new THREE.CylinderGeometry(9, 9, 5, 20).rotateX(PI / 2), 7, -22, 0); }
  else { part.box(METAL, 15, 3, 0, 34, 3, 14, .15); part.ball(RED, 32, 6, 0, 2.2); }
  for (const side of sides) {
    const arm = kit.joint(it, -8, -6, side * 6);
    arm.cord(METAL, 1, [0, 0, 0], [-9, -8, side * 3], [-20, -5, side * 4]); arm.ball(side < 0 ? RED : METAL, -21, -5, side * 4, 1.8);
    kit.move((time, attack) => { arm.rotation.z = .2 * sin(time * 2 + side) - .7 * attack; });
  }
  kit.goes(time => [0, time === 0 ? 0 : .02 * sin(time * 1.3)]);
  kit.move((time, attack, hit) => { it.rotation.z = .1 * sin(time * .9) + .4 * hit; part.rotation.z = kit.who % 3 === 0 ? time * 2 : 0; it.position.y = 62 * (1 - .8 * kit.mood.down); });
};
