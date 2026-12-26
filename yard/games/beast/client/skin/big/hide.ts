import * as THREE from 'three';
import { join } from '../../../../../packages/shell/src/cinema/shared.ts';
import type { Kit } from '../kit.ts';
import { gloss } from '../kit.ts';
import { type Skin, TINTS, type V3 } from './clay.ts';

// What a body out of clay (clay.ts) wears, and how it hangs on its bones (2026-12-24): bare skin, scales or shell. A picture of the
// hide is laid on it from three sides, so no seam runs anywhere, and its wrinkles take the light as it falls, however the
// limb under them is turned. Every point says for itself how deep they are there, how wet it is, how much light comes
// through it, and how loose it hangs. One kind is shaped once and lies on the graphics card once, whoever wears it.

const { sqrt, min, max, floor, abs, PI, sin, cos } = Math;
export type Rgb = readonly [red: number, green: number, blue: number];
const COLOR = new THREE.Color();
/** A colour as the light reckons with it. */
export const lit = (hex: number): Rgb => { COLOR.setHex(hex); return [COLOR.r, COLOR.g, COLOR.b]; };
export const mixed = (a: Rgb, b: Rgb, k: number): Rgb => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const step = (x: number, from: number, to: number): number => { const u = min(1, max(0, (x - from) / (to - from))); return u * u * (3 - 2 * u); };

/** A place of a skin as it is painted: where, which way it looks, how open it lies to the light and how much of each tint it has. */
export type Spot = { x: number; y: number; z: number; nx: number; ny: number; nz: number; open: number; /** Which point of its shape. */ n: number; readonly tint: Float32Array };
/** And what it is there: its colour; how much of a metal (below 0 duller than the kit's own), how much it glows and how much more rim it takes (kit.ts `coat`); how deep its hide is, how wet, how much light comes through, how loose it hangs. */
export type Look = { r: number; g: number; b: number; metal: number; glow: number; rim: number; deep: number; wet: number; thin: number; loose: number };
export type Paint = (at: Spot, out: Look) => void;
/** Which bone, or bones and how much on each, a place hangs on. */
export type Hung = number | ((x: number, y: number, z: number, n: number) => readonly (readonly [bone: number, share: number])[]);

