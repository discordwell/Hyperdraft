import * as THREE from 'three';
import type { Build, Kit, Piece, Point } from './kit.ts';
import { coat, gloss, sides } from './kit.ts';

// SCP-1471 (2026-12-24), after the painter's eight pictures: a tall body of black hair in a few heavy locks that end in
// points and stand on the floor like a gown, and out of the top of it a dog's long pale skull with a grin of blunt teeth and
// two round black holes. It has ONE pose at every distance, as asked: it never breathes, blinks or walks, and its skull is
// turned to the lens, never to him; it only stands nearer (../from-far.ts). On its last step five black fingers lie over each
// of his shoulders (foe-acts.ts `lays`), before him, with the rest of it behind him. Only its blow shows it otherwise: the jaw
// drops open and both thin arms come up out of the hair.
const { cos, sin, PI, abs, max, min, sign, sqrt, hypot, exp } = Math;
// The shine on its hair is what gives it a body in a dark room, as asked: without it it is a cut-out.
const hair = coat(0x15131a, 0, 0), deep = coat(0x0a090d, 0, 0), bone = coat(0xecd9bd, 0, .1), tooth = coat(0xe6d2b4, 0, .06), hollow = coat(0x050507, 0, 0);
/** How smooth its hair is, where the cast's coat is .49. */
const SHINE = .3;

/** A point of a lock, and how wide the lock is there, to either side. */
type Along = readonly [x: number, y: number, z: number, wide: number];

/** The kit's gloss, smoother. */
function shining(): ReturnType<typeof gloss> {
  const lit = gloss(), base = lit.material.onBeforeCompile;
  lit.material.userData['rough'] = SHINE;
  lit.material.onBeforeCompile = (shader, renderer) => {
    base.call(lit.material, shader, renderer);
    // The red lamp that goes before the Beast (cinema/scene.tsx) stays off it: right behind him its hair was red in it.
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('NUM_POINT_LIGHTS > 0', 'NUM_POINT_LIGHTS < 0'));
    // A long warm streak down each lock on the side of the room's lamp, and a cold one along its other edge.
    shader.fragmentShader = shader.fragmentShader.replace('float roughnessFactor = 0.49 - polish.x * 0.45;', `float roughnessFactor = ${SHINE};`)
      .replace('outgoingLight *= diffuse;', `outgoingLight += vec3(.62, .55, .5) * pow(saturate(dot(normal, vec3(-.5, .2, .843))), 40.) * (.3 + 1.5 * max(normal.y, 0.));
        outgoingLight += vec3(.2, .5, .62) * smoothstep(.1, .75, normal.x) * pow(1. - saturate(dot(normal, geometryViewDir)), 1.8);
        outgoingLight *= diffuse;`);
  };
  return lit;
}

/** One heavy lock along `path`, `thick` times as deep as it is wide: a point where it is 0 wide. */
function lock(piece: Piece, color: number, path: readonly Along[], thick = .8, round = 14): void {
  const way = new THREE.CatmullRomCurve3(path.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'centripetal');
  const wide = new THREE.CatmullRomCurve3(path.map(([, , , w], i) => new THREE.Vector3(i, w, 0)));
  const steps = (path.length - 1) * 5, at: number[] = [], index: number[] = [];
  const p = new THREE.Vector3(), t = new THREE.Vector3(), across = new THREE.Vector3(), out = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, w = i === 0 || i === steps ? path[i === 0 ? 0 : path.length - 1]![3] : max(0, wide.getPoint(u).y);
    way.getPoint(u, p);
    way.getTangent(u, t);
    across.crossVectors(t, out.set(p.x * .5, 0, abs(p.z) + 6)).normalize();
    out.crossVectors(across, t).normalize();
    for (let k = 0; k <= round; k++) {
      const a = k / round * 2 * PI, [c, s] = [cos(a) * w, sin(a) * w * thick];
      at.push(p.x + across.x * c + out.x * s, p.y + across.y * c + out.y * s, p.z + across.z * c + out.z * s);
      if (i < steps && k < round) { const j = i * (round + 1) + k; index.push(j, j + round + 1, j + 1, j + 1, j + round + 1, j + round + 2); }
    }
  }
  const made = new THREE.BufferGeometry();
  made.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  made.setIndex(index);
  smooth(made, round + 1);
  piece.shape(color, made, 0, 0, 0);
}

