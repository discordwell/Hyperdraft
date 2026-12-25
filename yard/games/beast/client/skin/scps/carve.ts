import * as THREE from 'three';
import type { Kit, Piece, Point } from '../kit.ts';
import { gloss } from '../kit.ts';
import { join } from '../../../../../packages/shell/src/cinema/shared.ts';

// Four of the numbers are cut out of one piece (2026-12-24): a cat of solid brass, a squid behind a door, an alligator and the
// hawk's body. `carved` makes the skin of anything that can say how far a place is from it, so limbs run into a body without a
// seam. `Hide` hangs it on bones, once for all of a kind; `sheen` is what it is made of: polished metal, wet hide,
// mother-of-pearl, stone, with the room to be seen in it, and scales pressed into it by a picture.
const { sin, cos, abs, min, max, floor, ceil, sqrt, hypot, PI } = Math;

// ---- shapes that say how far a place is from them ----------------------------------------------------------------------

/** How far a place is from a skin: below 0 inside it. */
export type Far = (x: number, y: number, z: number) => number;

/** An egg about a point, `r` half as long as it is each way, turned about x, then y, then z. */
export function egg([cx, cy, cz]: Point, [a, b, c]: Point, turned?: Point): Far {
  if (turned === undefined) return (x, y, z) => { const p = (x - cx) / a, q = (y - cy) / b, r = (z - cz) / c, k = sqrt(p * p + q * q + r * r), u = p / a, v = q / b, w = r / c, l = sqrt(u * u + v * v + w * w); return l < 1e-9 ? -min(a, b, c) : k * (k - 1) / l; };
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turned, 'ZYX')).invert().elements, own = egg([0, 0, 0], [a, b, c]);
  return (x, y, z) => { const p = x - cx, q = y - cy, r = z - cz; return own(m[0]! * p + m[4]! * q + m[8]! * r, m[1]! * p + m[5]! * q + m[9]! * r, m[2]! * p + m[6]! * q + m[10]! * r); };
}
/** A limb from one point to another, as thick as `ra` and `rb` at its ends. */
export function limb([ax, ay, az]: Point, [bx, by, bz]: Point, ra: number, rb = ra): Far {
  const dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dy * dy + dz * dz;
  return (x, y, z) => { const px = x - ax, py = y - ay, pz = z - az, u = min(1, max(0, (px * dx + py * dy + pz * dz) / l2)); const qx = px - dx * u, qy = py - dy * u, qz = pz - dz * u; return sqrt(qx * qx + qy * qy + qz * qz) - (ra + (rb - ra) * u); };
}
/** Both at once, run into one another as far as `soft`. */
export const melt = (soft: number, ...all: readonly Far[]): Far => (x, y, z) => {
  let d = all[0]!(x, y, z);
  for (let k = 1; k < all.length; k++) { const e = all[k]!(x, y, z), h = max(soft - abs(d - e), 0); d = min(d, e) - (soft > 0 ? h * h / (4 * soft) : 0); }
  return d;
};
/** The first without the second, its edge `soft`. */
export const cut = (soft: number, from: Far, away: Far): Far => (x, y, z) => { const d = from(x, y, z), e = -away(x, y, z), h = max(soft - abs(d - e), 0); return max(d, e) + (soft > 0 ? h * h / (4 * soft) : 0); };
/** The same on both sides of the plane z = 0. */
export const twice = (one: Far): Far => (x, y, z) => one(x, y, abs(z));

/**
 * The skin of a shape inside a box, in squares about `size` wide. Only where the skin is it is looked for closely, and each
 * place lies on it and faces as it does, so that a wide square of it still shines as the shape would.
 */
