import * as THREE from 'three';
import type { Build, Kit, Motion } from './kit.ts';
import { coat, sides, Piece } from './kit.ts';

const { sin, cos, PI } = Math;
const suit = 0x858997, trousers = 0x676c78, satin = 0x494e5b, shirt = 0xe5ebee, tie = 0x282d36;
const skin = 0xbdc5cb, pearl = coat(0xe2f8ff, .1, .58), hair = 0x656c75;

function cut(...rows: [height: number, width: number, depth: number, x?: number, z?: number][]) {
  const form = new THREE.LatheGeometry(rows.map(([y, w]) => new THREE.Vector2(w, y)), 24);
  const p = form.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const [y, w, d, x = 0, z = 0] = rows[i % rows.length]!;
    p.setXYZ(i, p.getX(i) + x, y, z + (w ? p.getZ(i) * d / w : 0));
  }
  form.computeVertexNormals();
  return form;
}

// 2026-12-21: "I would like the Act 1 boss to be the Grey Man (also from there is no anti-memetics division). The Grey Man also has the anti-memetic field property".
// He strolls one step ahead of his own image. The face slides away, the pocket hand comes out to touch you and a blow smears him sideways.
function grey(kit: Kit) {
  kit.turn(.27);
  kit.move(() => { kit.body.rotation.z *= .5; });
  stroll(kit, false);
  stroll(kit, true);
}