/** Normals of a tube whose rings close on themselves, `ring` points each: no seam where they do. */
function smooth(made: THREE.BufferGeometry, ring: number): void {
  made.computeVertexNormals();
  const n = made.getAttribute('normal'), a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let i = 0; i < n.count; i += ring) {
    a.fromBufferAttribute(n, i).add(b.fromBufferAttribute(n, i + ring - 1)).normalize();
    n.setXYZ(i, a.x, a.y, a.z);
    n.setXYZ(i + ring - 1, a.x, a.y, a.z);
  }
}

/** Through `points` [at, value], evenly bent. */
function through(points: readonly (readonly [number, number])[], x: number): number {
  const i = max(0, min(points.length - 2, points.findIndex(([at]) => at > x) - 1)), last = x >= points.at(-1)![0] ? points.length - 2 : i;
  const [p, q] = [points[last]!, points[last + 1]!], before = points[last - 1] ?? p, after = points[last + 2] ?? q, t = max(0, min(1, (x - p[0]) / (q[0] - p[0])));
  const [m, n] = [(q[1] - before[1]) / (q[0] - before[0]) * (q[0] - p[0]), (after[1] - p[1]) / (after[0] - p[0]) * (q[0] - p[0])];
  return p[1] * (2 * t ** 3 - 3 * t ** 2 + 1) + m * (t ** 3 - 2 * t ** 2 + t) + q[1] * (3 * t ** 2 - 2 * t ** 3) + n * (t ** 3 - t ** 2);
}

/** The skull, its snout toward +z: how far it is to a side, up and down, from the back of it to its nose. */
const BACK = -9.5, NOSE = 26;
const WIDE = [[-9, 8.8], [-3, 11], [3, 11.2], [8, 9.6], [13, 7], [19, 6.2], [25, 5.8]] as const;
const TOP = [[-9, 8], [-3, 10], [3, 9.6], [8, 7], [13, 4], [19, 2.8], [25, 2.2]] as const;
const UNDER = [[-9, -4], [-3, -5], [3, -5.2], [8, -5.2], [13, -5], [19, -4.8], [25, -4.8]] as const;
/** How far its snout goes to its right on the way to the nose, so that all of it is seen past the eyes from the front. */
const aside = (z: number): number => -.0165 * max(0, z - 4) ** 2;
/** A hole for an eye, and the cheek under it. */
const EYE = { x: 5.9, y: 4, z: 8.6, r: 3.7 }, CHEEK = { x: 11, y: -1.6, z: 3.4 };

function cranium(piece: Piece): void {
  const long = 40, round = 44, at: number[] = [], index: number[] = [], half = (NOSE - BACK) / 2;
  for (let i = 0; i <= long; i++) {
    const c = -cos(PI * i / long), z = BACK + half + half * c, shut = (1 - abs(c) ** (c < 0 ? 2.2 : 3.4)) ** (1 / 2.1);
    const w = through(WIDE, z) * shut, [top, under] = [through(TOP, z), through(UNDER, z)], mid = -1.2 - .02 * z;
    for (let k = 0; k <= round; k++) {
      const a = k / round * 2 * PI, [ca, sa] = [cos(a), sin(a)];
      let [x, y, deep] = [w * sign(ca) * abs(ca) ** .92, mid + (sa > 0 ? top - mid : mid - under) * shut * sa, z];
      // What stands up out of it: a ring of brow round each eye, the cheeks, and the ridge down to the nose.
      const l = hypot(x, y + 1, (z - 2) * .5) || 1;
      let more = .9 * exp(-((x / 1.5) ** 2)) * exp(-(((z - 10) / 5) ** 2)) * max(0, sa);
      const d = hypot(abs(x) - EYE.x, y - EYE.y, (z - EYE.z) * .9);
      more += 2 * exp(-(((d - EYE.r - .9) / 1.5) ** 2)) - 1.6 * exp(-((d / 2.6) ** 2));
      more += 2.8 * exp(-((hypot(abs(x) - CHEEK.x, y - CHEEK.y, z - CHEEK.z) / 4.4) ** 2));
      x += more * x / l;
      y += more * (y + 1) / l;
      deep += more * (z - 2) * .5 / l;
      at.push(x + aside(z), y, deep);
      if (i < long && k < round) { const j = i * (round + 1) + k; index.push(j, j + 1, j + round + 1, j + 1, j + round + 2, j + round + 1); }
    }
  }
  const made = new THREE.BufferGeometry();
  made.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  made.setIndex(index);
  smooth(made, round + 1);
  piece.shape(bone, made, 0, 0, 0);
}

