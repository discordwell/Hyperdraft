import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, cream, ink, navy, pool, sides, slate, steel, white } from './kit.ts';

// Act 3's Hard rooms. The owner, 2026-12-21:
// "The elites really should be famous/popular SCPs! Why am I fighting some rando when I could be fighting SCP-173 or 682!
// Obviously these should scale in power; you're probably not taking on 682 in Act 1!"

const { sin, cos, PI } = Math;

// Join successive cross sections, sharing the seam so the gloss runs all the way round.
function loft(rows: number, steps: number, point: (row: number, angle: number) => Point) {
  const vertices = [], indices = [];
  for (let i = 0; i < rows; i++) {
    for (let k = 0; k < steps; k++) {
      vertices.push(...point(i, 2 * PI * k / steps));
      if (i === 0) continue;
      const a = (i - 1) * steps + k, b = (i - 1) * steps + (k + 1) % steps;
      indices.push(a, b, a + steps, b, b + steps, a + steps);
    }
  }
  const surface = new THREE.BufferGeometry();
  surface.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  surface.setIndex(indices);
  surface.computeVertexNormals();
  return surface;
}

// A taper following a curved centre line. Each knot gives its centre and radius.
type Knot = [...Point, number];
function sweep(part: Piece, color: number, knots: Knot[], sides = 10, steps = knots.length * 3) {
  const path = new THREE.CatmullRomCurve3(knots.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const frames = path.computeFrenetFrames(steps, false);
  const centers = path.getSpacedPoints(steps);
  const radii = centers.map((_, i) => {
    const t = path.getUtoTmapping(i / steps, 0) * (knots.length - 1);
    const k = Math.min(Math.floor(t), knots.length - 2);
    return THREE.MathUtils.lerp(knots[k]![3], knots[k + 1]![3], t - k);
  });
  const p = new THREE.Vector3();
  part.shape(color, loft(steps + 1, sides, (i, a) => {
    p.copy(centers[i]!).addScaledVector(frames.normals[i]!, radii[i]! * cos(a))
      .addScaledVector(frames.binormals[i]!, radii[i]! * sin(a));
    return [p.x, p.y, p.z];
  }), 0, 0, 0);
}

const hide = 0x58744f, scale = 0x214a40, bone = 0xeedba4, pitch = 0x140f20;
const ember = coat(0xff5b18, .02, 1.25), meat = 0x872548;

// Snout to tail, each slice gives x, centre height, half height and half breadth.
type Slice = [number, number, number, number];
function lengthwise(part: Piece, color: number, sections: Slice[]) {
  part.shape(color, loft(sections.length, 28, (i, a) => {
    const [x, y, h, w] = sections[i]!;
    return [x, y + h * cos(a), w * sin(a)];
  }), 0, 0, 0);
}

function skull(kit: Kit, neck: Piece) {
  const head = kit.joint(neck, -31, 30, 2), jaw = kit.joint(head);
  lengthwise(head, bone, [
    [-63, 7, 0, 0], [-62, 7, 4, 6], [-59, 8, 6, 11], [-54, 8, 8, 13], [-46, 7, 5, 12],
    [-38, 8, 5, 12], [-30, 11, 8, 14], [-20, 13, 12, 18], [-9, 13, 15, 21],
    [1, 12, 14, 19], [10, 10, 11, 13], [14, 10, 0, 0],
  ]);
  lengthwise(head, pitch, [
    [-62, 5, 0, 0], [-58, 4, 3, 10], [-51, 3, 3, 12], [-40, 4, 3, 11], [-30, 4, 4, 13],
    [-17, 4, 5, 16], [-7, 3, 6, 14], [1, 2, 0, 0],
  ]);
  lengthwise(jaw, hide, [
    [-60, -4, 0, 0], [-58, -5, 4, 8], [-53, -6, 5, 11], [-40, -7, 5, 12], [-29, -7, 5, 13],
    [-16, -7, 6, 16], [-5, -5, 8, 17], [5, -3, 9, 13], [13, -2, 0, 0],
  ]);
  jaw.ball(meat, -30, -3, 0, 29, 4, 12);
  jaw.ball(0xe95765, -30, -.7, 0, 20, 3.6, 8, -.08);
  for (const side of sides) {
    sweep(head, bone, [[-60, 6, side * 4, 3.6], [-55, 6, side * 9, 3.9], [-45, 7, side * 9, 3.8],
      [-35, 7, side * 10, 4], [-26, 8, side * 12, 4]]);
    sweep(jaw, scale, [[-57, -5, side * 5, 3.6], [-51, -6, side * 9, 4.3], [-39, -6, side * 10, 4],
      [-27, -6, side * 12, 4], [-13, -6, side * 14, 5], [-1, -5, side * 8, 6]]);
    sweep(jaw, hide, [[-58, -6, side * 5, 2.8], [-51, -8, side * 10, 3.4],
      [-30, -9, side * 12, 3.1], [-15, -9, side * 15, 3.6], [-4, -5, side * 15, 6], [2, 2, side * 12, 3]]);
    head.ball(pitch, -15, 15, side * 17, 11, 8.5, 4.7, .38);
    head.ball(ember, -18, 14, side * 21.3, 3.2, 3.5, 1.2);
    head.ball(cream, -19, 14.8, side * 22.5, .94, 2, .6);
    sweep(head, bone, [[-31, 12, side * 8, 4], [-22, 18, side * 16, 4.6],
      [-9, 26, side * 16, 5.4], [2, 30, side * 14, 0]], 12);
    sweep(head, bone, [[-33, 7, side * 10, 4], [-23, 6, side * 15, 3],
      [-11, 6, side * 18, 3.4], [-3, 11, side * 17, 4], [5, 17, side * 12, 4]]);
    head.ball(pitch, -56, 12, side * 7.8, 4.8, 2.8, 3.2, -.4);
    head.ball(pitch, -33, 11, side * 11.5, 5.2, 2.8, 1.9, .39);
    sweep(head, hide, [[1, 4, side * 12, 7], [-3, 8, side * 17, 4.7],
      [-9, 7, side * 20, 2.1], [-15, 5, side * 19, 0]]);
    // Continue both rows around the end of the snout. Each tooth hooks back into the mouth.
    for (let i = -2; i < 12; i++) {
      const x = i < 0 ? -61 - i : -55 + i * 3.9;
      const z = side * (i < 0 ? 2 + (i + 2) * 4.1 : 9.5 + Math.max(0, i - 5) * .98);
      const y = 4 + cos(i * 1.37), size = i === 0 || i === 6 || i === 10 ? 15 : 8 + 2 * sin(i * 4 + side);
      sweep(head, white, [[x, y + 2, z, 2.3], [x - .3, y - 2, z + side, 1.9],
        [x + .4, y - size * .7, z + side * 1.3, 1.2], [x + 2.3, y - size, z + side, 0]], 8, 6);
      sweep(jaw, cream, [[x + 2, -5, z, 1.9], [x + 2, -2, z, 1.8],
        [x + 2.7, 6 + 1.7 * cos(i * 2), z - side, 0]], 8, 5);
    }
  }
  // The back of the throat stretches between the skull and the moving mandible.
  const throat = kit.joint(head, -11, 3);
  throat.ball(pitch, -3, -10, 0, 13, 15, 15);
  for (const s of sides) {
    sweep(throat, meat, [[-5, 2, s * 12, 4], [-9, -3, s * 13, 3],
      [-10, -13, s * 13, 2], [-9, -21, s * 12, 4]]);
  }
  kit.move((time, attack, hit) => {
    head.position.x = -31 - attack * 7 + hit * 8;
    head.position.y = 33 + 1.4 * sin(time * 2 - .6);
    head.rotation.set(0, .28 - .22 * attack, .08 + sin(time * 2) * .04 - .46 * attack - .32 * hit);
    jaw.rotation.z = .13 + .075 * sin(time * 4) + attack * .91 + .3 * hit;
    throat.scale.y = .29 + jaw.rotation.z * .74;
    throat.rotation.z = jaw.rotation.z * .3;
  });
}

// SCP-682, the Hard-to-Destroy Reptile. A sprawling crocodilian with a skull for a muzzle and an open rib cage.
// Pants through its teeth, rears up to bite and knits its flank back together after a blow.
const reptile: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(-.42);
  const chest = joint(body);
  lengthwise(chest, hide, [
    [-44, 36, 0, 0], [-39, 34, 15, 17], [-28, 35, 23, 22], [-14, 37, 28, 25],
    [0, 40, 31, 26], [15, 36, 27, 23], [30, 31, 22, 20], [43, 27, 19, 18],
    [54, 25, 15, 13], [60, 25, 0, 0],
  ]);
  for (const [x, y, h] of [[-29, 54, 14], [-17, 60, 20], [-3, 67, 24], [12, 60, 18], [25, 53, 16], [37, 46, 13], [49, 39, 11]] as const) {
    chest.tuft(scale, x, y, 0, 11, h, -.42);
    sweep(chest, bone, [[x, y, 0, 7], [x + 2, y + .5 * h, 0, 5], [x + 10, y + h, 0, 0]]);
  }
  // A shard of scaly hide peels off above the tear. A fresh plate grows up under it.
  const shard = joint(chest, 13, 57, 10);
  const bud = joint(chest, 13, 57, 10);
  for (const plate of [shard, bud]) {
    sweep(plate, scale, [[-5, -7, -5, 7], [1, 0, 2, 8], [9, 9, 5, 0]]);
    sweep(plate, bone, [[0, 0, 2, 4.3], [6, 7, 4, 3.2], [12, 14, 6, 0]]);
  }
  move((_time, _attack, hit) => {
    const split = Math.min(1, 2.8 * hit);
    shard.visible = hit > 0;
    const flight = shard.visible ? 1 - hit : 0;
    shard.position.set(13 + 21 * flight, 57 + 36 * flight, 10 + flight * 16);
    shard.rotation.z = -3 * flight;
    shard.scale.setScalar(hit ** .62);
    bud.scale.setScalar(1 - .97 * split);
  });
  const mane = joint(chest, -25, 52, 0);
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      const x = i * 6 - 12, y = 4 + i * 2 + 2 * sin(i * 4);
      sweep(mane, i % 2 ? 0x26333b : 0x152331, [[x - 4, y - 4, s * 6, 6],
        [x, y, s * 13, 7], [x + 6, y - 6, s * 21, 6],
        [x + 14, y - 11, s * 27, 4.7], [x + 18, y - 26 + 7 * sin(i * 4), s * 30, 0]], 10, 14);
    }
    for (let i = 0; i < 4; i++) {
      if (s > 0 && i === 1) continue;
      const x = 6 + 11 * i, y = 63 - i * 6;
      sweep(chest, scale, [[x - 5, y - 9, s * 6, 8], [x, y - 2, s * 11, 7],
        [x + 9, y + 4, s * 15, 0]]);
    }
  }
  const tail = joint(body, 43, 26, 0);
  sweep(tail, hide, [[-9, 1, 0, 16], [12, -3, 0, 15], [27, -9, 7, 13], [32, -13, 19, 11],
    [25, -15, 35, 10], [4, -17, 47, 8], [-14, -18, 52, 6], [-29, -14, 52, 4], [-39, -5, 50, 0]], 18, 42);
  for (const [x, y, z, r] of [[15, 7, 0, 9], [26, 1, 6, 8], [32, -5, 17, 7], [29, -7, 28, 6],
    [19, -8, 39, 5], [8, -10, 45, 4.6], [-2, -11, 49, 4], [-12, -13, 52, 3.5], [-21, -12, 52, 3]] as const) {
    tail.tuft(scale, x, y + 1, z, r, 2.5 * r, x < 24 && z > 20 ? .72 : -.55);
  }
  const wound = joint(chest, 15, 36, 22);
  wound.rotation.set(.05, .19, -.29);
  wound.ball(meat, 0, 0, 0, 21, 16, 5);
  const raw = joint(wound);
  raw.ball(coat(0xff334d, 0, .45), 0, 1, 1, 19, 13, 5);
  raw.ball(ember, 1, 1, 2, 15, 9, 4.5);
  const tear = joint(wound, 0, 15, 1), scab = joint(wound, 0, -14, 2);
  scab.ball(hide, 0, 1, 0, 20, 6, 6);
  for (let i = -2; i <= 2; i++) {
    const x = i * 7, y = 16 - 1.5 * i * i, z = 9 - i * i;
    sweep(wound, bone, [[x - 5, y, -6, 3.2], [x - 2, y - 4, z - 3, 2.7],
      [x + 1, 2, z, 2.4], [x, -5, z, 1.8], [x - 4, -y + 2, z - 3, 0]]);
    sweep(tear, i % 2 ? hide : scale, [[x - 6, 3, -24, 5], [x - 2, 1 - i * i, -3, 6],
      [x + 1, -5 - i * i, 5, 4], [x + 2, -11 + 3 * cos(i * 3) - i * i, 10, 0]]);
    sweep(scab, i % 2 ? scale : hide, [[x, 1, -4, 5], [x, 3 + i * i, 5, 4.8],
      [x + 3, 13 + cos(i * 4) * 3, 10, 0]]);
  }
  move((time, attack, hit) => {
    const breath = .5 + .5 * sin(time * 2 + .45);
    raw.scale.set(1 + .22 * hit, .54 + .44 * breath + hit * .7, 1 + .55 * hit);
    scab.scale.y = (.38 + (1 - breath) ** 2 * 1.3) * (1 - .65 * hit);
    tear.scale.y = (1.8 - 1.13 * breath) * (1 - .74 * hit);
    tear.rotation.x = -.86 * hit;
    tear.position.y = 15 + hit * 10;
  });
  for (const side of sides) {
    const z = side * 20;
    sweep(body, hide, [[39, 31, z * .52, 12], [34, 21, z, 12], [45, 10, z * 1.23, 8], [39, 4, z * 1.4, 5]]);
    body.ball(scale, 34, 5, z * 1.4, 14, 5, 10);
    for (let i = -1; i <= 1; i++) {
      const t = z * 1.4 + i * 5;
      sweep(body, bone, [[28, 5, t, 3], [24, 5, t + i, 2.8], [18 + i * i * 2, 1, t + i * 2, 0]]);
    }
    const leg = joint(body, -19, 0, z);
    sweep(leg, hide, [[-3, 54, -side * 10, 7], [1, 43, -side * 2, 15], [7, 32, side * 6, 14],
      [11, 24, side * 12, 11], [4, 18, side * 18, 11], [side > 0 ? -5 : -12, 8, side * 24, 8], [side > 0 ? -8 : -16, 7, side * 24, 5]], 16, 24);
    for (let i = 0; i < 3; i++) {
      leg.tuft(scale, 4 + i * 3, 40 - i * 5, side * (15 + i * 3), 8 - i, 19, -1.24);
      leg.tuft(scale, 6 - i * 4, 21 - i * 3, side * (25 + i * 3), 5.3 - .5 * i, 12, -.92);
    }
    sweep(leg, scale, [[8, 30, side * 12, 7], [14, 27, side * 15, 7], [22, 30, side * 16, 0]]);
    const palm = joint(body, side > 0 ? -26 : -34, 0, side * 44);
    palm.rotation.y = side > 0 ? .65 : .1;
    palm.ball(hide, 0, 8, 0, 13, 8, 13);
    for (let i = -1; i <= 1; i++) {
      const x = -9 + i * i * 2, t = i * 8;
      palm.ball(scale, x, 6, t, 8, 6.3, 5.7, .24);
      sweep(palm, bone, [[x - 3, 6, t, 3.6], [x - 7, 6, t + i, 3.8],
        [x - 12, 4.5, t + 2 * i, 2.5], [x - 15, 0, t + i * 4, 0]]);
    }
    move((time, attack, hit) => {
      leg.scale.y = 1 + .24 * attack - .12 * hit + .025 * sin(time * 2);
    });
  }
  skull(kit, chest);
  move((time, attack, hit) => {
    body.rotation.x = .055;
    body.rotation.z *= .2;
    chest.rotation.z = -.29 * attack + .1 * hit;
    chest.position.set(-4 * attack, 1.3 * sin(time * 2) + 9 * attack, 0);
    chest.scale.set(1 + .12 * attack, 1 + .025 * sin(time * 2), 1 + .045 * sin(time * 2));
    mane.rotation.z = -.1 * sin(time * 2) + .31 * attack;
    tail.rotation.set(-.055 * sin(time * 2.1) - .24 * attack, .1 * sin(time * 1.5) + .11 * hit, .09 * hit);
  });
};

/** By kind, the key behind `enemy/` and `beast_`. */
export const ACT_THREE_ELITES: Readonly<Record<string, Build>> = {
  a3_scp_682: reptile,
};
