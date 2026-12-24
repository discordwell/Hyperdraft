import * as THREE from 'three';
import { gloss } from '../kit.ts';
import type { Bead } from '../soft.ts';

// A skin with a nap (2026-12-24): felt, feathers and fur for the small ones that have them. Its colours are drawn once into a
// picture that goes round each limb and along it, so a patch, a band or a dark face is where it was drawn however the limb
// bends; and the same limb is drawn a few times over, each time a little further off, with only the strands left of it, which
// is what makes a soft edge. The limbs lie along lines that are laid anew every frame, as those of soft.ts do.
const { sin, cos, PI, abs, min, max, hypot, floor, sqrt } = Math;

type Rgb = readonly [number, number, number];
/** A colour as three shares, as they are written. */
export const rgb = (hex: number): Rgb => [(hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255];
export const mixed = (a: Rgb, b: Rgb, k: number): Rgb => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const smooth = (x: number, from: number, to: number): number => { const u = min(1, max(0, (x - from) / (to - from))); return u * u * (3 - 2 * u); };
/**
 * A figure's own clock. The stage slows its time while nothing goes on and catches up all at once, by seconds, in the middle of whatever comes next
 * (packages/shell/src/cinema/stage.tsx `QUIET`): a flash of half a second was over before it was drawn. This one never leaps. 0 is a figure held still.
 */
export class Clock {
  private was = 0;
  private now = 0;
  at(time: number): number {
    if (time === 0) return (this.was = this.now = 0);
    const gone = time - this.was;
    this.now = this.was === 0 ? time : this.now + (gone < 0 || gone > .25 ? 1 / 60 : gone);
    this.was = time;
    return this.now;
  }
}
/**
 * When a blow sets out, for one that shoots or throws. The stage only says how far a figure has come toward him (packages/shell/src/cinema/stage.tsx),
 * and one that strikes from its place comes nowhere: 0.27 of a blow is the most a throw is ever told, and 0.08 a shot, some 100 ms before it lands.
 * So what counts is that it moves at all while it stands ready.
 */
export class Outset {
  private from = -99;
  private still = 1;
  private was = 0;
  private told = 0;
  /** Whether the blow it is in is one it brings to him: that is told whole, and what only winds up (foe-acts.ts `winds`) comes to a half by and by. */
  brought = false;
  /** Seconds since its last blow set out, once a frame: `blow` what the stage says, `ready` how far it stands so before a blow. */
  since(time: number, blow: number, ready: number): number {
    const dt = max(0, min(.1, time - this.was));
    this.was = time;
    if (blow > .02 && this.told <= .02) this.brought = blow > .2;
    if (blow > .6) this.brought = true;
    this.told = blow;
    // A throw goes through its own place on the way out: it is over once there is nothing for a moment.
    if (blow > .02) { if (this.still > .2 && ready > .3 && time > 0) this.from = time; this.still = 0; } else this.still += dt;
    return time - this.from;
  }
}
/** How far it is in the open cage: not once it is out of one that burst, though the fight says so for a moment longer. `flees`: kit.ts `Mood`. */
export class Penned {
  private out = false;
  now(stands: number, flees: number): number {
    if (flees < -.05) this.out = true;
    else if (flees > .05 || stands === 0) this.out = false;
    return this.out ? 0 : stands;
  }
}
/** How far out of its stance a blow from its place has it, 0 to 1, `t` seconds after it set out. */
export const outBy = (t: number): number => (t < 0 || t > .62 ? 0 : smooth(t, .03, .09) * (1 - smooth(t, .3, .6)));
/** A number from 0 to 1 for a place, the same each time. */
export const chance = (a: number, b = 0): number => { const n = sin(a * 127.1 + b * 311.7) * 43758.5453; return n - floor(n); };
/** The same with no jump from one place to the next. */
export function cloud(x: number, y: number): number {
  const i = floor(x), j = floor(y), u = x - i, v = y - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
  return (chance(i, j) * (1 - s) + chance(i + 1, j) * s) * (1 - t) + (chance(i, j + 1) * (1 - s) + chance(i + 1, j + 1) * s) * t;
}

/** Threads, cuts and patches over a picture of a skin, in its points: a line with a round pen, and a shape by its corners. `hair`: how long the nap is on it, none if nothing is said. */
export type Pen = {
  line(color: Rgb, thick: number, points: readonly (readonly [x: number, y: number])[], hair?: number): void;
  area(points: readonly (readonly [x: number, y: number])[], at: (x: number, y: number) => Rgb, hair?: number): void;
};

/** A picture of a skin, drawn point by point: `at` says its colour at a place round it (0 to 1, a quarter is the side to the lens) and along it, and how long its hair is there; `over` draws on it. */
export function drawn(wide: number, high: number, at: (round: number, along: number) => readonly [red: number, green: number, blue: number, hair: number], over?: (pen: Pen) => void): THREE.DataTexture {
  const data = new Uint8Array(wide * high * 4);
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) {
    const c = at((x + .5) / wide, (y + .5) / high), i = (y * wide + x) * 4;
    for (let k = 0; k < 4; k++) data[i + k] = 255 * min(1, max(0, c[k]!));
  }
  const lay = (x: number, y: number, c: Rgb, hair: number, much: number): void => {
    if (much <= 0 || y < 0 || y >= high) return;
    const i = (y * wide + ((x % wide) + wide) % wide) * 4;
    for (let k = 0; k < 4; k++) data[i + k] = data[i + k]! + ((k < 3 ? c[k]! : hair) * 255 - data[i + k]!) * min(1, much);
  };
  over?.({
    line(color, thick, points, hair = 0) {
      const r = thick / 2;
      for (let n = 0; n + 1 < points.length; n++) {
        const [ax, ay] = points[n]!, [bx, by] = points[n + 1]!, dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
        for (let y = floor(min(ay, by) - r - 1); y <= max(ay, by) + r + 1; y++) for (let x = floor(min(ax, bx) - r - 1); x <= max(ax, bx) + r + 1; x++) {
          const u = min(1, max(0, ((x + .5 - ax) * dx + (y + .5 - ay) * dy) / l));
          lay(x, y, color, hair, r + .5 - hypot(x + .5 - ax - u * dx, y + .5 - ay - u * dy));
        }
      }
    },
    area(points, color, hair = 0) {
      const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
      for (let y = floor(min(...ys)); y <= max(...ys); y++) for (let x = floor(min(...xs)); x <= max(...xs); x++) {
        let inside = false;
        for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
          const [ax, ay] = points[i]!, [bx, by] = points[j]!;
          if (ay > y + .5 !== by > y + .5 && x + .5 < (bx - ax) * (y + .5 - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) lay(x, y, color(x, y), hair, 1);
      }
    },
  });
  const map = new THREE.DataTexture(data, wide, high);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

/**
 * What a skin is made of: its picture; how far off it its last strands end, in the figure's units, and in how many layers they
 * are drawn; whether they are matted as felt is or stand one by one; how much darker it is at their
 * roots, and how unlike one another they are; and the glitter that was once glued on it.
 */
export type Nap = { readonly map: THREE.DataTexture; readonly long: number; readonly layers: number; readonly matted?: boolean; readonly deep?: number; readonly mottle?: number; readonly glitter?: number };

const NOISE = `
  float napChance(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float napCloud(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(napChance(i), napChance(i + vec2(1, 0)), f.x), mix(napChance(i + vec2(0, 1)), napChance(i + 1.), f.x), f.y); }`;

/** The coat of a skin with a nap: the cast's own (kit.ts `gloss`), so it pales, glows and goes dark with the rest of its figure. */
function coatOf({ map, long, matted = false, deep = .5, mottle = .3, glitter = 0 }: Nap): ReturnType<typeof gloss> {
  const lit = gloss(), base = lit.material.onBeforeCompile, reach = { value: long };
  lit.material.map = map;
  lit.material.userData['nap'] = { long, matted, deep, mottle, glitter, reach };
  lit.material.onBeforeCompile = (shader, renderer) => {
    base.call(lit.material, shader, renderer);
    Object.assign(shader.uniforms, { napMap: { value: map }, napLong: reach, napDeep: { value: deep }, napMottle: { value: mottle }, napGlitter: { value: glitter } });
    shader.vertexShader = `attribute float shell; attribute vec2 strand; attribute vec3 lies; uniform sampler2D napMap; uniform float napLong; varying vec2 vStrand; varying float vShell;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vStrand = strand; vShell = shell;
        transformed += (normal * shell + lies * shell * shell) * napLong * texture2D(napMap, uv).a;`);
    shader.fragmentShader = `varying vec2 vStrand; varying float vShell; uniform float napDeep, napMottle, napGlitter; vec3 napTint;\n${NOISE}\n${shader.fragmentShader}`
      .replace('#include <map_fragment>', `
        vec4 skin = texture2D(map, vMapUv);
        float hair = skin.a;
        ${matted ? `
        float knots = napCloud(vStrand * .55) * .6 + napCloud(vStrand * 1.7) * .4;
        if (vShell > 0. && (hair < .05 || knots < .3 + .55 * vShell)) discard;
        // Wool that lies every way: two layers of short threads, seen from near.
        float near = 1. - smoothstep(.12, .5, max(fwidth(vStrand.x), fwidth(vStrand.y)));
        float threads = napCloud(vec2(vStrand.x * 7. + vStrand.y * 2., vStrand.y * 1.3 - vStrand.x)) + napCloud(vec2(vStrand.x * 1.2 + vStrand.y, vStrand.y * 8. - vStrand.x * 3.)) - 1.;
        skin.rgb *= (.8 + .34 * napCloud(vStrand * .16) + .16 * (knots - .5) + .34 * near * hair * threads) * mix(1. - napDeep * .4 * hair, 1.04, vShell);`
        : `
        // Each row stands half a strand beside the one under it, as feathers and hair do.
        vec2 at = vec2(vStrand.x + .5 * mod(floor(vStrand.y), 2.), vStrand.y), one = floor(at), off = at - one - .5;
        float own = napChance(one), high = .5 + .5 * own;
        off.x += .36 * (napChance(one + 17.) - .5);
        float thick = .56 * (1. - vShell / high);
        if (vShell > 0. && (hair < .05 || vShell > high || dot(off, off) > thick * thick)) discard;
        // Finer than the picture's own points, one is like the next.
        float seen = 1. - smoothstep(.45, 1.2, max(fwidth(vStrand.x), fwidth(vStrand.y)));
        skin.rgb *= mix(1., 1. + napMottle * seen * (own - .5), min(1., hair * 3.)) * mix(1. - napDeep * hair, 1.08, vShell);`}
        diffuseColor.rgb *= skin.rgb;
        napTint = skin.rgb;`)
      .replace('vColor.rgb * polish.y', 'vColor.rgb * napTint * polish.y')
      .replace('outgoingLight *= diffuse;', `${glitter > 0 ? `
        vec2 grain = vStrand * 1.5; float bit = napChance(floor(grain) + 5.);
        if (bit < napGlitter && fwidth(vStrand.x) < 2.5 * fwidth(vStrand.y) + .01 && length(fract(grain) - .5) < .46) {
          vec3 hue = bit < napGlitter * .4 ? vec3(1., .3, .62) : bit < napGlitter * .7 ? vec3(1., .82, .3) : vec3(.35, .95, .9);
          float winks = pow(.5 + .5 * sin(napChance(floor(grain)) * 90. + dot(normal, vec3(31., 23., 0.)) + dot(vViewPosition.xy, vec2(9., 7.))), 6.);
          outgoingLight = mix(outgoingLight, hue * (.6 + .8 * winks), .85);
        }` : ''}
        outgoingLight *= diffuse;`);
  };
  // Two that differ in their words are two programs; what differs in numbers is given to each.
  lit.material.customProgramCacheKey = () => `nap ${matted} ${glitter > 0}`;
  return lit;
}

/** A round shape by the radius it has at a turn (a quarter turn is its front, +z) and a share of its height, from below up, with its places on a picture: how far across, up and ahead a point of it is. */
export function bulb(round: number, rows: number, at: (turn: number, up: number) => readonly [number, number, number]): THREE.BufferGeometry {
  const points: number[] = [], uvs: number[] = [], index: number[] = [], row = round + 1;
  for (let r = 0; r <= rows; r++) for (let k = 0; k <= round; k++) { points.push(...at(k / round * 2 * PI, r / rows)); uvs.push(k / round, r / rows); }
  for (let r = 0; r < rows; r++) for (let k = 0; k < round; k++) { const a = r * row + k, b = a + 1, c = a + row, d = c + 1; index.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.computeVertexNormals();
  // Where it meets itself behind, both edges lie the same way; and so does all of a pole.
  const n = g.getAttribute('normal'), v = new THREE.Vector3();
  for (let r = 0; r <= rows; r++) { v.fromBufferAttribute(n, r * row).add(new THREE.Vector3().fromBufferAttribute(n, r * row + round)).normalize(); n.setXYZ(r * row, v.x, v.y, v.z); n.setXYZ(r * row + round, v.x, v.y, v.z); }
  for (const r of [0, rows]) { v.set(0, 0, 0); for (let k = 0; k < round; k++) v.add(new THREE.Vector3().fromBufferAttribute(n, r * row + k)); v.normalize(); for (let k = 0; k <= round; k++) n.setXYZ(r * row + k, v.x, v.y, v.z); }
  return g;
}

/** Where on a picture a shape has its colours: from here to there along it; and how many strands go round it and along it. */
export type Patch = { readonly from: number; readonly to: number; readonly round: number; readonly along: number };
type Limb = { readonly at: number; readonly rings: number; readonly round: number; readonly comb: number; /** The way out at each point of a ring. */ readonly ways: Float64Array };
/** Rings that close an end. */
const CAP = 4;
const through = (a: number, b: number, c: number, d: number, u: number): number => b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));