export function carved(far: Far, [lx, ly, lz]: Point, [hx, hy, hz]: Point, size: number): THREE.BufferGeometry {
  const S = 4, nx = ceil((hx - lx) / size / S) * S, ny = ceil((hy - ly) / size / S) * S, nz = ceil((hz - lz) / size / S) * S, X = nx + 1, Y = ny + 1;
  const d = new Float32Array(X * Y * (nz + 1)), known = new Uint8Array(d.length), near = size * S * .9;
  for (let k = 0; k < nz; k += S) for (let j = 0; j < ny; j += S) for (let i = 0; i < nx; i += S) {
    const c = far(lx + (i + S / 2) * size, ly + (j + S / 2) * size, lz + (k + S / 2) * size), close = abs(c) < near * 1.25;
    for (let r = 0; r <= S; r++) for (let q = 0; q <= S; q++) for (let p = 0; p <= S; p++) { const at = i + p + X * (j + q + Y * (k + r)); if (known[at] === 1) continue; if (close) { d[at] = far(lx + (i + p) * size, ly + (j + q) * size, lz + (k + r) * size); known[at] = 1; } else d[at] = c < 0 ? -8 : 8; }
  }
  const points: number[] = [], normals: number[] = [], index: number[] = [], spot = new Int32Array(d.length).fill(-1), e = size * .2;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const at = i + X * (j + Y * k);
    let inside = 0, n = 0, x = 0, y = 0, z = 0;
    for (let c = 0; c < 8; c++) if (d[at + (c & 1) + X * ((c >> 1 & 1) + Y * (c >> 2))]! < 0) inside++;
    if (inside === 0 || inside === 8) continue;
    for (let c = 0; c < 8; c++) for (const b of [1, 2, 4]) {
      if ((c & b) !== 0) continue;
      const o = c | b, u = d[at + (c & 1) + X * ((c >> 1 & 1) + Y * (c >> 2))]!, v = d[at + (o & 1) + X * ((o >> 1 & 1) + Y * (o >> 2))]!;
      if (u < 0 === v < 0) continue;
      const t = u / (u - v); n++;
      x += (c & 1) + (b === 1 ? t : 0); y += (c >> 1 & 1) + (b === 2 ? t : 0); z += (c >> 2) + (b === 4 ? t : 0);
    }
    x = lx + (i + x / n) * size; y = ly + (j + y / n) * size; z = lz + (k + z / n) * size;
    let gx = 0, gy = 0, gz = 0;
    for (let turn = 0; turn < 2; turn++) {
      // Four places round it say which way it faces, and between them how far off the skin it is.
      const a = far(x + e, y - e, z - e), b = far(x - e, y - e, z + e), c = far(x - e, y + e, z - e), g = far(x + e, y + e, z + e);
      gx = a - b - c + g; gy = c - a - b + g; gz = b - a - c + g;
      const l = sqrt(gx * gx + gy * gy + gz * gz) || 1; gx /= l; gy /= l; gz /= l;
      if (turn === 0) { const off = max(-size * .7, min(size * .7, (a + b + c + g) / 4)); x -= gx * off; y -= gy * off; z -= gz * off; }
    }
    spot[at] = points.length / 3; points.push(x, y, z); normals.push(gx, gy, gz);
  }
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
    const at = i + X * (j + Y * k), here = d[at]! < 0;
    for (const [step, u, v] of [[1, X, X * Y], [X, X * Y, 1], [X * Y, 1, X]] as const) {
      if (here === d[at + step]! < 0) continue;
      const a = spot[at]!, b = spot[at - u]!, c = spot[at - u - v]!, e_ = spot[at - v]!;
      if (a < 0 || b < 0 || c < 0 || e_ < 0) continue;
      if (here) index.push(a, b, c, a, c, e_); else index.push(a, c, b, a, e_, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return g;
}

/**
 * A patch that lies on a skin, for an eye let into it or a line cut in it: about `at`, looked at along `from`, `wide` to either side and at
 * every place across as high as `lid` says, from its lower edge to its upper one; it stands `out` over the skin, and `dome` more in its middle.
 */
export function patch(far: Far, at: Point, from: Point, up: Point, wide: number, lid: (u: number) => readonly [low: number, high: number], out: number, dome = 0, many = 20, rows = 8): THREE.BufferGeometry {
  const n = new THREE.Vector3(...from).normalize(), y = new THREE.Vector3(...up).addScaledVector(n, -n.dot(new THREE.Vector3(...up))).normalize(), x = new THREE.Vector3().crossVectors(y, n), points: number[] = [], uv: number[] = [], index: number[] = [], p = new THREE.Vector3(), e = .05;
  for (let i = 0; i <= many; i++) for (let j = 0; j <= rows; j++) {
    const u = i / many * 2 - 1, v = j / rows, [low, high] = lid(u);
    p.set(...at).addScaledVector(x, u * wide).addScaledVector(y, low + (high - low) * v).addScaledVector(n, 6);
    for (let k = 0; k < 24; k++) p.addScaledVector(n, -far(p.x, p.y, p.z) * .9);
    const g = new THREE.Vector3(far(p.x + e, p.y, p.z) - far(p.x - e, p.y, p.z), far(p.x, p.y + e, p.z) - far(p.x, p.y - e, p.z), far(p.x, p.y, p.z + e) - far(p.x, p.y, p.z - e)).normalize();
    p.addScaledVector(g, out + dome * (1 - u * u) * 4 * v * (1 - v));
    points.push(p.x, p.y, p.z); uv.push(u, v);
  }
  for (let i = 0; i < many; i++) for (let j = 0; j < rows; j++) { const a = i * (rows + 1) + j, b = a + rows + 1; index.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.computeVertexNormals(); g.setAttribute('at', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
/** Where a skin is, looked for from inside it: the place, and which way it faces there. */
export function onSkin(far: Far, from: Point, dir: Point): readonly [Point, Point] {
  const l = hypot(...dir) || 1, [dx, dy, dz] = [dir[0] / l, dir[1] / l, dir[2] / l], e = .05; let [x, y, z] = from;
  for (let k = 0; k < 40; k++) { const d = -far(x, y, z); if (abs(d) < .01) break; x += dx * d * .9; y += dy * d * .9; z += dz * d * .9; }
  const n = new THREE.Vector3(far(x + e, y, z) - far(x - e, y, z), far(x, y + e, z) - far(x, y - e, z), far(x, y, z + e) - far(x, y, z - e)).normalize();
  return [[x, y, z], [n.x, n.y, n.z]];
}
/** Tints a shape by the place it has on its own patch, from -1 to 1 across and 0 to 1 up. */
export function tinted(g: THREE.BufferGeometry, tint: (u: number, v: number) => readonly [number, number, number]): THREE.BufferGeometry {
  const at = g.getAttribute('at'), all: number[] = [];
  for (let i = 0; i < at.count; i++) all.push(...tint(at.getX(i), at.getY(i)));
  g.setAttribute('color', new THREE.Float32BufferAttribute(all, 3));
  return g;
}
/** Darker where a shape is close to itself, as `deep` as it is asked. */
export const hollows = (far: Far, wide: number, deep = .75): ((x: number, y: number, z: number, nx: number, ny: number, nz: number) => number) => (x, y, z, nx, ny, nz) => 1 - deep * (1 - min(1, max(0, .5 * far(x + nx * wide, y + ny * wide, z + nz * wide) / wide + .5 * far(x + nx * wide * .4, y + ny * wide * .4, z + nz * wide * .4) / (wide * .4))));

/** A horn that bends in the plane of its length: at each place where its middle is, how thick it is in that plane and across it. */
export function horn(at: readonly (readonly [x: number, y: number, high: number, wide: number])[], many = 5, round_ = 18): THREE.BufferGeometry {
  const last = at.length - 1, rows = last * many, points_: number[] = [], index: number[] = [], line = at.map(([x, y]): Point => [x, y, 0]), size = at.map(([, , h, w]): Point => [h, w, 0]), p = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), r = new THREE.Vector3();
  for (let i = 0; i <= rows; i++) { const u = i / rows; along(line, u, p); along(line, max(0, u - .01), a); along(line, min(1, u + .01), b).sub(a).normalize(); along(size, u, r); for (let k = 0; k < round_; k++) { const t = k / round_ * 2 * PI, h = cos(t) * max(.01, r.x), w = sin(t) * max(.01, r.y); points_.push(p.x - b.y * h, p.y + b.x * h, w); } }
  for (let i = 0; i < rows; i++) for (let k = 0; k < round_; k++) { const q = i * round_ + k, s = i * round_ + (k + 1) % round_; index.push(q, s, q + round_, s, s + round_, q + round_); }
  const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points_, 3)); g.computeVertexNormals(); return g;
}

// ---- what it is made of ------------------------------------------------------------------------------------------------

/** How a colour takes the light: how much it is metal, how much it shines by itself, and what it is (`BRASS` and the others). */
export type Made = readonly [metal: number, glow: number, make: number];
/** Dull or a little glossy as the rest of the cast, the cool light round its edge `rim` times more. */
export const plain = (metal = -.5, glow = .04, rim = 0): Made => [metal, glow, min(1, rim)];
/** Wet, `much` of it, 0 to 1. */
export const wet = (much: number, glow = .03): Made => [0, glow, 2 + min(.99, much)];
/** Mother-of-pearl, `much` of it, and wet. */
export const pearl = (much: number, glow = .05): Made => [0, glow, 4 + min(.99, much)];
/** Polished metal, `much` of the polish still on it. */
export const metal = (much: number, glow = 0): Made => [1, glow, 6 + min(.99, much)];

/** The room as polished metal has it, soft: a warm lamp far to the left, a strip lamp overhead, a cold window behind to the right, the dark between and the floor. */
export function metalSees(x: number, y: number, z: number, soft: number, o: [number, number, number]): void {
  const glance = (a: number, b: number, c: number, sharp: number): number => max(0, x * a + y * b + z * c) ** (sharp * (1 - .75 * soft));
  const warm = 1.5 * glance(-.84, .33, .43, 22) + .24 * glance(-.62, .1, .78, 5), strip = 1.9 * max(0, 1 - abs(z - .34 - .2 * x) / (.12 + .3 * soft)) * max(0, min(1, (y - .45) * 6)), cold = 1.5 * glance(.86, .3, -.42, 9) + .4 * glance(.95, -.05, .3, 14), floor_ = max(0, min(1, (-y - .08) * 3)) * (.16 + .3 * max(0, -x)), sky = .08 + .13 * max(0, y);
  o[0] = sky * .9 + warm * 1.4 + strip * 1 + cold * .52 + floor_ * 1.1; o[1] = sky * .95 + warm * 1.2 + strip * 1.06 + cold * .84 + floor_ * .8; o[2] = sky * 1.1 + warm * .92 + strip * 1.14 + cold * 1.15 + floor_ * .55;
}
/** The same for the graphics card, and what a wet skin has of it. */
const ROOM = `
  float glance(vec3 d, vec3 to, float sharp, float soft) { return pow(max(0.0, dot(d, to)), sharp * (1.0 - .75 * soft)); }
  vec3 metalSees(vec3 d, float soft) {
    float warm = 1.5 * glance(d, vec3(-.84,.33,.43), 22.0, soft) + .24 * glance(d, vec3(-.62,.1,.78), 5.0, soft);
    float strip = 1.9 * max(0.0, 1.0 - abs(d.z - .34 - .2 * d.x) / (.12 + .3 * soft)) * clamp((d.y - .45) * 6.0, 0.0, 1.0);
    float cold = 1.5 * glance(d, vec3(.86,.3,-.42), 9.0, soft) + .4 * glance(d, vec3(.95,-.05,.3), 14.0, soft);
    float ground = clamp((-d.y - .08) * 3.0, 0.0, 1.0) * (.16 + .3 * max(0.0, -d.x)), sky = .08 + .13 * max(0.0, d.y);
    return sky * vec3(.9,.95,1.1) + warm * vec3(1.4,1.2,.92) + strip * vec3(1.0,1.06,1.14) + cold * vec3(.52,.84,1.15) + ground * vec3(1.1,.8,.55);
  }`;

/** A ring that runs over a skin from a place on it, for what it does to feathers: where, how far it is by now, and how high. */
export type Wave = { x: number; y: number; z: number; far: number; high: number };

/** What a figure cut so is made of: `map` says its colours, 0 to 1 of what the skin has, and in its fourth number how high its scales stand; `deep` how much is made of them. `waves`: rings that run over it. */
export function sheen(kit: Kit, { map = null, deep = 0, waves = [] }: { map?: THREE.DataTexture | null; deep?: number; waves?: readonly Wave[] } = {}): THREE.MeshStandardMaterial {
  const { material, flinch, charge, gone } = gloss(), base = material.onBeforeCompile, rings = waves.map(() => new THREE.Vector4()), highs = waves.map(() => 0);
  material.map = map;
  Object.assign(material.userData, { mimic: 'carved', deep, waves });
  material.customProgramCacheKey = () => `carved ${map !== null} ${waves.length}`;
  material.onBeforeCompile = (shader, renderer) => {
    base.call(material, shader, renderer);
    Object.assign(shader.uniforms, { deep: { value: deep }, rings: { value: rings }, highs: { value: highs } });
    if (waves.length > 0) shader.vertexShader = `uniform vec4 rings[${waves.length}]; uniform float highs[${waves.length}]; varying float raised;\n${shader.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
        raised = 0.0;
        for (int k = 0; k < ${waves.length}; k++) { float off = (distance(position, rings[k].xyz) - rings[k].w) * .34; raised += highs[k] * cos(min(abs(off) * 2.4, 9.42)) * exp(-off * off * .28); }
        transformed += normal * raised;`);
    shader.fragmentShader = `uniform float deep;\n${waves.length > 0 ? 'varying float raised;\n' : ''}${ROOM}\n${shader.fragmentShader}`
      .replace('#include <map_fragment>', map === null ? '' : `
        vec4 skin = texture2D(map, vMapUv);
        float has = step(-8.0, vMapUv.x);
        diffuseColor.rgb *= mix(vec3(1.0), skin.rgb, has);`)
      .replace('#include <normal_fragment_maps>', map === null ? '' : `
        // Its scales, pressed into it the way the picture lies on it.
        vec2 fine = 1.0 / vec2(textureSize(map, 0)), sx = dFdx(vMapUv), sy = dFdy(vMapUv);
        vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
        float det = sx.x * sy.y - sx.y * sy.x;
        if (has > .5 && abs(det) > 1e-12) {
          vec3 along = normalize((px * sy.y - py * sx.y) * sign(det)), across = normalize((py * sx.x - px * sy.x) * sign(det));
          float hu = texture2D(map, vMapUv + vec2(fine.x, 0.0)).a - texture2D(map, vMapUv - vec2(fine.x, 0.0)).a, hv = texture2D(map, vMapUv + vec2(0.0, fine.y)).a - texture2D(map, vMapUv - vec2(0.0, fine.y)).a;
          normal = normalize(normal - deep * (hu * along + hv * across));
        }`)
      .replace('float metalnessFactor = max(polish.x, 0.0);', `
        float make = polish.z < 1.5 ? 0.0 : polish.z < 3.5 ? 1.0 : polish.z < 5.5 ? 2.0 : 3.0, much = make > 0.5 ? polish.z - 2.0 * make : 0.0;
        float metalnessFactor = max(polish.x, 0.0);`)
      .replace('(1.0 + polish.z)', '(1.0 + (make > 0.5 ? (make > 2.5 ? -.7 : 0.0) : polish.z))')
      .replace('diffuse * vColor.rgb * polish.y', 'diffuseColor.rgb * polish.y')
      .replace('#include <lights_physical_fragment>', 'if (make > 2.5) roughnessFactor = .62 - .3 * much; else if (make > 0.5) roughnessFactor = .5 - .36 * much;\n#include <lights_physical_fragment>')
      .replace('outgoingLight *= diffuse;', `
        float facing = saturate(dot(normal, geometryViewDir));
        if (make > 0.5) {
          vec3 seen = metalSees(reflect(-geometryViewDir, normal), make > 2.5 ? 1.0 - much : .25);
          if (make > 2.5) outgoingLight = outgoingLight * .24 + seen * mix(diffuseColor.rgb, vec3(1.0,.95,.85), .5 * pow(1.0 - facing, 5.0));
          else {
            outgoingLight += seen * (.045 + .5 * pow(1.0 - facing, 4.0)) * much;
            if (make > 1.5) outgoingLight += diffuseColor.rgb * much * (.1 * cos(6.283 * (facing * 1.7 + .5 * normal.y + vec3(0.0, .33, .62))) + .05) * (.3 + .7 * (1.0 - facing));
          }
        }
        ${waves.length > 0 ? 'outgoingLight *= 1.0 + clamp(raised, -.5, 1.4) * .5;' : ''}
        outgoingLight *= diffuse;`);
  };
  kit.move((_time, attack) => {
    flinch.value = kit.mood.pale; charge.value = max(0, attack) * .3; gone.value = 0;
    waves.forEach((w, k) => { rings[k]!.set(w.x, w.y, w.z, w.far); highs[k] = w.high; });
  });
  return material;
}