/** Everything a creature is made of, put together as one. */
type Part = { readonly count: number; readonly at: Float32Array; readonly out: Float32Array; readonly colors: Float32Array; readonly coats: Float32Array; readonly hides: Float32Array; readonly on: Uint8Array; readonly shares: Float32Array; readonly index: ArrayLike<number>; readonly turned: boolean };
export class Flesh {
  private readonly parts: Part[] = [];
  private readonly spot: Spot = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, open: 1, n: 0, tint: new Float32Array(TINTS) };
  private readonly look: Look = { r: 1, g: 1, b: 1, metal: 0, glow: 0, rim: 0, deep: 0, wet: 0, thin: 0, loose: 0 };

  private part(count: number, at: Float32Array, out: Float32Array, on: Uint8Array, shares: Float32Array, index: ArrayLike<number>, turned: boolean, paint: Paint, open: Float32Array | null, tints: Float32Array | null): void {
    const { spot, look } = this, colors = new Float32Array(count * 3), coats = new Float32Array(count * 3), hides = new Float32Array(count * 4);
    spot.tint.fill(0);
    for (let n = 0, i = 0, j = 0; n < count; n++, i += 3, j += 4) {
      spot.x = at[i]!; spot.y = at[i + 1]!; spot.z = at[i + 2]!; spot.nx = out[i]!; spot.ny = out[i + 1]!; spot.nz = out[i + 2]!; spot.open = open === null ? 1 : open[n]!; spot.n = n;
      if (tints !== null) for (let k = 0; k < TINTS; k++) spot.tint[k] = tints[n * TINTS + k]!;
      look.metal = look.glow = look.rim = look.deep = look.wet = look.thin = look.loose = 0;
      paint(spot, look);
      colors[i] = look.r; colors[i + 1] = look.g; colors[i + 2] = look.b;
      coats[i] = look.metal; coats[i + 1] = look.glow; coats[i + 2] = look.rim;
      hides[j] = look.deep; hides[j + 1] = look.wet; hides[j + 2] = look.thin; hides[j + 3] = look.loose;
    }
    this.parts.push({ count, at, out, colors, coats, hides, on, shares, index, turned });
  }
  /** A skin out of clay. `mirror`: it is one half, and this says which bone stands on the other side for each. */
  clay(skin: Skin, paint: Paint, mirror?: (bone: number) => number): this {
    this.part(skin.count, skin.position, skin.normal, skin.bones, skin.shares, skin.index, false, paint, skin.open, skin.tints);
    if (mirror === undefined) return this;
    const flipped = (from: Float32Array): Float32Array => { const to = from.slice(); for (let i = 2; i < to.length; i += 3) to[i] = -to[i]!; return to; };
    this.part(skin.count, flipped(skin.position), flipped(skin.normal), skin.bones.map(mirror), skin.shares, skin.index, true, paint, skin.open, skin.tints);
    return this;
  }
  /** Any other shape, as it stands in the creature's own measure: a tooth, a claw, an ear, a plate. */
  shape(geometry: THREE.BufferGeometry, hung: Hung, paint: Paint): this {
    const p = geometry.getAttribute('position'), q = geometry.getAttribute('normal'), count = p.count, on = new Uint8Array(count * 4), shares = new Float32Array(count * 4);
    for (let n = 0; n < count; n++) {
      if (typeof hung === 'number') { on[n * 4] = hung; shares[n * 4] = 1; continue; }
      const all = hung(p.getX(n), p.getY(n), p.getZ(n), n), sum = all.reduce((s, [, share]) => s + share, 0);
      all.forEach(([bone, share], k) => { if (k < 4) { on[n * 4 + k] = bone; shares[n * 4 + k] = share / sum; } });
    }
    this.part(count, p.array as Float32Array, q.array as Float32Array, on, shares, geometry.index?.array ?? Uint32Array.from({ length: count }, (_, k) => k), false, paint, null, null);
    geometry.dispose();
    return this;
  }
  /** A thorn, a tooth or a claw from its root to its point, bent toward `bend` on the way. */
  thorn(on: Hung, root: V3, point: V3, thick: number, paint: Paint, { bend = [0, 0, 0], flat = 1, round = 7, rows = 5 }: { readonly bend?: V3; readonly flat?: number; readonly round?: number; readonly rows?: number } = {}): this {
    return this.shape(thorn(root, point, thick, bend, flat, round, rows), on, paint);
  }

  done(): THREE.BufferGeometry {
    const { parts } = this, g = new THREE.BufferGeometry(), many = parts.reduce((s, x) => s + x.count, 0), index = new (many > 65535 ? Uint32Array : Uint16Array)(parts.reduce((s, x) => s + x.index.length, 0));
    let from = 0, i = 0;
    for (const { count, index: own, turned } of parts) {
      for (let k = 0; k < own.length; k += 3, i += 3) { index[i] = from + own[k]!; index[i + 1] = from + own[k + (turned ? 2 : 1)]!; index[i + 2] = from + own[k + (turned ? 1 : 2)]!; }
      from += count;
    }
    g.setIndex(new THREE.BufferAttribute(index, 1));
    const lay = (name: string, all: Float32Array | Uint8Array, wide: number, of: (part: Part) => Float32Array | Uint8Array): void => { let at = 0; for (const x of parts) { all.set(of(x), at); at += x.count * wide; } g.setAttribute(name, new THREE.BufferAttribute(all, wide)); };
    lay('position', new Float32Array(many * 3), 3, (x) => x.at);
    lay('normal', new Float32Array(many * 3), 3, (x) => x.out);
    lay('color', new Float32Array(many * 3), 3, (x) => x.colors);
    lay('coat', new Float32Array(many * 3), 3, (x) => x.coats);
    lay('hide', new Float32Array(many * 4), 4, (x) => x.hides);
    lay('skinIndex', new Uint8Array(many * 4), 4, (x) => x.on);
    lay('skinWeight', new Float32Array(many * 4), 4, (x) => x.shares);
    return g;
  }
}

