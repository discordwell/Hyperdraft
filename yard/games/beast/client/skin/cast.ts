import * as THREE from 'three';

type Motion = (time: number, attack: number, hit: number) => void;
type Point = [number, number, number];
const { sin, cos, PI } = Math;
const sides = [-1, 1];
const ink = 0x102538, slate = 0x3c5685, steel = 0xb7d4df, white = 0xfffdf0, cream = 0xffedbf;
const pool = 0x72ece0, teal = 0x097b77, emerald = 0x00a478, navy = 0x1e3c61;
const plum = 0x743573, grape = 0x482456, lilac = 0xd9afd8, chalk = 0xff38ad, blue = 0x1746a9;

class Piece extends THREE.Group {
  private vertices: number[] = [];
  private colors: number[] = [];
  private normals: number[] = [];
  private indices: number[] = [];
  private surface: number[] = [];

  shape(color: number, geometry: THREE.BufferGeometry, left: number, up: number, depth: number, tilt = 0) {
    const tint = new THREE.Color(color);
    const metal = color === steel || color === navy;
    const lit = color === chalk || color === pool;
    geometry.rotateZ(tilt).translate(left, up, depth);
    const position = geometry.getAttribute('position'), normal = geometry.getAttribute('normal');
    const offset = this.vertices.length / 3;
    for (let index = 0; index < position.count; index++) {
      this.vertices.push(position.getX(index), position.getY(index), position.getZ(index));
      this.normals.push(normal.getX(index), normal.getY(index), normal.getZ(index));
      this.colors.push(tint.r, tint.g, tint.b);
      this.surface.push(metal ? .52 : color === ink ? .24 : .04, lit ? .62 : color === white ? .22 : .06);
    }
    for (const index of geometry.index!.array) this.indices.push(index + offset);
    geometry.dispose();
  }

  ball(color: number, left: number, up: number, depth: number, width: number, height = width, thick = width, tilt = 0) {
    const segments = width >= 10 ? 24 : width >= 3 ? 16 : 10;
    this.shape(color, new THREE.SphereGeometry(1, segments, segments / 2 + 1).scale(width, height, thick), left, up, depth, tilt);
  }

  box(color: number, left: number, up: number, depth: number, width: number, height: number, thick: number, tilt = 0) {
    const bevel = Math.min(width, height, thick) * .27;
    const geometry = new THREE.BoxGeometry(width, height, thick, 4, 4, 4);
    const limit = new THREE.Vector3(width / 2 - bevel, height / 2 - bevel, thick / 2 - bevel);
    const low = limit.clone().negate(), position = geometry.getAttribute('position'), normal = geometry.getAttribute('normal');
    const point = new THREE.Vector3(), center = new THREE.Vector3();
    for (let index = 0; index < position.count; index++) {
      point.fromBufferAttribute(position, index);
      center.copy(point).clamp(low, limit);
      point.sub(center).normalize();
      normal.setXYZ(index, point.x, point.y, point.z);
      center.addScaledVector(point, bevel);
      position.setXYZ(index, center.x, center.y, center.z);
    }
    this.shape(color, geometry, left, up, depth, tilt);
  }

  ring(color: number, left: number, up: number, depth: number, radius: number, wire: number, pitch = 0) {
    this.shape(color, new THREE.TorusGeometry(radius, wire, 7, radius > 10 ? 36 : 20).rotateX(pitch), left, up, depth);
  }

  cord(color: number, radius: number, ...path: Point[]) {
    const curve = new THREE.CatmullRomCurve3(path.map(point => new THREE.Vector3(...point)));
    this.shape(color, new THREE.TubeGeometry(curve, path.length === 2 ? 1 : path.length * 3, radius, 8), 0, 0, 0);
  }

  tuft(color: number, left: number, up: number, depth: number, width: number, length: number, tilt: number) {
    const lock = new THREE.LatheGeometry([[0, -.48], [.74, -.39], [1, -.16], [.84, .1], [.47, .32], [0, .62]]
      .map(([radius, rise]) => new THREE.Vector2(radius! * width, rise! * length)), 10);
    this.shape(color, lock.scale(1, 1, .78), left, up, depth, tilt);
  }

  finish(material: THREE.Material) {
    if (!this.indices.length) return;
    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(this.indices);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.vertices, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setAttribute('coat', new THREE.Float32BufferAttribute(this.surface, 2));
    this.add(new THREE.Mesh(geometry, material));
    this.vertices = []; this.indices = []; this.normals = []; this.colors = []; this.surface = [];
  }
}

function gloss() {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true });
  const flinch = { value: 0 }, charge = { value: 0 };
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { flinch, charge });
    shader.vertexShader = `attribute vec2 coat; varying vec2 polish;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n polish = coat;');
    shader.fragmentShader = `varying vec2 polish; uniform float flinch, charge;\n${shader.fragmentShader}`
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = polish.x;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = 0.49 - polish.x * 0.45;')
      .replace('#include <opaque_fragment>', `
        float edge = pow(1.0 - saturate(dot(normal, geometryViewDir)), 3.0);
        outgoingLight += vColor.rgb * polish.y * (1.0 + charge);
        outgoingLight += vec3(.28,.67,.69) * edge * (.38 + normal.y * .28 + .3 * charge);
        outgoingLight = mix(outgoingLight, vec3(1.3,1.26,1.15), flinch);
        #include <opaque_fragment>`);
  };
  return { material, flinch, charge };
}