function stroll(kit: Kit, echo: boolean) {
  const { body, joint } = kit;
  const walk = joint(body);
  const move = (pose: Motion) => kit.move(echo ? (t, a, h) => pose(t - .42, a * a * a, h) : pose);
  const chest = joint(walk);
  chest.shape(satin, cut([23, 6, 6], [29, 7.2, 7.2], [31, 6.6, 6.6], [31, 0, 0]), 0, 0, 1);
  chest.ball(shirt, 11, 14.4, 8.5, 2.7, 1.9, .55, .33);
  chest.box(satin, 11, 13.3, 8.7, 7, 1.7, 1.5, .14);
  chest.shape(suit, cut([-13, 0, 0], [-13, 15, 10], [-12, 16, 11], [1, 12, 8], [7, 12, 8],
    [18, 17, 10], [22, 21.5, 10], [25.6, 19.2, 9], [29, 7, 7], [29, 0, 0]), 0, 0, 0);
  chest.shape(shirt, cut([2, 0, 0, 0, 8], [23, 8, 3, 0, 8], [30, 6, 3, 0, 5], [30, 0, 0]), 0, 0, 0);
  chest.ball(skin, 0, 31, 1, 6.4, 8, 6.3);
  chest.shape(tie, cut([4, 0, 0, 0, 9], [8, 2.4, 1, 0, 9.4], [22, 1.3, 1, 0, 11], [25, 3, 1, 0, 11], [26, 0, 0, 0, 11]), 0, 0, 0);
  for (const s of sides) {
    chest.shape(satin, cut([1, 0, 0, 0, 8.5], [20, 4, 1.6, 9 * s, 8.8], [22, 2.3, 1.6, 8 * s, 9],
      [24, 3.2, 1.5, 9 * s, 8.5], [29, 1.4, 1, 6 * s, 6], [29, 0, 0, 6 * s, 6]), 0, 0, 0);
    chest.ball(tie, 0, 3 * s - 1, 8.8, 1.25);
    chest.shape(satin, cut([-8, 0, 0, 5 * s, 8.6], [-7.2, 1.7, 1.2, 6.4 * s, 8.6], [-4.7, 2, 1.6, 10 * s, 6.6],
      [-2.8, 1.5, 1.5, 11.8 * s, 4], [-2.4, 0, 0, 12 * s, 3]), 0, 0, 0);
    chest.shape(shirt, cut([20, 0, 0, 4 * s, 11], [26, 3.4, 1.6, 3.9 * s, 9.4], [30, 2.7, 1.4, 3 * s, 6.7],
      [30, 0, 0, 3 * s, 6.7]), 0, 0, 0);

    const leg = joint(walk, 6.6 * s, -7);
    leg.shape(trousers, cut([-47, 0, 0], [-47, 5.2, 6], [-46, 5.9, 6.6], [-43, 5.1, 6],
      [-25, 4.9, 5.7, 0, 2], [-22, 5.5, 6.4, 0, 2], [-8, 6.6, 7.2], [-3, 5.7, 6.4], [1, 5, 5], [2, 0, 0]), 0, 0, 0);
    const shoe = joint(leg, 0, -46);
    shoe.shape(tie, cut([-6, 0, 0], [-6, 6.4, 12, 0, 4], [-4, 7, 12.5, 0, 4], [-2, 6.8, 12, 0, 4],
      [0, 6, 9, 0, 2], [3, 5.4, 6], [3, 0, 0]), 0, 0, 0);
    shoe.ball(0x181b24, 0, -6, 4, 6.9, 1.6, 12.5);
    move((t, a) => {
      const step = cos(2.6 * t) * (1 - a) + a, lift = Math.max(0, s * sin(2.6 * t)) * (1 - a);
      leg.rotation.x = .285 * s * step;
      leg.rotation.z = s * (.055 + .045 * a) - .059;
      leg.position.y = -7 - 2.2 * step * step + 4 * lift;
      shoe.rotation.set(-leg.rotation.x + .39 * lift, -.29 + s * .32, -leg.rotation.z + .065 * step * s);
    });
  }

  // Pull successive rings of the face past the right temple. Leave the smile where it was.
  const head = joint(chest, 0, 43, 2);
  const face = cut([-14, 0, 0], [-13, 6, 8], [-9, 10, 10], [-5, 11.8, 11.4], [-4, 12, 11.7],
    [-3, 12.3, 12], [-2, 12.6, 12], [-1, 12.7, 12.2], [0, 13, 12.4], [1, 13.1, 12.5], [2, 13, 12.5],
    [3, 13, 12.5], [4, 13, 12.4], [5, 13, 12], [6, 13, 12], [7, 13, 12], [9, 13, 11], [14, 7, 8], [15, 0, 0]);
  const p = face.getAttribute('position');
  const strokes = [4, 15, 9, 6, 17, 25, 22, 12, 10, 17, 6, 2];
  for (let i = 0; i < p.count; i++) {
    const drag = strokes[p.getY(i) + 4] ?? 0;
    const x = p.getX(i), z = p.getZ(i);
    p.setXYZ(i, x + drag * (.44 + x / 22), p.getY(i), z + drag * .14);
  }
  face.computeVertexNormals();
  head.shape(skin, face, 0, 0, 0);
  head.ball(hair, 0, 8, -2, 14, 10, 13);
  head.ball(hair, -3, 12, 6, 13, 6.4, 8, .23);
  head.ball(0x949da7, -5, 13, 10, 10.6, 4.2, 4.9, .24);
  head.cord(skin, .59, [-14, 11.8, 11], [-10, 14.6, 13.8], [-3, 16.2, 13.3], [4, 15.9, 11.8]);
  head.ball(hair, 9, 9, 5, 5, 6, 6, .5);
  head.ball(0x9ca7af, 10, 8.8, 7, 3.3, 5.8, 3.7, .54);
  head.cord(satin, .65, [-6, -5, 10], [-3, -7, 11], [1, -7.5, 11.2], [5, -5.7, 10.4]);
  for (const [i, length] of [17, 29, 34, 23].entries()) {
    const blur = joint(head, 0, [-3, -.3, 1.2, 4.9][i]!, i === 1 ? 12 : 10);
    if (i === 2) blur.ball(pearl, 4, .1, 4.1, 12, .86, 1.24);
    blur.shape(i === 2 ? pearl : i === 1 ? satin : 0xe4eef4, cut([-13, 0, 0], [-10, .75, 1.4], [-5, .9, 2.5],
      [5, 1.2, 3.4], [12, .83, 4.6], [length - 2, .45, 2.3], [length, 0, 0]).rotateZ(-PI / 2), 0, 0, 0);
    move((t, a, h) => {
      blur.position.x = 2.9 * sin(t * 2.7 + i * 2) + 3 * h;
      blur.scale.x = 1 + .18 * cos(t * 3 + i) + .15 * a + .43 * h;
    });
  }

  const free = joint(chest, 16, 21);
  free.cord(suit, 5.4, [0, 0, 0], [6, -20, -3], [6, -38, 3]);
  free.ball(suit, 0, 0, 0, 5.7);
  free.shape(shirt, new THREE.CylinderGeometry(4.8, 4.8, 3.8, 18).rotateX(-.32), 6, -39, 3.3);
  free.ball(skin, 6, -42, 4, 4.1);
  const loose = kit.hand(free, [6, -42, 4], .55, skin, -1);
  loose.rotation.set(.17, -.3, PI + .11);

  const arm = joint(chest, -16, 21), elbow = joint(chest), palm = kit.hand(chest, [0, 0, 0], .77, skin, 1, 5);
  for (const sleeve of [arm, elbow]) {
    sleeve.ball(suit, 0, 0, 0, 5.8);
    sleeve.shape(suit, cut([-20, 0, 0], [-20, 4.7, 4.7], [-19, 5.1, 5.1], [-2, 5.65, 5.65], [0, 5.4, 5.4], [0, 0, 0]), 0, 0, 0);
  }
  elbow.shape(shirt, new THREE.CylinderGeometry(4.5, 4.5, 3, 20), 0, -21, 0);
  elbow.ball(skin, 0, -21.8, 0, 4.1, 4.4, 4.1);
  elbow.ball(tie, -4.4, -17.2, 2.8, 1.03);
  free.ball(tie, 9.6, -34, 6, 1.1);
  const thumb = joint(chest, -8, -3.8, 9);
  thumb.ball(skin, 0, 0, 0, 1.7, 3.6, 1.6, .55);
  const down = new THREE.Vector3(0, -1, 0), v = new THREE.Vector3();
  move((t, a, h) => {
    walk.position.x = 5 * Math.tanh(16 * sin(t * 1.24 + 1)) * (1 - a) + 15 * a + 8 * h - 27 * sin(PI * a);
    chest.rotation.z = .09 + .035 * sin(t * 2.6) + .055 * a;
    chest.rotation.y = .08 * cos(t * 2.6) - .12 * h;
    head.scale.x = 1 + .04 * sin(3 * t) + .36 * h;
    head.rotation.y = -.08 + .17 * sin(t * 1.8);
    head.rotation.z = -.11 + .02 * cos(t * 2.6) - .095 * a;
    free.rotation.x = -.1 - .23 * cos(t * 2.6) + .36 * a;
    free.rotation.z = .17 + .06 * cos(t * 2.6);
    // Even his short lunge in the cells needs time to settle flat against the Beast.
    const reach = 1 - (1 - a) ** 3;
    elbow.position.set(-26 - 6 * reach, 6 + 9 * reach, -3 + 12 * reach);
    palm.position.set(-11 - 30 * reach, -2 + 28 * reach, 5.8 + 16 * reach + 8 * sin(PI * reach));
    palm.rotation.set(.13, -.04 - .49 * reach, 3.94 - 3.39 * reach, 'ZXY');
    palm.scale.set(.47 + .31 * reach, .12 + .68 * Math.min(1, reach * 2), .43 + .47 * reach);
    thumb.scale.setScalar(Math.max(0, 1 - 6 * reach));
    thumb.visible = reach < 1 / 6;
    palm.visible = reach > .06;

    for (const part of [arm, elbow]) {
      v.subVectors(part === arm ? elbow.position : palm.position, part.position);
      part.scale.y = v.length() / 20;
      part.quaternion.setFromUnitVectors(down, v.normalize());
    }
  });

  if (echo) {
    // Finish these pieces before the kit applies its opaque gloss. Keep the grazing edges in the double.
    const mist = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xb9e6ff, transparent: true, depthWrite: false });
    mist.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
        float edge = pow(1. - saturate(dot(normal, geometryViewDir)), 2.);
        outgoingLight += diffuse * (.3 + edge * .54);
        diffuseColor.a *= .67 + .42 * edge;
        #include <opaque_fragment>`);
    };
    walk.traverse(part => { if (part instanceof Piece) part.finish(mist); });
    kit.move((t, a, h) => {
      walk.position.x += 9 + 4 * sin(t * 1.8) + 8 * a - 53 * Math.sqrt(h);
      walk.position.z = -17 - 14 * a;
      mist.opacity = .31 + .06 * sin(t * 2.3) + .19 * h;
    });
  }
}

export const GREY_MAN_FIGURES: Readonly<Record<string, Build>> = { grey };
