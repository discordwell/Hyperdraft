import * as THREE from 'three';
import { join } from '../../../../../packages/shell/src/cinema/shared.ts';
import type { Kit, Point } from '../kit.ts';

// What the machines and the stone among the big SCPs are made with (2026-12-24): iron, brass, rubber, old plastic, rock. One
// figure is one mesh on bones, drawn in one go. What it is made of is not painted on it but worked out where it is seen, from
// the place on the figure itself (`Recipe`), so its rust and its cracks are as fine close up in the Site's book as they are
// quiet at the size of a fight. How much light reaches each place between its own parts is reckoned once as it is shaped
// (`shaded`): without it a heap of cables is a grey cloud.

const { sin, cos, min, max, floor, sqrt, PI, exp, hypot } = Math;
export const TAU = 2 * PI;
export type Vec = THREE.Vector3;
export const V = (x = 0, y = 0, z = 0): Vec => new THREE.Vector3(x, y, z);
/** The same throws of the dice every time. */
export function dice(seed: number): () => number {
  let at = (seed * 7919 + 17) % 2147483647;
  return () => { at = at * 48271 % 2147483647; return at / 2147483647; };
}
export const step = (from: number, to: number, x: number): number => { const k = min(1, max(0, (x - from) / (to - from))); return k * k * (3 - 2 * k); };
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

// ---- shapes ------------------------------------------------------------------------------------------------------------

function shape(points: ArrayLike<number>, normals: ArrayLike<number> | null, index: ArrayLike<number>): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(points instanceof Float32Array ? points : Float32Array.from(points), 3));
  g.setIndex(new THREE.BufferAttribute(index instanceof Uint32Array ? index : Uint32Array.from(index), 1));
  if (normals === null) g.computeVertexNormals();
  else g.setAttribute('normal', new THREE.BufferAttribute(normals instanceof Float32Array ? normals : Float32Array.from(normals), 3));
  return g;
}

/** A box with its edges taken off round, `r` of it, in `n` steps. */
export function box(wide: number, high: number, deep: number, r = min(wide, high, deep) * .16, n = 2): THREE.BufferGeometry {
  const half = [wide / 2, high / 2, deep / 2] as const, points: number[] = [], normals: number[] = [], index: number[] = [];
  // Along each side of a face: the round corner, the flat, the round corner.
  const stops = (h: number): readonly (readonly [number, number])[] => [...Array.from({ length: n + 1 }, (_, k) => [-h + r, -(1 - k / n)] as const), ...Array.from({ length: n + 1 }, (_, k) => [h - r, k / n] as const)];
  for (const [a, b, c] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]] as const) for (const side of [1, -1]) {
    const from = points.length / 3, us = stops(half[a]), vs = stops(half[b]), row = us.length;
    for (const [v, y] of vs) for (const [u, x] of us) {
      const p = [0, 0, 0], q = [0, 0, 0], tx = Math.tan(x * PI / 4), ty = Math.tan(y * PI / 4), l = 1 / sqrt(1 + tx * tx + ty * ty);
      q[a] = tx * l; q[b] = ty * l; q[c] = side * l;
      p[a] = u + q[a]! * r; p[b] = v + q[b]! * r; p[c] = side * (half[c] - r) + q[c]! * r;
      points.push(...p as Point); normals.push(...q as Point);
    }
    for (let j = 0; j < row - 1; j++) for (let i = 0; i < row - 1; i++) {
      const k = from + j * row + i;
      if (side > 0) index.push(k, k + 1, k + row, k + 1, k + row + 1, k + row); else index.push(k, k + row, k + 1, k + 1, k + row, k + row + 1);
    }
  }
  return shape(points, normals, index);
}

export type Flat = readonly (readonly [x: number, y: number])[];
/** A flat shape cut out of a plate `deep` thick, its middle at z 0, its edges broken by `r`. `holes`: cut right through. */
export function plate(outline: Flat, deep: number, r = deep * .16, holes: readonly Flat[] = []): THREE.BufferGeometry {
  const points: number[] = [], normals: number[] = [], index: number[] = [];
  const area = (f: Flat): number => f.reduce((s, [x, y], i) => { const [u, v] = f[(i + 1) % f.length]!; return s + x * v - u * y; }, 0) / 2;
  const turned = (f: Flat, way: number): Flat => (Math.sign(area(f)) === way ? f : [...f].reverse());
  const rims = [turned(outline, 1), ...holes.map(h => turned(h, -1))];
  /** The same line, drawn in from the edge. */
  const inside = (f: Flat): Flat => f.map(([x, y], i) => {
    const [a, b] = f[(i + f.length - 1) % f.length]!, [c, d] = f[(i + 1) % f.length]!;
    let [nx, ny] = [b - y, x - a], [mx, my] = [y - d, c - x]; const l = hypot(nx, ny) || 1, k = hypot(mx, my) || 1;
    nx /= l; ny /= l; mx /= k; my /= k;
    let [sx, sy] = [nx + mx, ny + my]; const s = hypot(sx, sy) || 1; sx /= s; sy /= s;
    const far = r / max(.35, sx * nx + sy * ny);
    return [x + sx * far, y + sy * far] as const;
  });
  const drawn = rims.map(inside), all = drawn.flat(), contour = drawn[0]!.map(([x, y]) => new THREE.Vector2(x, y)), cut = drawn.slice(1).map(h => h.map(([x, y]) => new THREE.Vector2(x, y)));
  const faces = THREE.ShapeUtils.triangulateShape(contour, cut);
  for (const side of [1, -1]) {
    const from = points.length / 3;
    for (const [x, y] of all) { points.push(x, y, side * deep / 2); normals.push(0, 0, side); }
    for (const [a, b, c] of faces) if (side > 0) index.push(from + a!, from + b!, from + c!); else index.push(from + a!, from + c!, from + b!);
  }
  rims.forEach((rim, n) => {
    const ring = drawn[n]!;
    for (let i = 0; i < rim.length; i++) {
      const j = (i + 1) % rim.length, [x, y] = rim[i]!, [u, v] = rim[j]!, l = hypot(u - x, v - y) || 1, nx = (v - y) / l, ny = -(u - x) / l, from = points.length / 3, [p, q] = ring[i]!, [s, t] = ring[j]!, e = Math.SQRT1_2;
      points.push(p, q, deep / 2, s, t, deep / 2, x, y, deep / 2 - r, u, v, deep / 2 - r, x, y, -deep / 2 + r, u, v, -deep / 2 + r, p, q, -deep / 2, s, t, -deep / 2);
      for (const z of [e, e, .25, .25, -.25, -.25, -e, -e]) { const w = sqrt(1 - z * z); normals.push(nx * w, ny * w, z); }
      for (const k of [0, 2, 4]) index.push(from + k, from + k + 2, from + k + 1, from + k + 1, from + k + 2, from + k + 3);
    }
  });
  return shape(points, normals, index);
}