/** One skin of a figure: its limbs and its fixed shapes in one mesh, drawn as often as it has layers. */
export class Pelt {
  private readonly limbs: Limb[] = [];
  private readonly points: number[] = [];
  private readonly normals: number[] = [];
  private readonly uvs: number[] = [];
  private readonly strands: number[] = [];
  private readonly combs: number[] = [];
  private readonly tints: number[] = [];
  private readonly index: number[] = [];
  private readonly ring = new Float64Array(5);
  private position: THREE.BufferAttribute | null = null;
  private normal: THREE.BufferAttribute | null = null;
  private lies: THREE.BufferAttribute | null = null;
  private lit: ReturnType<typeof gloss> | null = null;
  private long = 0;
  /** What is drawn of it. */
  mesh: THREE.Mesh | null = null;

  /** A limb of `rings` rings, `round` points to a ring; `comb`: how far its hair lies toward its end, as a share of its length. Returns its number, for `lay`. */
  limb(rings: number, round: number, patch: Patch, comb = .8): number {
    const at = this.points.length / 3, all = rings + 2 * CAP, row = round + 1;
    for (let i = 0; i < all; i++) for (let k = 0; k <= round; k++) {
      const t = (min(rings - 1, max(0, i - CAP)) + (i < CAP ? -(CAP - i) / CAP * .5 : i >= rings + CAP ? (i - rings - CAP + 1) / CAP * .5 : 0) + .5) / rings;
      this.points.push(0, 0, 0); this.normals.push(0, 1, 0); this.combs.push(0, 0, 0); this.tints.push(1, 1, 1);
      this.uvs.push(k / round, patch.from + (patch.to - patch.from) * t);
      this.strands.push(k / round * patch.round, t * patch.along);
    }
    for (let i = 0; i < all - 1; i++) for (let k = 0; k < round; k++) {
      const a = at + i * row + k, b = a + 1, c = a + row, d = c + 1;
      this.index.push(a, b, c, b, d, c);
    }
    this.limbs.push({ at, rings, round, comb, ways: Float64Array.from({ length: 2 * row }, (_, i) => (i % 2 === 0 ? cos : sin)((i >> 1) / round * 2 * PI)) });
    return this.limbs.length - 1;
  }