// ---- one skin over bones -----------------------------------------------------------------------------------------------

/** The bones a place hangs on, up to four, and how much on each. */
export type Hangs = readonly (readonly [bone: THREE.Bone, share: number])[];
/** The share of its colour a place has, by where it is and which way it faces. */
export type Shade = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => number | readonly [number, number, number];
/** Where a place is in the picture of the skin. */
export type Lies = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => readonly [u: number, v: number];
export type Laid = { readonly at?: Point; readonly shade?: Shade; readonly lies?: Lies };
export type Put = {
  /** Hangs a shape on one bone, in that bone's own measure. */
  readonly rigid: (bone: THREE.Bone, color: number, made: Made, geometry: THREE.BufferGeometry, laid?: Laid) => void;
  /** One that bends on several, in the whole creature's measure. */
  readonly soft: (color: number, made: Made, geometry: THREE.BufferGeometry, hangs: (x: number, y: number, z: number) => Hangs, laid?: Laid) => void;
};
/** What is shaped already, by its name. */
const SHAPED = new Map<string, THREE.BufferGeometry>();
/** A picture drawn once, by its name. */
const DRAWN = new Map<string, THREE.DataTexture>();
export function once(name: string, draw: () => THREE.DataTexture): THREE.DataTexture {
  const had = DRAWN.get(name) ?? draw();
  DRAWN.set(name, had);
  return had;
}

