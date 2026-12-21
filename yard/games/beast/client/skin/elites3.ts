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

const casework = 0xe7c78a, cable = 0x233047, bakelite = 0x49313a;
const green = coat(0x49ff8f, .04, .82);

// Bow the glass out from the corners. The phosphor grid follows the bulge.
function pictureTube(kit: Kit, tv: Piece) {
  const glass = new THREE.PlaneGeometry(2, 2, 32, 24);
  const p = glass.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = p.getY(i);
    p.setXYZ(i, 28 * u * (1 - .116 * v ** 6), 20 * v * (1 - .144 * u ** 6), 6.5 - 3.3 * u * u - 3 * v * v);
  }
  glass.computeVertexNormals();
  const material = new THREE.MeshBasicMaterial({ color: 0x092827 });
  const screen = new THREE.Mesh(glass, material);
  screen.position.set(-7, 0, 27);
  tv.add(screen);
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  material.map = map;
  material.color.setHex(0xffffff);
  const glare = ctx.createLinearGradient(0, 0, 100, 220);
  glare.addColorStop(0, '#d0ffff70');
  glare.addColorStop(.39, '#83fff914');
  glare.addColorStop(.4, '#83fff900');
  const lit = '#a1ffab', dark = '#082321';
  const block = (x: number, y: number, w: number, h: number, color = lit) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * 8, y * 8, w * 8, h * 8);
  };
  let last = -1;
  kit.move((time, attack, hit) => {
    const tick = Math.floor(time * 12), scream = Math.round(attack * 6);
    const frame = tick * 32 + scream + (hit > .06 ? 16 : 0);
    if (frame === last) return;
    last = frame;
    block(0, 0, 48, 32, dark);
    if (hit > .06) {
      for (let i = 0; i < 260; i++) {
        block((i * 37 + tick * 3) % 48, (i * 13 + tick * 17 + Math.floor(i / 9)) % 32, 1 + i % 5, .5, i % 2 ? '#166958' : '#259370');
      }
      for (let i = 0; i < 24; i++) {
        block(10 + i, 4 + i, 5, 1);
        block(33 - i, 4 + i, 5, 1);
      }
    } else {
      const glance = scream ? 0 : Math.round(2 * Math.tanh(5 * sin(tick * .17 - .9)));
      const blink = !scream && tick % 37 > 34;
      for (const s of sides) {
        const x = 24 + glance + s * (10 + Math.floor(scream / 2));
        for (let i = -6; i <= 6; i++) {
          const y = 8 - Math.floor(i * s / 2.6) - Math.floor(scream / 2);
          block(x + i, y, 1, 3);
          if (!blink && Math.abs(i) < 6) block(x + i, y + 3, 1, 5 - Math.floor(i * i / 6));
        }
        if (!blink) block(x - 2 + Math.sign(glance), 10 - Math.floor(scream / 2), 3, 4, dark);
      }
      if (scream) {
        block(0, 14 - Math.floor(scream / 2), 48, 2, dark);
        const w = 9 + scream, h = 5 + Math.floor(scream * .65);
        block(24 - w, 21 - h, 2 * w, h * 2);
        block(22 - w, 23 - h, 2 * w + 4, h * 2 - 4);
        block(27 - w, 25 - h, 2 * w - 6, h * 2 - 8, dark);
        block(25 - w, 27 - h, 2 * w - 2, Math.max(h * 2 - 12, 0), dark);
        for (let i = -w + 4; i < w - 3; i += 4) {
          block(24 + i, 23 - h, 2, 2, dark);
          block(24 + i, 17 + h, 2, 2, dark);
        }
      } else {
        for (let i = -11; i <= 11; i++) {
          const y = 20 + Math.floor(i * i / 26);
          block(24 + glance + i, y, 1, 5);
          if (i % 3) block(24 + glance + i, y + 1, 1, 2, dark);
        }
      }
    }
    for (let i = 0; i < 64; i++) block(0, i / 2, 48, .14, '#00281888');
    block(0, tick % 32, 48, 1, '#aeffea25');
    ctx.fillStyle = glare;
    ctx.fillRect(0, 0, 384, 256);
    map.needsUpdate = true;
  });
}

