import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, cream, ink, navy, pool, sides, steel, white } from './kit.ts';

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
  kit.face(head, .7);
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

const tar = coat(0x110d1a, .34, .04), china = coat(0xfffaf1, .18, .25);

// A shallow porcelain shell, narrowed below the cheekbones. All its markings follow the same relief.
function breadth(y: number) {
  return 24 * (.91 + .1 * Math.tanh((y + 6) / 8)) * Math.sqrt(Math.max(0, 1 - (y / 28) ** 2));
}
function relief(x: number, y: number) {
  const bump = (a: number, b: number, w: number, h: number) =>
    Math.exp(-(((Math.abs(x) - a) / w) ** 2 + ((y - b) / h) ** 2));
  return 12 * Math.sqrt(Math.max(0, 1 - (x / (breadth(y) || 1)) ** 2)) * Math.sqrt(Math.max(0, 1 - (y / 28) ** 2))
    + 3.1 * bump(13, -2, 6, 5) + 1.8 * bump(10, 12, 8, 4) - 1.6 * bump(10, 5, 7, 4)
    + 4 * bump(0, 1, 3, 8) + 3.4 * bump(0, -3, 3.7, 2.4) + 1.8 * bump(0, -21, 7, 4);
}

function porcelain(kit: Kit, robe: Piece, face: Piece) {
  face.shape(china, loft(65, 96, (i, a) => {
    const t = (i / 64 - .5) * PI, y = 28 * sin(t);
    const x = breadth(y) * sin(a);
    return [x, y, cos(a) > 0 ? relief(x, y) : 4 * cos(a) * cos(t)];
  }), 0, 0, 0);

  // Keep the dark apertures legible even when the glaze flashes white on a hit.
  const hollowBlack = new THREE.MeshBasicMaterial({ color: 0x0e0a16 });
  function hollow(on: Piece, center: number, radius: number, bounds: (t: number) => [number, number]) {
    const hole = loft(41, 20, (i, a) => {
      const t = i / 20 - 1, x = center + t * radius;
      const [top, bottom] = bounds(t);
      const y = .5 * (top + bottom + (top - bottom) * cos(a));
      return [x, y, relief(x, y) + .2 + sin(a) * .37];
    });
    on.add(new THREE.Mesh(hole, hollowBlack));
  }
  const smile = kit.joint(face), frown = kit.joint(face);
  hollow(smile, 0, 15, t => [-9 + 5 * t * t, -19 + 15 * t * t]);
  hollow(frown, 0, 12, t => [-7 - 9 * t * t, -14 - 2 * t * t]);
  for (const s of sides) {
    hollow(face, s * 10, 7.5, t => [9 - 4.5 * t * t + s * t * 2, 1 + 3.5 * t * t + s * t * 2]);
    for (const expression of [smile, frown]) {
      const arch: Knot[] = [];
      for (let i = 0; i <= 8; i++) {
        const x = s * (3 + i * 2);
        const y = (expression === smile ? 12 - s * .9 : 15 - .96 * i) + 4.8 * sin(i * PI / 8);
        arch.push([x, y, relief(x, y), (1.5 - .13 * i) * (i === 8 || i === 0 ? .2 : 1)]);
      }
      sweep(expression, tar, arch, 8, 20);
    }
    const x = s * 12.5;
    const streak: Knot[] = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18, y = 5 - 17 * u, w = x + s * (3.4 * sin(u * PI * .85));
      streak.push([w, y, relief(w, y) + .28, 1.5 + .75 * cos(PI * u * 1.6)]);
    }
    sweep(face, tar, streak, 9, 28);
    const drip = kit.joint(face, x + 1.55 * s, -11, relief(x + 1.55 * s, -11));
    sweep(drip, tar, [[0, 0, 0, 1.7], [0, -3, .1, 1.4], [0, -9, 2, .74], [0, -13, 2, 1.36]]);
    drip.ball(tar, 0, -13, 2, 1.42, 2, 1.4);
    kit.move((time, attack) => {
      drip.scale.y = 1 + .43 * sin(time * 2.6 + s) + attack * .28;
      drip.rotation.z = -face.rotation.z - robe.rotation.z + .27 * attack;
      drip.rotation.x = -.11;
    });
    face.ball(0x8a6767, s * 1.9, -4.4, relief(1.9, -4.4), .8, .47, .49, -.27 * s);
  }
  const stain: Knot[] = [];
  for (let i = 0; i < 10; i++) {
    const y = -15 - i, x = 4 - i * .26;
    stain.push([x, y, relief(x, y) + .18, 1.14 + .79 * cos(i * .56)]);
  }
  sweep(smile, tar, stain);
  const [x, y, z] = stain[9]!;
  smile.ball(tar, x, y, z, 1.48, 1.68, 1.45);
  kit.move((_time, _attack, hit) => {
    frown.visible = hit > 0;
    smile.visible = !frown.visible;
  });
}