/** A thorn from its root to its point, round and bent, thickest at its root: its point is one point. */
export function thorn(root: V3, point: V3, thick: number, bend: V3 = [0, 0, 0], flat = 1, round = 7, rows = 5): THREE.BufferGeometry {
  const at: number[] = [], index: number[] = [], mid = (t: number): V3 => { const b = 4 * t * (1 - t); return [root[0] + (point[0] - root[0]) * t + bend[0] * b, root[1] + (point[1] - root[1]) * t + bend[1] * b, root[2] + (point[2] - root[2]) * t + bend[2] * b]; };
  const a = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), z = new THREE.Vector3(0, 0, 1), x = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i <= rows; i++) {
    const t = i / rows, p = mid(t), q = mid(t + .02), o = mid(t - .02), r = thick * (1 - t) ** .75 * (1 - .06 * t);
    a.set(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize();
    u.crossVectors(Math.abs(a.z) > .8 ? x : z, a).normalize(); v.crossVectors(a, u);
    for (let k = 0; k < round; k++) { const w = k / round * 2 * PI, c = cos(w) * r, d = sin(w) * r * flat; at.push(p[0] + u.x * c + v.x * d, p[1] + u.y * c + v.y * d, p[2] + u.z * c + v.z * d); }
  }
  for (let i = 0; i < rows; i++) for (let k = 0; k < round; k++) { const m = i * round + k, n = i * round + (k + 1) % round; index.push(m, n, m + round, n, n + round, m + round); }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.computeVertexNormals();
  return g;
}

// ---- the pictures of the hides -----------------------------------------------------------------------------------------------

/** A picture of a hide 256 points on a side that meets itself all round: which way it slopes at each point (red and green), how high it is there (blue) and how its colour drifts (alpha). */
function pictured(high: (u: number, v: number) => number, steep: number, drift: (u: number, v: number) => number): THREE.DataTexture {
  const W = 256, h = new Float32Array(W * W), data = new Uint8Array(W * W * 4);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) h[y * W + x] = high(x / W, y / W);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const at = y * W + x, r = y * W + (x + 1) % W, l = y * W + (x + W - 1) % W, u = (y + 1) % W * W + x, d = (y + W - 1) % W * W + x;
    data[at * 4] = 127.5 + 127 * min(1, max(-1, steep * (h[r]! - h[l]!)));
    data[at * 4 + 1] = 127.5 + 127 * min(1, max(-1, steep * (h[u]! - h[d]!)));
    data[at * 4 + 2] = 255 * min(1, max(0, h[at]!));
    data[at * 4 + 3] = 255 * min(1, max(0, drift(x / W, y / W)));
  }
  return textured(data);
}
function textured(data: Uint8Array): THREE.DataTexture {
  const W = Math.sqrt(data.length / 4), map = new THREE.DataTexture(data as Uint8Array<ArrayBuffer>, W, W);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}