/** A round thing turned on a lathe about y: its outline from the top down, `r` off the middle at a height. A corner sharper than `crease` stays sharp. */
export function turned(profile: readonly (readonly [r: number, y: number])[], round = 24, crease = .5, from = 0, to = TAU): THREE.BufferGeometry {
  const points: number[] = [], normals: number[] = [], index: number[] = [];
  const ways = profile.slice(1).map(([r, y], i) => { const [q, z] = profile[i]!, l = hypot(r - q, y - z) || 1; return [(z - y) / l, (r - q) / l] as const; });
  const rows: (readonly [r: number, y: number, n: readonly [number, number]])[] = [], joins: boolean[] = [];
  profile.forEach(([r, y], i) => {
    const a = ways[i - 1], b = ways[i];
    if (a === undefined || b === undefined) { rows.push([r, y, (a ?? b)!]); joins.push(a !== undefined); return; }
    if (a[0] * b[0] + a[1] * b[1] < 1 - crease * .6) { rows.push([r, y, a], [r, y, b]); joins.push(true, false); return; }
    const l = hypot(a[0] + b[0], a[1] + b[1]) || 1;
    rows.push([r, y, [(a[0] + b[0]) / l, (a[1] + b[1]) / l]]); joins.push(true);
  });
  rows.forEach(([r, y, [nr, ny]], j) => {
    for (let k = 0; k <= round; k++) { const a = from + (to - from) * k / round, s = sin(a), c = cos(a); points.push(r * s, y, r * c); normals.push(nr * s, ny, nr * c); }
    if (!joins[j]) return;
    const row = round + 1;
    for (let k = 0; k < round; k++) { const p = (j - 1) * row + k, q = p + row; index.push(p, q, p + 1, p + 1, q, q + 1); }
  });
  return shape(points, normals, index);
}
/** A bar from one point to another. */
export function bar(thick: number, a: Point, b: Point, round = 8, end = thick): THREE.BufferGeometry {
  const from = V(...a), way = V(...b).sub(from), long = way.length(), e = min(thick, end) * .18;
  return turned([[0, long], [end - e, long], [end, long - e], [thick, e], [thick - e, 0], [0, 0]], round).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), way.normalize())).translate(from.x, from.y, from.z);
}
/** The head of a bolt or a rivet on a face that looks along +z. */
export const rivet = (r: number, round = 8): THREE.BufferGeometry => turned([[0, r * .75], [r * .55, r * .6], [r * .92, r * .25], [r, 0]], round, 2).rotateX(PI / 2);
export const nut = (r: number): THREE.BufferGeometry => turned([[0, r * .7], [r * .8, r * .7], [r, r * .5], [r, 0]], 6, .2).rotateX(PI / 2);
/** Turns a shape and sets it down: about x, then y, then z, and then to `at`. */
export function set(g: THREE.BufferGeometry, at: Point = [0, 0, 0], x = 0, y = 0, z = 0): THREE.BufferGeometry {
  if (x !== 0) g.rotateX(x);
  if (y !== 0) g.rotateY(y);
  if (z !== 0) g.rotateZ(z);
  return g.translate(...at);
}

/**
 * A skin over a net of points `across` by `along`, `at` saying where each is, 0 to 1 both ways. Its normals are taken of the
 * net itself; `round`: its left and right edges are one.
 */
