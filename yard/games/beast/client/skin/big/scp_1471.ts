import * as THREE from 'three';
import type { Build, Kit, Piece } from '../kit.ts';
import { coat, gloss, sides } from '../kit.ts';
import { cloud, drawn, mixed } from '../fodder/nap.ts';
import { placeOf } from './victim.ts';
import { type Bead, Shag, blend, coats, dice, lit } from './strands.ts';

// SCP-1471 (2026-12-24, after its painting): a pillar of wet black hair two and a half metres high that lies on the floor all
// round it, with the bare skull of a dog in it. It has ONE pose at every distance, as asked: it never breathes, blinks or
// walks, and its skull is turned to the lens, never to him; it only stands nearer (../../from-far.ts). The light on it is the
// flash of the picture it is in. On its last step long wet fingers lie over each of his shoulders (../foe-acts.ts `lays`), with
// the rest of it behind him. Only its blow shows it otherwise: the jaw drops open and both arms come up out of the hair.
const { sin, cos, PI, min, max, abs, sqrt, floor, hypot, exp } = Math;
const clamp = (x: number, low = 0, high = 1): number => min(high, max(low, x));
const smooth = (from: number, to: number, x: number): number => { const k = clamp((x - from) / (to - from)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const bump = (d: number, wide: number): number => exp(-((d / wide) ** 2));
type Two = readonly [at: number, much: number];
/** Through points, evenly bent. */
function through(points: readonly Two[], x: number): number {
  const n = points.length - 1;
  let i = 0;
  while (i < n - 1 && points[i + 1]![0] < x) i++;
  const [p, q] = [points[i]!, points[i + 1]!], a = points[max(0, i - 1)]!, d = points[min(n, i + 2)]!, w = q[0] - p[0], t = clamp((x - p[0]) / w), m = (q[1] - a[1]) / (q[0] - a[0]) * w, k = (d[1] - p[1]) / (d[0] - p[0]) * w, s = t * t, c = s * t;
  return p[1] * (2 * c - 3 * s + 1) + m * (c - 2 * s + t) + q[1] * (3 * s - 2 * c) + k * (c - s);
}

// ---- its hair -----------------------------------------------------------------------------------------------------------

/** From the floor up: how far its hair is to either side, and how far to the front. */
const WIDE: readonly Two[] = [[0, 20.4], [1.2, 19.6], [4, 18], [9, 16], [18, 14.2], [35, 12.6], [50, 11.9], [66, 11.3], [78, 10.8], [86, 9.9], [92, 8.2], [96, 5.6], [98.4, 2.4], [99.4, .4]];
const DEEP: readonly Two[] = [[0, 19], [1.2, 18], [4, 16], [10, 12.6], [20, 10.6], [35, 9.8], [50, 9], [60, 8], [68, 5], [76, 3.4], [90, 2.6], [96, 1.8], [99.4, .4]];
/** Pieces of a strand, how many of those lie on the floor, how many strands there are, and in how many locks. */
const PIECES = 28, FLOOR = 9, MANY = 2700, LOCKS = 150;

/** The edge of the hair along either side of its skull, from under its cheek to the parting. */
const TEMPLE: readonly Two[] = [[60, 7.4], [68, 6.8], [74, 7.4], [79, 9], [84, 9.6], [89, 8.4], [93, 6], [96.4, 3.2], [98.6, .7], [99.4, .2]];
type Hair = { readonly shape: THREE.BufferGeometry; readonly inside: THREE.BufferGeometry };
let made: Hair | null = null;
/** Every strand from its crown to the floor, in heavy wet locks, laid once for all of a kind: nothing of it ever moves. */
function hair(): Hair {
  if (made !== null) return made;
  const rnd = dice(1471), points = PIECES + 1, many = MANY * points * 2, at = new Float32Array(many * 3), way = new Float32Array(many * 3), faces = new Float32Array(many * 3), own = new Float32Array(many * 3), index = new Uint32Array(MANY * PIECES * 6);
  const locks = Array.from({ length: LOCKS }, (_, k) => ({ turn: (k + rnd()) / LOCKS * 2 * PI, sways: rnd() * 6, bends: .3 + rnd() * .9, in_: .8 + .2 * rnd(), out: rnd(), ends: rnd() * rnd() * 5, gathers: .55 + .4 * rnd() }));
  const p = new Float64Array(points * 3);
  let n = 0, q = 0;
  for (let s = 0; s < MANY; s++) {
    // One in nine hangs by itself.
    const lock = locks[floor(rnd() * LOCKS)]!, alone = rnd() < .11, a = lock.turn + (rnd() - .5) * 2 * PI / LOCKS * (alone ? 9 : 2.6), layer = lock.in_ * (1 - .1 * rnd()), b = rnd(), c = rnd(), top = 99 - 1.6 * rnd() ** 2;
    // Some of them lie over the edges of its skull; and those before its chest come down from behind it.
    const front = cos(a) > .1 && abs(sin(a)) > .5 && abs(sin(a)) < .97 && rnd() < .55, side = Math.sign(sin(a));
    const runs = 3 + 8 * c, drifts = clamp((lock.bends - .75) * 1.3 + (alone ? 1.4 : .4) * (b - .5), -.9, .9), ground = PIECES - FLOOR;
    for (let i = 0; i < points; i++) {
      let x = 0, y = 0, z = 0;
      if (i <= ground) {
        // Closer together at the crown, where it turns over.
        const t = i / ground, u = t * (.42 + .58 * t);
        y = mix(top, 4.4 + b, u);
        const low = smooth(60, 8, y), g = alone ? .1 : lock.gathers * smooth(96, 40, y), turn = mix(a, lock.turn, g * .9), wave = (alone ? .5 : .3) * lock.bends * sin(y * .09 + lock.sways) * smooth(96, 70, y) + (alone ? .5 : .12) * sin(y * .21 + b * 9);
        x = sin(turn) * through(WIDE, y) * layer + wave + (1 - g) * (b - .5) * 1.3 * low; z = cos(turn) * through(DEEP, y) * layer + .5 * wave;
        if (front && y > 60) {
          // Along the side of its skull: out from the parting over its brow, down past the holes of its eyes, and in under its cheek.
          const k = smooth(60, 70, y), edge = through(TEMPLE, y) + .3 + 1.9 * c;
          x = mix(x, side * edge, k); z = mix(z, mix(6.4, 3.2, smooth(84, 98, y)) + .8 * b, k);
        }
      } else {
        // It runs out over the floor like a train. The floor is seen a little from above, as the painting has it: what lies nearer lies lower.
        const t = (i - ground) / FLOOR, o = ground * 3, turn = mix(a, lock.turn, .5), side_ = sin(turn) + drifts;
        x = p[o]! + side_ * runs * t ** 1.4 + .5 * sin(t * 6 + b * 9) * t;
        // No further than what the row has room for, and there it turns.
        const out = abs(x) - 15 - 2 * c; if (out > 0) x -= Math.sign(x) * (out - (3.6 - 2 * c + 1.8 * b) * (1 - exp(-out / 3)));
        y = mix(p[o + 1]!, .25 + 1.5 * b + 1.9 * (1 - cos(turn)), 1 - (1 - min(1, t * 1.5)) ** 2.2);
        z = p[o + 2]! + cos(turn) * runs * .7 * t;
      }
      p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z;
    }
    const first = n;
    for (let i = 0; i < points; i++) {
      const o = i * 3, u = max(0, i - 1) * 3, v = min(points - 1, i + 1) * 3, l = hypot(p[v]! - p[u]!, p[v + 1]! - p[u + 1]!, p[v + 2]! - p[u + 2]!) || 1, x = p[o]!, y = p[o + 1]!, z = p[o + 2]!;
      // It faces as the lock it lies in does: round the pillar, and round itself.
      const across = sin(a - lock.turn) * LOCKS * .16, w = through(WIDE, y), fx = x / w + .55 * clamp(across, -1, 1), fz = max(.05, z / w) + .7, up = i > PIECES - FLOOR ? .8 : .12, fl = hypot(fx, up, fz);
      for (const e of [-1, 1]) {
        const j = n * 3;
        at[j] = x; at[j + 1] = y; at[j + 2] = z;
        way[j] = (p[v]! - p[u]!) / l; way[j + 1] = (p[v + 1]! - p[u + 1]!) / l; way[j + 2] = (p[v + 2]! - p[u + 2]!) / l;
        faces[j] = fx / fl; faces[j + 1] = up / fl; faces[j + 2] = fz / fl;
        own[j] = e * (.6 + .8 * b) * (i === 0 || i === points - 1 ? .3 : 1); own[j + 1] = c; own[j + 2] = lock.out;
        n++;
      }
      if (i < PIECES) { const j = first + i * 2; index[q++] = j; index[q++] = j + 1; index[q++] = j + 2; index[q++] = j + 1; index[q++] = j + 3; index[q++] = j + 2; }
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setIndex(new THREE.BufferAttribute(index, 1));
  shape.setAttribute('position', new THREE.BufferAttribute(at, 3)); shape.setAttribute('way', new THREE.BufferAttribute(way, 3)); shape.setAttribute('normal', new THREE.BufferAttribute(faces, 3)); shape.setAttribute('own', new THREE.BufferAttribute(own, 3));
  // What is behind them all, so that no light comes through.
  const inside = new THREE.BufferGeometry(), round = 28, rows = 26, skin: number[] = [], faces2: number[] = [];
  for (let j = 0; j <= rows; j++) for (let k = 0; k < round; k++) { const y = 1.4 + 97.2 * (1 - (j / rows) ** .9), a = k / round * 2 * PI; skin.push(sin(a) * through(WIDE, max(4, y)) * .86, y, cos(a) * through(DEEP, y) * .72 - .6); }
  for (let j = 0; j < rows; j++) for (let k = 0; k < round; k++) { const a = j * round + k, b = j * round + (k + 1) % round; faces2.push(a, a + round, b, b, a + round, b + round); }
  inside.setIndex(faces2);
  inside.setAttribute('position', new THREE.Float32BufferAttribute(skin, 3));
  inside.computeVertexNormals();
  inside.setAttribute('color', new THREE.BufferAttribute(new Float32Array(skin.length).fill(.0016), 3));
  inside.setAttribute('coat', new THREE.BufferAttribute(coats(skin.length / 3, -.9, 0, -1), 3));
  return (made = { shape, inside });
}

/** Wet hair: black, with hard lights along it, and drops. */
function wet() {
  const uniforms = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), wide: { value: .17 }, point: { value: .1 }, flinch: { value: 0 }, charge: { value: 0 }, light: { value: 1 } };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: FALLS, fragmentShader: SHINES, lights: true, side: THREE.DoubleSide });
  material.alphaToCoverage = true;
  Object.assign(material, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
  material.onBeforeRender = (renderer, _scene, camera, _geometry, object) => {
    const eye = camera as THREE.OrthographicCamera, e = object.matrixWorld.elements, size = hypot(e[0]!, e[1]!, e[2]!) || 1;
    uniforms.point.value = eye.isOrthographicCamera ? (eye.top - eye.bottom) / eye.zoom / max(1, renderer.getCurrentViewport(VIEW).w) / size : .1;
  };
  return { material, uniforms };
}
const VIEW = new THREE.Vector4();
const FALLS = `
#include <common>
#include <lights_pars_begin>
attribute vec3 way, own;
uniform float wide, point, charge;
varying vec3 vRuns, vFaces, vOwn, vRest;
varying float vThin, vHigh;
void main() {
	mat3 toEye = mat3(modelViewMatrix);
	vRuns = normalize(toEye * way); vFaces = normalize(toEye * normal);
	vec3 across = normalize(cross(way, normalize(transpose(toEye) * vec3(0., 0., 1.))) + vec3(1e-5, 0., 0.));
	float w = wide * abs(own.x), used = max(w, point * .62);
	vThin = clamp(w / used, 0., 1.);
	vOwn = vec3(sign(own.x), own.yz); vHigh = position.y;
	// What of the room's own lamps falls on it, for all of its width at once.
	vRest = getAmbientLightIrradiance(ambientLightColor) * .01;
	#if NUM_HEMI_LIGHTS > 0
	for (int i = 0; i < NUM_HEMI_LIGHTS; i++) vRest += mix(hemisphereLights[i].groundColor, hemisphereLights[i].skyColor, .5 * dot(vFaces, hemisphereLights[i].direction) + .5) * .007;
	#endif
	#if NUM_DIR_LIGHTS > 0
	for (int i = 0; i < NUM_DIR_LIGHTS; i++) {
		vec3 L = directionalLights[i].direction;
		float h = dot(vRuns, normalize(L + vec3(0., 0., 1.))), lies = clamp(dot(vFaces, L) * .7 + .3, 0., 1.);
		// The lamp behind it is seen along its edges alone.
		vRest += directionalLights[i].color * (pow(max(0., 1. - h * h), 90.) * .022 * lies + (L.z < 0. ? pow(1. - clamp(vFaces.z, 0., 1.), 2.) * .03 : 0.));
	}
	#endif
	vec3 transformed = position + across * sign(own.x) * used;
	#include <project_vertex>
}`;
const SHINES = `
#include <common>
uniform float light, flinch;
varying vec3 vRuns, vFaces, vOwn, vRest;
varying float vThin, vHigh;
float lot(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float drift(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(lot(i), lot(i + vec2(1, 0)), f.x), mix(lot(i + vec2(0, 1)), lot(i + 1.), f.x), f.y); }
void main() {
	// The flash is over the lens: it runs in long hard streaks down each lock, broken where that bends, and stands in every drop.
	float round_ = 1. - vOwn.x * vOwn.x, h = dot(vRuns, normalize(vec3(-.05, .22, 1.9)));
	float runs = pow(max(0., 1. - h * h), 46.), faces = mix(pow(clamp(vFaces.z, 0., 1.), 5.), .55, smoothstep(6., 3.4, vHigh));
	float broken = drift(vec2(vOwn.z * 60., vHigh * .055 + vOwn.z * 9.)), fine = drift(vec2(vOwn.y * 90., vHigh * .5));
	float streak = runs * faces * smoothstep(.56, .95, broken) * (.3 + 1.1 * fine);
	float drop = step(.95, lot(vec2(floor(vHigh * 1.3 + vOwn.y * 40.), floor(vOwn.y * 700.)))) * smoothstep(.2, .05, abs(fract(vHigh * 1.3 + vOwn.y * 40.) - .5)) * smoothstep(.9, .2, abs(vOwn.x));
	vec3 lit_ = vRest * vec3(.72, .86, 1.) * (.55 + .6 * vOwn.y) + vec3(.92, .96, 1.) * (streak * 1.5 + drop * .8 + runs * faces * .035) * (.25 + .75 * round_);
	vec4 diffuseColor = vec4(vec3(1.), vThin);
	vec3 outgoingLight = mix(lit_ * light * light, vec3(1.3, 1.26, 1.15), flinch * .8);
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;

// ---- its skull ----------------------------------------------------------------------------------------------------------

/** Its skull from the front, from its chin (below 0) up: half its width, how far ahead its face is there, and how deep it is behind that. */
const FACE_WIDE: readonly Two[] = [[-10.6, 2.6], [-9.6, 3.9], [-8.4, 4.4], [-6.6, 4.9], [-4.6, 5.2], [-2.6, 5.3], [-.4, 5.6], [1.6, 6.6], [3.4, 7.9], [5.4, 8.5], [7.6, 8.1], [9, 7.5], [10.8, 6.4], [12.6, 4.6], [14, 2.4], [14.7, .3]];
const FACE_AHEAD: readonly Two[] = [[-10.6, 12.4], [-9.6, 13.8], [-7, 14], [-4.6, 13.2], [-1.6, 11], [1.6, 8.6], [5.4, 6.8], [8.6, 6], [11, 4.4], [13, 1.8], [14.7, -1.4]];
const SOCKET = { x: 5.35, y: 5.3, wide: 2.05, high: 2.55 } as const, NOSTRIL = { x: 1.35, y: -5.6, wide: 1.05, high: 2.25 } as const;
const BONE = lit(0xf3efe6), STAIN = lit(0x9a8468), DARK = lit(0x1c120b), WHITE = [1, 1, 1] as const;
/** A crack in it: its places from one end to the other. */
const CRACKS: readonly (readonly (readonly [number, number])[])[] = [
  [[0, 14.4], [.1, 11], [-.05, 7], [.12, 3], [0, -1], [.05, -3.6]], [[.1, 10.8], [1.6, 11.6], [2.8, 11.2], [4, 11.9]], [[0, 8.8], [-1.4, 9.8], [-2.4, 9.4], [-3.8, 10.4]], [[2.8, 11.2], [3.2, 9.9], [4.2, 9.4]], [[-2.4, 9.4], [-2.8, 8.2], [-3.9, 7.7]],
  [[2.6, 5], [2, 3.2], [2.3, 1.4], [1.7, -.6]], [[-2.9, 4.4], [-2.3, 2.6], [-2.6, .8], [-2, -1.4]], [[3.4, 8], [2.2, 8.6], [1.4, 8.2]], [[-3.6, 7.8], [-2.6, 8.4], [-1.2, 8]], [[4.4, 1.6], [4.2, -.6], [4.6, -2.4]], [[-4.6, 1.4], [-4.1, -.4], [-4.4, -3]], [[2.6, -8], [2.9, -5.4], [2.5, -3]], [[-2.7, -8], [-2.9, -5.6], [-2.6, -3.2]],
];
const eyeAt = (x: number, y: number): number => hypot((abs(x) - SOCKET.x) / SOCKET.wide, (y - SOCKET.y) / SOCKET.high);
const noseAt = (x: number, y: number): number => { const v = y - NOSTRIL.y; return hypot((abs(x) - NOSTRIL.x + .16 * v) / (NOSTRIL.wide * (1 - .1 * v)), v / NOSTRIL.high); };
/** What is painted on it, seen from before: old bone, brown in its hollows, cracked. */
let painted: THREE.DataTexture | null = null;
const W = 176, H = 256, ACROSS = 18, UP = 26.4, FOOT = -11;
const boneMap = (): THREE.DataTexture => (painted ??= drawn(W, H, (u, v) => {
  const x = (u - .5) * ACROSS, y = FOOT + v * UP, e = eyeAt(x, y), n = noseAt(x, y), old = cloud(x * .7 + 9, y * .5), pore = cloud(x * 5.1, y * 5.1), worn = clamp(.75 * bump(e - 1.08, .16) + .8 * bump(n - 1.04, .2) + .75 * smooth(-8.4, -10.6, y) + .5 * smooth(.6, .85, old) + .55 * smooth(.8, .93, pore) + .35 * smooth(6, 8.4, abs(x)) + .3 * smooth(1.6, 0, abs(y - 1) + abs(abs(x) - 4)));
  return [...mixed(mixed(mixed([.90, .89, .86], [1, .99, .965], cloud(x * .33, y * .33 + 4)), [.52, .45, .36], .55 * worn), [.004, .003, .003], max(smooth(1.10, .92, e), smooth(1.06, .86, n))), 1];
}, (pen) => { const at = ([x, y]: readonly [number, number]): readonly [number, number] => [(x / ACROSS + .5) * W, (y - FOOT) / UP * H]; for (const [k, line] of CRACKS.entries()) pen.line([.34, .23, .14], k === 0 ? 1.5 : 1.05, line.map(at), 1); }));
/** The coat of its bones: the flash is on them from before, and the lamp behind it only on their edge. */
function flashed() {
  const own = gloss(), base = own.material.onBeforeCompile;
  own.material.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); if (directLight.direction.z < 0.) directLight.color *= .12;'))
      .replace('#include <opaque_fragment>', 'outgoingLight = outgoingLight * .22 + diffuse * diffuseColor.rgb * vec3(1.12, 1.14, 1.15) * pow(saturate(dot(normal, normalize(vec3(-.12, .30, 1.)))), 2.1);\n#include <opaque_fragment>');
  };
  own.material.customProgramCacheKey = () => 'flashed';
  return own;
}
let bones: { readonly upper: THREE.BufferGeometry; readonly lower: THREE.BufferGeometry } | null = null;
/** A row of sections one over the other, each open behind: a face as it is seen from before. */
function relief(from: number, to: number, rows: number, round: number, wide: readonly Two[], ahead: readonly Two[], deep: (y: number) => number, shaped: (x: number, y: number) => number, tint: (x: number, y: number, out: number) => readonly [number, number, number], square = .8): THREE.BufferGeometry {
  const at: number[] = [], tints: number[] = [], index: number[] = [];
  for (let j = 0; j <= rows; j++) {
    const y = mix(from, to, j / rows), w = through(wide, y), z = through(ahead, y), d = deep(y);
    for (let i = 0; i <= round; i++) {
      // Closer together where it is seen.
      const a = (i / round - .5) * 1.28 * PI, x = Math.sign(sin(a)) * abs(sin(a)) ** .92 * w, front = cos(a), out = shaped(x, y);
      at.push(x + (abs(a) > PI / 2 ? 0 : Math.sign(x) * max(0, out) * .3 * abs(sin(a))), y, z - d * (1 - Math.sign(front) * abs(front) ** square) + out * max(.25, front));
      tints.push(...tint(x, y, out));
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < round; i++) { const a = j * (round + 1) + i, b = a + 1, c = a + round + 1, d = c + 1; index.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(at.flatMap((_, i) => (i % 3 === 0 ? [at[i]! / ACROSS + .5, (at[i + 1]! - FOOT) / UP] : [])), 2));
  g.setAttribute('coat', new THREE.BufferAttribute(coats(at.length / 3, -.2, .04, -.75), 3));
  g.computeVertexNormals();
  return g;
}
const speck = (x: number, y: number): number => .5 + .25 * sin(x * 7.1 + 3 * sin(y * 2.3)) + .25 * sin(y * 6.3 + 2.6 * sin(x * 3.7));
function skull(): NonNullable<typeof bones> {
  if (bones !== null) return bones;
  const upper = relief(-10.6, 14.7, 118, 84, FACE_WIDE, FACE_AHEAD, (y) => through([[-10.6, 5], [-4, 7], [2, 9], [8, 11], [14.7, 5]], y), (x, y) => {
    const w = abs(x), e = eyeAt(x, y), n = noseAt(x, y);
    // The hollows of its eyes with a rim round each, the arch of its cheek under them, the two holes of its nose, and where its long teeth are rooted.
    return -4.6 * smooth(1.04, .72, e) + .85 * bump(e - 1.24, .2) * (y > SOCKET.y ? 1.25 : 1) - 3.2 * smooth(1.03, .68, n) + .3 * bump(n - 1.18, .16) + .7 * bump(hypot((w - 6.4) / 1.3, (y - 1.9) / 1), 1) - .9 * bump(hypot((w - 4) / 1, (y - 1) / 2.6), 1)
      + .65 * bump(w - 4, .7) * smooth(-2, -8, y) - .35 * bump(w - 2.5, .5) * smooth(-6.6, -9.4, y) + .35 * bump(w, .9) * smooth(-3, 2, y) - .1 * speck(x * .7, y * .7);
  }, () => WHITE);
  const lower = relief(-5.2, .4, 26, 40, [[-5.2, .3], [-4.9, 1.1], [-4.1, 1.8], [-2.6, 2.5], [.4, 3.2]], [[-5.2, 9.4], [-4.2, 11], [-2, 11.8], [.4, 11.6]], () => 7, (x, y) => -.5 * bump(x, .3) - 2.6 * smooth(-2.7 + .22 * x * x, -1.2 + .22 * x * x, y) + .2 * sin(x * 5) * smooth(-2, 0, y), (x, y) => blend(blend(BONE, STAIN, .3 + .3 * speck(x, y)), DARK, smooth(-3.1 + .22 * x * x, -1.7 + .22 * x * x, y)));
  return (bones = { upper, lower });
}
/** A tooth from its root down (or up), round and pointed. */
function tooth(piece: Piece, x: number, y: number, z: number, long: number, thick: number, leans: number, back = 0): void {
  const down = long > 0 ? -1 : 1, l = abs(long), curve = new THREE.CatmullRomCurve3([[0, -down * .7, -.2], [leans * .1, down * l * .3, .25], [leans * .5, down * l * .7, .1 - back * .4], [leans, down * l, -.2 - back]].map(([a, b, c]) => new THREE.Vector3(a, b, c))), rings = 12, round = 10, g = new THREE.TubeGeometry(curve, rings, 1, round), at = g.getAttribute('position'), mid = new THREE.Vector3(), q = new THREE.Vector3(), tints = new Float32Array(at.count * 3);
  for (let i = 0; i <= rings; i++) { const t = i / rings; curve.getPointAt(t, mid); for (let k = 0; k <= round; k++) { const j = i * (round + 1) + k; q.fromBufferAttribute(at, j).sub(mid).multiplyScalar(thick * sqrt(max(.003, 1 - t ** 2.2)) * (.86 + .3 * sin(t * PI))).add(mid); at.setXYZ(j, q.x, q.y, q.z); tints.set(blend(blend(STAIN, BONE, .4), lit(0xf4ecd8), smooth(.02, .34, t)), j * 3); } }
  g.computeVertexNormals();
  g.setAttribute('color', new THREE.BufferAttribute(tints, 3));
  piece.shape(ENAMEL, g, x, y, z);
}
const ENAMEL = coat(0xfffffc, .25, .05, -.7), VOID = 0x020202;

// ---- its hands ----------------------------------------------------------------------------------------------------------

/** How far its hands lie before the rest of it, in hundredths of its height: he stands between the two. */
const BEFORE_HIM = 78;
/**
 * Each arm from behind him round his side to his chest, from the floor under it, for it as tall as a desk has room for behind him, and a phone (../../from-far.ts): the wrist, and
 * how far out it comes round him. Regression (judged, 2026-12-25): its hands had no arms, and were two spiders pinned to his hoodie.
 */
const ROUND_HIM = { lays: [{ x: -57, y: 41, out: -72 }, { x: -20, y: 37, out: -3 }], lays_by: [{ x: -66, y: 50, out: -82 }, { x: -22, y: 46, out: -4 }] } as const;
const SKIN = lit(0x131214), KNUCKLE = lit(0x2c292c);

// ---- the way it has come --------------------------------------------------------------------------------------------------

/** Where it stands with all its steps to go, on a stage five high, from the middle of it, and how tall it is there: for a page that is opened with it on its way. */
const FIRST = { x: 1.8, y: -.81, tall: .92 } as const;
const TRAIL = 40, ROUND = 64;
/** Wet on the floor from where it first stood to where it stands, as wide all along as it is at that place (2026-12-25, as painted: nothing on the floor showed how far it had come). */
function wetTrail(): { readonly mesh: THREE.Mesh; readonly lies: (kit: Kit, time: number) => void } {
  const many = (TRAIL + 1) * 2 + (ROUND + 1) * 2, g = new THREE.BufferGeometry(), at = new THREE.BufferAttribute(new Float32Array(many * 3), 3), uv = new THREE.BufferAttribute(new Float32Array(many * 3), 3), index: number[] = [];
  for (let i = 0; i < TRAIL; i++) { const k = i * 2; index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  // And all round its foot, where its hair runs out over the floor by a step.
  const FAN = (TRAIL + 1) * 2;
  for (let i = 0; i <= ROUND; i++) {
    const a = i / ROUND * 2 * PI, k = FAN + i * 2, far = 1 + .22 * sin(a * 3 + 1) + .14 * sin(a * 7);
    for (const e of [0, 1]) { at.setXYZ(k + e, sin(a) * (e === 0 ? 10 : 35 * far), 1.6 + cos(a) * (e === 0 ? 2 : 6.4 * far), -20); uv.setXYZ(k + e, e === 0 ? .1 : 1.05, a * 22, e * 1.6); }
    if (i < ROUND) index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  }
  g.setIndex(index); g.setAttribute('position', at); g.setAttribute('lies', uv);
  const material = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec3 lies; varying vec3 vAt; void main() { vAt = lies; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `
varying vec3 vAt;
float lot(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float drift(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(lot(i), lot(i + vec2(1, 0)), f.x), mix(lot(i + vec2(0, 1)), lot(i + 1.), f.x), f.y); }
void main() {
	// Drawn out along its way by the hair that has gone over it: threads of wet, broken at its edges, and the lamps of the ceiling in it.
	float across = vAt.x, lane = vAt.y, on = vAt.z, thread = drift(vec2(lane + 3., on * .5)), rough_ = drift(vec2(lane * .6, on * 2.3));
	float edge = 1. - smoothstep(.45, .95, abs(across) + .55 * (rough_ - .4) + .25 * (thread - .5));
	float shine = smoothstep(.62, .80, thread) * smoothstep(.30, .75, drift(vec2(lane * .3 + 9., on * 1.1))) * edge;
	vec3 c = mix(vec3(.006, .008, .010), vec3(.62, .74, .78), shine * .85);
	gl_FragColor = vec4(c, edge * mix(.80, .95, shine));
	#include <colorspace_fragment>
}` });
  const mesh = new THREE.Mesh(g, material), here = new THREE.Vector3();
  let first: { x: number; y: number; tall: number } | null = null;
  mesh.visible = false;
  return {
    mesh,
    lies: (kit, time) => {
      const place = placeOf(kit), tall = place?.scale.x ?? 0;
      mesh.visible = place !== null && time > 0;
      if (place === null) return;
      const foot = place.position.y - .5 * tall;
      if (first === null) first = tall < FIRST.tall * 1.3 ? { x: place.position.x, y: foot, tall } : FIRST;
            mesh.parent!.updateWorldMatrix(true, false);
      let on = 0;
      const way = (u: number): readonly [number, number, number] => { const near = 1 - max(0, 1 - u) ** 1.6, size = mix(tall, first!.tall, near); return [mix(place.position.x, first!.x, near) + .16 * size * sin(near * 7.5) * sin(near * PI), mix(foot + .012 * tall, first!.y, near), size]; };
      for (let i = 0; i <= TRAIL; i++) {
        // Closer together the further off, as all that lies on a floor is; and as wide on the floor whichever way it goes, which is seen from a little above.
        const u = i / TRAIL, [x, y, size] = way(u), [x1, y1] = way(u + .01), dx = x1 - x, dy = (y1 - y) * 2.6, l = hypot(dx, dy) || 1, wide = .15 * size;
        if (i > 0) { const [x0, y0] = way(u - 1 / TRAIL); on += hypot(x - x0, (y - y0) * 2.6) / (.24 * size); }
        for (const s of [-1, 1]) {
          here.set(x - s * dy / l * wide, y + s * dx / l * wide / 2.6, place.position.z); mesh.parent!.worldToLocal(here);
          at.setXYZ(i * 2 + (s + 1) / 2, here.x, here.y, -24 - i * .05); uv.setXYZ(i * 2 + (s + 1) / 2, s, s * 5, on);
        }
      }
      at.needsUpdate = uv.needsUpdate = true;
    },
  };
}

const behind: Build = (kit: Kit) => {
  kit.turn(0);
  const all = kit.joint(kit.body), { shape, inside } = hair(), own = wet(), dark = gloss();
  const add = (mesh: THREE.Mesh, on: THREE.Object3D = all): THREE.Mesh => { mesh.frustumCulled = false; on.add(mesh); return mesh; };
  add(new THREE.Mesh(inside, dark.material));
  add(new THREE.Mesh(shape, own.material));

  const neck = kit.joint(all, 0, 81.6, 0), head = kit.joint(neck), { upper, lower } = skull();
  neck.scale.setScalar(1.06);
  const bone = flashed(), plain = flashed(), black = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true });
  bone.material.map = boneMap();
  add(new THREE.Mesh(upper, bone.material), head);
  // The two holes take no light at all, nor does what one sees down its open mouth.
  const holes = kit.joint(head);
  for (const side of sides) holes.shape(VOID, new THREE.SphereGeometry(1, 22, 12).scale(SOCKET.wide * .86, SOCKET.high * .86, 1), side * SOCKET.x, SOCKET.y, 2.6);
  for (const side of sides) tooth(head, side * 3.75, -9.6, 12.7, 5.6, .86, -side * .5, .9);
  for (let k = 0; k < 6; k++) { const x = (k - 2.5) * .98; tooth(head, x, -10, 13 - .1 * x * x, 2 + .3 * (k % 2) - .16 * abs(k - 2.5), .52, 0, .1); }
  for (const side of sides) for (let k = 0; k < 4; k++) tooth(head, side * (4.5 + .12 * k), -8.8 + k * .5, 10.6 - k * 2, 1.7, .6, 0);
  const hinge = kit.joint(head, 0, -12, 0);
  add(new THREE.Mesh(lower, plain.material), hinge);
  for (let k = 0; k < 6; k++) { const x = (k - 2.5) * .72; tooth(hinge, x, .3, 11.3 - .1 * x * x, -1.5 - .2 * (k % 2), .42, 0, -.1); }
  for (const side of sides) tooth(hinge, side * 2.35, .2, 10.8, -2.4, .55, side * .2, -.3);
  const throat = kit.joint(head, 0, -11, 5);
  throat.ball(VOID, 0, 0, 0, 3.4, 5, 5);
  for (const one of [holes, throat]) one.finish(black);
  for (const one of [head, hinge]) one.finish(plain.material);

  // Its arms and its hands: long and thin, black and wet as its hair, which hangs from them.
  const flesh = new Shag(), skin = (s: number): readonly [number, number, number] => blend(SKIN, KNUCKLE, .6 * max(0, sin(s * 6 * PI)) ** 6), drips = { long: () => 9, tint: () => [.006, .006, .008] as const, dense: 1, tuft: 1.5, gathers: .85, comb: .5, wide: .15 };
  const still: readonly Bead[] = [[0, 0, 0, 2, 2], [0, 20, 0, 1.6, 1.6], [0, 40, 0, 1.4, 1.4]], finger: readonly Bead[] = [[0, 0, 0, .8, .8], [0, 12, 0, .5, .5]];
  const arms = sides.map(() => flesh.limb(22, 10, still, skin, { ...drips, long: (s) => (s > .2 && s < .97 ? 10 - 5 * s : 0) })), palms = sides.map(() => flesh.limb(6, 10, still, skin)), fingers = sides.map(() => Array.from({ length: 5 }, () => flesh.limb(20, 8, finger, skin)));
  flesh.finish(all, { hangs: 5, wet: .32, rim: .05, swings: 1.2, still: .4 }, '1471', .55);
  const parts = [flesh.mesh!, flesh.strands!];

  /** Lays one hand: its wrist, the way its fingers go, the way its palm looks, and how far each joint is bent. */
  const hand = (k: number, wrist: readonly [number, number, number], go: THREE.Vector3, palm: THREE.Vector3, bent: readonly [number, number, number], spread: number, size: number): void => {
    const side = S.crossVectors(go, palm), on = (f: number, p: number, w: number, r: number): Bead => [wrist[0] + (go.x * f + palm.x * p + side.x * w) * size, wrist[1] + (go.y * f + palm.y * p + side.y * w) * size, wrist[2] + (go.z * f + palm.z * p + side.z * w) * size, r * size, r * size];
    const flat = (b: Bead, r: number): Bead => [b[0], b[1], b[2], b[3], r * size];
    flesh.lay(palms[k]!, [flat(on(-1.4, 0, 0, 1.5), 1.2), flat(on(1.6, -.1, 0, 2.7), 1), flat(on(4.4, .1, 0, 2.9), .95)], [palm.x, palm.y, palm.z]);
    for (let i = 0; i < 5; i++) {
      const thumb = i === 0, w = thumb ? 1.9 : (2 - i) * 1.5 + .75, turn = (thumb ? .9 : (2.5 - i) * .24) * spread, long = [.72, .98, 1.08, 1, .82][i]!;
      let f = thumb ? .8 : 4.4, p = 0, x = w, q = 0;
      const line: Bead[] = [on(f - 1, p, x * .9, .95)];
      for (let n = 0; n < 3; n++) { q += bent[n]!; const l = [5.4, 4.2, 4.6][n]! * long, a = f + cos(q) * cos(turn) * l, b = p + sin(q) * l, c = x + cos(q) * sin(turn) * l; line.push(on((f + a) / 2, (p + b) / 2, (x + c) / 2, [.68, .56, .4][n]!), on(a, b, c, [.86, .68, .06][n]!)); f = a; p = b; x = c; }
      flesh.lay(fingers[k]![i]!, line, [palm.x, palm.y, palm.z]);
    }
  };
  const trail = wetTrail(); trail.mesh.renderOrder = -1;
  add(trail.mesh);
  const nowhere: readonly Bead[] = [[0, 50, 0, .06, .06], [0, 50.1, 0, .06, .06]];

  kit.move((time, attack, hit) => {
    // Quite still: what the kit sways, it takes back.
    all.rotation.y = -kit.body.rotation.y;
    const up = clamp(attack), pale = kit.mood.pale;
    own.uniforms.flinch.value = dark.flinch.value = bone.flinch.value = plain.flinch.value = pale;
    own.uniforms.charge.value = up;
    // The jaw drops, further than one does.
    hinge.rotation.x = .5 * up;
    hinge.position.y = -12 - 7.4 * up;
    throat.scale.set(1, .2 + 1.7 * up, 1); throat.position.y = -11 - 5 * up;
    neck.position.z = 3 * up;
    head.rotation.set(-.1 * up + .1 * hit, 0, .13 * hit);
    trail.lies(kit, time);
    // Its hands: on him as it stands right behind him, and up out of its hair for its blow.
    const by = kit.stands('lays_by', time), lies = max(kit.stands('lays', time), by), there = up > 0 || lies > 0;
    for (const one of parts) one.visible = there;
    // Put away inside its hair, where nobody who measures it finds them.
    if (!there) { if (time === 0) for (const k of [0, 1]) { flesh.lay(arms[k]!, nowhere); hand(k, [0, 50, 0], F.set(0, 1, 0), P.set(0, 0, 1), [0, 0, 0], .1, .001); } return; }
    for (const [k, side] of sides.entries()) {
      if (up > 0) {
        const u = smooth(0, 1, up), elbow: readonly [number, number, number] = [side * mix(9, 24, u), mix(40, 70, u), mix(6, 12, u)], wrist = [side * mix(9, 29, u), mix(50, 99, u), mix(8, 20, u)] as const;
        flesh.lay(arms[k]!, [[side * 6, 58, 5, 2.4, 2.4], [side * mix(8, 16, u), mix(50, 63, u), 7, 2, 2], [elbow[0], elbow[1], elbow[2], 1.9, 1.9], [mix(elbow[0], wrist[0], .5), mix(elbow[1], wrist[1], .5), mix(elbow[2], wrist[2], .5), 1.5, 1.5], [wrist[0], wrist[1], wrist[2], 1.25, 1.25]]);
        hand(k, wrist, F.set(side * .16, .9, .4).normalize(), P.set(-side * .2, -.4, .9).addScaledVector(F, .2).normalize(), [.16, .42, .5], 1.3, 1.3 * u);
      } else {
        // Out from behind his back, round his side, and flat on his chest, its fingers in the cloth.
        const { x, y, out } = ROUND_HIM[by > 0 ? 'lays_by' : 'lays'][k]!, far = 1 - lies, x1 = x + side * 16 * far, z1 = BEFORE_HIM - 3 - 26 * far;
        flesh.lay(arms[k]!, [[mix(x, out, k === 0 ? .1 : .8), y + 13, -30, 3.4, 3.4], [out - side * -2, y + 13, 16, 3.2, 3.2], [out + side * 9 * far, y + 9, 47, 2.9, 2.9], [mix(out, x1, .48), y + 5, BEFORE_HIM - 7 - 18 * far, 2.4, 2.4], [x1, y + 1.6, z1, 1.7, 1.7]]);
        hand(k, [x1, y + 1.4, z1], F.set(-side * .93, -.34, -.10).normalize(), P.set(-side * .06, .1, -1).addScaledVector(F, -.05).normalize(), [.16, .46, .62], 1.05, 1.18 * max(.001, smooth(0, .5, lies)));
      }
    }
    flesh.goes(time, pale, attack);
  });
};
const F = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3();

export const scp1471: Build = behind;