/** A smooth height, -1 to 1, that meets itself after `wide` by `high` of its own steps, and lies along no line of its net. */
function waves(wide: number, high: number, salt: number): (u: number, v: number) => number {
  const ways = Float32Array.from({ length: wide * high * 2 }, (_, k) => { const a = sin((k >> 1) * 127.1 + salt * 311.7) * 43758.5453, w = 2 * PI * (a - floor(a)); return k % 2 === 0 ? cos(w) : sin(w); });
  const at = (i: number, j: number, x: number, y: number): number => { const k = 2 * ((((j % high) + high) % high) * wide + ((i % wide) + wide) % wide); return ways[k]! * x + ways[k + 1]! * y; };
  return (u, v) => { const x = u * wide, y = v * high, i = floor(x), j = floor(y), a = x - i, b = y - j, s = a * a * a * (a * (a * 6 - 15) + 10), t = b * b * b * (b * (b * 6 - 15) + 10), p = at(i, j, a, b), q = at(i, j + 1, a, b - 1); return 1.5 * ((p + (at(i + 1, j, a - 1, b) - p) * s) * (1 - t) + (q + (at(i + 1, j + 1, a - 1, b - 1) - q) * s) * t); };
}
/** Scales: every point belongs to the nearest of its middles, `n` by `m` of them, no two alike; how far it is from the border to the next, 0 to 1, and which one it is. */
function scales(n: number, m: number, loose: number): (u: number, v: number) => readonly [number, number] {
  const at = Float32Array.from({ length: n * m * 2 }, (_, i) => { const k = i >> 1, a = i % 2 === 0 ? sin(k * 12.9898 + 4.1) * 43758.5453 : sin(k * 78.233 + 1.7) * 24634.6345, o = (a - floor(a) - .5) * loose; return i % 2 === 0 ? .25 + .5 * (floor(k / n) % 2) + o : .5 + o; });
  return (u, v) => {
    const x = u * n, y = v * m, i = floor(x), j = floor(y);
    let one = 99, two = 99, who = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const k = (((j + b) % m + m) % m) * n + ((i + a) % n + n) % n, dx = i + a + at[2 * k]! - x, dy = j + b + at[2 * k + 1]! - y, d = sqrt(dx * dx + dy * dy);
      if (d < one) { two = one; one = d; who = k; } else if (d < two) two = d;
    }
    return [min(1, 1.6 * (two - one)), who];
  };
}
const MADE = new Map<string, THREE.DataTexture>();
const once = (name: string, make: () => THREE.DataTexture): THREE.DataTexture => { let map = MADE.get(name); if (map === undefined) MADE.set(name, (map = make())); return map; };
/** The hides there are: bare skin in fine creases, a reptile's scales, and the pitted shell of an egg. */
export const HIDES = {
  bare: (): THREE.DataTexture => once('bare', () => {
    const cells = scales(26, 34, .95), pores = scales(64, 64, .9), bends = waves(5, 5, 1), long = waves(9, 22, 2), slow = waves(4, 4, 3), mid = waves(12, 12, 4);
    return pictured((u, v) => { const w = .03 * bends(u, v), o = .03 * bends(v, u), [e] = cells(u + w, v + o), [p] = pores(u, v), a = 1 - abs(long(u + 2 * w, v + 2 * o)); return .42 * sqrt(e) + .34 * a * a * a + .16 * sqrt(p) + .08; }, 1.35, (u, v) => .5 + .34 * slow(u, v) + .3 * mid(u, v));
  }),
  scaled: (): THREE.DataTexture => once('scaled', () => {
    const large = scales(10, 12, .8), small = scales(38, 38, .85), rough = waves(40, 40, 5), slow = waves(6, 6, 6);
    return pictured((u, v) => { const [e, k] = large(u, v), [f] = small(u, v); return .06 + .62 * sqrt(min(1, 1.7 * e)) * (.76 + .24 * ((k * .618) % 1)) + .16 * sqrt(f) + .1 * rough(u, v); }, 1.3, (u, v) => .62 * ((large(u, v)[1] * .618) % 1) + .38 * (.5 + .5 * slow(u, v)));
  }),
  shell: (): THREE.DataTexture => once('shell', () => {
    const streaks = waves(14, 5, 7), rough = waves(30, 22, 8), fine = waves(70, 60, 9), slow = waves(5, 3, 10), pits = scales(46, 46, .95);
    return pictured((u, v) => .5 + .26 * streaks(u, v) + .2 * rough(u, v) + .1 * fine(u, v) - .3 * max(0, .28 - pits(u, v)[0]), 2.4, (u, v) => { const a = 1 - abs(streaks(u, v)); return .62 * a * a * a + .38 * (.5 + .5 * slow(u, v)); });
  }),
} as const;
export type Hide = keyof typeof HIDES;

/** The room as it is seen in what is wet, by a direction from it (fodder/coats.ts has the same lamps). */
const SEEN = `
  vec3 roomIn(vec3 d) {
    float strip = smoothstep(.16, .02, abs(d.z - .30 - .25 * d.x)) * smoothstep(.45, .62, d.y);
    float pane = smoothstep(.34, .2, abs(d.x + .55)) * smoothstep(.34, .2, abs(d.y - .38)) * smoothstep(-.1, .1, d.z);
    float back = smoothstep(-.3, -.8, d.z) * smoothstep(-.25, .5, d.y);
    return vec3(.012,.02,.034) + strip * vec3(1.5,1.8,2.) + pane * vec3(1.,.78,.55) + back * vec3(.16,.42,.46);
  }`;