export function skin(across: number, along: number, at: (u: number, v: number) => Point, round = true): THREE.BufferGeometry {
  const row = across + 1, points = new Float32Array(row * (along + 1) * 3), normals = new Float32Array(points.length), index = new Uint32Array(across * along * 6);
  for (let j = 0, k = 0; j <= along; j++) for (let i = 0; i <= across; i++) { const p = at(i === across && round ? 0 : i / across, j / along); points[k++] = p[0]; points[k++] = p[1]; points[k++] = p[2]; }
  let n = 0;
  for (let j = 0; j <= along; j++) for (let i = 0; i <= across; i++) {
    const l = i > 0 ? i - 1 : round ? across - 1 : 0, r = i < across ? i + 1 : round ? 1 : across, d = max(0, j - 1), u = min(along, j + 1);
    const a = (j * row + l) * 3, b = (j * row + r) * 3, c = (d * row + i) * 3, e = (u * row + i) * 3;
    const ax = points[b]! - points[a]!, ay = points[b + 1]! - points[a + 1]!, az = points[b + 2]! - points[a + 2]!, bx = points[e]! - points[c]!, by = points[e + 1]! - points[c + 1]!, bz = points[e + 2]! - points[c + 2]!;
    let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const m = hypot(x, y, z) || 1;
    x /= m; y /= m; z /= m; normals[n++] = x; normals[n++] = y; normals[n++] = z;
  }
  for (let j = 0, k = 0; j < along; j++) for (let i = 0; i < across; i++) { const a = j * row + i; index[k++] = a; index[k++] = a + 1; index[k++] = a + row; index[k++] = a + 1; index[k++] = a + row + 1; index[k++] = a + row; }
  return shape(points, normals, index);
}

// ---- how much light reaches a place between the parts --------------------------------------------------------------------

/** Which ways a place looks about itself, over a half ball. */
const LOOKS = [[0, 0, 1], [.82, 0, .57], [.25, .78, .57], [-.66, .48, .57], [-.66, -.48, .57], [.25, -.78, .57]] as const;
/**
 * Four numbers a point, 0 to 255: how open it is to the room, how much of the lamp before it and of the one behind it reach
 * it. The figure is put into a rough block of cells first, and each point looks about in that.
 */
function shaded(points: Float32Array, normals: Float32Array, index: Uint32Array, turn: number, wants: number, ground: number): Uint8Array {
  const low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9], many = points.length / 3;
  for (let i = 0; i < points.length; i++) { const k = i % 3, p = points[i]!; if (p < low[k]!) low[k] = p; if (p > high[k]!) high[k] = p; }
  const size = max(high[0]! - low[0]!, high[1]! - low[1]!, high[2]! - low[2]!) / wants, [nx, ny, nz] = [0, 1, 2].map(k => floor((high[k]! - low[k]!) / size) + 3) as Point;
  const [ox, oy, oz] = low.map(l => l - size) as Point, cells = new Float32Array(nx * ny * nz), one = 1 / size;
  const put = (x: number, y: number, z: number, much: number): void => { cells[floor((x - ox) * one) + nx * (floor((y - oy) * one) + ny * floor((z - oz) * one))]! += much; };
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t]! * 3, b = index[t + 1]! * 3, c = index[t + 2]! * 3, ax = points[a]!, ay = points[a + 1]!, az = points[a + 2]!;
    const ux = points[b]! - ax, uy = points[b + 1]! - ay, uz = points[b + 2]! - az, vx = points[c]! - ax, vy = points[c + 1]! - ay, vz = points[c + 2]! - az;
    const area = hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) * .5 * one * one;
    const n = max(1, min(24, Math.ceil(sqrt(max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz)) * one * 1.1)));
    if (n === 1) { put(ax + (ux + vx) / 3, ay + (uy + vy) / 3, az + (uz + vz) / 3, area); continue; }
    const each = area / (n * (n + 1) / 2);
    for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { const u = (i + .33) / n, v = (j + .33) / n; put(ax + ux * u + vx * v, ay + uy * u + vy * v, az + uz * u + vz * v, each); }
  }
  for (let i = 0; i < cells.length; i++) cells[i] = exp(-.62 * cells[i]!);
  const through = (x: number, y: number, z: number): number => {
    const i = floor((x - ox) * one), j = floor((y - oy) * one), k = floor((z - oz) * one);
    return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? 1 : cells[i + nx * (j + ny * k)]!;
  };
  const key = V(-3, 5, 4).normalize().applyAxisAngle(V(0, 1, 0), turn), rim = V(2, 4, -3).normalize().applyAxisAngle(V(0, 1, 0), turn), out = new Uint8Array(many * 4);
  const lamp = (x: number, y: number, z: number, d: Vec): number => { let much = 1; for (let s = 1.1; s < 15 && much > .03; s *= 1.5) much *= through(x + d.x * s * size, y + d.y * s * size, z + d.z * s * size); return much; };
  for (let i = 0; i < many; i++) {
    const p = i * 3, a = normals[p]!, b = normals[p + 1]!, c = normals[p + 2]!, x = points[p]! + a * size * .9, y = points[p + 1]! + b * size * .9, z = points[p + 2]! + c * size * .9;
    // Any two ways across the way out.
    const s = c >= 0 ? 1 : -1, k = -1 / (s + c), m = a * b * k, tx = 1 + s * a * a * k, ty = s * m, tz = -s * a, bx = m, by = s + b * b * k, bz = -b;
    let sees = 0;
    for (const [u, v, w] of LOOKS) {
      const dx = tx * u + bx * v + a * w, dy = ty * u + by * v + b * w, dz = tz * u + bz * v + c * w;
      let much = 1;
      for (let far = .8; far < 9 && much > .05; far *= 2) { const h = y + dy * far * size; if (h < ground) { much *= .55; break; } much *= through(x + dx * far * size, h, z + dz * far * size); }
      sees += much * (w === 1 ? 1.6 : 1);
    }
    const o = i * 4;
    out[o] = 255 * min(1, 1.12 * sees / 6.6); out[o + 1] = 255 * lamp(x, y, z, key); out[o + 2] = 255 * lamp(x, y, z, rim); out[o + 3] = 255;
  }
  return out;
}

// ---- what it is made of ------------------------------------------------------------------------------------------------

