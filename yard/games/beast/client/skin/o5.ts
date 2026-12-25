import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, ink, sides, steel } from './kit.ts';

const { sin, cos, PI } = Math;
const wool = 0x211e36, velvet = 0x41385a, lining = 0x842551, jet = 0x101124;
const gloveLeather = 0xf4edde;
const iron = 0x7b8497, silver = 0xc8d4e0, skin = 0xe2a78c;
const brass = coat(0xffc461, .37, .25), glass = coat(0xc0fffa, .24, .7), live = coat(0xff3057, .15, .66);

function turned(...rows: [number, number][]) {
  return new THREE.LatheGeometry(rows.map(([r, y]) => new THREE.Vector2(r, y)), 28);
}

function specs(s: number) {
  const lens = new THREE.SphereGeometry(1, 20, 10);
  const p = lens.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), wing = Math.max(0, x * s);
    p.setXYZ(i, x + s * wing * wing * .27, y + .29 * x * s + .72 * wing * wing, p.getZ(i) - .47 * x * s);
  }
  lens.computeVertexNormals();
  return lens;
}

function mantle(cape: Piece) {
  // Compress the flutes at the nape and let them spread down to the kicked-up hem.
  function drape(t: number, u: number): Point {
    const opening = .37 + .15 * t;
    const theta = opening + (2 * PI - 2 * opening) * u;
    const fold = (1 + 1.3 * t) * cos(10 * theta);
    const w = 22 + 7 * t + 20 * t * t + fold;
    const d = 14 + 11 * t + fold;
    return [w * sin(theta) + 4 * t * t, 22 - 75 * t + (4 * sin(theta) - 2 * cos(4 * theta)) * t * t, d * cos(theta) - 2 - 6 * t];
  }
  const across = 80, down = 18, stride = across + 1;
  const cloth = new THREE.PlaneGeometry(1, 1, across, down);
  const p = cloth.getAttribute('position');
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...drape(Math.floor(i / stride) / down, (i % stride) / across));
  cloth.computeVertexNormals();
  cape.shape(wool, cloth.clone(), 0, 0, 0);
  // Turn the same surface inside out for the lining visible between the two edges.
  cloth.getIndex()!.array.reverse();
  cloth.computeVertexNormals();
  cape.shape(lining, cloth, 0, 0, 0);
  for (const u of [0, 1]) {
    const edge = Array.from({ length: 10 }, (_, i) => drape(i / 9, u));
    cape.cord(velvet, 2.7, ...edge);
    cape.cord(0x777697, .78, ...edge.map(([x, y, z]): Point => [x, y, z + 2.45]));
  }
  const hem = Array.from({ length: 49 }, (_, i) => drape(1, i / 48));
  cape.cord(velvet, 1.25, ...hem);
  for (const u of [0, 1]) cape.ball(velvet, ...drape(1, u), 2.65, 1.65, 2.65);
}