  /** A fixed shape that has places of its own on the picture (`uv`: round it and along it), moved to where it is on its joint. `comb`: which way its hair lies at a point of it. */
  shape(geometry: THREE.BufferGeometry, patch: Patch, comb: (x: number, y: number, z: number) => readonly [number, number, number] = () => [0, 0, 0]): void {
    const at = this.points.length / 3, p = geometry.getAttribute('position'), n = geometry.getAttribute('normal'), uv = geometry.getAttribute('uv'), tint = geometry.getAttribute('color') as THREE.BufferAttribute | undefined;
    for (let i = 0; i < p.count; i++) {
      this.points.push(p.getX(i), p.getY(i), p.getZ(i)); this.normals.push(n.getX(i), n.getY(i), n.getZ(i)); this.combs.push(...comb(p.getX(i), p.getY(i), p.getZ(i)));
      if (tint === undefined) this.tints.push(1, 1, 1); else this.tints.push(tint.getX(i), tint.getY(i), tint.getZ(i));
      this.uvs.push(uv.getX(i), patch.from + (patch.to - patch.from) * uv.getY(i));
      this.strands.push(uv.getX(i) * patch.round, uv.getY(i) * patch.along);
    }
    for (const i of geometry.index!.array) this.index.push(at + i);
    geometry.dispose();
  }