/**
 * What a figure is made of, in the shader's words: the body of `void made(int kind, vec3 p, vec4 w, float px, inout Made m)`,
 * and before it whatever it needs. `p` is the place on the figure as it was shaped, `w` what the shape says of it (for a rope:
 * round it, along it, which one), `px` how much of the figure one point of the picture covers there; `faces` is which way it looked as it was shaped and `seen` which way it looks now, to the eye, and `sunk`
 * how much light reaches it (`shaded`).
 */
export type Recipe = { readonly before?: string; readonly made: string; readonly uniforms?: Readonly<Record<string, THREE.IUniform>>; /** How much of the cool light about its edges it takes, 1 as the rest of the cast. */ readonly rim?: number };

const NOISE = `
  struct Made { vec3 c; float rough; float metal; float high; vec3 lit; float rim; };
  float thrown(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float lump(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(thrown(i), thrown(i + vec3(1,0,0)), f.x), mix(thrown(i + vec3(0,1,0)), thrown(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(thrown(i + vec3(0,0,1)), thrown(i + vec3(1,0,1)), f.x), mix(thrown(i + vec3(0,1,1)), thrown(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  // Lumps on lumps, each half the size of the last, and none that are finer than a point of the picture.
  float lumps(vec3 p, float px) {
    float s = 0., a = .5;
    for (int i = 0; i < 5; i++) {
      float k = 1. - smoothstep(.22, .6, px);
      if (k <= 0.) return s + a;
      s += a * mix(.5, lump(p), k); p = p * 2.03 + 17.1; px *= 2.03; a *= .5;
    }
    return s + a;
  }
  // What is not flat along one of its axes is an edge, where paint goes first: for what is put together of boxes and plates.
  float edges(vec3 n) { vec3 a = abs(n); return 1. - smoothstep(.90, .995, max(a.x, max(a.y, a.z))); }
  // Thin lines that run about: 1 on them.
  float veins(vec3 p, float px, float wide) {
    float v = lump(p) * .68 + lump(p * 2.3 + 7.7) * .32;
    return (1. - smoothstep(0., wide + px * .8, abs(v - .5))) * (1. - smoothstep(.3, .9, px));
  }
  // Cells as mud has them when it has dried: how near a place is to the edge between two (0 on it), and the throw of its own cell.
  vec2 cells(vec3 p) {
    vec3 i = floor(p), f = fract(p); float a = 9., b = 9., id = 0.;
    for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec3 g = vec3(x, y, z), c = i + g, o = vec3(thrown(c), thrown(c + 19.7), thrown(c + 47.3)) * .86 + .07 + g - f; float d = dot(o, o);
      if (d < a) { b = a; a = d; id = thrown(c + 71.1); } else if (d < b) b = d;
    }
    return vec2(sqrt(b) - sqrt(a), id);
  }
  vec3 roomSeen(vec3 d, float r) {
    float s = .05 + r * .75;
    vec3 c = mix(vec3(.030,.036,.052), vec3(.055,.072,.110), smoothstep(-s, s, d.y));
    float strips = smoothstep(.10 + s, .02 - s * .2, abs(d.z - .30 - .25 * d.x)) * smoothstep(.55 - s, .62 + s * .2, d.y);
    float warm = smoothstep(.40 + s * .8, .06, length(vec2(d.x + .80, (d.y - .20) * .8))) * smoothstep(-.35, .2, d.z);
    float cold = smoothstep(.1 - s, .9, d.x) * smoothstep(.75 + s, .1, abs(d.y - .15)) * smoothstep(.75, .1, d.z);
    float low = smoothstep(.0, -.9, d.y);
    return c + (strips * vec3(1.35,1.6,1.8) + warm * vec3(1.9,.98,.40)) * mix(1., .34, r) + cold * vec3(.13,.32,.42) * mix(1., .5, r) + low * vec3(.05,.045,.05);
  }
`;

/** The coat of a figure of its own make. It goes pale with a blow and dark out of the light, as everything of the cast does. */
export function coatOf(name: string, recipe: Recipe): { readonly material: THREE.MeshStandardMaterial; readonly flinch: THREE.IUniform; readonly charge: THREE.IUniform } {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true }), flinch = { value: 0 }, charge = { value: 0 };
  material.customProgramCacheKey = () => `forged ${name}`;
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { flinch, charge }, recipe.uniforms);
    shader.vertexShader = `attribute vec4 way; attribute vec4 shade; varying vec3 rest; varying vec4 vWay; varying vec4 sunk; varying vec3 faces, seen;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n rest = position; vWay = way; sunk = shade; faces = normal; seen = normalize(transformedNormal);');
    shader.fragmentShader = `varying vec3 rest; varying vec4 vWay; varying vec4 sunk; varying vec3 faces, seen; uniform float flinch, charge;\n${NOISE}\n${recipe.before ?? ''}
      void made(int kind, vec3 p, vec4 w, float px, inout Made m) {\n${recipe.made}\n}\n${shader.fragmentShader}`
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        Made m = Made(diffuseColor.rgb, .6, 0., 0., vec3(0.), ${(recipe.rim ?? 1).toFixed(2)});
        vec3 across = dFdx(rest), upward = dFdy(rest);
        float px = max(length(across), length(upward));
        made(int(vWay.w + .5), rest, vWay, px, m);
        diffuseColor.rgb = max(m.c, vec3(0.)); roughnessFactor = clamp(m.rough, .06, 1.); metalnessFactor = clamp(m.metal, 0., 1.);
        {
          vec3 at = -vViewPosition, sx = dFdx(at), sy = dFdy(at), r1 = cross(sy, normal), r2 = cross(normal, sx);
          float per = length(sx) / max(1e-6, length(across)), det = dot(sx, r1), h = m.high * per;
          vec3 slope = sign(det) * (clamp(dFdx(h), -.75 * length(sx), .75 * length(sx)) * r1 + clamp(dFdy(h), -.75 * length(sy), .75 * length(sy)) * r2);
          normal = normalize(abs(det) * normal - slope);
        }`)
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= directLight.direction.z > 0.0 ? sunk.y : sunk.z;'))
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= .74 * pow(sunk.x, 1.4);')
      .replace('#include <opaque_fragment>', `
        float facing = saturate(dot(normal, geometryViewDir)), open = sunk.x;
        vec3 own = mix(vec3(.04), diffuseColor.rgb, metalnessFactor), back = own + (max(vec3(1. - roughnessFactor), own) - own) * pow(1. - facing, 5.);
        outgoingLight += roomSeen(reflect(-geometryViewDir, normal), roughnessFactor) * back * mix(open * open, open, roughnessFactor) * 1.5 * step(0., m.rim);
        float edge = pow(1. - facing, 3.);
        outgoingLight += vec3(.28,.67,.69) * edge * (.34 + normal.y * .26 + .2 * charge) * max(m.rim, 0.) * open;
        outgoingLight += m.lit;
        outgoingLight *= diffuse;
        outgoingLight = mix(outgoingLight, vec3(1.3,1.26,1.15), flinch);
        #include <opaque_fragment>`);
  };
  return { material, flinch, charge };
}