/** A blunt tooth, `w` by `h` by `d`, turned `turn` round. */
function blunt(piece: Piece, [x, y, z]: Point, w: number, h: number, d: number, turn: number): void {
  const made = new THREE.SphereGeometry(1, 12, 8), at = made.getAttribute('position');
  const square = (v: number) => sign(v) * abs(v) ** .5;
  for (let i = 0; i < at.count; i++) at.setXYZ(i, square(at.getX(i)) * w / 2, square(at.getY(i)) * h / 2, square(at.getZ(i)) * d / 2);
  made.computeVertexNormals();
  piece.shape(tooth, made.rotateY(turn), x, y, z);
}

/** `many` places a row of teeth stands in, evenly from the back of one cheek round the nose to the other, `inset` in from the skull's side: across, forward, and how far it is turned. */
function gum(many: number, inset: number): readonly (readonly [x: number, z: number, turn: number])[] {
  const line: [number, number][] = [], ends = NOSE - 4.6;
  for (let k = -60; k <= 60; k++) {
    const far = abs(k) / 60, round = min(1, far / .25) * PI / 2, z = far > .25 ? ends - (far - .25) / .75 * (ends - 3) : ends + 2.8 * cos(round) ** .9;
    line.push([sign(k) * sin(round) * (through(WIDE, min(ends, z)) - inset) + aside(z), z - inset * .5]);
  }
  const way = line.map((p, i) => i === 0 ? 0 : hypot(p[0] - line[i - 1]![0], p[1] - line[i - 1]![1]));
  for (let i = 1; i < way.length; i++) way[i]! += way[i - 1]!;
  return Array.from({ length: many }, (_x, k) => {
    const at = (k + .5) / many * way.at(-1)!, i = max(1, way.findIndex((w) => w >= at)), [a, b] = [line[i - 1]!, line[i]!], t = (at - way[i - 1]!) / (way[i]! - way[i - 1]!);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(a[1] - b[1], b[0] - a[0])] as const;
  });
}

/** A hand of five long black fingers that end in points, from its wrist at the joint's own place; `spread` for one thrown up, else they hang over what they lie on. */
function claw(at: Piece, side: number, spread: boolean): void {
  if (spread) at.ball(hair, 0, 4, 0, 4, 4.4, 2.4);
  else at.ball(hair, 0, .4, -.6, 5, 3.2, 3.6);
  for (let k = 0; k < 5; k++) {
    const i = k - 2;
    if (spread) {
      const a = i * .5 - side * .1, long = 14.5 - .8 * abs(i), [dx, dy] = [sin(a), cos(a)], up = (r: number, z: number, w: number): Along => [dx * r, 3.6 + dy * r, z, w];
      lock(at, hair, [up(1, 0, 1.5), up(4.4, .6, 1.45), up(long * .66, 1.2, 1), up(long, 1, 0)], .9, 9);
    } else {
      const x = i * 1.7, long = 12.4 - 1.1 * abs(i);
      lock(at, hair, [[x * .8, 1.4, -.6, 1.2], [x * 1.1, 1, 2, 1.6], [x * 1.3, -long * .42, 3.2, 1.45], [x * 1.36, -long * .8, 2.4, .9], [x * 1.3, -long, 1.4, 0]], .9, 9);
    }
  }
}

/** How far its hands lie before the rest of it, in hundredths of its height: he stands between the two. */
const BEFORE_HIM = 78;
/** Where they lie, from the floor under it: his shoulders, for it as tall as a desk has room for behind him, and a phone (../from-far.ts). */
const SHOULDERS = { lays: [{ x: -54, y: 42 }, { x: -17, y: 42 }], lays_by: [{ x: -63, y: 51 }, { x: -18, y: 51 }] } as const;