  /** Hangs it from a joint, once all its shapes are on it. */
  finish(parent: THREE.Object3D, nap: Nap, dull = -.75, glow = .05): this {
    const geometry = new THREE.InstancedBufferGeometry(), many = this.points.length / 3;
    const live = (numbers: number[]): THREE.BufferAttribute => new THREE.Float32BufferAttribute(numbers, 3);
    geometry.setIndex(this.index);
    geometry.setAttribute('position', (this.position = live(this.points)));
    geometry.setAttribute('normal', (this.normal = live(this.normals)));
    geometry.setAttribute('lies', (this.lies = live(this.combs)));
    geometry.setAttribute('color', live(this.tints));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2));
    geometry.setAttribute('strand', new THREE.Float32BufferAttribute(this.strands, 2));
    geometry.setAttribute('coat', new THREE.Float32BufferAttribute(Array.from({ length: many * 3 }, (_, i) => [dull, glow, 0][i % 3]!), 3));
    geometry.setAttribute('shell', new THREE.InstancedBufferAttribute(Float32Array.from({ length: nap.layers + 1 }, (_, k) => k / max(1, nap.layers)), 1));
    geometry.instanceCount = nap.layers + 1;
    this.lit = coatOf(nap);
    this.long = nap.long;
    const mesh = (this.mesh = new THREE.Mesh(geometry, this.lit.material));
    mesh.frustumCulled = false;
    parent.add(mesh);
    return this;
  }

  /** Has it pale and glow as its figure does. Once a frame. `bristles`: how far its hair stands on end, 0 as it lies. */
  wears(pale: number, attack: number, bristles = 0): void {
    this.lit!.flinch.value = pale;
    this.lit!.charge.value = max(0, attack);
    (this.lit!.material.userData['nap'] as { reach: { value: number } }).reach.value = this.long * (1 + bristles);
  }

  /** Where a limb through `beads` is at `along`, 0 to 1: x, y, z, its thickness and its width there. The same array every time. */
  on(beads: readonly Bead[], along: number): Float64Array {
    const last = beads.length - 1, t = min(1, max(0, along)) * last, i = min(last - 1, floor(t)), u = t - i;
    const a = beads[max(0, i - 1)]!, b = beads[i]!, c = beads[i + 1]!, d = beads[min(last, i + 2)]!;
    for (let k = 0; k < 5; k++) this.ring[k] = through(a[k]!, b[k]!, c[k]!, d[k]!, u);
    this.ring[3] = max(.05, this.ring[3]!); this.ring[4] = max(.05, this.ring[4]!);
    return this.ring;
  }

  /** Lays limb `n` along `beads`, as soft.ts does. It runs for every point of every limb in every picture, so nothing in it is worked out twice. */
  lay(n: number, beads: readonly Bead[]): void {
    const { at, rings, round, comb, ways } = this.limbs[n]!, p = this.position!.array as Float32Array, q = this.normal!.array as Float32Array, w = this.lies!.array as Float32Array;
    const step = .5 / (rings - 1), row = round + 1, hang = .25 * abs(comb);
    for (let i = 0; i < rings + 2 * CAP; i++) {
      const s = min(rings - 1, max(0, i - CAP)) / (rings - 1);
      let r = this.on(beads, s - step);
      const x0 = r[0]!, y0 = r[1]!, z0 = r[2]!, r0 = r[3]! + r[4]!;
      r = this.on(beads, s + step);
      let tx = r[0]! - x0, ty = r[1]! - y0, tz = r[2]! - z0;
      const long = sqrt(tx * tx + ty * ty + tz * tz) || 1, swells = max(-1.2, min(1.2, (r[3]! + r[4]! - r0) / 2 / long));
      tx /= long; ty /= long; tz /= long;
      r = this.on(beads, s);
      let ax = -tz * tx, ay = -tz * ty, az = 1 - tz * tz;
      const wide = sqrt(ax * ax + ay * ay + az * az) || 1;
      ax /= wide; ay /= wide; az /= wide;
      const ux = ay * tz - az * ty, uy = az * tx - ax * tz, uz = ax * ty - ay * tx;
      const end = i < CAP ? -(CAP - i) / CAP : i >= rings + CAP ? (i - rings - CAP + 1) / CAP : 0;
      const turn = end * PI / 2 * .985, shut = cos(turn), sticks = sin(turn), thick = r[3]!, across = r[4]!, out = sticks * min(thick, across);
      const cx = r[0]! + tx * out, cy = r[1]! + ty * out, cz = r[2]! + tz * out, lean = end === 0 ? -swells : sticks, up = end === 0 ? 1 : shut;
      const lx = tx * lean, ly = ty * lean, lz = tz * lean, hx = tx * comb, hy = ty * comb - hang, hz = tz * comb;
      for (let k = 0, j = (at + i * row) * 3; k <= round; k++, j += 3) {
        const c = ways[2 * k]!, d = ways[2 * k + 1]!, high = c * thick * shut, far = d * across * shut;
        p[j] = cx + ux * high + ax * far;
        p[j + 1] = cy + uy * high + ay * far;
        p[j + 2] = cz + uz * high + az * far;
        let n1 = c * across, n2 = d * thick;
        const m = up / (sqrt(n1 * n1 + n2 * n2) || 1);
        n1 *= m; n2 *= m;
        const nx = ux * n1 + ax * n2 + lx, ny = uy * n1 + ay * n2 + ly, nz = uz * n1 + az * n2 + lz, l = 1 / (sqrt(nx * nx + ny * ny + nz * nz) || 1);
        q[j] = nx * l; q[j + 1] = ny * l; q[j + 2] = nz * l;
        w[j] = hx; w[j + 1] = hy; w[j + 2] = hz;
      }
    }
    this.position!.needsUpdate = this.normal!.needsUpdate = this.lies!.needsUpdate = true;
  }
}