/** A shape that is drawn many times over beside a figure, of one of the things that is made of. No shadow lies on it. */
export function forged(geometry: THREE.BufferGeometry, kind: number): THREE.BufferGeometry {
  const n = geometry.getAttribute('position').count;
  geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  geometry.setAttribute('way', new THREE.BufferAttribute(Float32Array.from({ length: n * 4 }, (_, k) => (k % 4 === 3 ? kind : 0)), 4));
  geometry.setAttribute('shade', new THREE.BufferAttribute(new Uint8Array(n * 4).fill(235), 4, true));
  geometry.deleteAttribute('uv');
  return geometry;
}

// ---- the figure ----------------------------------------------------------------------------------------------------------

/** The bones a place hangs on and how much on each. */
export type Hold = readonly (readonly [bone: THREE.Bone, share: number])[];
/** A bead of a rope: where it goes, how thick it is there and what it hangs on. */
export type Bead = { readonly at: Vec; readonly r: number; readonly on: Hold };
type Look = { readonly tint?: (x: number, y: number, z: number) => number; readonly id?: number; /** What `w.xy` says of each of its places, where that is not where it is. */ readonly at?: (n: number) => readonly [number, number]; /** It is hidden among the others only as it was shaped, and comes out of there: no shadow of theirs lies on it. */ readonly bare?: true };

/** What is shaped already, by the figure's name: several of a kind, a card's picture and the Site's book all have the one. */
const SHAPED = new Map<string, THREE.BufferGeometry>();

/** A figure that was shaped beside the page (forge-ahead.ts), as numbers. */
export type Forged = { readonly name: string; readonly index: Uint32Array; readonly all: readonly (readonly [attribute: string, numbers: Float32Array | Uint16Array | Uint8Array, wide: number, share: boolean])[] };
/** What has been shaped so far, each told once. */
export function* forgedSoFar(told: Set<string>): Generator<Forged> {
  for (const [name, g] of SHAPED) if (!told.has(name)) { told.add(name); yield { name, index: g.index!.array as Uint32Array, all: Object.entries(g.attributes).map(([key, a]) => [key, a.array as Float32Array, a.itemSize, a.normalized] as const) }; }
}
/** Puts such numbers where the page finds them, unless it was quicker. */
export function takesForged({ name, index, all }: Forged): void {
  if (SHAPED.has(name)) return;
  const g = new THREE.BufferGeometry();
  g.setIndex(new THREE.BufferAttribute(index, 1));
  for (const [key, numbers, wide, share] of all) g.setAttribute(key, new THREE.BufferAttribute(numbers, wide, share));
  g.computeBoundingBox();
  SHAPED.set(name, g);
}

/** Numbers that go on growing. */
class Row<T extends Float32Array | Uint32Array | Uint16Array | Uint8Array> {
  all: T; at = 0;
  constructor(first: T) { this.all = first; }
  room(more: number): void {
    if (this.at + more <= this.all.length) return;
    const next = new (this.all.constructor as new (n: number) => T)(max(this.all.length * 2, this.at + more));
    next.set(this.all); this.all = next;
  }
  done(): T { return this.all.slice(0, this.at) as T; }
}

/**
 * How a figure of iron is drawn that the stage has `x` by `y` of its size: the stage squeezes a figure flatter by a part and six tenths of that broader (packages/shell/src/stage/rig.ts `sx`, `sy`), and what is
 * left without it is how large it is on its way: what makes good the rest is `wide` and `tall`. `foot`: how far under its middle it stands, in its heights; `up`: what keeps it on the floor, for the stage has its middle over
 * its feet by so much of its height (stage.tsx `UNIT`, `MIDDLE`).
 */
export function unsqueezed(x: number, y: number, foot = -.5): { readonly wide: number; readonly tall: number; readonly up: number } {
  const size = (x + .6 * y) / 1.6;
  return { wide: size / x, tall: size / y, up: (size / y - 1) * (.53 / .92 + foot) };
}