// SCP-079, the Old AI. The television on a computer trolley watches and types. When it shrieks, its cables strike.
// A blow knocks the picture into static and a great green X.
const computer: Build = kit => {
  const { body, joint, move } = kit;
  kit.turn(.36);
  body.box(navy, 0, 13, 0, 74, 5, 46);
  body.box(steel, 0, 28, 0, 78, 4, 50);
  body.box(navy, 0, 30, 0, 77, 2, 49);
  body.box(casework, 0, 40, 0, 70, 19, 46);
  body.box(bakelite, 0, 40, 23, 65, 14, 3);
  // The cassette sits beside the switch bank, its two hubs turning at different speeds.
  body.box(ink, 15, 40, 25, 28, 13, 3);
  body.box(0xc5864e, 15, 41, 26.5, 24, 9, 1.6);
  body.box(cable, 15, 41, 27, 20, 7, 1.5);
  for (let i = 0; i < 6; i++) {
    body.box(i ? steel : ember, 5 + i * 4, 34.9, 27, 3, 2, 3);
    body.box(i % 2 ? cream : 0xf06c32, -26 + i * 4.4, 39, 25, 2.3, 4, 2);
  }
  for (const s of sides) {
    const reel = joint(body, 15 + s * 6, 41, 28);
    reel.ring(cream, 0, 0, 0, 2.2, .86);
    reel.box(white, 0, 0, 0, 1, 5, .8);
    move((time, attack) => { reel.rotation.z = -time * (4 + s) - 3 * attack; });
    for (const z of [-17, 17]) {
      body.cord(steel, 2.1, [s * 32, 8, z], [s * 32, 28, z]);
      body.box(navy, s * 32, 11, z, 8, 6, 6);
      body.shape(cable, new THREE.CylinderGeometry(6, 6, 6, 20).rotateX(PI / 2), s * 32, 6, z);
      body.ball(steel, s * 32, 6, z + 3, 3.8, 3.8, 1.5);
      body.ball(ink, s * 32, 6, z + 4, 1.7);
    }
    const lead = joint(body, s * 28, 43, -10);
    const elbow = joint(lead, s * 29, 13, 7);
    lead.cord(cable, 3.55, [0, 0, 0], [s * 17, -4, 0], [s * 26, 2, 4], [s * 29, 13, 7]);
    elbow.ball(cable, 0, 0, 0, 4);
    elbow.cord(cable, 3.55, [0, 0, 0], [s * 2, 14, 1], [s * 11, 24, 4], [s * 22, 26, 9]);
    const plug = joint(elbow, s * 22, 26, 9);
    plug.ball(cable, 0, -3, 0, 5, 4, 5);
    plug.box(ink, 0, 4, 0, 11, 15, 11);
    plug.box(s < 0 ? 0xe16e29 : casework, 0, 6, 0, 12, 4, 12);
    for (const pin of sides) plug.box(steel, pin * 3, 15, 1, 2.5, 9, 3);
    move((time, attack, hit) => {
      const lash = s < 0 ? attack : -attack * .72;
      lead.rotation.z = s * ((s < 0 ? .17 : -.33) + .1 * sin(time * 2 + s) - (s < 0 ? .12 : .31) * lash - .38 * hit);
      lead.scale.x = 1 + .57 * Math.max(0, lash);
      elbow.scale.y = 1 + .31 * attack;
      elbow.rotation.z = s * ((s < 0 ? .36 : .39) + .17 * cos(time * 3) - .4 * lash - .56 * hit);
      elbow.rotation.y = -s * (.14 + .23 * attack);
      plug.rotation.z = s * (-1.38 - .24 * attack + .15 * sin(time * 3 + s));
    });
  }
  body.cord(cable, 2.6, [21, 41, -17], [38, 39, -2], [48, 27, 10], [46, 14, 26], [32, 13, 31], [25, 32, 20]);
  body.cord(0xb8562a, 1.7, [34, 38, -6], [44, 27, 11], [39, 17, 29], [22, 19, 30], [16, 35, 21]);
  const keys = joint(body, -20, 25, 34);
  const coil: Point[] = [];
  for (let i = 0; i <= 80; i++) {
    const a = i * PI / 8;
    coil.push([-32 - .14 * i + 2.7 * cos(a), 42 - .26 * i + 2.7 * sin(a), 5 + .28 * i + 2.7 * cos(a)]);
  }
  body.cord(ink, 1.45, ...coil);
  body.cord(cable, 2.3, [-29, 37, 19], [-42, 37, 13], [-53, 24, 28], [-50, 16, 33], [-42, 20, 34]);
  move((time, attack, hit) => {
    keys.rotation.set(.92 - .35 * attack, .14, .12 + .04 * sin(time * 3) - .25 * hit);
  });
  keys.box(casework, 0, 0, 0, 54, 5, 22);
  keys.box(bakelite, 0, 2, 0, 50, 2, 18);
  const banks = Array.from({ length: 7 }, (_, i) => {
    const bank = joint(keys);
    move((time, attack, hit) => {
      bank.position.y = 1.25 * hit - 1.95 * (.5 + .5 * cos(time * 10 + i * 4)) ** 6;
    });
    return bank;
  });
  for (let r = 0; r < 4; r++) {
    for (let i = 0; i < 11; i++) {
      if (r === 3 && i > 2 && i < 8 && i !== 5) continue;
      const color = i === 10 && r === 2 ? 0xf76533 : i === 0 || r === 3 ? cream : 0xbd9871;
      banks[(i * 3 + r * 2) % banks.length]!.box(color, (i - 5) * 4.3, 4, r * 4.2 - 6.3,
        r === 3 && i === 5 ? 21 : 3.85, 3.6, 3.7);
    }
  }
  const tv = joint(body);
  tv.box(bakelite, 0, 0, -4, 77, 49, 42);
  tv.box(casework, 0, 0, 13, 81, 54, 24);
  tv.box(ink, 0, 0, 1, 79, 52, 4);
  tv.box(bakelite, -7, 0, 24, 63, 47, 6);
  tv.box(ink, -7, 0, 25, 60, 44, 5);
  pictureTube(kit, tv);
  for (const s of sides) {
    const knob = joint(tv, 31, 6 + s * 6.5, 26);
    knob.ball(bakelite, 0, 0, 0, 6, 6, 2.2);
    knob.ring(steel, 0, 0, 1, 5, .76);
    knob.shape(ink, new THREE.CylinderGeometry(3.8, 4.7, 3, 16).rotateX(PI / 2), 0, 0, 3);
    knob.box(cream, 0, 1.9, 4.5, 1, 3, .6);
    move((time, attack) => { knob.rotation.z = s * (1 + .09 * sin(time * 3) + 2 * attack); });
  }
  for (let i = 0; i < 5; i++) tv.box(bakelite, 31, -9 - 2 * i, 25, 10, 1, 1);
  tv.ball(ember, 31, -21, 25, 1.5);
  body.ball(green, 31, 40, 24, 1.45);
  for (let i = 0; i < 6; i++) tv.box(ink, 38.35, 8, -4 - i * 3.1, 1.5, 19, 1.7);
  const spring = joint(body, 28, 44, 12);
  const wind: Point[] = [];
  for (let i = 0; i <= 60; i++) {
    const a = i * PI / 6;
    wind.push([5 * cos(a), i / 3, 5 * sin(a)]);
  }
  spring.cord(0xa54127, 1.7, ...wind);
  const endpoint = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const stem = joint(body, 0, 44, 0);
  for (let i = -2; i <= 2; i++) {
    stem.cord(i === 1 ? 0xae5533 : cable, 3.6, [i * 6, 0, 0], [i * 7, 8, i % 2 * 6], [i * 5, 20, 0]);
  }
  for (const s of sides) {
    tv.cord(ink, 2.4, [s * 26, -16, -17], [s * 35, -29, -9], [s * 28, -35, 2], [s * 17, -19, 9]);
  }
  move((time, attack, hit) => {
    tv.rotation.set(.21 * attack, .12 * sin(time * 2), -.04 + .035 * sin(time * 2.8) + .12 * attack - .16 * hit);
    tv.position.set(-13 * attack, 83 + 1.3 * sin(time * 2.1) + attack * 16, attack * 21);
    tv.scale.setScalar(1 + .14 * attack);
    body.rotation.z *= .45;
    stem.rotation.z = .38 * attack;
    stem.rotation.x = .48 * attack;
    stem.scale.y = 1 + attack * 1.5;
    endpoint.set(25, -21, 13).multiply(tv.scale).applyQuaternion(tv.quaternion).add(tv.position).sub(spring.position);
    spring.scale.y = endpoint.length() / 20;
    spring.quaternion.setFromUnitVectors(up, endpoint.normalize());
  });
};

/** By kind, the key behind `enemy/` and `beast_`. */
export const ACT_THREE_ELITES: Readonly<Record<string, Build>> = {
  a3_scp_682: reptile,
  a3_scp_079: computer,
};