/** The gown: what stands on the floor, the back ones first. */
const GOWN: readonly (readonly Along[])[] = [
  [[-4, 76, -4, 3], [-9, 56, -4, 3.6], [-12.4, 34, -3, 3.4], [-16.4, 14, -2, 3], [-19.4, 3.4, -1, 2.4], [-20.4, 1, -.6, 1.6], [-20.6, 0, -.6, 0]],
  [[8, 80, -4, 3.4], [11, 58, -4, 4], [12.4, 38, -3, 3.8], [14.6, 18, -2, 4], [18, 4, -1, 3.6], [19.2, 1, 0, 2.6], [19.4, 0, 0, 0]],
  [[7, 78, 0, 3.6], [8.6, 56, 1, 4.4], [9.6, 34, 2, 4.4], [12.4, 14, 4, 4.4], [14.6, 4, 5, 4.4], [15.6, 1.1, 5.6, 3.4], [15.8, 0, 5.6, 0]],
  [[-5, 74, 2, 3], [-8.4, 54, 3, 4.2], [-9.4, 34, 4, 4.4], [-12.4, 14, 5, 3.6], [-14.6, 4, 6.4, 3.8], [-15.6, 1.1, 7, 3], [-15.8, 0, 7, 0]],
  [[-4.6, 57, 4, 0], [-4.8, 50, 5, 2.6], [-5.6, 34, 6, 3.6], [-6.6, 16, 7, 4], [-8.2, 4, 9, 5], [-9, 1.1, 9.8, 4], [-9.2, 0, 9.8, 0]],
  [[2.4, 78, 2, 4.6], [1.6, 56, 4.4, 5.4], [2.4, 36, 5.4, 6.4], [3.6, 16, 6.6, 7], [4.8, 4.4, 8.6, 8.2], [5.4, 1.2, 9.4, 7], [5.6, 0, 9.4, 0]],
];
/** What hangs down its sides and ends in points: [side, lock]. */
const HANGS: readonly (readonly [-1 | 1, readonly Along[]])[] = [
  [-1, [[-4, 68, 3, 1.4], [-8.6, 62, 4, 3], [-12.6, 53, 4.4, 2.7], [-14.8, 47, 4, 1.3], [-15.8, 42.4, 3.6, 0]]],
  [-1, [[-7, 54, 1, 2], [-11.4, 44, 2, 3.2], [-14, 35, 2, 1.9], [-15.8, 28.6, 1.6, 0]]],
  [1, [[8.6, 80, 1, 2.6], [11.4, 66, 2, 3.4], [14, 55, 2, 2.6], [15.8, 49, 1.6, 1.3], [16.4, 44.4, 1.2, 0]]],
  [1, [[7, 60, 3, 2.4], [10, 46, 3.6, 3.5], [13, 36, 3, 2.1], [15, 29.6, 2.6, 0]]],
];
/** The hood round its skull, and the one lock over the crown. */
const CROWN: readonly (readonly Along[])[] = [
  [[11, 92.6, 0, 0], [8, 96.8, .4, 2.4], [2, 99, .6, 3.5], [-4, 96, 1, 3.6], [-8, 90.6, 1, 3], [-9.2, 85, 0, 2.6], [-8, 79, -1, 2], [-6, 72, 0, 1]],
  [[0, 96, -3, 2], [6.4, 96.4, -2.6, 2.8], [11.4, 92, -2, 3.2], [13, 86, -2, 3.2], [11.6, 80, -2, 3], [9.6, 72, -2, 3]],
];