export class Forge {
  /** Everything of it stands on this. */
  readonly root: THREE.Bone;
  /** Where the places told to `soft` and `rope` are counted from, for a part that is shaped as if it stood at 0. */
  from: Vec = V();
  /** Where the floor is, which throws no light back. */
  ground = 0;
  /** Whether it is to be shaped: the first of its kind. */
  readonly first: boolean;
  readonly material: THREE.MeshStandardMaterial;
  mesh: THREE.SkinnedMesh | null = null;
  private readonly stage: THREE.Object3D;
  private readonly ofCast: boolean;
  private readonly bones: THREE.Bone[] = [];
  private readonly points = new Row(new Float32Array(1 << 17));
  private readonly normals = new Row(new Float32Array(1 << 17));
  private readonly ways = new Row(new Float32Array(1 << 17));
  private readonly tints = new Row(new Float32Array(1 << 17));
  private readonly ons = new Row(new Uint16Array(1 << 17));
  private readonly shares = new Row(new Float32Array(1 << 17));
  private readonly index = new Row(new Uint32Array(1 << 18));
  private readonly bares: (readonly [from: number, to: number])[] = [];
  private readonly name: string;
  private readonly turn: number;

  /** `on`: the kit of a figure of the cast, or whatever else it is to stand on. */
  constructor(on: Kit | THREE.Object3D, name: string, turn: number, recipe: Recipe) {
    const kit = on instanceof THREE.Object3D ? null : on;
    this.name = name;
    this.turn = turn;
    this.first = !SHAPED.has(name);
    this.ofCast = kit !== null;
    this.stage = kit === null ? on as THREE.Object3D : kit.joint(kit.body);
    this.root = this.bone([0, 0, 0], null);
    const { material, flinch, charge } = coatOf(name, recipe);
    this.material = material;
    kit?.move((_time, attack) => { flinch.value = kit.mood.pale; charge.value = max(0, attack); });
  }

  /**
   * Has it stand straight and as tall as it is, whatever way the stage and the cast lean and flatten it for a blow: one whose feet
   * stay on the floor leans by its own parts, and iron is not squashed. The stage turns its figures after they have moved, so this is seen to as it is drawn.
   * `turn`: how far it is turned to him, for one of which no more than its head looks round at who points at it.
   * Regression (filmed, 2026-12-25): on its way into the cage the stage draws one as large as it was and has it grow smaller; that was taken for a
   * squeeze, and SCP-173, 914 and 079 were a third of their size within one picture and hung a cage's height over the floor.
   */
  upright({ body, move }: Kit, turn?: number): void {
    if (turn !== undefined) move(() => { body.rotation.y = -turn; });
    const update = THREE.Object3D.prototype.updateMatrixWorld;
    body.updateMatrixWorld = function (force) {
      const rig = body.parent, stage = rig?.parent?.parent?.parent ?? null, { x, y, z } = stage?.scale ?? { x: 1, y: 1, z: 1 };
      body.rotation.x = 0;
      body.rotation.z = -(stage?.rotation.z ?? 0);
      if (rig !== null && x > 0 && y > 0) {
        const { wide, tall, up } = unsqueezed(x / z, y / z, rig.position.y);
        body.scale.set(wide, tall, 1); body.position.y = up / (rig.scale.y || 1);
      }
      update.call(body, force);
    };
  }

  /** A bone at a point of another one's, as it stands at rest. */
  bone(at: Point = [0, 0, 0], parent: THREE.Bone | null = this.root): THREE.Bone {
    const bone = new THREE.Bone();
    bone.position.set(...at);
    (parent ?? this.stage).add(bone);
    this.bones.push(bone);
    return bone;
  }

  /** Every bone is where it stands at rest: from here on shapes can be put on them. */
  stands(): void { this.root.updateMatrixWorld(true); }

  /** Puts a shape on one bone, in that bone's own measure. */
  put(on: THREE.Bone, kind: number, color: number, geometry: THREE.BufferGeometry, { tint, id = 0, at, bare }: Look = {}): void {
    if (!this.first) return;
    if (bare) this.bares.push([this.points.at / 3, this.points.at / 3 + geometry.getAttribute('position').count]);
    const p = geometry.getAttribute('position').array as Float32Array, n = geometry.getAttribute('normal').array as Float32Array, many = p.length / 3, c = new THREE.Color(color);
    const from = this.points.at / 3, m = on.matrixWorld.elements, b = this.bones.indexOf(on), index = geometry.index?.array ?? Uint32Array.from({ length: many }, (_, i) => i);
    for (const [row, by] of [[this.points, 3], [this.normals, 3], [this.ways, 4], [this.tints, 3], [this.ons, 4], [this.shares, 4]] as const) row.room(many * by);
    this.index.room(index.length);
    for (let i = 0; i < many; i++) {
      const x = p[i * 3]!, y = p[i * 3 + 1]!, z = p[i * 3 + 2]!, u = n[i * 3]!, v = n[i * 3 + 1]!, w = n[i * 3 + 2]!, s = tint === undefined ? 1 : tint(x, y, z);
      this.points.all[this.points.at++] = m[0]! * x + m[4]! * y + m[8]! * z + m[12]!; this.points.all[this.points.at++] = m[1]! * x + m[5]! * y + m[9]! * z + m[13]!; this.points.all[this.points.at++] = m[2]! * x + m[6]! * y + m[10]! * z + m[14]!;
      this.normals.all[this.normals.at++] = m[0]! * u + m[4]! * v + m[8]! * w; this.normals.all[this.normals.at++] = m[1]! * u + m[5]! * v + m[9]! * w; this.normals.all[this.normals.at++] = m[2]! * u + m[6]! * v + m[10]! * w;
      const told = at?.(i); this.ways.all[this.ways.at++] = told?.[0] ?? x; this.ways.all[this.ways.at++] = told?.[1] ?? y; this.ways.all[this.ways.at++] = id === 0 ? z : id; this.ways.all[this.ways.at++] = kind;
      this.tints.all[this.tints.at++] = c.r * s; this.tints.all[this.tints.at++] = c.g * s; this.tints.all[this.tints.at++] = c.b * s;
      for (let k = 0; k < 4; k++) { this.ons.all[this.ons.at++] = k === 0 ? b : 0; this.shares.all[this.shares.at++] = k === 0 ? 1 : 0; }
    }
    for (let i = 0; i < index.length; i++) this.index.all[this.index.at++] = from + index[i]!;
    geometry.dispose();
  }