/** How a creature's coat is made: which hide, how many of its pictures go on one unit of the creature, and the same for the fine one seen from near; how it trembles is said each frame. */
export type Coat = { readonly hide: Hide; readonly size: number; readonly fine: number; readonly deep?: number };
export type Worn = { readonly material: THREE.MeshStandardMaterial; /** The clock its loose skin trembles by, and how much. */ trembles(time: number, much: number): void; /** What shines by itself or comes through, as a share more. */ warms(much: number): void };

/** The coat over a creature: it goes pale with a blow and dark out of the light as everything of the cast does. */
export function worn(kit: Kit, { hide, size, fine, deep = 1 }: Coat): Worn {
  const { material, flinch, charge } = gloss(), base = material.onBeforeCompile, map = HIDES[hide]();
  const shakes = { value: new THREE.Vector2() }, warm = { value: 1 };
  material.userData['mimic'] = 'hide';
  material.userData['hide'] = { map, size, fine, deep, warm, shakes };
  material.customProgramCacheKey = () => 'big hide';
  material.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    Object.assign(shader.uniforms, { hideMap: { value: map }, hideSize: { value: new THREE.Vector3(size, fine, deep) }, hideShakes: shakes, hideWarm: warm });
    shader.vertexShader = `attribute vec4 hide; uniform vec2 hideShakes; varying vec3 vRest, vRestUp; varying vec4 vHide; varying mat3 vTurn;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vRest = position; vRestUp = normal; vHide = hide;
        transformed += normal * hide.w * hideShakes.y * (sin(hideShakes.x * 47. + position.y * .55) + .6 * sin(hideShakes.x * 71. - position.x * .8));
        #ifdef USE_SKINNING
          vTurn = normalMatrix * mat3(bindMatrixInverse * skinMatrix * bindMatrix);
        #else
          vTurn = normalMatrix;
        #endif
        // Only which way it is turned: a figure is drawn in another size on every stage.
        vTurn /= max(1e-6, length(vTurn[0]));`);
    shader.fragmentShader = `uniform sampler2D hideMap; uniform vec3 hideSize; uniform float hideWarm; varying vec3 vRest, vRestUp; varying vec4 vHide; varying mat3 vTurn; vec3 hideSlope;
      vec4 hideAt(vec3 p, vec3 w, inout vec3 slope, float much) {
        // A little sharper than the card would have it from afar: the scales are what one knows a hide by.
        vec4 a = texture2D(hideMap, p.zy, -.6), b = texture2D(hideMap, p.xz + .37, -.6), c = texture2D(hideMap, p.xy + .71, -.6);
        slope += much * (w.x * vec3(0., a.g - .5, a.r - .5) + w.y * vec3(b.r - .5, 0., b.g - .5) + w.z * vec3(c.r - .5, c.g - .5, 0.));
        return a * w.x + b * w.y + c * w.z;
      }
      ${SEEN}\n${shader.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 sides = pow(abs(normalize(vRestUp)), vec3(4.)); sides /= sides.x + sides.y + sides.z;
        hideSlope = vec3(0.);
        vec4 large = hideAt(vRest * hideSize.x, sides, hideSlope, 1.), small = hideAt(vRest * hideSize.y, sides, hideSlope, .55);
        float hollow = mix(1., .52 + .62 * large.b + .22 * (small.b - .5), min(1., vHide.x * hideSize.z));
        diffuseColor.rgb *= hollow * (1. + .34 * min(1., vHide.x) * (large.a - .5));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 lean = vTurn * hideSlope; lean -= normal * dot(normal, lean);
        normal = normalize(normal - 1.7 * vHide.x * hideSize.z * lean);`)
      .replace('#include <lights_physical_fragment>', 'roughnessFactor = mix(roughnessFactor + .22, .2, vHide.y) + .16 * vHide.x * (1. - large.b);\n#include <lights_physical_fragment>')
      .replace('diffuse * vColor.rgb * polish.y', 'diffuseColor.rgb * hideWarm * polish.y')
      .replace('outgoingLight *= diffuse;', `
        float facing = saturate(dot(normal, geometryViewDir));
        outgoingLight += roomIn(reflect(-geometryViewDir, normal)) * (.035 + .6 * pow(1. - facing, 4.)) * vHide.y * 1.3 * smoothstep(.25, .6, hollow);
        outgoingLight += diffuseColor.rgb * vHide.z * hideWarm * (.30 + 1.5 * max(0., dot(-normal, vec3(.37,.74,-.56))) * vec3(.8,.95,1.) + .9 * max(0., .35 - dot(normal, vec3(-.42,.70,.57))) * vec3(1.,.82,.74));
        outgoingLight *= diffuse;`);
  };
  kit.move((_time, attack) => { flinch.value = kit.mood.pale; charge.value = max(0, attack) * .3; });
  return { material, trembles: (time, much) => { shakes.value.set(time, much); }, warms: (much) => { warm.value = much; } };
}

