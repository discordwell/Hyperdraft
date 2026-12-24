import * as THREE from 'three';
import type { Build } from '../kit.ts';
import { sides, steel } from '../kit.ts';

// SCP-1370, a stand-in: a metre of old housings and tools, whose head is a voltmeter soldered on upside down.
const GREY = 0x8a9092, YELLOW = 0xe0ab2c, CABLE = 0xb5322b, DIAL = 0xf2ecd8, DARK = 0x24282c;
const { sin, PI } = Math;
export const robot: Build = kit => {
  const it = kit.joint(kit.body, 0, 0, 0);
  it.box(GREY, 0, 40, 0, 24, 26, 16, .06); it.box(DARK, -1, 38, 8, 13, 11, 2); it.cord(CABLE, 1.3, [9, 50, 7], [15, 40, 9], [8, 27, 6]);
  for (const side of sides) it.cord(steel, 2, [side * 7, 27, 0], [side * 8, 15, 2], [side * 7, 4, 0]);
  it.box(DARK, -9, 3, 3, 10, 5, 15); it.box(YELLOW, 7, 3, 2, 9, 6, 11);
  const head = kit.joint(it, 0, 62, 1);
  head.shape(GREY, new THREE.CylinderGeometry(12, 12, 8, 28).rotateX(PI / 2), 0, 0, 0); head.shape(DIAL, new THREE.CylinderGeometry(10, 10, 1, 28).rotateX(PI / 2), 0, 0, 4.4);
  head.cord(DARK, .8, [-6.5, -1, 5.4], [0, -5.6, 5.4], [6.5, -1, 5.4]);
  const needle = kit.joint(head, 0, 5, 5.6);
  needle.cord(CABLE, .6, [0, 0, 0], [0, -8, 0]);
  kit.face(head);
  for (const side of sides) {
    const arm = kit.joint(it, side * 14, 48, 2);
    arm.cord(side < 0 ? YELLOW : steel, 2.2, [0, 0, 0], [side * 7, -8, 4], [side * 3 - 5, -17, 9]);
    for (const jaw of sides) arm.cord(steel, 1, [side * 3 - 5, -17, 9], [side * 3 - 9, -17 + jaw * 3.4, 11], [side * 3 - 14, -17 + jaw, 11]);
    kit.move((time, attack) => { arm.rotation.z = .22 * sin(time * 4 + side) - .9 * attack; });
  }
  kit.move((time, attack, hit) => { it.rotation.z = .07 * sin(time * 1.7) + .2 * attack + .3 * hit; needle.rotation.z = .5 * sin(time * 2.3) + 1.1 * kit.mood.flees; });
};