// 2026-12-21: "The Act 2 boss is still the site director but is renamed O-5".
// An iron chignon above a sweep of black wool. Only the key and her cameras move until she gives the order. Struck, she tugs her coat straight.
function director(kit: Kit) {
  kit.turn(.17);
  const { body, joint, move } = kit;
  const uniform = joint(body);
  const cape = joint(uniform);
  mantle(cape);
  uniform.shape(velvet, turned([0, -49], [16, -49], [17, -48], [11, -6], [11, 0], [18, 22], [15, 25], [0, 26]).scale(1, 1, .76), 0, 0, 0);
  uniform.cord(wool, .73, [0, 6, 9], [0, -8, 9], [0, -48, 12.9]);
  for (const y of [-21, -29, -37]) uniform.ball(0xb89465, 0, y, 8.4 - y * .106, 1.3);
  for (const s of sides) {
    body.ball(jet, s * 7.4, -49, 0, 5.6, 13, 5.7);
    const boot = joint(body, s * 7.4, -59, 1);
    boot.rotation.y = -.3 + s * .25;
    boot.shape(jet, turned([0, -4], [6, -4], [6.6, -3], [6.6, 0], [5.4, 3], [0, 4]).scale(1, 1, 1.61), 0, 0, 3);
    boot.ball(ink, 0, -3.6, 3, 6.9, 1.4, 10.6);
    boot.ball(jet, 0, .2, 4, 6.44, 4, 9.6);
    uniform.tuft(velvet, 14 * s, 20, -3, 10, 39, -s * .6);
    uniform.tuft(lining, 14 * s, 22, 1, 8, 34, -s * .65);
    cape.ball(wool, 16 * s, 21, 0, 12, 7.2, 14, -s * .26);
    uniform.ball(brass, 11 * s, 22, 12, 2.7, 2.7, 1.8);
    uniform.cord(brass, .78, [11 * s, 22, 12], [6 * s, 18, 14], [0, 14, 16]);
  }
  uniform.shape(jet, turned([0, 20], [10, 20], [10.9, 25], [8, 30], [0, 30]).scale(1, 1, .89), 0, 0, 0);
  uniform.ball(skin, 0, 29, 2, 6.5, 6, 6.8);

  const head = joint(uniform, 0, 39, 2);
  kit.face(head);
  head.ball(iron, 0, 4, -4, 16, 16, 15);
  head.ball(iron, 4, 17, -8, 11, 10, 11);
  head.ball(0x596279, 6, 16, -8, 10.2, 9.7, 10.5, .15);
  head.cord(iron, 1.32, [1, 25, -6], [7, 24.7, -4], [12.5, 21, -3], [14, 16, -5]);
  head.cord(silver, .47, [6, 25, -3], [10, 23, -2], [12.5, 20, -2]);
  head.shape(skin, turned([0, -14.4], [4, -14], [10, -9.7], [13.9, -3], [13, 9], [0, 12]).scale(1, 1, .94), 0, 0, 1);
  head.ball(jet, 0, 4.4, 2, 14.5, 11.6, 13.8);
  for (const s of sides) {
    head.ball(iron, s * 7.6, 10, 6, 10, 6, 8, -s * .64);
    head.ball(silver, s * 8, 9.4, 9.6, 10, 3.4, 4, -s * .69);
    head.ball(iron, s * 7, 10, 11, 9, 2.7, 4, -s * .66);
    head.ball(0xaab4c4, s * 7.1, 11.2, 11.6, 8, 1.9, 3.5, -s * .58);
    head.cord(silver, .59, [s * 1, 15.2, 12.8], [s * 7, 12.7, 14.1], [s * 12, 8, 13], [s * 14, 4, 9]);
    head.cord(jet, 1.1, [s * 11, 1, 13], [s * 14, 2.8, 9], [s * 14, 1, 5]);
    head.shape(jet, specs(s).scale(6.55, 4.45, 2), s * 6.3, .35, 13.7);
    head.shape(glass, specs(s).scale(5.1, 2.93, 1.96), s * 6.1, .22, 14.9);
    head.ball(skin, 13 * s, -2, 4, 2.2, 3.9, 2);
    head.ball(brass, s * 13.7, -5, 5.5, 1.95);
    head.cord(0xad716c, .34, [s * 9, -5.5, 11.4], [s * 7, -6, 12.3], [s * 5, -5.6, 13.2]);
    head.cord(0xbe7871, .31, [s * 4.7, -7, 12.8], [s * 5.7, -8.5, 11.84], [s * 5.6, -10, 10.2]);
  }
  head.ball(skin, 0, -4, 13.7, 1.6, 3.1, 2.4);
  head.cord(0x5e203d, .81, [-4, -9.4, 11.4], [-1, -8.8, 12.3], [1, -8.8, 12.3], [4, -9.4, 11.4]);
  head.ball(lining, 0, -9.6, 11.5, 2.6, .8, 1);

  const key = joint(uniform, 0, 14, 16);
  key.ring(brass, 0, -.3, 0, 1.8, .82, PI * .42);
  key.ring(brass, 0, -6, 0, 5, 1.6);
  key.ring(0xffe8ad, 0, -6, 1, 5, .55);
  key.shape(brass, turned([0, -30], [1.6, -30], [2, -29], [1.5, -27], [1.4, -11], [0, -10]), 0, 0, 0);
  for (const y of [-13, -16, -28]) key.ring(brass, 0, y, 0, 1.81, .72, PI / 2);
  for (const y of [-22, -26]) key.box(brass, 3, y, 0, y === -22 ? 5 : 7, 2.8, 3);

  const arm = joint(uniform, -18, 19, 4);
  arm.cord(velvet, 6.25, [0, 0, 0], [-5, -9, 6], [-10, -18, 9]);
  arm.ball(velvet, -10, -18, 9, 6.4);
  arm.ball(velvet, 0, 0, 0, 6.15);
  const fore = joint(arm, -10, -18, 9);
  fore.shape(velvet, turned([0, -5], [4, -4], [6.2, 0], [5.6, 14], [6.2, 20], [5.8, 21], [0, 21]), 0, 0, 0);
  fore.shape(brass, new THREE.CylinderGeometry(6.23, 6.23, 2.4, 24), 0, 19, 0);
  const hand = joint(fore, 0, 21, 0);
  hand.ball(gloveLeather, 0, 4, 0, 6.5, 7, 4.3);
  hand.cord(gloveLeather, 1.96, [-4, 5, 0], [-4.8, 13, 0], [-5.5, 19, .5]);
  hand.ball(gloveLeather, -5.5, 19, .5, 1.98);
  const fingers = joint(hand, 0, 7, 0);
  for (let i = 0; i < 3; i++) {
    const x = i * 3.67 - 1.29, y = 12 - i * 1.67;
    fingers.cord(gloveLeather, 1.85, [x, 0, 0], [x * 1.15, y * .52, .1], [x * 1.21, y, .7]);
    fingers.ball(gloveLeather, x * 1.21, y, .7, 1.88);
  }
  const thumb = joint(hand, 4.9, 4, 3.6);
  thumb.ball(gloveLeather, 0, 2, 0, 2.5, 5.8, 2.6);

  const sleeve = joint(uniform, 17, 18, 3);
  sleeve.cord(velvet, 6.8, [0, 0, 0], [8, -20, 8], [1, -29, 14]);
  const glove = kit.hand(sleeve, [1, -30, 15], .58, gloveLeather, -1);
  sleeve.ball(gloveLeather, 1, -29, 14, 4.36);
  sleeve.shape(brass, new THREE.CylinderGeometry(7.22, 7.22, 2.3, 20).rotateX(-.47), 2.19, -27.55, 13, -.68);

  move((t, a, h) => {
    const tug = sin(h * PI);
    body.rotation.y = -.17;
    uniform.rotation.z = .09 * a + .1 * h;
    cape.rotation.z = .08 * a - .15 * h;
    cape.scale.x = 1 + .07 * a - .1 * tug;
    head.rotation.set(-.04 - .1 * h, -.09, -.05 * a);
    key.rotation.set(0, .22 + .32 * sin(2 * t), .136 * cos(2 * t) + .26 * a - .51 * h);
    sleeve.rotation.set(-.27 * h - .79 * tug, 0, .1 - .18 * h - .16 * tug + .11 * a, 'ZXY');
    glove.rotation.set(.18 + .44 * tug, -.34 + .54 * tug, 2.21 - 1.62 * tug - .3 * h);
    glove.scale.y = .58 - .19 * tug;
    arm.rotation.z = -.145 - .895 * a * a;
    arm.position.y = 19 - 2 * sin(PI * a);
    fore.scale.y = .86 + .04 * a;
    const order = a * a * (3 - 2 * a);
    fore.rotation.z = .09 - arm.rotation.z + 1.35 * order * order;
    fore.rotation.x = .07;
    hand.rotation.set(0, -.09 - .18 * a, -.13 - 1.41 * order * order + .08 * h, 'ZXY');
    fingers.rotation.x = 1.5 * (1 - order);
    fingers.scale.y = .44 + .74 * order * order;
    thumb.rotation.z = 1.31 - 2.28 * order;
  });
  for (const [i, [x, y]] of ([[-53, 45], [42, 42], [54, 8]] as const).entries()) cameraStalk(kit, i, x, y);
}