// ---- the creature on its bones -------------------------------------------------------------------------------------------------

/** What is shaped already, by the name of the creature. */
const SHAPED = new Map<string, THREE.BufferGeometry>();
/** A creature's skin: its name, and what puts it together. */
export type Shape = { readonly name: string; readonly make: (flesh: Flesh) => void };
/** Shapes a creature, or gives what is there already. */
export function shaped({ name, make }: Shape): THREE.BufferGeometry {
  let geometry = SHAPED.get(name);
  if (geometry === undefined) { const flesh = new Flesh(); make(flesh); SHAPED.set(name, (geometry = flesh.done())); }
  return geometry;
}
/** One that was shaped, or a picture of a hide that was reckoned, beside the page (ahead.ts), as numbers. */
export type Numbers =
  | { readonly name: string; readonly index: Uint16Array | Uint32Array; readonly all: readonly (readonly [attribute: string, numbers: Float32Array | Uint8Array, wide: number])[] }
  | { readonly hide: Hide; readonly points: Uint8Array };
export const numbersOf = (shape: Shape): Numbers => { const g = shaped(shape); return { name: shape.name, index: g.index!.array as Uint16Array, all: Object.entries(g.attributes).map(([name, a]) => [name, a.array as Float32Array, a.itemSize] as const) }; };
export const pictureOf = (hide: Hide): Numbers => ({ hide, points: HIDES[hide]().image.data as Uint8Array });
/** Puts such numbers where the page finds them, unless it was quicker. */
export function takes(it: Numbers): void {
  if ('hide' in it) { if (!MADE.has(it.hide)) MADE.set(it.hide, textured(it.points)); return; }
  if (SHAPED.has(it.name)) return;
  const g = new THREE.BufferGeometry();
  g.setIndex(new THREE.BufferAttribute(it.index, 1));
  for (const [name, numbers, wide] of it.all) g.setAttribute(name, new THREE.BufferAttribute(numbers, wide));
  SHAPED.set(it.name, g);
}

/**
 * A creature: its bones, each where it begins as the creature stands in clay, and its skin on them. The bones hang side by side on
 * one stage and not on one another: whoever moves it says where each begins and how it is turned (gait.ts).
 */
export class Creature {
  readonly bones: readonly THREE.Bone[];
  readonly rest: readonly V3[];
  readonly stage: THREE.Group;
  readonly worn: Worn;
  constructor(kit: Kit, shape: Shape, rest: readonly V3[], coat: Coat) {
    const stage = kit.joint(kit.body);
    this.stage = stage;
    this.rest = rest;
    this.bones = rest.map((at) => { const bone = new THREE.Bone(); bone.position.set(...at); stage.add(bone); return bone; });
    this.worn = worn(kit, coat);
    const mesh = new THREE.SkinnedMesh(join(shaped(shape)), this.worn.material);
    // Its bones take it further than it was shaped.
    mesh.frustumCulled = false;
    stage.add(mesh);
    mesh.bind(new THREE.Skeleton([...this.bones], rest.map(([x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z))), new THREE.Matrix4());
  }
}

/**
 * Has a creature stand `turned` to the lens, and says how far it is to look into that, 0 to 1, as one that is pointed at does. The cast has whoever
 * it knows no head of stand square to the lens for it (cast.ts `lens`); a creature stays as it stands and turns its own neck.
 */
export function lensOf(kit: Kit, turned: number): (time: number) => number {
  kit.turn(-turned);
  return (time) => {
    const stands = turned - .04 * sin(time * 1.7), held = 1 - kit.body.rotation.y / stands;
    kit.body.rotation.y = stands;
    return held < .004 ? 0 : min(1, held);
  };
}