/** A creature: its bones, and a skin over them that lies on the graphics card once for all of its kind. */
export class Hide {
  readonly root: THREE.Bone;
  private readonly bones: THREE.Bone[] = [];
  private readonly stage: Piece;
  private readonly material: THREE.Material;
  constructor(kit: Kit, material: THREE.Material, on: THREE.Group = kit.body) {
    this.material = material;
    this.stage = kit.joint(on);
    this.root = this.bone([0, 0, 0], null);
  }
  /** A bone at a point of another one's, as it stands at rest. */
  bone(at: Point = [0, 0, 0], parent: THREE.Bone | null = this.root, [x, y, z]: Point = [0, 0, 0]): THREE.Bone {
    const bone = new THREE.Bone();
    bone.position.set(...at); bone.rotation.set(x, y, z);
    (parent ?? this.stage).add(bone);
    this.bones.push(bone);
    return bone;
  }
  /** `many` bones each on the one before it, `step` apart. */
  chain(many: number, at: Point, step: Point, parent: THREE.Bone = this.root): THREE.Bone[] {
    const all: THREE.Bone[] = [];
    for (let k = 0; k < many; k++) all.push(this.bone(k === 0 ? at : step, k === 0 ? parent : all[k - 1]!));
    return all;
  }
  /** Shapes it, once for all of the name. Every bone is there before this. */
  skin(name: string, make: (put: Put) => void): void {
    this.root.updateMatrixWorld(true);
    const { bones, stage, material } = this, inverses = bones.map(bone => bone.matrixWorld.clone().invert());
    let whole = SHAPED.get(name);
    if (whole === undefined) {
      const pos: number[] = [], nor: number[] = [], col: number[] = [], coat: number[] = [], uv: number[] = [], on: number[] = [], share: number[] = [], index: number[] = [], p = new THREE.Vector3(), n = new THREE.Vector3(), turn = new THREE.Matrix3();
      const lay = (color: number, made: Made, g: THREE.BufferGeometry, { at = [0, 0, 0], shade, lies }: Laid, bone: THREE.Bone | null, hangs: ((x: number, y: number, z: number) => Hangs) | null): void => {
        const P = g.getAttribute('position'), N = g.getAttribute('normal'), C = g.getAttribute('color') as THREE.BufferAttribute | undefined, tint = new THREE.Color(color), from = pos.length / 3, which = bone === null ? 0 : bones.indexOf(bone);
        if (bone !== null) turn.getNormalMatrix(bone.matrixWorld);
        for (let i = 0; i < P.count; i++) {
          p.fromBufferAttribute(P, i); p.x += at[0]; p.y += at[1]; p.z += at[2]; n.fromBufferAttribute(N, i);
          const s = shade?.(p.x, p.y, p.z, n.x, n.y, n.z) ?? 1, own = (k: 0 | 1 | 2): number => (typeof s === 'number' ? s : s[k]) * (C?.getComponent(i, k) ?? 1);
          col.push(tint.r * own(0), tint.g * own(1), tint.b * own(2)); coat.push(...made); uv.push(...(lies?.(p.x, p.y, p.z, n.x, n.y, n.z) ?? [-99, -99]));
          if (bone !== null) { p.applyMatrix4(bone.matrixWorld); n.applyMatrix3(turn).normalize(); on.push(which, 0, 0, 0); share.push(1, 0, 0, 0); }
          else { const all = hangs!(p.x, p.y, p.z), sum = all.reduce((t, [, k]) => t + k, 0); for (let k = 0; k < 4; k++) { on.push(all[k] === undefined ? 0 : bones.indexOf(all[k]![0])); share.push(all[k] === undefined ? 0 : all[k]![1] / sum); } }
          pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z);
        }
        if (g.index === null) for (let i = 0; i < P.count; i++) index.push(from + i); else for (const i of g.index.array) index.push(from + i);
        g.dispose();
      };
      make({ rigid: (bone, color, made, g, laid = {}) => lay(color, made, g, laid, bone, null), soft: (color, made, g, hangs, laid = {}) => lay(color, made, g, laid, null, hangs) });
      whole = new THREE.BufferGeometry();
      whole.setIndex(index);
      for (const [key, all, size] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['coat', coat, 3], ['uv', uv, 2], ['skinWeight', share, 4]] as const) whole.setAttribute(key, new THREE.Float32BufferAttribute(all, size));
      whole.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(on, 4));
      SHAPED.set(name, whole);
    }
    const shaped = whole, had = stage.finish.bind(stage);
    stage.finish = cast => {
      had(cast);
      const mesh = new THREE.SkinnedMesh(join(shaped), material);
      // Its bones take it further than it was shaped.
      mesh.frustumCulled = false;
      stage.add(mesh);
      mesh.bind(new THREE.Skeleton(bones, inverses), new THREE.Matrix4());
    };
  }
}