/** Where on him each of her cameras hits, right of his middle and up from his feet, in his heights, and how high its cable is bent over its way (foe-acts.ts `COMMANDS`). */
const HITS = [{ right: .2, up: .68, over: .17 }, { right: .24, up: .5, over: .22 }, { right: .2, up: .34, over: .26 }] as const;
/** A cable at full stretch, point by point: how far along its way, and how far over it. */
const CABLE = { along: [0, .22, .5, .8, 1], over: [0, .82, 1, .55, 0] } as const;
/** How much nearer one is as it hits him. */
const LOOMS = .6;

function cameraStalk({ body, joint, move, mood }: Kit, i: number, x: number, y: number) {
  const s = Math.sign(x);
  const stalk = joint(body, 9 * s, -13, -11);
  const neck = joint(stalk, x - 9 * s, y + 13, 0);
  const tip = x - 9 * s, bend = s < 0 ? -4 : -12;
  const hangs = (y < 10
    ? [[0, 0, 0], [24, 1, 0], [40, 5, 0], [45, 11, 0], [tip, y + 13, 0]]
    : [[0, 0, 0], [tip * .69, 2, 0], [tip, y * .45 + 5, 0], [x + bend * s, y * .72 + 8, 0], [tip, y + 13, 0]]).map(([px, py, pz]) => new THREE.Vector3(px, py, pz));
  const tube = (path: THREE.Vector3[]) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 24, 2.55, 8);
  stalk.shape(ink, tube(hangs), 0, 0, 0);
  neck.ball(steel, 0, 0, 0, 4.4);
  neck.ball(ink, 0, -3.6, 0, 3.45, 2, 3.45);
  const camera = joint(neck, 0, 8, 0);
  camera.box(iron, 0, 0, 0, 16, 13, 24);
  for (let i = -1; i <= 1; i++) camera.box(ink, 8, 0, i * 3, 1.1, 6, 1.6, -.12);
  camera.box(ink, 0, -6, 1, 12, 2.7, 15);
  camera.box(ink, 0, 0, 11, 15, 12, 5);
  camera.box(silver, 0, 6, 1, 18, 3, 29);
  camera.box(steel, 0, 4.65, 13.5, 18, 2, 6);
  camera.shape(ink, new THREE.CylinderGeometry(5.9, 5.9, 4, 20).rotateX(PI / 2), 0, 0, 14);
  camera.ring(steel, 0, 0, 16, 5, .72);
  camera.ball(jet, 0, 0, 16, 4.7, 4.7, 1.4);
  camera.ball(live, 0, 0, 16.8, 3.55, 3.55, 1.6);
  camera.ball(glass, -1.2, 1.3, 18.2, .91);
  const aperture = joint(camera, 0, 0, 18.3);
  aperture.ball(0xffeee5, 0, 0, 0, 2.56, 2.56, .65);

  move((t, a, h) => {
    aperture.scale.setScalar(.24 + .86 * a);
    camera.rotation.set(.12 * sin(t + x) * (1 - a) + .1 + .08 * a, (-.31 + .32 * sin(1.2 * t + y + x)) * (1 - a) - .76 * a, 0);
    stalk.rotation.z = .04 * cos(t + y) * (1 - a) + (s < 0 ? -.21 * a * a : -.08 * a) - .07 * h * s;
    stalk.rotation.x = .22 * a - .22 * h;
    stalk.scale.y = 1 + (s < 0 ? -.10 : y > 10 ? .08 : -.13) * a;
    strikes(mood.grasps === null ? 0 : mood.grasps.arms[i] ?? 0);
  });

  // Out at him over the cage and back, its cable with it: `out` as its act has it (foe-acts.ts `COMMANDS`).
  const [end] = hangs.slice(-1) as [THREE.Vector3], to = new THREE.Vector3(), over = new THREE.Vector3(), path = hangs.map((p) => p.clone()), into = new THREE.Matrix4();
  let bent = false;
  const lay = () => {
    const cable = tube(path), line = stalk.children.find((c): c is THREE.Mesh<THREE.BufferGeometry> => c instanceof THREE.Mesh);
    for (const name of ['position', 'normal']) {
      const drawn = line?.geometry.getAttribute(name) as THREE.BufferAttribute | undefined;
      if (drawn === undefined) continue;
      drawn.copyArray(cable.getAttribute(name).array as Float32Array);
      drawn.needsUpdate = true;
    }
    cable.dispose();
  };
  const strikes = (out: number) => {
    if (out === 0 && !bent) return;
    bent = out !== 0;
    const near = Math.max(0, out), rig = body.parent;
    path.forEach((p, k) => p.copy(hangs[k]!));
    if (bent && mood.grasps !== null && rig !== null) {
      // From the room into its cable, as she is turned just now.
      const { across, up, tall } = mood.grasps.to, spot = HITS[i]!;
      to.set(across + spot.right * tall, up + spot.up * tall - .5, .3).sub(rig.position).divideScalar(rig.scale.x);
      body.updateMatrix();
      stalk.updateMatrix();
      to.applyMatrix4(into.multiplyMatrices(body.matrix, stalk.matrix).invert());
      if (out > 0) to.lerpVectors(end, to, out); else to.copy(end).addScaledVector(over.subVectors(end, to).normalize(), -80 * out);
      const long = to.length(), share = Math.min(1, near * 2.4);
      over.set(-to.y, to.x, 0).normalize();
      if (over.y < 0) over.negate();
      path.forEach((p, k) => p.lerp(new THREE.Vector3().copy(to).multiplyScalar(CABLE.along[k]!).addScaledVector(over, CABLE.over[k]! * spot.over * long), k === path.length - 1 ? 1 : share));
      // Lens first, up from her and down onto him.
      camera.rotation.y += (-1.4 - camera.rotation.y) * Math.min(1, Math.abs(out) * 3);
    }
    neck.position.copy(path.at(-1)!);
    neck.rotation.z = -.5 * sin(near * PI) + .32 * near;
    neck.scale.setScalar(1 + LOOMS * near);
    lay();
  };
}

export const O5_FIGURES: Readonly<Record<string, Build>> = { director };