const behind: Build = (kit: Kit) => {
  kit.turn(0);
  const lit = shining(), own: Piece[] = [], part = (parent: THREE.Group, ...at: number[]) => { const p = kit.joint(parent, ...at); own.push(p); return p; };
  const all = part(kit.body);
  lock(all, deep, [[2, 88, -3, 6], [.6, 68, -2, 8.6], [0, 44, -1, 9.6], [0, 18, 0, 12.6], [0, 2.4, 1, 15], [0, .6, 1, 0]], .5);
  all.ball(hair, 2.4, 87.6, -4.6, 10.8, 10.6, 8.6);
  for (const path of GOWN) lock(all, hair, path);
  for (const path of CROWN) lock(all, hair, path, .9);
  const locks = HANGS.map(([side, path]) => {
    const [x, y] = path[0]!, hung = part(all, x, y);
    lock(hung, hair, path.map(([a, b, c, w]) => [a - x, b - y, c, w] as const));
    return { hung, side };
  });

  const neck = kit.joint(all, 1.6, 86.4, 5);
  // Down toward the lens and a little to its left; `skull` is what a blow on it tilts.
  neck.rotation.set(.62, -.3, .02, 'YXZ');
  neck.scale.setScalar(1.08);
  const skull = kit.joint(neck);
  cranium(skull);
  // The two holes take no light at all, nor does what one sees down its open mouth.
  const black = new THREE.MeshBasicMaterial({ color: hollow });
  const holes = kit.joint(skull);
  for (const side of sides) holes.shape(hollow, new THREE.SphereGeometry(1, 28, 14).scale(EYE.r, EYE.r, 1.5).rotateX(-.45).rotateY(side * .5), side * EYE.x, EYE.y, EYE.z + .5);
  holes.finish(black);
  skull.ball(hollow, aside(NOSE), .2, NOSE - 1.2, 3.7, 2.2, 1.9);
  skull.ball(hollow, aside(12), -6.4, 9, 5, 2.6, 9);
  for (const [x, z, turn] of gum(18, .7)) blunt(skull, [x, -5.5, z], 2.9, 3.8, 1.8, turn);
  const hinge = kit.joint(skull, 0, -5.6, 1);
  hinge.cord(bone, 1.9, [-8.4, 2, -3], ...gum(14, 1.1).map(([x, z]): Point => [x, -3.1, z - 1]), [8.4, 2, -3]);
  const throat = kit.joint(skull, 0, -5.6, 1);
  throat.shape(hollow, new THREE.SphereGeometry(1, 20, 12).scale(6.4, 10, 9).rotateX(.4), -1.4, -8.6, 6);
  throat.finish(black);
  for (const [x, z, turn] of gum(16, 1.7)) blunt(hinge, [x, -.9, z - 1], 2.8, 2.8, 1.5, turn);

  for (const [k, side] of sides.entries()) {
    const lies = part(all, 0, 0, BEFORE_HIM);
    claw(lies, side, false);
    lock(lies, hair, [[0, 0, 0, 2.4], [-side * .8, .6, -4, 2.2], [-side * 2, -1.4, -9, 1.8]], .8, 10);
    // The blow: both arms out of its hair and up over its head, as thin as they are long.
    const arm = part(all, side * 7, 62, 1);
    lock(arm, hair, [[0, 0, 0, 3.2], [side * 10, 6, 2, 2.8], [side * 17, 18, 4, 2.3], [side * 20.4, 33, 5, 1.9]], .95, 10);
    arm.ball(hair, side * 20.5, 33.6, 5, 2.9, 1.5, 2.7);
    claw(part(arm, side * 20.8, 34, 5), side, true);
    kit.move((time, attack) => {
      const by = kit.stands('lays_by', time), on = max(kit.stands('lays', time), by), { x, y } = SHOULDERS[by > 0 ? 'lays_by' : 'lays'][k]!;
      lies.visible = on > 0 && attack <= 0;
      lies.scale.setScalar(max(.001, on));
      lies.position.set(on > 0 ? x : 0, y + 9 * (1 - on), BEFORE_HIM);
      arm.visible = attack > 0;
      arm.scale.setScalar(max(.001, attack));
      arm.rotation.z = side * (-.2 - .7 * (1 - attack));
    });
  }
  for (const one of own) one.finish(lit.material);
  kit.move((_time, attack, hit) => {
    // Quite still: what the kit sways, it takes back.
    all.rotation.y = -kit.body.rotation.y;
    lit.flinch.value = kit.mood.pale;
    lit.charge.value = max(0, attack);
    // The jaw drops before its hair, not into it.
    neck.position.z = 5 + 16 * attack;
    hinge.rotation.x = .98 * attack;
    throat.scale.setScalar(max(.001, attack));
    skull.rotation.set(-.24 * attack + .1 * hit, 0, .16 * hit);
    for (const { hung, side } of locks) hung.rotation.z = side * (.42 * attack + .05 * hit);
  });
};

/** By kind, the key behind `enemy/` and `beast_`. */
export const SCP_1471_FIGURE: Readonly<Record<string, Build>> = { a2_scp_1471: behind };