const cloth = 0xd2deed;
function labCoat(robe: Piece) {
  const fabric = new THREE.LatheGeometry([
    [23, 0], [23, 1], [19, 13], [14, 24], [13, 29],
    [17, 43], [18, 48], [16, 51], [10, 54], [8, 55],
  ].map(([r, y]) => new THREE.Vector2(r, y)), 56);
  const p = fabric.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const wave = Math.atan2(x, z);
    const hem = Math.max(0, 1 - y / 27);
    const fold = (.02 + .07 * hem) * sin(7 * wave + y * .15);
    const gap = .035 + hem ** 2 * .3 + Math.max(0, (y - 31) * .018);
    const a = wave + (x < 0 ? -1 : 1) * gap * (1 - Math.abs(wave) / PI);
    const radius = Math.hypot(x, z) * (1 + fold);
    p.setXYZ(i, sin(a) * radius + hem * 4, y + hem * (2.7 * sin(4 * a) + x * .12), cos(a) * radius * .66);
  }
  fabric.computeVertexNormals();
  robe.shape(cloth, fabric, 0, 0, 0);
  robe.shape(tar, loft(6, 36, (i, a) => {
    const [y, w] = ([[-3, 13], [0, 14], [14, 11], [28, 11], [49, 14], [54, 9]] as const)[i]!;
    return [w * sin(a), y, w * .7 * cos(a)];
  }), 0, 0, 0);
  for (const s of sides) {
    const lapel = loft(6, 14, (i, a) => {
      const [x, y, z, r] = ([
        [0, 29, 10, 0], [4, 38, 11, 3.2], [10, 44, 10, 5.1],
        [8, 45, 11, 2.8], [9, 51, 9, 4.3], [7, 56, 6, 1],
      ] as const)[i]!;
      return [x * s + sin(a) * r, y, z + 1.1 * cos(a)];
    });
    robe.shape(white, lapel, 0, 0, 0);
    robe.ball(white, s * 10, 53, 1, 4, 7, 10, -.35 * s);
  }
  // The last scientist's pocket and crooked staff pass.
  robe.box(steel, 10.5, 35, 8, 9.5, 8, 2, -.16);
  robe.box(white, 10.5, 38, 8.5, 10, 2, 2, -.16);
  robe.box(navy, 9.8, 34, 9.8, 8, 5, 1, -.29);
  robe.box(pool, 11, 33.5, 10.5, 4, 1, .6, -.29);
  robe.box(steel, 8, 34.6, 10.5, 1.7, 3, .6, -.29);
  for (let i = 0; i < 3; i++) robe.ball(navy, 3.2 + i * .55, 29 - 5 * i, 8.6 + .37 * i, .94);
  for (const s of sides) {
    sweep(robe, tar, [[s * 5, 54, 7, 3.7], [s * 4, 48, 11, 2.8],
      [s * 6, 43, 13, 1.7], [s * 5, 39 + s * 5, 13, 0]]);
  }
}

function sleeves(kit: Kit, robe: Piece) {
  for (const s of sides) {
    const arm = kit.joint(robe, s * 13, 47, 0);
    const fore = kit.joint(arm, s * 13, -17, 4);
    sweep(arm, cloth, [[-s * 8, 0, 0, 4], [s * 2, 1, 0, 8], [s * 8, -4, 1, 7.5],
      [s * 11, -13, 3, 5.8], [s * 13, -18, 4, 6]]);
    sweep(fore, cloth, [[-s * 2, 5, -2, 5], [0, 0, 0, 7.5], [s, -5, 2, 6],
      [s, -11, 4, 7.2], [0, -17, 5, 8]]);
    fore.ball(cloth, 0, 0, 0, 7.5, 7, 8);
    fore.ball(steel, 0, -14, 5, 8.7, 3, 8.7);
    fore.shape(white, new THREE.CylinderGeometry(8.3, 9, 4, 20), 0, -17, 5);
    fore.ball(tar, 0, -19, 5, 8.7, 2.8, 8.7);
    sweep(fore, tar, [[s * 4, -21, 9, 2], [s * 5, -18, 12, 2.3], [s * 4, -13, 12, .5]]);
    sweep(fore, tar, [[-s * 4, -21, 9, 2], [-s * 3, -19, 13, 1.6], [-s * 2, -16, 13, 0]]);
    const ooze = kit.joint(fore, s < 0 ? 5 : 6, -19, 10);
    sweep(ooze, tar, [[0, 0, 0, 2.7], [0, -4, 0, 1.4], [.6, -9, .7, .63], [0, -13, 1, 1.25]]);
    ooze.ball(tar, 0, -13, 1, 1.29, 2, 1.2);
    const hand = kit.joint(fore, -s, -19, 5);
    sweep(hand, tar, [[0, 1, 0, 5], [0, -4, 2, 6], [1, -9, 4, 4.6], [0, -11, 5, 1]]);
    for (let i = -1; i <= 1; i++) {
      const end = -20 + i * i * 4 + i;
      sweep(hand, tar, [[i * 3, -6, 3, 2.5], [i * 4.6, -10, 5, 2.2],
        [i * 5.5, end + 2, 8, 1.4], [i * 5, end, 11, 0]]);
    }
    sweep(hand, tar, [[-s * 3, -3, 3, 3], [-s * 8, -6, 4, 2.5], [-s * 9, -11, 8, 0]]);
    kit.move((time, attack, hit) => {
      const sway = .09 * sin(time * 2 + s);
      arm.rotation.z = s * ((s < 0 ? .32 : .38) + sway + .3 * hit);
      fore.rotation.z = s < 0
        ? -1.51 - .16 * sin(time * 1.7) + 1.5 * sin(throwMask(attack) * 1.76)
        : -.24 - sway + .46 * attack;
      ooze.scale.y = (s < 0 ? 1.37 : 1.23) + .3 * sin(4 * time + s);
      ooze.rotation.z = -fore.rotation.z - arm.rotation.z - robe.rotation.z;
      hand.rotation.z = s < 0 ? -.56 + .28 * sin(time * 2) + .66 * attack : -.3 + .21 * cos(time * 1.9);
      hand.rotation.x = s < 0 ? -.39 : -.24;
    });
  }
}