  /** Puts a shape on that hangs on several bones from place to place, in the figure's own measure. */
  soft(kind: number, color: number, geometry: THREE.BufferGeometry, holds: (x: number, y: number, z: number, n: number) => Hold, look: Look = {}): void {
    if (!this.first) return;
    const from = this.points.at / 3, p = geometry.getAttribute('position').array.slice() as Float32Array, many = p.length / 3;
    this.put(this.root, kind, color, geometry.translate(this.from.x, this.from.y, this.from.z), look);
    for (let i = 0; i < many; i++) {
      const on = holds(p[i * 3]!, p[i * 3 + 1]!, p[i * 3 + 2]!, i), sum = on.reduce((s, [, share]) => s + share, 0) || 1;
      for (let k = 0; k < 4; k++) { this.ons.all[(from + i) * 4 + k] = on[k] === undefined ? 0 : this.bones.indexOf(on[k]![0]); this.shares.all[(from + i) * 4 + k] = on[k] === undefined ? 0 : on[k]![1] / sum; }
    }
  }

  /** A rope through its beads, in the figure's own measure, `round` sides to it and `fine` rings from one bead to the next. */
  rope(kind: number, color: number, beads: readonly Bead[], round = 6, fine = 3, id = 0): void {
    if (!this.first || beads.length < 2) return;
    const last = beads.length - 1, rings = last * fine + 1, row = round + 1, c = new THREE.Color(color), from = this.points.at / 3;
    for (const [r, by] of [[this.points, 3], [this.normals, 3], [this.ways, 4], [this.tints, 3], [this.ons, 4], [this.shares, 4]] as const) r.room(rings * row * by);
    this.index.room((rings - 1) * round * 6);
    const way = V(), out = V(1, 0, 0), side = V(), p = V(), q = V(); let long = 0;
    for (let i = 0; i < rings; i++) {
      const n = min(last - 1, floor(i / fine)), u = i / fine - n, a = beads[max(0, n - 1)]!, b = beads[n]!, d = beads[n + 1]!, e = beads[min(last, n + 2)]!, u2 = u * u, u3 = u2 * u;
      const w0 = .5 * (-u3 + 2 * u2 - u), w1 = .5 * (3 * u3 - 5 * u2 + 2), w2 = .5 * (-3 * u3 + 4 * u2 + u), w3 = .5 * (u3 - u2), d0 = .5 * (-3 * u2 + 4 * u - 1), d1 = .5 * (9 * u2 - 10 * u), d2 = .5 * (-9 * u2 + 8 * u + 1), d3 = .5 * (3 * u2 - 2 * u);
      p.copy(this.from).addScaledVector(a.at, w0).addScaledVector(b.at, w1).addScaledVector(d.at, w2).addScaledVector(e.at, w3);
      way.set(0, 0, 0).addScaledVector(a.at, d0).addScaledVector(b.at, d1).addScaledVector(d.at, d2).addScaledVector(e.at, d3).normalize();
      if (i === 0) { if (Math.abs(way.x) > .9) out.set(0, 1, 0); } else long += p.distanceTo(q);
      q.copy(p);
      out.addScaledVector(way, -out.dot(way)).normalize(); side.crossVectors(way, out);
      const r = b.r + (d.r - b.r) * u, lean = (b.r - d.r) / max(1e-3, b.at.distanceTo(d.at));
      // What holds it, from one bead's bones to the next one's.
      const holds: [number, number][] = [];
      for (const [list, much] of [[b.on, 1 - u], [d.on, u]] as const) for (const [bone, share] of list) { const k = this.bones.indexOf(bone), had = holds.find(h => h[0] === k); if (had === undefined) holds.push([k, share * much]); else had[1] += share * much; }
      holds.sort((x, y) => y[1] - x[1]); holds.length = min(4, holds.length);
      const sum = holds.reduce((s, h) => s + h[1], 0);
      for (let k = 0; k <= round; k++) {
        const t = k / round * TAU, s = sin(t), co = cos(t), nx = out.x * co + side.x * s, ny = out.y * co + side.y * s, nz = out.z * co + side.z * s;
        this.points.all[this.points.at++] = p.x + nx * r; this.points.all[this.points.at++] = p.y + ny * r; this.points.all[this.points.at++] = p.z + nz * r;
        const l = 1 / sqrt(1 + lean * lean);
        this.normals.all[this.normals.at++] = (nx + way.x * lean) * l; this.normals.all[this.normals.at++] = (ny + way.y * lean) * l; this.normals.all[this.normals.at++] = (nz + way.z * lean) * l;
        this.ways.all[this.ways.at++] = k / round; this.ways.all[this.ways.at++] = long; this.ways.all[this.ways.at++] = id; this.ways.all[this.ways.at++] = kind;
        this.tints.all[this.tints.at++] = c.r; this.tints.all[this.tints.at++] = c.g; this.tints.all[this.tints.at++] = c.b;
        for (let h = 0; h < 4; h++) { this.ons.all[this.ons.at++] = holds[h]?.[0] ?? 0; this.shares.all[this.shares.at++] = holds[h] === undefined ? 0 : holds[h]![1] / sum; }
      }
      if (i === 0) continue;
      for (let k = 0; k < round; k++) { const x = from + (i - 1) * row + k, y = x + row; for (const v of [x, x + 1, y, x + 1, y + 1, y]) this.index.all[this.index.at++] = v; }
    }
  }