const aliases: Record<string, string> = {
  moth: 'hall_moth', hands: 'drain_hands', rats: 'rat_swarm', chair: 'office_chair',
  monitor: 'hall_monitor', guard: 'office_guard', eyes: 'thousand_eyes', counting: 'boss_1', player: 'hero',
};

export function makeCast(key: string): { root: THREE.Group; animate: Motion } {
  const id = key.replace(/^enemy\//, '').replace(/^beast_/, '');
  const kind = aliases[id] ?? id;
  const root = new THREE.Group(), rig = new THREE.Group();
  root.name = key;
  root.add(rig);
  const pieces: Piece[] = [], motions: Motion[] = [];
  const { material, flinch, charge } = gloss();
  function joint(parent: THREE.Group, left = 0, up = 0, depth = 0) {
    const part = new Piece();
    parent.add(part);
    part.position.set(left, up, depth);
    pieces.push(part);
    return part;
  }
  const body = joint(rig);
  const facing = kind === 'hero' ? 1 : -1;
  let turn = .4;
  function eyes(parent: Piece, up: number, depth: number, spread: number, size: number, angry = false) {
    const pair = joint(parent, 0, up, depth);
    for (const side of sides) {
      const left = side * spread;
      pair.ball(ink, left, 0, 0, size * 1.16, size * 1.19, size * .84);
      pair.ball(white, left, 0, size * .29, size, size * 1.06, size * .83);
      pair.ball(ink, left + facing * size * .29, 0, size * 1.04, size * .43, size * .58, size * .25);
      pair.ball(white, left + facing * size * .15, size * .24, size * 1.29, size * .16);
      if (angry) parent.ball(ink, left, up + size * .92, depth + size, size * 1.38, size * .34, 1, side * .36);
    }
    motions.push((time, attack, hit) => {
      pair.scale.y = (1 - .95 * Math.max(0, sin(time * 1.64)) ** 130) * (1 - .9 * hit) + attack * .15;
    });
  }

  function hand(parent: Piece, at: Point, size: number, color: number, side: number, count = 4, dust = false) {
    const palm = joint(parent, ...at);
    palm.scale.setScalar(size);
    palm.ball(color, 0, 1, 0, 8, 9, 5);
    palm.ball(color === plum ? lilac : color, 0, 1, 2, 6.7, 7.4, 3.7);
    const thin = count === 5;
    for (let index = 0; index < count - 1; index++) {
      const spread = index - (count - 2) / 2;
      const left = spread * (thin ? 4.1 : 5.2), high = (thin ? 24 : 18) - 2 * spread ** 2;
      const tip = left * 1.44;
      palm.cord(color, thin ? 1.85 : 2.6, [left, 5, 0], [left * 1.34, high * .69, 0], [tip, high, 2]);
      palm.ball(dust ? chalk : color, tip, high, 2, thin ? 1.87 : 2.65);
      palm.ball(dust ? 0xff96db : color === plum ? lilac : steel, tip, high + .24, thin ? 3.7 : 4.4, thin ? 1.1 : 1.6, 1.5, .45);
    }
    palm.ball(color, side * 8, 5, 2, 3.3, 7.3, 3.3, -side * .76);
    palm.ball(dust ? chalk : color, side * 11, 8, 2, 3);
    return palm;
  }

  if (kind === 'hero') {
    turn = .35;
    for (const side of sides) {
      body.ball(grape, 15 * side, -34, 0, 11, 13, 11);
      body.ball(teal, 14 * side, -24, 0, 13, 14, 13);
      body.ring(pool, 15 * side, -32, 0, 10.5, 1, PI / 2);
      body.ball(plum, 16 * side, -43, 4, 14, 7, 16);
      for (const toe of [-1, 0, 1]) body.ball(lilac, 16 * side + toe * 6, -45, 17 - toe ** 2 * 2, 3.7, 3, 4);
    }
    const suit = joint(body, 0, -9, 0);
    suit.ball(teal, 0, 6, 0, 30, 27, 22);
    suit.ball(0x10938a, 0, 1, 4, 27, 21, 20);
    suit.cord(navy, 1.2, [0, 14, 19], [0, 0, 24], [0, -15, 17]);
    for (let index = 0; index < 4; index++) suit.ball(steel, 0, 6 - index * 5, 24 - .65 * (index - 1) ** 2, 1.25);
    suit.box(cream, -12, 3, 22, 13, 7, 2, .12);
    for (const offset of [-4, -1.5, 1, 3.5]) suit.box(chalk, -12 + offset, 3, 23.3, 1.65, 6, .9, -.18);
    suit.box(chalk, -12, 3, 24, 14, 1.7, 1, .32);
    const head = joint(suit, 0, 31, 5);
    head.ball(grape, 0, 0, 0, 29, 23, 21);
    for (let index = 0; index < 25; index++) {
      const angle = index * 2 * PI / 25;
      head.tuft(index % 3 ? plum : 0x934387, sin(angle) * 26, cos(angle) * 20, 4, 5.6, 12 + 3 * sin(index * 5), -angle - .46);
    }
    head.ball(plum, 0, 0, 4, 27, 21, 18);
    for (let index = -4; index <= 4; index++) {
      head.tuft(index % 2 ? plum : 0x934387, index * 5.1, 16 - .36 * index ** 2, 17 - .32 * index ** 2, 5.3, 15, PI + .44 + .22 * sin(index));
    }
    head.box(chalk, -25, 14, 12, 5, 20, 5, .51);
    head.ball(0xff9ede, -29.5, 22.5, 12, 2.4, 1.3, 2.5, .51);
    eyes(head, 6, 21, 7.2, 4.1);
    head.ball(ink, 0, -6, 19, 22, 10, 5);
    const jaw = joint(head, 0, -11, 20);
    jaw.ball(grape, 0, -2, -3, 18, 7, 6);
    jaw.ball(ink, 0, 1, 0, 17, 6, 4);
    jaw.ball(0xb64c80, 0, .4, 4, 8, 2, 1);
    for (let tooth = -3; tooth <= 3; tooth++) {
      head.box(white, tooth * 5.55, -4 + tooth ** 2 * .46, 24 - tooth ** 2 * .29, 5.35, 6.6, 3.1, tooth * .15);
      jaw.box(cream, tooth * 5, -.3 + tooth ** 2 * .45, 4.6 - tooth ** 2 * .25, 4.8, 4.1, 2.7, tooth * .15);
    }
    motions.push((time, attack, hit) => {
      suit.rotation.z = .035 * sin(time * 2) - .29 * attack + .26 * hit;
      head.rotation.set(.12 * attack - .17 * hit, -.17 + .31 * attack, .07 * cos(time * 2.6) + hit * .2);
      head.position.y = 31 + sin(time * 3) - 3 * hit;
      jaw.position.y = -11 - .7 * sin(time * 4) - 5 * attack + 1.5 * hit;
    });
    for (const side of sides) {
      const wave = side < 0;
      const arm = joint(suit, side * 23, 9, 1);
      arm.ball(teal, side * 6, -2, 0, 12, 13, 13);
      arm.ball(0x14aaa0, side * 12, -4, 2, 6, 11, 12, -side * .22);
      arm.cord(grape, 8, [side * 11, -4, 2], [side * 18, -7, 2], [side * 22, -7, 4]);
      const elbow = joint(arm, side * 21, -7, 4);
      elbow.ball(plum, 0, 9, 1, 9, 17, 10);
      for (const edge of sides) elbow.tuft(grape, edge * 6, 8, 4, 4, 14, edge * .64 + PI);
      const palm = hand(elbow, [0, 24, 3], 1.14, plum, -side, 4, wave);
      motions.push((time, attack, hit) => {
        arm.rotation.y = -side * (wave ? 1.21 * attack : .22 + .5 * attack);
        arm.rotation.z = side * (.07 * sin(time * 2) + hit * .52);
        elbow.rotation.z = (wave ? .18 : -1.14) + (wave ? -1.77 : -.46) * attack;
        elbow.rotation.x = .16 + .32 * attack;
        palm.rotation.z = (wave ? .33 * sin(time * 5) : .27) * (1 - attack);
        palm.rotation.x = .95 * attack;
      });
    }
  } else if (kind === 'hall_moth') {
    turn = .28;
    const lemon = 0xeee96b;
    body.ball(cream, 0, -7, -3, 16, 26, 17);
    body.ball(white, 0, 12, 5, 19, 17, 17);
    for (let index = -4; index <= 4; index++) {
      body.tuft(index % 2 ? cream : white, index * 4, -4 + index ** 2 * .33, 14 - index ** 2 * .46, 6, 15, PI + index * .23);
    }
    for (const side of sides) {
      const wing = joint(body, side * 10, 4, -5);
      for (const upper of [false, true]) {
        const left = side * (upper ? 25 : 22), up = upper ? 14 : -13;
        const slope = side * (upper ? .63 : -.65), radius = upper ? 34 : 25;
        wing.ball(navy, left, up, 0, radius, 18, 3, slope);
        wing.ball(lemon, left, up, 1, radius - 2, 16, 3, slope);
        for (let index = -2; index <= 2; index++) {
          const angle = slope * side + index * .21;
          wing.ball(cream, left + side * 7 * cos(angle), up + 7 * sin(angle), 3.5, 15, .74, .6, angle * side);
        }
        const spot = left + side * 10, high = up + (upper ? 6 : -6);
        wing.ball(white, spot, high, 4, upper ? 11 : 6, upper ? 11 : 6, 1);
        wing.ball(slate, spot, high, 5, upper ? 8.5 : 4.2, upper ? 8.5 : 4.2, 1);
        wing.ball(pool, spot - side * 2, high + 1, 6, upper ? 3.4 : 1.6, upper ? 3.4 : 1.6, 1);
      }
      const feeler = joint(body, side * 6, 25, 4);
      feeler.cord(navy, 1, [0, 0, 0], [side * 6, 16, 0], [side * 23, 25, 0]);
      for (let index = 0; index < 8; index++) {
        feeler.tuft(slate, side * (5 + index * 2.35), 15 + index * 1.35, 0, 1.5, 13 - index, -side * .25);
      }
      body.ball(ink, side * 10, 13, 19, 8, 9, 7);
      body.ball(pool, side * 10 - 2, 15, 25, 3.4);
      body.ball(white, side * 10 + 1, 18, 25, 1.9);
      for (let index = 0; index < 3; index++) {
        const reach = 25 - index * 6, end = -27 - index * 7;
        body.cord(navy, 1.6, [side * 7, -6, 5], [side * reach, end + 9, 8], [side * (reach - 3), end, 10]);
        body.ball(slate, side * (reach - 3), end, 10, 2.3);
      }
      motions.push((time, attack, hit) => {
        wing.rotation.y = side * (.18 + .52 * sin(time * 9) - .77 * attack);
        wing.rotation.z = side * (.14 * cos(time * 9) + .56 * hit);
        feeler.rotation.z = side * (.15 * sin(time * 5) - .4 * hit);
      });
    }
  } else if (kind === 'office_chair') {
    turn = .65;
    for (let index = 0; index < 5; index++) {
      const angle = index * PI * .4;
      const left = 30 * sin(angle), depth = 30 * cos(angle);
      body.cord(navy, 3, [0, -34, 0], [left * .65, -35, depth * .65], [left, -39, depth]);
      body.ball(ink, left, -43, depth, 5.5);
      body.ball(steel, left, -43, depth + 4, 3, 3, 1.8);
      body.ball(navy, left, -43, depth + 6, 1.5);
    }
    body.cord(steel, 4, [0, -35, 0], [0, -12, 0]);
    body.cord(navy, 6, [0, -36, 0], [0, -26, 0]);
    const seat = joint(body, 0, -15);
    seat.box(ink, 0, -3, 0, 46, 8, 44);
    seat.box(slate, 0, 1, 0, 49, 12, 48);
    seat.ball(0x5982a5, 0, 5, 1, 25, 6, 24);
    seat.box(navy, 0, 33, -19, 52, 60, 12);
    seat.box(slate, 0, 33, -14, 47, 56, 14);
    seat.box(0x5982a5, 0, 46, -9, 45, 25, 10);
    eyes(seat, 46, -3, 10, 6, true);
    for (const side of sides) {
      seat.cord(steel, 2.6, [side * 18, -3, 2], [side * 28, 2, 3], [side * 28, 20, 3]);
      seat.box(ink, side * 28, 20, 2, 9, 6, 33);
      seat.box(steel, side * 28, 21, 18, 6, 2, 2);
      seat.ball(navy, side * 16, 22, -7, 5, 12, 4);
      for (let index = 0; index < 5; index++) seat.ball(steel, side * 21, 13 + index * 4, -7, .8);
    }
    seat.box(ink, 0, 33, -6, 24, 5, 5);
    for (let index = -3; index <= 3; index++) seat.box(white, index * 3, 33, -3, 2.6, 3.7, 1);
    motions.push((time, attack, hit) => {
      seat.rotation.y = sin(time * 2) * .23 + .39 * attack;
      seat.rotation.x = attack * .74 - hit * .39;
      seat.position.y = -15 + sin(time * 3) - 8 * attack;
    });
  } else if (kind === 'rat_swarm') {
    turn = .22;
    for (let index = 0; index < 6; index++) {
      const row = index < 3 ? 0 : index < 5 ? 1 : 2;
      const left = [ -38, 0, 38, -19, 20, 1 ][index]!;
      const up = row * 24 - 24;
      const rat = joint(body, left, up, -row * 4 + index % 2 * 10);
      const fur = index % 2 ? 0x758aa7 : slate;
      rat.ball(fur, 3, 0, 0, 20, 14, 12, .13);
      rat.ball(steel, -3, -4, 5, 14, 9, 8);
      rat.tuft(fur, -12, 0, 8, 12, 30, 1.8);
      rat.ball(ink, -29, -4, 10, 3.5);
      rat.ball(lilac, -30, -3, 12, 1.6);
      rat.ball(fur, -8, 11, 12, 7, 8, 4);
      rat.ball(lilac, -8, 11, 15, 5, 6, 2);
      rat.ball(ink, -16, 3, 16, 3.8);
      rat.ball(white, -17, 4, 19, 1.5);
      rat.box(cream, -24, -8, 11, 4, 5, 3, -.18);
      for (const side of sides) {
        rat.ball(lilac, side * 10, -12, 7, 5, 2.8, 4);
        rat.cord(white, .38, [-23, -3, 15], [-32, -3 + side * 4, 18]);
      }
      rat.cord(0xae8bb5, 1.7, [17, 0, -1], [30, 2, -2], [37, 17, -3], [47, 13, -3], [44, 9, -3]);
      motions.push((time, attack, hit) => {
        const jump = Math.max(0, sin(time * 6 + index * 3.7));
        rat.position.y = up + jump * 4 + attack * (index % 3) * 5;
        rat.position.x = left - attack * (index % 2 ? 16 : 6) + cos(time * 5 + index) * 2;
        rat.rotation.z = jump * .11 - hit * .36 + attack * .2;
      });
    }
  } else if (kind === 'drain_hands') {
    turn = .19;
    body.ball(ink, 0, -37, 0, 31, 6, 29);
    body.ring(steel, 0, -36, 0, 30, 3.6, 1.29);
    body.ring(navy, 0, -39, 0, 31, 2.6, 1.29);
    body.ring(slate, 30, -25, -15, 24, 3, .83);
    for (let index = -3; index <= 3; index++) {
      const span = Math.sqrt(24 ** 2 - (index * 6) ** 2);
      body.cord(steel, 1.5, [30 + index * 6, -25 - span * .67, -15 - span * .74], [30 + index * 6, -25 + span * .67, -15 + span * .74]);
    }
    for (let index = 0; index < 4; index++) {
      const reach = (index - 1.5) * 19, height = [46, 70, 57, 39][index]!;
      const arm = joint(body, reach * .44, -36, index % 2 ? -5 : 7);
      const wet = index % 2 ? 0x608a98 : 0x83aeb6;
      arm.cord(wet, 4.4, [0, 0, 0], [reach * .54, height * .34, 2], [reach * .39, height * .68, 1], [reach, height, 4]);
      arm.ball(pool, reach * .43, height * .64, 5, .9, 3, 1);
      const palm = hand(arm, [reach, height, 4], .86, wet, index < 2 ? 1 : -1, 5);
      motions.push((time, attack, hit) => {
        arm.rotation.z = sin(time * 2.4 + index) * .12 + (.71 + index * .16) * attack - hit * .32;
        arm.scale.y = 1 - hit * (index % 2 ? .51 : .24);
        palm.rotation.z = .39 + cos(time * 2 + index) * .23 + .51 * attack;
        palm.rotation.x = attack * 1.1 + hit * .72;
      });
    }
  } else if (kind === 'office_guard') {
    const skin = 0xffc699;
    for (const side of sides) {
      body.ball(navy, side * 10, -28, 0, 8, 16, 9, side * .17);
      body.box(ink, side * 12, -43, 4, 17, 11, 24);
      body.box(steel, side * 12, -39, 6, 16, 7, 19);
    }
    body.box(slate, 0, -2, 0, 38, 36, 25);
    body.box(navy, 0, -15, 0, 40, 8, 26);
    body.box(steel, 0, -15, 14, 10, 7, 3);
    body.box(ink, 0, -15, 16, 6, 3, 1);
    body.box(cream, 10, 6, 13, 10, 6, 2);
    body.box(pool, 10, 6, 14, 8, 2, 1);
    const head = joint(body, 0, 23, 3);
    head.box(skin, 0, 0, 0, 28, 26, 25);
    head.ball(slate, 0, 12, 0, 19, 14, 17);
    head.ring(navy, 0, 10, 0, 18, 2, PI / 2);
    head.box(0x66afb9, 0, 14, 14, 32, 9, 5);
    head.box(pool, -7, 15, 17, 13, 1.5, 1, .1);
    head.ball(skin, 0, -2, 13, 3.8, 3.3, 4);
    head.ball(ink, 0, -9, 12, 4, 1.4, 1);
    eyes(head, 3, 12, 6, 3.7, true);
    const net = joint(body, -9, -3, 23);
    net.cord(steel, 1.8, [24, -24, 0], [-33, 32, 0]);
    net.ring(navy, -44, 43, 0, 17, 2);
    for (let index = -3; index <= 3; index++) {
      const span = Math.sqrt(17 ** 2 - (index * 5) ** 2);
      net.cord(0x7fa79f, .53, [-44 - span, 43 + index * 5, 0], [-38, 43 + index * 5, -12 + index ** 2], [-44 + span, 43 + index * 5, 0]);
      net.cord(0x7fa79f, .53, [-44 + index * 5, 43 - span, 0], [-38 + index * 5, 43, -12 + index ** 2], [-44 + index * 5, 43 + span, 0]);
    }
    motions.push((time, attack, hit) => {
      net.rotation.z = .04 * sin(time * 3) + .87 * attack - .25 * hit;
      head.rotation.z = -.07 * sin(time * 2) - .35 * hit;
    });
    for (const side of sides) {
      head.ball(navy, side * 16, 6, 1, 4, 7, 6);
      head.ball(ink, side * 4, -5, 14, 5.3, 2.4, 2, -side * .31);
      body.ball(slate, side * 19, 5, 0, 8, 11, 10);
      body.box(steel, side * 18, 14, 1, 11, 4, 15);
      const grip = side * 12;
      net.ball(skin, grip, -grip, 0, 6.7);
      for (let finger = -1; finger <= 1; finger++) net.ball(skin, grip + finger * 3, -grip, 5, 1.7, 4, 2, .37);
      const sleeve = joint(body, side * 19, 6, 1);
      sleeve.cord(slate, 5.8, [0, 0, 0], [0, -6, 12], [0, 0, 24]);
      sleeve.ball(navy, 0, -2, 22, 6.3, 6.3, 2.4);
      const forward = new THREE.Vector3(0, 0, 1), target = new THREE.Vector3();
      motions.push(() => {
        target.set(grip, -grip, 0).applyQuaternion(net.quaternion).add(net.position).sub(sleeve.position);
        sleeve.scale.z = target.length() / 24;
        sleeve.quaternion.setFromUnitVectors(forward, target.normalize());
      });
    }
  } else if (kind === 'hall_monitor') {
    const coat = 0xbccbd4;
    body.shape(coat, new THREE.CylinderGeometry(12, 18, 68, 24), 0, -10, 0);
    body.ring(navy, 0, -43, 0, 18, 1.2, PI / 2);
    body.ball(coat, 0, 22, 0, 13, 7, 12);
    body.box(teal, 1, 4, 14, 8, 48, 3, .47);
    body.box(pool, 1, 4, 16, 5, 48, 1, .47);
    body.ring(navy, 7, -7, 17, 4, 1.2);
    body.ball(cream, 7, -7, 17, 3.6, 3.6, 1.3);
    const mask = joint(body, 0, 34, 2);
    mask.ball(white, 0, 0, 0, 11, 15, 10);
    mask.ball(slate, 0, 12, 0, 16, 7, 14, -.11);
    mask.ring(navy, 0, 9, 0, 12, 2, PI / 2);
    mask.ball(ink, 0, 8, 8, 14, 2, 12);
    mask.ball(steel, 0, 13, 14, 3.6, 4, 1);
    for (const side of sides) {
      mask.ball(ink, side * 4.4, 0, 9, 2.3, 4.6, 1.4);
      mask.ball(pool, side * 4.4 - .6, 1, 10.4, .9);
      body.ball(navy, side * 10, -45, 5, 8, 4, 14);
      const arm = joint(body, side * 11, 21, 1);
      arm.cord(coat, 4.3, [0, 0, 0], [side * 8, -16, 3], [side * 9, -39, 6]);
      arm.ring(navy, side * 9, -36, 6, 4.5, 1.3, PI / 2);
      const palm = hand(arm, [side * 9, -42, 6], .59, white, side, 5);
      motions.push((time, attack, hit) => {
        arm.rotation.z = side * ((side < 0 ? .62 : .07) + .09 * sin(time * 2) + .45 * attack + hit * .4);
        arm.rotation.x = -attack * .9;
        palm.rotation.z = PI + .09 * sin(time * 2.2) + attack * .68;
      });
    }
    motions.push((time, attack) => { mask.rotation.z = .19 * sin(time * 1.7) + .46 * attack; });
  } else if (kind === 'thousand_eyes' || kind === 'runner') {
    const heap = kind === 'runner';
    const hide = heap ? 0xa9c9bc : 0xe7f2ee, iris = heap ? pool : emerald;
    const mass = joint(body);
    mass.ball(hide, 0, 0, 0, 22, 49, 21);
    for (let index = 0; index < 11; index++) {
      const angle = index * PI * 2 / 11;
      mass.ball(hide, sin(angle) * 17, -29, cos(angle) * 16, 7, 20, 7, sin(angle) * .3);
    }
    for (let row = -3; row <= 3; row++) {
      const height = row * 11, radius = row < -1 ? 22 : 21 * Math.sqrt(1 - (height / 49) ** 2);
      const lids = joint(mass, 0, height, 0);
      for (let index = -2; index <= 2; index++) {
        const angle = (index + row % 2 * .45) * .56;
        const left = sin(angle) * radius, depth = cos(angle) * radius;
        const size = 4.5 + .63 * cos(index * 2 + row);
        mass.ball(iris, left, height, depth, size + .6, 4.6, 3.4);
        mass.cord(ink, .6, [left - size, height, depth + 2], [left, height - 1.7, depth + 3.4], [left + size, height, depth + 2]);
        for (const lash of [-1, 0, 1]) {
          mass.cord(ink, .42, [left + lash * 2, height - 1, depth + 3.5], [left + lash * 3, height - 3.5, depth + 3.4]);
        }
        lids.ball(white, left, 0, depth + 3.2, size, 3.7, 1.8);
        lids.ball(iris, left - .85, 0, depth + 5, 2.2, 2.6, .75);
        lids.ball(ink, left - 1.1, 0, depth + 5.7, 1.2, 1.8, .4);
        lids.ball(white, left - 1.6, .9, depth + 6, .5);
      }
      motions.push((time, attack, hit) => {
        const open = heap ? 1 - .8 * Math.max(0, sin(time * 3 + row)) ** 24 : Math.min(1, attack * (1.4 + row * .13));
        lids.scale.y = .02 + open * (1 - .95 * hit);
        lids.visible = open > .06;
      });
    }
    for (const side of sides) {
      const arm = joint(mass, side * 18, 21, 0);
      arm.cord(hide, heap ? 6 : 3, [0, 0, 0], [side * 10, -16, 0], [side * 9, -36, 3], [side * 12, -48, 5]);
      const palm = hand(arm, [side * 12, -50, 5], .58, hide, side, 5);
      palm.rotation.z = PI;
      motions.push((time, attack, hit) => {
        arm.rotation.z = side * (.06 * sin(time * 3) + .76 * attack + .32 * hit);
        arm.rotation.x = -1.27 * attack;
      });
    }
    motions.push((time, attack, hit) => {
      mass.rotation.z = -.09 + .05 * sin(time * 1.4) + .2 * attack;
      mass.scale.set(heap ? 1.38 : 1, (heap ? .56 : 1) - .12 * hit, 1);
    });
  } else {
    const bone = 0xf2e5c7;
    turn = .55;
    const hump = joint(body, 0, -19, 0);
    hump.ball(bone, 0, 30, -7, 36, 40, 33);
    hump.ball(bone, 0, 12, 3, 30, 25, 25);
    const head = joint(hump, 0, 29, 29);
    head.ball(bone, 0, 0, 0, 16, 17, 15);
    eyes(head, 1, 14, 6, 3.6);
    head.ball(0x775f78, 0, -7, 14, 2.7, 3.6, 1);
    for (const side of sides) {
      head.ball(0xb5a692, side * 6, 6, 14, 5, 1, 1, -.34 * side);
      body.ball(bone, side * 17, -31, 0, 12, 19, 13, side * .22);
      body.ball(blue, side * 19, -45, 5, 15, 8, 19);
      for (const toe of [-1, 0, 1]) body.ball(blue, side * 19 + toe * 7, -47, 20 - toe ** 2 * 2, 4.6, 5, 7);
      const arm = joint(hump, side * 27, 34, 4);
      arm.ball(bone, side * 6, -7, 0, 17, 23, 18, side * .34);
      arm.cord(bone, 12, [side * 6, -7, 0], [side * 15, -17, 6], [side * 16, -31, 13]);
      const elbow = joint(arm, side * 16, -28, 12);
      elbow.ball(blue, 0, -10, 0, 12, 21, 13);
      const palm = hand(elbow, [0, -26, 0], 1.43, blue, -side);
      motions.push((time, attack, hit) => {
        elbow.scale.y = side < 0 ? .71 + .29 * attack : 1;
        arm.rotation.x = side > 0 ? -.42 - .96 * attack : -.16 - .91 * attack;
        arm.rotation.z = side * (.06 * sin(time * 2 + side) + .47 * hit);
        elbow.rotation.z = side > 0 ? -2.06 + 1.7 * attack : .12 + .67 * attack;
        elbow.rotation.x = -.22 - .57 * attack;
        palm.rotation.z = PI + side * (.24 + .17 * sin(time * 2.8));
        palm.rotation.x = attack * 1.12;
      });
    }
    motions.push((time, attack, hit) => {
      hump.rotation.x = .14 + .035 * sin(time * 2) - attack * .29;
      hump.rotation.z = .12 * attack - .22 * hit;
      hump.scale.y = 1 + .17 * attack - .15 * hit;
      head.position.y = 29 + 1.4 * cos(time * 2) + 9 * attack;
      head.rotation.z = -.11 + .06 * sin(time * 2);
    });
  }
  for (const piece of pieces) piece.finish(material);
  const animate: Motion = (time, attack, hit) => {
    charge.value = attack;
    flinch.value = hit * .79;
    body.rotation.set(.1 * attack, facing * (turn + .04 * sin(time * 1.7)), facing * (.15 * hit - .08 * attack));
    for (const motion of motions) motion(time, attack, hit);
  };
  animate(0, 0, 0);
  const bounds = new THREE.Box3().setFromObject(body, true);
  rig.scale.setScalar(1 / (bounds.max.y - bounds.min.y));
  bounds.getCenter(rig.position).multiplyScalar(-rig.scale.y);
  return { root, animate };
}

// ---- the fallen (the T7 unit "look", round 10, 2026-12-15) --------------------------------------------------------------
//
// LN203 to LN208: people of the Site lying on a room's floor, `fallen/<role>` (client/shape.tsx `ART.fallen`). Built here
// in code as a stand-in until the 3D redo paints them (LN193; art/tables.ts lists them): one plain person on their back,
// head to the left, one arm flung out, in their role's clothes (a D-class's faded jumpsuit, a scientist's white coat, a
// soldier's slate-blue uniform and helmet), out cold with crosses for eyes and nothing of a wound. Still: no idle, no
// flinch. Everything above this section is Codex's cast at beast-v0.5, unchanged (LN367).

/** A lying figure's length in the units a standing rig is tall: the 2D stand-in's length over its height (client/art.tsx `fallen`). */
const FALLEN_LENGTH = 2.3;

const FALLEN_LOOK: Record<string, { coat: number; legs: number; hair: number | null; helmet: number | null }> = {
  dclass: { coat: 0x8fae94, legs: 0x8fae94, hair: grape, helmet: null },
  scientist: { coat: white, legs: slate, hair: 0x6f7f86, helmet: null },
  soldier: { coat: slate, legs: navy, hair: null, helmet: steel },
};

export function makeFallen(key: string): { root: THREE.Group; animate: Motion } {
  const look = FALLEN_LOOK[key.replace(/^fallen\//, '')] ?? FALLEN_LOOK['dclass']!;
  const root = new THREE.Group(), rig = new THREE.Group();
  root.name = key;
  root.add(rig);
  const { material } = gloss();
  const body = new Piece();
  rig.add(body);
  const skin = 0xffc699;
  // Lying along x on the floor (y up), the body's front up: head at the left, feet at the right, its width in depth.
  body.box(look.coat, 0, 9, 0, 44, 16, 34);
  if (look.coat === white) body.box(white, 28, 7, 0, 18, 12, 36);
  for (const side of sides) {
    body.box(look.legs, 44, 7, side * 8, 42, 12, 13);
    body.box(ink, 68, 11, side * 8, 7, 16, 14);
  }
  // One arm flung out over the head, the other along the side.
  body.box(look.coat, -18, 8, 20, 30, 10, 10, -.5);
  body.ball(skin, -32, 2, 26, 5);
  body.box(look.coat, 12, 6, -21, 34, 10, 10);
  body.ball(skin, 31, 6, -22, 5);
  body.ball(skin, -32, 12, 0, 12, 12, 12);
  if (look.hair !== null) body.ball(look.hair, -40, 14, 0, 7, 10, 12);
  if (look.helmet !== null) body.ball(look.helmet, -52, 8, 6, 12, 8, 12);
  // Out cold: a cross for each eye, on the face turned up.
  for (const side of sides) for (const tilt of [.8, -.8]) body.box(ink, -30, 24, side * 5, 7, 1.6, 1.6, tilt);
  body.finish(material);
  // Seen a little from above, so the face and the front read on the floor.
  body.rotation.x = .42;
  const bounds = new THREE.Box3().setFromObject(body, true);
  rig.scale.setScalar(FALLEN_LENGTH / (bounds.max.x - bounds.min.x));
  const center = bounds.getCenter(new THREE.Vector3());
  rig.position.set(-center.x * rig.scale.x, -.5 - bounds.min.y * rig.scale.y, -center.z * rig.scale.z);
  const animate: Motion = () => {};
  return { root, animate };
}

// ---- SCP-3125 (G2, the unit "look", 2026-12-17) ------------------------------------------------------------------------
//
// The last boss at the front gate (story 7.3; LN196, LN197), as the packet draws it ("The last boss and the ending"): the
// one thing with no ink line and no colour of its own, a soft pale oval like a thumbprint on glass, with no arm, finger,
// limb, eye, face or joint. Built here in code as a stand-in until the 3D redo (LN193, LN200): three shells of pale cream,
// each fainter and wider than the one inside it, lit by nothing (the floodlights do not light it) and writing no depth,
// so what stands behind it shows through. It breathes slowly; struck, it shrinks a little (the more who look, the smaller
// it is); its move spreads it wide and pale. The client's figure key is `SMUDGE` (client/art.tsx `ROLE_ART`).

/** The art key SCP-3125 stands as, on the 2D stage and here. */
export const SMUDGE = 'enemy/scp_3125';

/** The art key the Director stands as (client/art.tsx draws her in code; skin/theatre.tsx builds the Hall Monitor's rig). */
export const DIRECTOR = 'enemy/beast_director';

export function makeSmudge(key: string): { root: THREE.Group; animate: Motion } {
  const root = new THREE.Group(), rig = new THREE.Group(), body = new THREE.Group();
  root.name = key;
  root.add(rig);
  rig.add(body);
  for (const [size, opacity] of [[1, .5], [1.16, .28], [1.34, .14]] as const) {
    const shell = new THREE.SphereGeometry(1, 32, 20).scale(.34 * size, .5 * size, .18 * size);
    body.add(new THREE.Mesh(shell, new THREE.MeshBasicMaterial({ color: cream, transparent: true, opacity, depthWrite: false })));
  }
  const bounds = new THREE.Box3().setFromObject(body, true);
  rig.scale.setScalar(1 / (bounds.max.y - bounds.min.y));
  bounds.getCenter(rig.position).multiplyScalar(-rig.scale.y);
  const animate: Motion = (time, attack, hit) => {
    const breath = 1 + .025 * sin(time * 1.3);
    const shrink = 1 - .14 * hit;
    body.scale.set(breath * shrink * (1 + .3 * attack), breath * shrink, shrink);
  };
  animate(0, 0, 0);
  return { root, animate };
}