function throwMask(attack: number) {
  return .72 * (1 - (1 - attack) ** 9) + .28 * attack;
}

// SCP-035, the Possessive Mask. Black tears carry a beaming porcelain face above an empty coat.
// Cocks its head, flies off its host on a cord of ooze and turns to tragedy when struck.
const mask: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.22);
  const robe = joint(body, 3, 8);
  body.ball(tar, 0, 2, 0, 27, 2, 17);
  body.ball(tar, -19, 1.4, 6, 15, 1.4, 8);
  body.ball(tar, 20, 1.4, -4, 12, 1.3, 11);
  body.ball(tar, -13, 1, 16, 5, 1, 3);
  body.ball(tar, 16, 1, 15, 7, 1.2, 4);
  body.shape(tar, loft(5, 36, (i, a) => {
    const [y, r] = ([[1, 20], [3, 17], [5, 14], [11, 12], [17, 8]] as const)[i]!;
    return [r * sin(a), y, r * .72 * cos(a)];
  }), 2, 0, 0);
  for (const s of sides) {
    sweep(body, tar, [[s * 7, 14, 2, 5], [s * 9, 7, 6, 4], [s * 15, 3.7, 9, 2.2], [s * 20, 1, 8, 1]]);
    body.ball(tar, s * 5 + 1, 2.5, 10, 8, 2.3, 6);
  }
  labCoat(robe);
  robe.ball(tar, 0, 55, 0, 12, 9, 10);
  const face = joint(robe);
  const neck = joint(robe, 0, 55, 0);
  sweep(neck, tar, [[0, 0, 0, 8], [0, 8, 19, 6], [-4, 11, 37, 4.5],
    [-4, 5, 57, 3.8], [0, 0, 72, 7]], 14, 24);
  neck.cord(tar, 1.8, [2, 2, 0], [-3, -6, 28], [0, -3, 50], [2, 0, 72]);
  neck.cord(tar, 2.6, [4, 0, 0], [2, 5, 32], [1, 2, 45], [-2, 0, 72]);
  const target = new THREE.Vector3(), axis = new THREE.Vector3(0, 0, 1);
  // The stage gives the Mask a short throw. Snap out of the collar early, then pay out the last length of ooze.
  move((time, amount, hit) => {
    const attack = throwMask(amount);
    // Nobody wears it: the mask lies in front of its empty coat, its face up (foe-acts.ts `fell`).
    const off = kit.stands('fell', time), on = 1 - off;
    body.rotation.z = .018 * attack - .025 * hit;
    robe.rotation.z = -.09 - attack * .11 + .03 * sin(time) * on - hit * .08 + .24 * off;
    robe.position.y = 9 + .7 * sin(time * 2);
    face.position.set(-6 - attack * 87 - 26 * off, (78 - attack * 20 + sin(PI * attack) * 9) * on, 14 + attack * 36 + 26 * off);
    face.rotation.set(-.1 + .13 * attack - 1.36 * off, (-.11 + .13 * sin(time * 2)) * on, (.29 * sin(time * 2 - .8) + hit * .46 + attack * .17) * on + .5 * off);
    face.scale.setScalar(1 + .32 * attack);
    target.copy(face.position).sub(neck.position);
    neck.scale.z = target.length() / 72;
    neck.quaternion.setFromUnitVectors(axis, target.normalize());
  });
  porcelain(kit, robe, face);
  sleeves(kit, robe);
};

/** By kind, the key behind `enemy/` and `beast_`. */
export const ACT_THREE_ELITES: Readonly<Record<string, Build>> = {
  a3_scp_682: reptile,
  a3_scp_035: mask,
};
