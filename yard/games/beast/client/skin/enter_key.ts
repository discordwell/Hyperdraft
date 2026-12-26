// Ruth's finger on ENTER, as large as the picture: the close of the last room's script is told in it (script-shots.ts
// `cutOf`). It stands off the stage's edge, where only a cut of the camera sees it. Lying in the picture's plane, tipped
// back, so a key that goes down goes down in the picture too.

import * as THREE from 'three';
import { ruthIs } from './body/ruth.ts';
import type { Build, Point } from './kit.ts';
import { coat, cream } from './kit.ts';
import { man } from './man.ts';
import { DESK, RESTS, RUTHS, overKey, there } from './ruth.ts';
import { enterDown } from './saying.ts';

/** How far a key goes down, how far over it her finger waits, and how far the keyboard is tipped back. */
const TRAVEL = 7, OVER = 17, TIPPED = -.66;
/** A key's side with its gap, and its top. */
const STEP = 33, KEY = 28;

/** How large she is to the keyboard, how far her arm comes from the right (radians), and where her hand is for the tip of her finger to come down on ENTER; the key's top. */
const AS_LARGE = 13, FROM_THE_RIGHT = .85, ON = [12, 41] as const, TOP = 9;

/** The way her finger points, and where that has her knuckles. */
const POINTS: Point = [-.1, -.42, 1], KNUCKLES: Point = [DESK.enter[0] - 4.5 * POINTS[0], DESK.keys - 4.5 * POINTS[1], DESK.ahead + DESK.enter[1] - 4.5 * POINTS[2]];

export const enterKey: Build = (kit) => {
  const { body, joint, move, turn } = kit;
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

  // Her own right hand (figures/foes/ruth.glb), from the lower right: her body as she sits over the key, seen as she sees it, and of it that arm alone.
  const her = man(kit, 0, RUTHS), tip = new THREE.Vector3(DESK.enter[0], DESK.keys, DESK.ahead + DESK.enter[1]), goes = new THREE.Vector3();
  her.stand(RESTS);
  const lies = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), FROM_THE_RIGHT).multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0))));

  move(t => {
    const down = enterDown();
    body.rotation.set(TIPPED, 0, 0);
    // It waits over the key, never quite still, and takes the key down with it.
    const waits = 1 - down;
    const over = (OVER + 1.6 * Math.sin(t * 2.9)) * waits - TRAVEL * down, { pose, feels } = overKey(1 + .4 * Math.sin(t * .9), 99);
    enter.position.z = Math.min(0, over);
    // As large as this her finger is seen along all of its length: flatter over the key than she holds it on the stage.
    her.stand({ ...pose, hands: [there(pose, KNUCKLES, POINTS, [-.1, -1, -.42]), pose.hands[1]] });
    ruthIs(her, { ...feels, fingers: { ...feels.fingers, 'curl0a-1': .02 + .1 * down, 'curl0b-1': .12 }, arm: true });
    // Measured with the keyboard alone.
    her.stage.scale.setScalar(t === 0 ? 1e-4 : AS_LARGE);
    her.stage.quaternion.copy(lies);
    her.stage.position.set(ON[0] + .6 * Math.sin(t * 1.7) * waits, ON[1] + .5 * Math.sin(t * 2.3) * waits, TOP + over).sub(goes.copy(tip).multiplyScalar(AS_LARGE).applyQuaternion(lies));
    under.opacity = .16 + .2 * down;
    halo.opacity = .14 + .4 * down;
  });
};
