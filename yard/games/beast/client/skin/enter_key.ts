// Ruth's finger on ENTER, as large as the picture: the close of the last room's script is told in it (script-shots.ts
// `cutOf`). It stands off the stage's edge, where only a cut of the camera sees it. Lying in the picture's plane, tipped
// back, so a key that goes down goes down in the picture too.

import * as THREE from 'three';
import type { Build, Point } from './kit.ts';
import { coat, cream } from './kit.ts';
import { enterDown } from './saying.ts';

/** How far a key goes down, how far over it her finger waits, and how far the keyboard is tipped back. */
const TRAVEL = 7, OVER = 17, TIPPED = -.66;
/** A key's side with its gap, and its top. */
const STEP = 33, KEY = 28;

export const enterKey: Build = ({ body, joint, move, turn }) => {
  turn(0);
  // The old computer's keyboard (computer.ts): beige, and yellower where hands have been.
  const beige = coat(0xd8cfb4, -.35, .04), old = coat(0xa99d80, -.35, .02), worn = coat(0xe9dfc4, -.3, .05);
  body.box(beige, 0, 0, -8, 520, 190, 12);
  body.box(old, -90, 12, -2.4, 260, 172, 2);
  const cap = (color: number, x: number, y: number, w: number) => {
    body.box(color, x, y, 2, w, KEY, 9);
    body.box(worn, x, y + 1.5, 6.4, w - 7, KEY - 8, 1.2);
  };
  // The rows end on ENTER's column, as a keyboard's do; ENTER itself is the coral one of the keyboard on the stage.
  for (const row of [2, 1, 0, -1, -2]) for (let k = row === 0 ? 2 : 0; k <= 7; k++) cap(cream, 14 - k * STEP, row * STEP + 12, KEY);

  const warm = coat(0xff8d5c, .1, .5), lit = coat(0xffb48c, .1, .5);
  const enter = joint(body, -3, 12, 0);
  enter.box(warm, 0, 0, 3, 62, KEY + 1, 11);
  enter.box(lit, 0, 1.6, 8.4, 54, KEY - 7, 1.4);
  // Its sign: down, and back.
  enter.cord(cream, 1.4, [1, 8, 9.4], [1, 0, 9.4]);
  enter.cord(cream, 1.4, [1, 0, 9.4], [-19, 0, 9.4]);
  enter.cord(cream, 1.4, [-13.5, 5, 9.4], [-19.5, 0, 9.4]);
  enter.cord(cream, 1.4, [-13.5, -5, 9.4], [-19.5, 0, 9.4]);
  // Its light on the keys round it, gone at its edge.
  const halo = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  const pool = new THREE.PlaneGeometry(190, 120, 24, 16), at = pool.getAttribute('position'), tints = [];
  for (let k = 0; k < at.count; k++) {
    const falls = Math.max(0, 1 - Math.hypot(at.getX(k) / 95, at.getY(k) / 60)) ** 1.6;
    tints.push(falls, falls * .4, falls * .16);
  }
  pool.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
  const shine = new THREE.Mesh(pool, halo);
  shine.position.set(-3, 12, 7.2);
  body.add(shine);

  // Her finger's shadow on it.
  const under = new THREE.MeshBasicMaterial({ color: 0x1b1030, transparent: true, depthWrite: false });
  const shade = new THREE.Mesh(new THREE.CircleGeometry(9, 24).scale(1.25, .8, 1), under);
  shade.position.set(17, -1.5, 9.4);
  enter.add(shade);

  // Her right hand, from the lower right: the forefinger on the key, the others drawn in under the palm.
  const skin = coat(0xffad7e, .06, .35), nail = coat(0xffd3b4, .1, .6), knit = 0x566ab6, cuff = 0x829ade;
  const hand = joint(body, 0, 0, 0);
  const finger = (r: number, ...path: Point[]) => {
    for (let k = 0; k < path.length - 1; k++) hand.cord(skin, r - k * .55, path[k]!, path[k + 1]!);
    path.slice(1).forEach((q, k) => hand.ball(skin, ...q, r - k * .55));
  };
  finger(8.2, [62, -22, 34], [44, -6, 41], [26, 4, 32], [15, 8.5, 18.5]);
  hand.ball(nail, 13.6, 11.2, 21.6, 4.1, 5, 3.1, .75);
  finger(8, [70, -32, 32], [54, -26, 40], [42, -27, 28], [48, -34, 17]);
  finger(7.7, [78, -42, 29], [62, -40, 36], [51, -41, 25], [57, -48, 15]);
  finger(7, [85, -51, 25], [71, -52, 31], [61, -53, 21], [66, -58, 13]);
  finger(8, [66, -4, 22], [48, 2, 22], [35, -3, 14]);
  hand.ball(skin, 82, -30, 27, 24, 23, 13, -.62);
  hand.ball(skin, 72, -16, 25, 14, 12, 11, -.4);
  hand.cord(skin, 14, [90, -38, 26], [118, -58, 28]);
  hand.cord(cuff, 19.5, [112, -54, 28], [124, -62, 28]);
  hand.cord(knit, 21, [120, -59, 28], [250, -148, 34]);

  move(t => {
    const down = enterDown();
    body.rotation.set(TIPPED, 0, 0);
    // It waits over the key, never quite still, and takes the key down with it.
    const waits = 1 - down;
    hand.position.set(.6 * Math.sin(t * 1.7) * waits, .5 * Math.sin(t * 2.3) * waits, (OVER + 1.6 * Math.sin(t * 2.9)) * waits - TRAVEL * down);
    enter.position.z = Math.min(0, hand.position.z);
    under.opacity = .16 + .2 * down;
    halo.opacity = .14 + .4 * down;
  });
};