// ---- how it is moved ---------------------------------------------------------------------------------------------------

const A = new THREE.Vector3(), B = new THREE.Vector3(), Q = new THREE.Vector3(), X_ = new THREE.Vector3(), Y_ = new THREE.Vector3(), Z_ = new THREE.Vector3(), M = new THREE.Matrix4();
/** Stands a bone that is shaped along -y from its joint at `from` so that it points at `to`, its own z as near to `ahead` as it goes. */
export function points(bone: THREE.Bone, from: THREE.Vector3, to: THREE.Vector3, ahead: THREE.Vector3): void {
  Y_.copy(from).sub(to).normalize(); Z_.copy(ahead).addScaledVector(Y_, -Y_.dot(ahead)).normalize(); X_.crossVectors(Y_, Z_);
  bone.position.copy(from); bone.quaternion.setFromRotationMatrix(M.makeBasis(X_, Y_, Z_));
}
/** Where a knee is between a hip and a foot, the bones `one` and `two` long, bent toward `to`; the foot is drawn in if it is too far. */
export function knee(hip: THREE.Vector3, foot: THREE.Vector3, one: number, two: number, to: THREE.Vector3, at: THREE.Vector3): THREE.Vector3 {
  A.copy(foot).sub(hip); const far = A.length() || 1, l = min(far, (one + two) * .995); A.divideScalar(far); foot.copy(hip).addScaledVector(A, l);
  const a = (one * one - two * two + l * l) / (2 * l), h = sqrt(max(0, one * one - a * a));
  B.copy(to).addScaledVector(A, -to.dot(A)).normalize();
  return at.copy(hip).addScaledVector(A, a).addScaledVector(B, h);
}
/** A smooth line through points: where it is `u` of the way, 0 to 1. */
export function along(points_: readonly Point[], u: number, to: THREE.Vector3): THREE.Vector3 {
  const last = points_.length - 1, t = min(last - 1e-6, max(0, u * last)), i = floor(t), f = t - i, a = points_[max(0, i - 1)]!, b = points_[i]!, c = points_[i + 1]!, d = points_[min(last, i + 2)]!;
  const way = (k: 0 | 1 | 2): number => b[k] + .5 * f * (c[k] - a[k] + f * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + f * (3 * (b[k] - c[k]) + d[k] - a[k])));
  return to.set(way(0), way(1), way(2));
}
/** Lays a row of bones along a smooth line, x along it and their y toward `inner`: what lies round an edge has its suckers to it. */
export function winds(bones: readonly THREE.Bone[], line: readonly Point[], inner: (at: THREE.Vector3, to: THREE.Vector3) => THREE.Vector3, thick: (u: number) => number = () => 1): void {
  const n = bones.length - 1;
  bones.forEach((bone, k) => {
    along(line, max(0, k / n - .02), Q); along(line, min(1, k / n + .02), X_).sub(Q).normalize(); along(line, k / n, bone.position);
    inner(bone.position, Y_); Y_.addScaledVector(X_, -Y_.dot(X_)).normalize(); Z_.crossVectors(X_, Y_);
    bone.quaternion.setFromRotationMatrix(M.makeBasis(X_, Y_, Z_)); const t = thick(k / n); bone.scale.set(1, t, t);
  });
}
/** Lines between two of the same number of points. */
export const blend = (a: readonly Point[], b: readonly Point[], k: number): readonly Point[] => (k <= 0 ? a : k >= 1 ? b : a.map((p, i): Point => { const q = b[i]!; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; }));