  /** Makes one mesh of it, once everything is on it. `cells`: how finely it is asked what lies in whose shadow; `body`: the box it is measured by, where something of it lies out beside it. */
  finish(cells = 44, body?: readonly [low: Point, high: Point]): void {
    let geometry = SHAPED.get(this.name);
    if (geometry === undefined) {
      const points = this.points.done(), normals = this.normals.done(), index = this.index.done();
      geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(points, 3));
      geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(this.tints.done(), 3));
      geometry.setAttribute('way', new THREE.BufferAttribute(this.ways.done(), 4));
      geometry.setAttribute('skinIndex', new THREE.BufferAttribute(this.ons.done(), 4));
      geometry.setAttribute('skinWeight', new THREE.BufferAttribute(this.shares.done(), 4));
      const shade = shaded(points, normals, index, this.turn, cells, this.ground);
      for (const [from, to] of this.bares) shade.fill(225, from * 4, to * 4);
      geometry.setAttribute('shade', new THREE.BufferAttribute(shade, 4, true));
      geometry.setIndex(new THREE.BufferAttribute(index, 1));
      geometry.computeBoundingBox();
      SHAPED.set(this.name, geometry);
    }
    const mesh = new THREE.SkinnedMesh(join(geometry), this.material), inverses = this.bones.map(bone => bone.matrixWorld.clone().invert());
    // Its bones take it further than it was shaped.
    mesh.frustumCulled = false;
    this.stage.add(mesh);
    mesh.bind(new THREE.Skeleton(this.bones, inverses), new THREE.Matrix4());
    this.mesh = mesh;
    if (this.ofCast) measuredOnce(mesh, body === undefined ? geometry.boundingBox! : new THREE.Box3(V(...body[0]), V(...body[1])));
  }
}

/**
 * As a figure is built its box is measured point by point, each led by its bones (../cast.ts): a twentieth of a second for one of these, every time
 * one is built. It stands then as it was shaped, so that one time each point answers with a corner of the box it was shaped in.
 */
function measuredOnce(mesh: THREE.SkinnedMesh, { min: a, max: b }: THREE.Box3): void {
  const last = mesh.geometry.getAttribute('position').count - 1;
  mesh.getVertexPosition = (k, to) => {
    if (k === last) delete (mesh as { getVertexPosition?: unknown }).getVertexPosition;
    return to.set(k & 1 ? b.x : a.x, k & 2 ? b.y : a.y, k & 4 ? b.z : a.z);
  };
}

// ---- a case with round corners -------------------------------------------------------------------------------------------

/** One place along a case that runs along z: how deep in it is, where its middle is, how wide and high it is there and how round its corners are. */
export type Rib = readonly [z: number, x: number, y: number, wide: number, high: number, r: number];
/** A skin over such ribs, open at both ends. Two ribs that meet at a corner keep it sharp. */
export function hull(ribs: readonly Rib[], corner = 4): THREE.BufferGeometry {
  // Round the corners, against the clock from the right one below, as one looks at it from the front.
  const round: (readonly [sx: number, sy: number, nx: number, ny: number])[] = [];
  for (const [sx, sy, from] of [[1, -1, -PI / 2], [1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI]] as const) for (let k = 0; k <= corner; k++) { const a = from + k / corner * PI / 2; round.push([sx, sy, cos(a), sin(a)]); }
  round.push(round[0]!);
  const row = round.length, at = ([z, x, y, w, h, r]: Rib, [sx, sy, nx, ny]: typeof round[number]): Point => [x + sx * (w / 2 - r) + nx * r, y + sy * (h / 2 - r) + ny * r, z];
  const points: number[] = [], normals: number[] = [], index: number[] = [], a = V(), b = V(), n = V();
  /** The way out at a point of a stretch between two ribs: across the way along it and the way round it. */
  const out = (k: number, p: typeof round[number]): Vec => a.set(...at(ribs[k + 1]!, p)).sub(b.set(...at(ribs[k]!, p))).normalize().cross(n.set(-p[3], p[2], 0)).normalize().clone();
  for (let k = 0; k < ribs.length - 1; k++) {
    const from = points.length / 3;
    for (const [end, other] of [[k, k - 1], [k + 1, k + 1]] as const) for (const p of round) {
      const own = out(k, p), next = other < 0 || other > ribs.length - 2 ? own : out(other, p);
      points.push(...at(ribs[end]!, p));
      const m = own.dot(next) > .55 ? own.add(next).normalize() : own;
      normals.push(m.x, m.y, m.z);
    }
    for (let i = 0; i < row - 1; i++) { const p = from + i, q = p + row; index.push(p, q, p + 1, p + 1, q, q + 1); }
  }
  return shape(points, normals, index);
}