/** A picture of a skin that meets itself all round, every point of it asked for: how much of its colour it has there, and how high it stands. */
export function drawn(w: number, h: number, at: (u: number, v: number) => readonly [r: number, g: number, b: number, high: number]): THREE.DataTexture {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const c = at((x + .5) / w, (y + .5) / h); for (let k = 0; k < 4; k++) data[i + k] = 255 * min(1, max(0, c[k]!)); }
  const map = new THREE.DataTexture(data, w, h);
  map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearMipmapLinearFilter; map.generateMipmaps = true; map.anisotropy = 4; map.needsUpdate = true;
  return map;
}

/**
 * Keeps a figure where it is in the picture while the stage carries it: `still` puts it up straight, out of the sway and the
 * lean everyone has, and `held` says how far, in its own measure, it is from where the stage has it by now to where it last
 * let itself be seen (`cuts`).
 */
export class Planted {
  private readonly kit: Kit; private readonly root: THREE.Object3D; private readonly rig: THREE.Object3D; private readonly built: { at: THREE.Vector3; turn: THREE.Quaternion; size: THREE.Vector3 };
  private seen: number | null = null; private was = 0; private fastest = 0; private way = 0;
  /** Whether the stage is on its way with it: from the first step until it slows down where it goes, or turns back. */
  goes = false;
  constructor(kit: Kit) {
    this.kit = kit;
    this.rig = kit.body.parent!; this.root = this.rig.parent!;
    const { root } = this, built = this.built = { at: root.position.clone(), turn: root.quaternion.clone(), size: root.scale.clone() };
    // No blow, start or act of anybody moves it: it is drawn as it was built, wherever its pose has it.
    root.updateMatrix = () => { root.matrix.compose(built.at, built.turn, built.size); root.matrixWorldNeedsUpdate = true; };
  }
  /** Once a picture, before anything: takes the sway off `on`, which hangs from the kit's body, and stands it `turn` round. */
  still(on: THREE.Object3D, turn: THREE.Quaternion, dt = 1 / 60): void {
    const { root, built } = this;
    built.at.copy(root.position); built.turn.copy(root.quaternion); built.size.copy(root.scale);
    on.quaternion.copy(this.kit.body.quaternion).invert().multiply(turn);
    this.rig.updateWorldMatrix(true, false);
    const now = this.rig.matrixWorld.elements[12]!, scale = this.rig.matrixWorld.elements[0]! || 1;
    if (this.seen === null) this.was = this.seen = now;
    // In its own measure a second. A blow arrives without ever standing still, so what counts is how fast it was.
    const speed = (now - this.was) / scale / max(dt, .004), fast = abs(speed); this.was = now;
    if (fast < 2) { this.goes = false; this.fastest = this.way = 0; } else { if (speed * this.way < 0) this.fastest = 0; this.fastest = max(this.fastest, fast); this.goes = fast > .3 * this.fastest && speed * this.way >= 0; this.way = speed; }
  }
  /** How far to its side it must stand to be where it was seen last. */
  get held(): number { return (this.seen! - this.was) / (this.rig.matrixWorld.elements[0]! || 1); }
  /** The film jumps: it is where the stage has it. */
  cuts(): void { this.seen = this.was; }
}
