import * as THREE from 'three';
import type { Kit, Piece } from '../kit.ts';
import { gloss } from '../kit.ts';
import { join } from '../../../../../packages/shell/src/cinema/shared.ts';

// A creature as one skin (2026-12-24): lumps of flesh on bones run into one another, are cut and creased, and the skin over all of
// them is laid once for all of its kind (`sculpt`), with the shade in its creases, the bones each place hangs on and the way its hair
// lies there. Its poses are points in the room (`Bones`): a bone goes from one of them to another, so whatever stands, runs or falls
// is a list of places, and one way of standing goes over into another by them. On the skin there is wet, fur, or locks of long hair.
const { sin, cos, PI, abs, min, max, hypot, floor, sqrt, exp, sign } = Math;

export type V3 = readonly [x: number, y: number, z: number];
export type Rgb = readonly [red: number, green: number, blue: number];
/** A colour as a light is reckoned with. */
export const lin = (hex: number): Rgb => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
export const mixed = (a: Rgb, b: Rgb, k: number): Rgb => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
export const smooth = (x: number, from: number, to: number): number => { const u = min(1, max(0, (x - from) / (to - from))); return u * u * (3 - 2 * u); };
/** A number from 0 to 1 for a place, the same each time. */
export const chance = (a: number, b = 0): number => { const n = sin(a * 127.1 + b * 311.7 + 41.3) * 43758.5453; return n - floor(n); };
const THROWN = Float32Array.from({ length: 4096 }, (_, k) => chance(k, 3));
const at3 = (i: number, j: number, k: number): number => THROWN[(i * 73 + j * 179 + k * 283) & 4095]!;
/** Clouds in the room, 0 to 1, with no jump between one place and the next. */
export function cloud(x: number, y: number, z: number): number {
  const i = floor(x), j = floor(y), k = floor(z), u = x - i, v = y - j, w = z - k, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = w * w * (3 - 2 * w);
  const row = (q: number, r: number): number => { const p = at3(i, q, r); return p + (at3(i + 1, q, r) - p) * a; };
  const low = row(j, k), high = row(j + 1, k), lowBack = row(j, k + 1), highBack = row(j + 1, k + 1);
  return mix(mix(low, high, b), mix(lowBack, highBack, b), c);
}

// ---- lumps -------------------------------------------------------------------------------------------------------------

/** A lump of flesh on the bone `on`: from one place to another, as thick there and there. */
export type Lump = {
  readonly on: number;
  readonly a: V3;
  readonly b: V3;
  readonly r: number;
  readonly s: number;
  /** How far it runs into what is there before it; 0 leaves a crease. */
  readonly soft: number;
  /** How wide it is out of the plane of the picture against its thickness in it. */
  readonly wide: number;
  /** How high it is against its thickness: a web, a sole. */
  readonly low: number;
  /** And how deep from its front to its back: an ear that looks ahead. */
  readonly slim: number;
  /** It is taken away, not put on. */
  readonly cut: boolean;
  /** Its colour, for whoever paints by lumps. */
  readonly tint: number;
};
export const lump = (on: number, a: V3, b: V3, r: number, s = r, more: { readonly soft?: number; readonly wide?: number; readonly low?: number; readonly slim?: number; readonly cut?: boolean; readonly tint?: number } = {}): Lump => ({ on, a, b, r, s, soft: more.soft ?? min(r, s) * .6, wide: more.wide ?? 1, low: more.low ?? 1, slim: more.slim ?? 1, cut: more.cut ?? false, tint: more.tint ?? 0 });

/** A lump as it is asked about a hundred thousand times: its line and its measures, worked out once. */
type Ready = { readonly of: Lump; readonly ax: number; readonly ay: number; readonly az: number; readonly bx: number; readonly by: number; readonly bz: number; readonly per: number; readonly r: number; readonly more: number; readonly o: number; readonly h: number; readonly w: number; readonly least: number; readonly soft: number; readonly cut: boolean };
const ready = (l: Lump): Ready => {
  const bx = (l.b[0] - l.a[0]) / l.slim, by = (l.b[1] - l.a[1]) / l.low, bz = (l.b[2] - l.a[2]) / l.wide, bb = bx * bx + by * by + bz * bz;
  return { of: l, ax: l.a[0], ay: l.a[1], az: l.a[2], bx, by, bz, per: bb < 1e-9 ? 0 : 1 / bb, r: l.r, more: l.s - l.r, o: 1 / l.slim, h: 1 / l.low, w: 1 / l.wide, least: min(1, l.wide, l.low, l.slim), soft: l.soft, cut: l.cut };
};
/** How far a place is from a lump, below 0 in it. */
function farFrom(l: Ready, x: number, y: number, z: number): number {
  const px = (x - l.ax) * l.o, py = (y - l.ay) * l.h, pz = (z - l.az) * l.w;
  let t = (px * l.bx + py * l.by + pz * l.bz) * l.per;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dx = px - l.bx * t, dy = py - l.by * t, dz = pz - l.bz * t;
  return (sqrt(dx * dx + dy * dy + dz * dz) - l.r - l.more * t) * l.least;
}
/** How far a place is from all of them run into one another. */
function whole(lumps: readonly Ready[], x: number, y: number, z: number): number {
  let d = 1e3;
  for (let i = 0; i < lumps.length; i++) {
    const l = lumps[i]!, e = farFrom(l, x, y, z), k = l.soft;
    if (l.cut) { const h = d + e < 0 ? k + d + e : k - d - e; d = d > -e ? d : -e; if (h > 0 && k > 0) d += h * h / k * .25; }
    else { const h = d < e ? k - e + d : k - d + e; if (e < d) d = e; if (h > 0 && k > 0) d -= h * h / k * .25; }
  }
  return d;
}
const READY = new WeakMap<readonly Lump[], readonly Ready[]>();
/** Where the skin is, going out from a place in it: for a wart, a buckle, a strap. */
export function skinAt(all: readonly Lump[], from: V3, way: V3, out = 0): V3 {
  let lumps = READY.get(all);
  if (lumps === undefined) READY.set(all, (lumps = all.map(ready)));
  const l = hypot(...way) || 1, [x, y, z] = [way[0] / l, way[1] / l, way[2] / l];
  let t = 0;
  for (let k = 0; k < 60; k++) { const d = whole(lumps, from[0] + x * t, from[1] + y * t, from[2] + z * t); if (d > -.02) break; t += max(.05, -d * .8); }
  return [from[0] + x * (t + out), from[1] + y * (t + out), from[2] + z * (t + out)];
}

export type Place = { readonly x: number; readonly y: number; readonly z: number; readonly nx: number; readonly ny: number; readonly nz: number; /** How open to the light it is, 0 in a crease to 1. */ readonly open: number; /** The lump it is on, and how far along that. */ readonly of: Lump; readonly along: number };
export type Sculpt = {
  readonly lumps: readonly Lump[];
  /** How far apart the places of the skin are. */
  readonly cell: number;
  /** How far it stands out of the lumps at a place: warts, folds, wrinkles. */
  readonly relief?: (x: number, y: number, z: number) => number;
  readonly paint: (p: Place) => Rgb;
  /** How it takes the light at a place (kit.ts `coat`): metal, glow, rim. */
  readonly coat?: V3 | ((p: Place) => V3);
  /** How wide a strand is on it, and which way it lies at a place; without it there is none. */
  readonly hair?: { readonly wide: number; readonly lies: (p: Place) => V3; /** How long it is at a place, 0 to 1. */ readonly long?: (p: Place) => number };
  /** Where a place goes as it is filled, melted or squashed all the way (`Skin.morph`). */
  readonly morph?: (p: Place) => V3;
  /** How sharply one bone's skin ends and the next one's begins, as a share of a lump's thickness. */
  readonly stiff?: number;
};

const SHAPED = new Map<string, THREE.BufferGeometry>();

/** The skin over the lumps, laid once for each name. */
export function sculpt(name: string, make: () => Sculpt): THREE.BufferGeometry {
  const had = SHAPED.get(name);
  if (had !== undefined) return had;
  const it = make(), { cell, relief, paint, hair, morph, stiff = .3 } = it, lumps = it.lumps.map(ready), solid = it.lumps.filter(l => !l.cut);
  const low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9];
  for (const l of solid) for (const [p, r] of [[l.a, l.r], [l.b, l.s]] as const) for (let k = 0; k < 3; k++) { const far = r * (k === 2 ? l.wide : 1) + cell * 3; low[k] = min(low[k]!, p[k]! - far); high[k] = max(high[k]!, p[k]! + far); }
  const B = 4, blocks = [0, 1, 2].map(k => Math.ceil((high[k]! - low[k]!) / cell / B)) as [number, number, number], [nx, ny, nz] = blocks.map(b => b * B + 1) as [number, number, number];
  const field = new Float32Array(nx * ny * nz).fill(NaN), half = B * cell * .87;
  const near: (readonly Ready[] | undefined)[] = [], put = (i: number, j: number, k: number): number => (k * ny + j) * nx + i;
  const out = (list: readonly Ready[], x: number, y: number, z: number): number => { const d = whole(list, x, y, z); return relief === undefined || abs(d) > cell * 2.6 ? d : d - relief(x, y, z); };
  for (let c = 0; c < blocks[2]; c++) for (let b = 0; b < blocks[1]; b++) for (let a = 0; a < blocks[0]; a++) {
    const x = low[0]! + (a + .5) * B * cell, y = low[1]! + (b + .5) * B * cell, z = low[2]! + (c + .5) * B * cell, d = whole(lumps, x, y, z);
    if (abs(d) > half * 1.35 + cell) continue;
    const list = lumps.filter(l => farFrom(l, x, y, z) < (l.cut ? 0 : abs(d)) + 1.9 * half + max(l.soft, 1.5));
    near[(c * blocks[1] + b) * blocks[0] + a] = list;
    for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) {
      const n = put(a * B + i, b * B + j, c * B + k);
      if (field[n] !== field[n]) field[n] = out(list, low[0]! + (a * B + i) * cell, low[1]! + (b * B + j) * cell, low[2]! + (c * B + k) * cell);
    }
  }
  // One place in each little box the skin goes through, in the middle of where it goes through its edges.
  const spots = new Int32Array(nx * ny * nz).fill(-1), points: number[] = [], lists: (readonly Ready[])[] = [], index: number[] = [];
  const EDGES = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]] as const, corner = new Float64Array(8);
  for (let c = 0; c < blocks[2]; c++) for (let b = 0; b < blocks[1]; b++) for (let a = 0; a < blocks[0]; a++) {
    const list = near[(c * blocks[1] + b) * blocks[0] + a];
    if (list === undefined) continue;
    for (let k = c * B; k < c * B + B; k++) for (let j = b * B; j < b * B + B; j++) for (let i = a * B; i < a * B + B; i++) {
      let within = 0;
      for (let q = 0; q < 8; q++) { corner[q] = field[put(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]!; if (corner[q]! < 0) within++; }
      if (within === 0 || within === 8) continue;
      let x = 0, y = 0, z = 0, n = 0;
      for (const [p, q] of EDGES) {
        const u = corner[p]!, v = corner[q]!;
        if (u < 0 === v < 0) continue;
        const t = u / (u - v);
        x += (p & 1) + ((q & 1) - (p & 1)) * t; y += (p >> 1 & 1) + ((q >> 1 & 1) - (p >> 1 & 1)) * t; z += (p >> 2) + ((q >> 2) - (p >> 2)) * t; n++;
      }
      spots[put(i, j, k)] = points.length / 3;
      points.push(low[0]! + (i + x / n) * cell, low[1]! + (j + y / n) * cell, low[2]! + (k + z / n) * cell);
      lists.push(list);
    }
  }
  const quad = (a: number, b: number, c: number, d: number, turned: boolean): void => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (turned) index.push(a, b, c, b, d, c); else index.push(a, c, b, b, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const n = put(i, j, k);
    if (spots[n] === -1) continue;
    const here = field[n]!;
    if (here !== here) continue;
    const one = field[n + 1]!, two = field[n + nx]!, three = field[n + nx * ny]!;
    if (here < 0 !== one < 0) quad(spots[n]!, spots[n - nx]!, spots[n - nx * ny]!, spots[n - nx - nx * ny]!, here < 0);
    if (here < 0 !== two < 0) quad(spots[n]!, spots[n - nx * ny]!, spots[n - 1]!, spots[n - 1 - nx * ny]!, here < 0);
    if (here < 0 !== three < 0) quad(spots[n]!, spots[n - 1]!, spots[n - nx]!, spots[n - 1 - nx]!, here < 0);
  }
  const many = points.length / 3, normals = new Float32Array(many * 3), places: Place[] = [], e = cell * .6;
  for (let v = 0; v < many; v++) {
    const list = lists[v]!;
    const x = points[v * 3]!, y = points[v * 3 + 1]!, z = points[v * 3 + 2]!, p0 = out(list, x + e, y - e, z - e), p1 = out(list, x - e, y - e, z + e), p2 = out(list, x - e, y + e, z - e), p3 = out(list, x + e, y + e, z + e);
    let gx = p0 - p1 - p2 + p3, gy = p2 + p3 - p0 - p1, gz = p1 + p3 - p0 - p2;
    const steep = hypot(gx, gy, gz) || 1;
    gx /= steep; gy /= steep; gz /= steep;
    normals.set([gx, gy, gz], v * 3);
    let on1 = list[0]!, least = 1e9;
    for (const l of list) if (!l.cut) { const d = farFrom(l, x, y, z); if (d < least) { least = d; on1 = l; } }
    const of = on1.of, open = min(1, max(0, out(list, x + gx * cell * 2.4, y + gy * cell * 2.4, z + gz * cell * 2.4) / (cell * 2.4)));
    const ax = of.b[0] - of.a[0], ay = of.b[1] - of.a[1], az = of.b[2] - of.a[2], aa = ax * ax + ay * ay + az * az;
    places.push({ x, y, z, nx: gx, ny: gy, nz: gz, open, of, along: aa < 1e-9 ? 0 : min(1, max(0, ((x - of.a[0]) * ax + (y - of.a[1]) * ay + (z - of.a[2]) * az) / aa)) });
  }

  // Which bones a place hangs on: the lumps it is nearest to, the next ones less and less.
  const on = new Uint16Array(many * 4), share = new Float32Array(many * 4);
  for (let v = 0; v < many; v++) {
    const p = places[v]!, by = new Map<number, number>();
    let least = 1e9;
    const far = lists[v]!.filter(l => !l.cut).map(l => { const d = farFrom(l, p.x, p.y, p.z); least = min(least, d); return [l, d] as const; });
    for (const [l, d] of far) { const w = exp(-(d - least) / (stiff * .5 * (l.of.r + l.of.s))); if (w > .02) by.set(l.of.on, max(by.get(l.of.on) ?? 0, w)); }
    const best = [...by].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = best.reduce((s, [, w]) => s + w, 0);
    best.forEach(([n, w], k) => { on[v * 4 + k] = n; share[v * 4 + k] = w / sum; });
  }

  // The hair goes round each lump and along it: where two lumps meet, a place stands there once for either.
  let from = Array.from({ length: many }, (_, v) => v), strands: number[] = [];
  if (hair !== undefined) {
    const seen = new Map<number, number>(), next: number[] = [], pitch = hair.wide, nameOf = new Map(it.lumps.map((l, n) => [l, n]));
    from = [];
    const angleOf = (l: Lump, p: Place): number => {
      const ax = l.b[0] - l.a[0], ay = l.b[1] - l.a[1], az = l.b[2] - l.a[2], long = hypot(ax, ay, az);
      const [dx, dy, dz] = long < 1e-4 ? [0, 1, 0] : [ax / long, ay / long, az / long], [ux, uy, uz] = abs(dy) < .8 ? [0, 1, 0] : [1, 0, 0], k = ux * dx + uy * dy + uz * dz;
      let [sx, sy, sz] = [ux - dx * k, uy - dy * k, uz - dz * k];
      const s = hypot(sx, sy, sz); sx /= s; sy /= s; sz /= s;
      const [tx, ty, tz] = [dy * sz - dz * sy, dz * sx - dx * sz, dx * sy - dy * sx], qx = p.x - l.a[0], qy = p.y - l.a[1], qz = p.z - l.a[2];
      return Math.atan2(qx * tx + qy * ty + qz * tz, qx * sx + qy * sy + qz * sz);
    };
    for (let t = 0; t < index.length; t += 3) {
      const abc = [index[t]!, index[t + 1]!, index[t + 2]!], ofs = abc.map(v => places[v]!.of), l = ofs[0] === ofs[1] || ofs[0] === ofs[2] ? ofs[0]! : ofs[1] === ofs[2] ? ofs[1]! : ofs[0]!, first = angleOf(l, places[abc[0]!]!), name = nameOf.get(l)!;
      for (const v of abc) {
        const p = places[v]!, a = angleOf(l, p), wraps = Math.round((first - a) / (2 * PI)), key = (v * 1024 + name) * 4 + wraps + 1;
        let n = seen.get(key);
        if (n === undefined) {
          n = from.length;
          seen.set(key, n);
          from.push(v);
          const ax = l.b[0] - l.a[0], ay = l.b[1] - l.a[1], az = l.b[2] - l.a[2], long = hypot(ax, ay, az) || 1, along = ((p.x - l.a[0]) * ax + (p.y - l.a[1]) * ay + (p.z - l.a[2]) * az) / long;
          const thick = (l.r + l.s) / 2 * (1 + l.wide) / 2, round = max(4, Math.round(2 * PI * thick / pitch));
          strands.push((a + wraps * 2 * PI) / (2 * PI) * round + name * 13, along / pitch + name * 7);
        }
        next.push(n);
      }
    }
    index.length = 0;
    for (const n of next) index.push(n);
  }

  const count = from.length, g = new THREE.BufferGeometry(), position = new Float32Array(count * 3), normal = new Float32Array(count * 3), color = new Float32Array(count * 3), coat = new Float32Array(count * 3), rest = new Float32Array(count * 4), skin = new Uint16Array(count * 4), weight = new Float32Array(count * 4), lies = new Float32Array(count * 3), goes = new Float32Array(count * 3);
  from.forEach((v, n) => {
    const p = places[v]!, c = paint(p), k = it.coat === undefined ? [0, .05, 0] : typeof it.coat === 'function' ? it.coat(p) : it.coat, shade = .42 + .58 * smooth(p.open, .02, .75);
    position.set([p.x, p.y, p.z], n * 3); normal.set([p.nx, p.ny, p.nz], n * 3); color.set([c[0] * shade, c[1] * shade, c[2] * shade], n * 3); coat.set(k, n * 3);
    for (let q = 0; q < 4; q++) { skin[n * 4 + q] = on[v * 4 + q]!; weight[n * 4 + q] = share[v * 4 + q]!; }
    rest.set([p.x, p.y, p.z, hair?.long?.(p) ?? 1], n * 4);
    if (hair !== undefined) {
      const [x, y, z] = hair.lies(p), dot = x * p.nx + y * p.ny + z * p.nz;
      lies.set([x - dot * p.nx, y - dot * p.ny, z - dot * p.nz], n * 3);
    }
    if (morph !== undefined) { const [x, y, z] = morph(p); goes.set([x - p.x, y - p.y, z - p.z], n * 3); }
  });
  g.setIndex(index);
  for (const [word, array, size] of [['position', position, 3], ['normal', normal, 3], ['color', color, 3], ['coat', coat, 3], ['rest', rest, 4], ['skinWeight', weight, 4]] as const) g.setAttribute(word, new THREE.BufferAttribute(array, size));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(skin, 4));
  if (hair !== undefined) { g.setAttribute('strand', new THREE.Float32BufferAttribute(strands, 2)); g.setAttribute('lies', new THREE.BufferAttribute(lies, 3)); }
  if (morph !== undefined) g.setAttribute('goes', new THREE.BufferAttribute(goes, 3));
  strands = [];
  g.userData['places'] = from.map(v => ({ ...places[v]!, dark: .42 + .58 * smooth(places[v]!.open, .02, .75) }));
  SHAPED.set(name, g);
  return g;
}
/** The same skin in another one's colours: all but those is one and the same on the graphics card. */
export function repainted(name: string, skin: THREE.BufferGeometry, paint: (p: Place) => Rgb): THREE.BufferGeometry {
  const had = SHAPED.get(name);
  if (had !== undefined) return had;
  const places = skin.userData['places'] as readonly (Place & { readonly dark: number })[], colors = new Float32Array(places.length * 3), g = new THREE.BufferGeometry();
  places.forEach((p, i) => { const c = paint(p); colors[i * 3] = c[0] * p.dark; colors[i * 3 + 1] = c[1] * p.dark; colors[i * 3 + 2] = c[2] * p.dark; });
  g.setIndex(skin.index);
  for (const word of Object.keys(skin.attributes)) g.setAttribute(word, word === 'color' ? new THREE.BufferAttribute(colors, 3) : skin.getAttribute(word));
  SHAPED.set(name, g);
  return g;
}

// ---- bones -------------------------------------------------------------------------------------------------------------

/** Where everything is that a bone goes from or to. */
export type Stand<N extends string> = Readonly<Record<N, V3>>;
/** A bone from one point to another. `up`: the way its upper side looks, or the point it looks to, for one that turns about itself. */
export type BoneOf<N extends string> = { readonly from: N; readonly to: N; readonly up?: V3 | N };
export const between = <N extends string>(a: Stand<N>, b: Stand<N>, k: number): Stand<N> => {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const out = {} as Record<N, V3>;
  for (const n in a) { const p = a[n], q = b[n]; out[n] = [mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k)]; }
  return out;
};
/** The same with some points moved. */
export const moved = <N extends string>(a: Stand<N>, by: Partial<Record<N, V3>>): Stand<N> => {
  const out: Record<N, V3> = { ...a };
  for (const n in by) { const p = a[n], q = by[n]!; out[n] = [p[0] + q[0], p[1] + q[1], p[2] + q[2]]; }
  return out;
};
/** All of it, or those named, moved the same way. */
export const shifted = <N extends string>(a: Stand<N>, [x, y, z]: V3, names: readonly N[] = Object.keys(a) as N[]): Stand<N> => {
  const out: Record<N, V3> = { ...a };
  for (const n of names) { const p = a[n]; out[n] = [p[0] + x, p[1] + y, p[2] + z]; }
  return out;
};
/** Points turned about one of them, in the plane of the picture. */
export const swung = <N extends string>(a: Stand<N>, about: V3, by: number, names: readonly N[]): Stand<N> => {
  const out: Record<N, V3> = { ...a }, c = cos(by), s = sin(by);
  for (const n of names) { const p = a[n], x = p[0] - about[0], y = p[1] - about[1]; out[n] = [about[0] + x * c - y * s, about[1] + x * s + y * c, p[2]]; }
  return out;
};
/** And about a line that stands up through one of them. */
export const spun = <N extends string>(a: Stand<N>, about: V3, by: number, names: readonly N[] = Object.keys(a) as N[]): Stand<N> => {
  const out: Record<N, V3> = { ...a }, c = cos(by), s = sin(by);
  for (const n of names) { const p = a[n], x = p[0] - about[0], z = p[2] - about[2]; out[n] = [about[0] + x * c + z * s, p[1], about[2] - x * s + z * c]; }
  return out;
};
/** Where the joint between two bones is, `one` and `two` long, from `a` to `b`, pushed out toward `out`. */
export function knee(a: V3, b: V3, one: number, two: number, out: V3): V3 {
  const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], far = hypot(x, y, z) || 1, l = min(far, (one + two) * .999), along = (one * one - two * two + l * l) / (2 * l), high = sqrt(max(0, one * one - along * along));
  const dx = x / far, dy = y / far, dz = z / far, dot = out[0] * dx + out[1] * dy + out[2] * dz;
  let [ux, uy, uz] = [out[0] - dx * dot, out[1] - dy * dot, out[2] - dz * dot];
  const u = hypot(ux, uy, uz) || 1; ux /= u; uy /= u; uz /= u;
  const s = along * far / l;
  return [a[0] + dx * s + ux * high, a[1] + dy * s + uy * high, a[2] + dz * s + uz * high];
}

const Y = new THREE.Vector3(), Z = new THREE.Vector3(), X = new THREE.Vector3(), M = new THREE.Matrix4(), S = new THREE.Matrix4();
const ACROSS: V3 = [0, 0, 1];

/** A creature's bones, on a piece that stands on the floor however the kit leans the body; what hangs from a bone is shaped where it is at rest. */
export class Bones<N extends string> {
  readonly stage: Piece;
  readonly bones: readonly THREE.Bone[];
  private readonly kit: Kit;
  private readonly back: readonly THREE.Matrix4[];
  private readonly long: readonly number[];
  private readonly rest: Stand<N>;
  private readonly defs: readonly BoneOf<N>[];
  constructor(kit: Kit, rest: Stand<N>, defs: readonly BoneOf<N>[]) {
    this.kit = kit; this.rest = rest; this.defs = defs;
    this.stage = kit.joint(kit.body);
    this.long = defs.map(d => this.lay(rest, d, 1, 1));
    this.back = defs.map(d => { this.lay(rest, d, 1, 1); return M.clone().invert(); });
    this.bones = defs.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; this.stage.add(b); return b; });
  }
  /** Leaves in `M` where a bone lies; returns how long it is. */
  private lay(so: Stand<N>, { from, to, up = ACROSS }: BoneOf<N>, stretch: number, thick: number): number {
    const a = so[from], b = so[to], u = typeof up === 'string' ? so[up] : up;
    Y.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const long = Y.length() || 1;
    Y.divideScalar(long);
    if (typeof up === 'string') Z.set(u[0] - a[0], u[1] - a[1], u[2] - a[2]); else Z.set(u[0], u[1], u[2]);
    Z.addScaledVector(Y, -Z.dot(Y));
    if (Z.lengthSq() < 1e-6) Z.set(Y.y, Y.z, Y.x).addScaledVector(Y, -(Y.y * Y.x + Y.z * Y.y + Y.x * Y.z));
    Z.normalize();
    X.crossVectors(Y, Z);
    M.makeBasis(X.multiplyScalar(thick), Y.multiplyScalar(stretch), Z.multiplyScalar(thick)).setPosition(a[0], a[1], a[2]);
    return long;
  }
  /** Has it stand so. `swells`: how much thicker than at rest a bone's flesh is, by its number. */
  stand(so: Stand<N>, swells?: (n: number) => number): void {
    this.defs.forEach((d, n) => {
      const a = so[d.from], b = so[d.to], long = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1;
      this.lay(so, d, long / this.long[n]!, swells?.(n) ?? 1);
      const bone = this.bones[n]!;
      bone.matrix.multiplyMatrices(M, this.back[n]!);
      bone.matrixWorldNeedsUpdate = true;
    });
  }
  /** Its feet on the floor whatever the kit does to its body, turned `turn` toward the lens and seen `from` a little above, so that what lies on the floor is seen. Once a frame. */
  steady(turn: number, from = 0, tips = 0): void {
    const { body } = this.kit;
    this.stage.quaternion.copy(body.quaternion).invert().multiply(Q.setFromEuler(E.set(from, turn, tips)));
  }
  /** A piece on a bone, shaped where it is at rest. */
  piece(n: number): Piece { return this.kit.joint(this.bones[n] as unknown as THREE.Group); }
  /** Where a point of a bone at rest is now, on the stage. */
  at(n: number, p: V3, to = new THREE.Vector3()): THREE.Vector3 { return to.set(p[0], p[1], p[2]).applyMatrix4(this.bones[n]!.matrix); }
  /** Hangs a skin on them. */
  hang(geometry: THREE.BufferGeometry, material: THREE.Material): THREE.SkinnedMesh {
    const mesh = new THREE.SkinnedMesh(join(geometry), material);
    mesh.frustumCulled = false;
    this.stage.add(mesh);
    mesh.bind(this.skeleton ??= new THREE.Skeleton([...this.bones], this.bones.map(() => new THREE.Matrix4())), new THREE.Matrix4());
    return mesh;
  }
  private skeleton: THREE.Skeleton | undefined;
}
const Q = new THREE.Quaternion(), E = new THREE.Euler();
/** How far it looks into the lens, 0 to 1, which the kit says in how far it has turned its body to it (cast.ts); `turn` is what the figure has asked of `kit.turn`. */
export const lensOf = (kit: Kit, turn: number, time: number): number => min(1, max(0, 1 - kit.body.rotation.y / (kit.facing * (turn + .04 * sin(time * 1.7)))));

// ---- what it wears -----------------------------------------------------------------------------------------------------

/** The room as it is seen in what is wet: a strip lamp over it, a warm window at the left, the floor, a cool rim behind. */
export const ROOM = `
  vec3 roomIn(vec3 d) {
    float ground = smoothstep(.05, -.55, d.y);
    vec3 c = mix(vec3(.010,.016,.030), vec3(.024,.034,.058), ground);
    float strip = smoothstep(.16, .0, abs(d.z - .30 - .25 * d.x)) * smoothstep(.50, .60, d.y) * smoothstep(.97, .88, abs(d.x) * 1.05);
    vec2 w = vec2(abs(d.x + .56), abs(d.y - .34));
    float pane = smoothstep(.34, .12, w.x) * smoothstep(.4, .18, w.y) * smoothstep(-.1, .1, d.z);
    float rim = smoothstep(-.35, -.8, d.z) * smoothstep(-.2, .5, d.y);
    return c + strip * vec3(1.9,2.2,2.4) + pane * vec3(.8,.56,.34) + rim * vec3(.16,.42,.46);
  }`;
/** Noise in the room, for a shader. */
export const NOISE = `
  float fleshChance(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
  float fleshCloud(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(fleshChance(i), fleshChance(i + vec3(1,0,0)), f.x), mix(fleshChance(i + vec3(0,1,0)), fleshChance(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(fleshChance(i + vec3(0,0,1)), fleshChance(i + vec3(1,0,1)), f.x), mix(fleshChance(i + vec3(0,1,1)), fleshChance(i + vec3(1,1,1)), f.x), f.y), f.z);
  }`;

export type Uniforms = Record<string, { value: unknown }>;
/** Words of a shader put in at its own marks: into its head, where a place is worked out, which way it looks and where it is once its bones have it; and for each point its colour, which way it looks, how rough it is, and after its light. */
export type Words = { readonly head?: string; readonly place?: string; readonly leans?: string; readonly posed?: string; readonly tone?: string; readonly normal?: string; readonly rough?: string; readonly light?: string; readonly uniforms?: Uniforms; readonly mimic?: string; /** How far it has no pores at a place, as a shader has it. */ readonly still?: string; readonly through?: boolean; readonly both?: boolean };
export type Worn = { readonly material: THREE.MeshStandardMaterial; readonly uniforms: Uniforms };

/** A coat of a figure's own on the cast's (kit.ts `gloss`): it goes pale with a blow and dark out of the light as everything else does. `name`: two of one name have the same words. */
export function worn(kit: Kit, name: string, { head = '', place = '', leans = '', posed = '', tone = '', normal = '', rough = '', light = '', uniforms = {}, mimic, through = false, both = false }: Words): Worn {
  const { material, flinch, charge } = gloss(), base = material.onBeforeCompile;
  if (both) { material.side = THREE.DoubleSide; material.forceSinglePass = true; }
  if (through) { material.transparent = true; material.depthWrite = false; }
  if (mimic !== undefined) material.userData['mimic'] = mimic;
  material.customProgramCacheKey = () => `flesh ${name}`;
  material.onBeforeCompile = (shader, renderer) => {
    base.call(material, shader, renderer);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = `${head}\n${/fleshC/.test(place + posed) ? NOISE : ''}\n${shader.vertexShader}`
      .replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>\n${leans}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${place}`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>\n${posed}`);
    shader.fragmentShader = `${head.replace(/attribute[^;]*;/g, '')}\n${ROOM}\n${NOISE}\n${shader.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>\n${tone}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n // Where its skin is folded over by its bones, what shows of it still looks out.\n if (normal.z < 0.) normal = normalize(vec3(normal.xy, -normal.z + .05));\n${normal}`)
      .replace('#include <lights_physical_fragment>', `${rough}\n#include <lights_physical_fragment>`)
      .replace('diffuse * vColor.rgb * polish.y', 'diffuseColor.rgb * polish.y')
      .replace('outgoingLight *= diffuse;', `
        float facing = saturate(dot(normal, geometryViewDir));
        ${light}
        outgoingLight *= diffuse;`);
  };
  kit.move((_time, attack) => { flinch.value = kit.mood.pale; charge.value = max(0, attack) * .3; });
  return { material, uniforms };
}
/** Bumps in what a shader has reckoned as `h`, in the figure's units over `vRest`, on `normal`. */
export const bump = (h: string, much = '1.'): string => `{ vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); float ux = max(1e-5, length(dFdx(vRest))), uy = max(1e-5, length(dFdy(vRest))); px = normalize(px); py = normalize(py); vec3 r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1), h0 = ${h}; vec3 grad = sign(det) * (clamp(dFdx(h0) / ux, -2., 2.) * r1 + clamp(dFdy(h0) / uy, -2., 2.) * r2); normal = normalize(abs(det) * normal - ${much} * grad); }`;

/** A pelt over a sculpted skin: the same skin drawn a few times over, each time a little further off, with only the strands left of it. */
export function fur(kit: Kit, bones: { hang(g: THREE.BufferGeometry, m: THREE.Material): THREE.SkinnedMesh }, geometry: THREE.BufferGeometry, name: string, { long, layers, deep = .45, mottle = .35, gleam = .25 }: { readonly long: number; readonly layers: number; readonly deep?: number; readonly mottle?: number; readonly gleam?: number }): { readonly mesh: THREE.SkinnedMesh; readonly reach: { value: number } } {
  const reach = { value: long }, word = `${name} ${layers}`;
  let shells = SHAPED.get(word) as THREE.InstancedBufferGeometry | undefined;
  if (shells === undefined) {
    shells = new THREE.InstancedBufferGeometry();
    shells.index = geometry.index;
    for (const k of Object.keys(geometry.attributes)) shells.setAttribute(k, geometry.getAttribute(k));
    shells.setAttribute('shell', new THREE.InstancedBufferAttribute(Float32Array.from({ length: layers + 1 }, (_, k) => k / layers), 1));
    shells.instanceCount = layers + 1;
    SHAPED.set(word, shells);
  }
  const { material } = worn(kit, 'fur', {
    uniforms: { furLong: reach, furDeep: { value: deep }, furMottle: { value: mottle }, furGleam: { value: gleam } },
    head: 'attribute float shell; attribute vec2 strand; attribute vec3 lies; attribute vec4 rest; uniform float furLong, furDeep, furMottle, furGleam; varying vec2 vStrand; varying float vShell, vHair; varying vec3 vRest;',
    place: 'vStrand = strand; vShell = shell; vHair = rest.w; vRest = rest.xyz; transformed += (normal * shell * (1. - .35 * shell) + lies * shell * shell) * furLong * rest.w;',
    tone: `
      vec2 at = vec2(vStrand.x + .5 * mod(floor(vStrand.y), 2.), vStrand.y), one = floor(at), off = at - one - .5;
      float own = fleshChance(vec3(one, 3.)), high = .45 + .55 * own;
      off.x += .4 * (fleshChance(vec3(one, 9.)) - .5);
      float thick = .6 * (1. - vShell / high);
      if (vShell > 0. && (vHair < .04 || vShell > high || dot(off, off) > thick * thick)) discard;
      float seen = 1. - smoothstep(.5, 1.4, max(fwidth(vStrand.x), fwidth(vStrand.y)));
      float clumps = fleshCloud(vRest * .55) * .6 + fleshCloud(vRest * 1.7) * .4;
      diffuseColor.rgb *= (1. + furMottle * (seen * (own - .5) + .9 * (clumps - .5))) * mix(1. - furDeep * min(1., vHair * 2.), 1.12, vShell);`,
    light: 'outgoingLight += diffuseColor.rgb * furGleam * vShell * pow(1. - facing, 2.) * (.6 + .6 * normal.y);',
  });
  const mesh = bones.hang(shells, material);
  return { mesh, reach };
}

const NONE = lump(0, [0, 0, 0], [0, 0, 0], 1);
/** Locks of long hair on a sculpted skin, each a ribbon of strands that hangs from its root: `many` of them, as long and as wide as said at a place. */
export type Locks = {
  readonly many: number;
  readonly long: (p: { readonly x: number; readonly y: number; readonly z: number; readonly n: V3 }) => number;
  readonly wide: number;
  /** Which way it lies at its root, and where it is drawn to further out. */
  readonly lies: (p: { readonly x: number; readonly y: number; readonly z: number; readonly n: V3 }) => V3;
  readonly falls: V3;
  readonly paint: (p: { readonly x: number; readonly y: number; readonly z: number; readonly n: V3; readonly own: number }) => Rgb;
  /** How far it stands off the skin. */
  readonly lifts?: number;
  readonly steps?: number;
  readonly seed?: number;
};
export function locks(name: string, geometry: THREE.BufferGeometry, make: () => Locks): THREE.BufferGeometry {
  const had = SHAPED.get(name);
  if (had !== undefined) return had;
  const { many, long, wide, lies, falls, paint, lifts = .35, steps = 5, seed = 0 } = make();
  const p = geometry.getAttribute('position'), n = geometry.getAttribute('normal'), si = geometry.getAttribute('skinIndex'), sw = geometry.getAttribute('skinWeight'), index = geometry.index!, sums = new Float32Array(index.count / 3);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3();
  let sum = 0;
  for (let t = 0; t < sums.length; t++) { a.fromBufferAttribute(p, index.getX(t * 3)); b.fromBufferAttribute(p, index.getX(t * 3 + 1)).sub(a); c.fromBufferAttribute(p, index.getX(t * 3 + 2)).sub(a); sums[t] = sum += b.cross(c).length(); }
  const places: (Place & { readonly dark: number })[] = [], position: number[] = [], normal: number[] = [], color: number[] = [], coat: number[] = [], lock: number[] = [], skin: number[] = [], weight: number[] = [], out: number[] = [];
  for (let k = 0; k < many; k++) {
    const goal = (k + chance(k, seed)) / many * sum;
    let low = 0, high = sums.length - 1;
    while (low < high) { const m = (low + high) >> 1; if (sums[m]! < goal) low = m + 1; else high = m; }
    let u = chance(k, seed + 1), v = chance(k, seed + 2);
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const abc = [0, 1, 2].map(q => index.getX(low * 3 + q)) as [number, number, number], share = [1 - u - v, u, v] as const;
    a.set(0, 0, 0); d.set(0, 0, 0);
    abc.forEach((q, i) => { a.addScaledVector(b.fromBufferAttribute(p, q), share[i]!); d.addScaledVector(c.fromBufferAttribute(n, q), share[i]!); });
    d.normalize();
    const own = chance(k, seed + 3), place = { x: a.x, y: a.y, z: a.z, n: [d.x, d.y, d.z] as V3 }, l = long(place) * (.7 + .6 * own);
    if (l < .2) continue;
    const q = abc[share[0] > share[1] ? (share[0] > share[2] ? 0 : 2) : share[1] > share[2] ? 1 : 2]!, tint = paint({ ...place, own });
    // It starts out along the skin, stands off it a little, and bends down as it goes.
    const way = new THREE.Vector3(...lies(place));
    way.addScaledVector(d, -way.dot(d)).normalize().addScaledVector(d, lifts * (.6 + .8 * chance(k, seed + 4))).normalize();
    const across = new THREE.Vector3().crossVectors(way, d).normalize(), at = a.clone().addScaledVector(d, -.03 * l), from = position.length / 3, curl = (chance(k, seed + 5) - .5) * .5, half = wide * (.7 + .6 * chance(k, seed + 6)) / 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, w = half * (s === steps ? .04 : sqrt(1 - t) * (1 + .5 * sin(t * PI)));
      const up = new THREE.Vector3().crossVectors(across, way).normalize();
      if (up.dot(d) < 0) up.negate();
      for (const side of [-1, 1]) {
        position.push(at.x + across.x * w * side, at.y + across.y * w * side, at.z + across.z * w * side);
        const nx = up.x * .7 + d.x * .5 + across.x * side * .5, ny = up.y * .7 + d.y * .5 + across.y * side * .5, nz = up.z * .7 + d.z * .5 + across.z * side * .5, nl = hypot(nx, ny, nz) || 1;
        normal.push(nx / nl, ny / nl, nz / nl);
        const lit = .5 + .62 * t;
        color.push(tint[0] * lit, tint[1] * lit, tint[2] * lit); places.push({ x: place.x, y: place.y, z: place.z, nx: d.x, ny: d.y, nz: d.z, open: own, of: NONE, along: t, dark: lit }); coat.push(-.55, .03, -.35);
        lock.push(side * .5 + .5, t, own * 37 + k % 7, l);
        out.push(d.x, d.y, d.z);
        for (let i = 0; i < 4; i++) { skin.push(si.getComponent(q, i)); weight.push(sw.getComponent(q, i)); }
      }
      at.addScaledVector(way, l / steps);
      way.addScaledVector(b.set(falls[0], falls[1], falls[2]), .9 / steps).addScaledVector(across, curl / steps * 2).normalize();
      across.addScaledVector(way, -across.dot(way)).normalize();
    }
    for (let s = 0; s < steps; s++) { const q0 = from + s * 2; index_.push(q0, q0 + 1, q0 + 2, q0 + 1, q0 + 3, q0 + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(index_.splice(0));
  for (const [word, array, size] of [['position', position, 3], ['normal', normal, 3], ['color', color, 3], ['coat', coat, 3], ['lock', lock, 4], ['stands', out, 3], ['skinWeight', weight, 4]] as const) g.setAttribute(word, new THREE.Float32BufferAttribute(array, size));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skin, 4));
  g.userData['places'] = places;
  SHAPED.set(name, g);
  return g;
}
const index_: number[] = [];

/** The coat of locks: fine strands along each, that part toward its end; they sway, and `rises` has them stand on end. */
export function hairy(kit: Kit, { strands = 7, sways = .12, gleam = .5 }: { readonly strands?: number; readonly sways?: number; readonly gleam?: number } = {}): Worn {
  const uniforms: Uniforms = { hairTime: { value: 0 }, hairStrands: { value: strands }, hairSways: { value: sways }, hairRises: { value: 0 }, hairGleam: { value: gleam }, hairWind: { value: 0 } };
  return worn(kit, 'locks', {
    uniforms, both: true,
    head: 'attribute vec4 lock; attribute vec3 stands; uniform float hairTime, hairStrands, hairSways, hairRises, hairGleam, hairWind; varying vec4 vLock;',
    place: `vLock = lock; float out2 = lock.y * lock.y * lock.w;
      transformed += out2 * (stands * (hairRises * .8 + hairSways * .5 * sin(hairTime * 1.7 + lock.z * 5. + position.y * .06)) + vec3(hairWind + hairSways * sin(hairTime * 1.3 + lock.z * 3. + position.x * .05), 0., hairSways * cos(hairTime * 1.1 + lock.z * 7.)));`,
    tone: `
      float n = vLock.x * hairStrands, id = floor(n), across = abs(fract(n) - .5) * 2., mine = fleshChance(vec3(id, floor(vLock.z * 7.), 1.));
      float ends = .55 + .45 * mine;
      if (vLock.y > ends || across > 1.25 - 1.15 * smoothstep(.25, 1., vLock.y / ends)) discard;
      diffuseColor.rgb *= (.62 + .7 * mine) * (1.05 - .5 * across * across);`,
    normal: 'normal = faceDirection < 0. ? -normal : normal;',
    light: 'outgoingLight += diffuseColor.rgb * hairGleam * (pow(1. - facing, 2.5) * (1. + normal.y) + .25 * vLock.y);',
  });
}

/** Skin that is wet: pores and fine creases, sweat and water on it, the lamps of the room in that. `wet` 0 to 1. */
export function wet(kit: Kit, name: string, { pores = 2.2, fine = .1, shine = 1 }: { readonly pores?: number; readonly fine?: number; readonly shine?: number } = {}, more: Words = {}): Worn {
  return worn(kit, `wet ${name}`, {
    ...more, mimic: 'wet',
    uniforms: { wetPores: { value: pores }, wetFine: { value: fine }, wetShine: { value: shine }, ...more.uniforms },
    head: `attribute vec4 rest; varying vec3 vRest; uniform float wetPores, wetFine, wetShine; ${more.head ?? ''}`,
    place: `vRest = rest.xyz; ${more.place ?? ''}`,
    tone: `float skinNear = 1. - smoothstep(.25, .8, wetPores * length(fwidth(vRest))); float skinFine = fleshCloud(vRest * wetPores) * .6 + fleshCloud(vRest * wetPores * 2.3) * .4; ${more.tone ?? ''}`,
    normal: `${bump(`skinFine * wetFine * skinNear${more.still === undefined ? '' : ` * (1. - ${more.still})`}`)} ${more.normal ?? ''}`,
    rough: `float drops = smoothstep(.38, .7, fleshCloud(vRest * .5 + vec3(0., 3., 0.))); roughnessFactor = mix(.52, .2, drops); ${more.rough ?? ''}`,
    light: `outgoingLight += roomIn(reflect(-geometryViewDir, normal)) * (.03 + .4 * pow(1. - facing, 4.)) * (.35 + drops) * 1.3 * wetShine; ${more.light ?? ''}`,
  });
}

/** How water takes the light: next to nothing of its own, the lamps of the room in it, light that runs through it in threads, and a bright edge where one looks along it (`edge`: how much of that; what lies flat is all seen so). Sets how much of it is there. */
export const WATERY = (much: string, edge = '1.', threads = '0.'): string => `
  { vec3 in1 = roomIn(reflect(-geometryViewDir, normal)); float edge2 = pow(1. - facing, 3.) * (${edge});
    vec3 water = in1 * (.3 + 1.1 * edge2) + vec3(.17,.30,.38) * edge2 + vec3(.010,.018,.026) + totalSpecular2 * .55 + vec3(.62,.80,.88) * (${threads});
    float there = clamp(.14 + 1.45 * max(water.r, max(water.g, water.b)), 0., .94);
    outgoingLight = mix(outgoingLight, water / there, ${much}); diffuseColor.a = mix(diffuseColor.a, there, ${much}); }`;

/** Water that stands or flies by itself. */
export function water(kit: Kit, name: string, more: Words = {}, edge = '1.', threads = '0.'): Worn {
  return worn(kit, `water ${name}`, {
    ...more, through: true, both: true,
    light: `vec3 totalSpecular2 = reflectedLight.directSpecular; ${WATERY('1.', edge, threads)} ${more.light ?? ''}`,
  });
}
/** A plain shape gets what the cast's coat asks of each: a colour, and how it takes the light. */
export function plain(g: THREE.BufferGeometry, color = 0xffffff, coat: V3 = [0, 0, 0]): THREE.BufferGeometry {
  const n = g.getAttribute('position').count, c = lin(color), colors = new Float32Array(n * 3), coats = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { colors.set(c, i * 3); coats.set(coat, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.setAttribute('coat', new THREE.BufferAttribute(coats, 3));
  return g;
}
/** Drops that fly: small round ones of water or ink, drawn in one go; none of them is there until it is put. */
export class Drops {
  readonly mesh: THREE.InstancedMesh;
  private readonly one = new THREE.Object3D();
  constructor(parent: THREE.Object3D, many: number, material: THREE.Material, colors?: readonly number[]) {
    this.mesh = new THREE.InstancedMesh(plain(new THREE.SphereGeometry(1, 10, 8)), material, many);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.boundingBox = new THREE.Box3(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 1, 0));
    this.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 500);
    const tint = new THREE.Color();
    for (let k = 0; k < many; k++) { if (colors !== undefined) this.mesh.setColorAt(k, tint.setHex(colors[k % colors.length]!)); this.put(k, 0, 1, 0, 0); }
    parent.add(this.mesh);
  }
  /** `long`: how far it is drawn out, along the way (x, y) it goes. */
  put(k: number, x: number, y: number, z: number, size: number, long = 1, way = -PI / 2): void {
    const { one } = this;
    one.position.set(x, y, z); one.rotation.set(0, 0, way + PI / 2); one.scale.set(size, size * long, size);
    one.updateMatrix();
    this.mesh.setMatrixAt(k, one.matrix);
  }
  end(): void { this.mesh.instanceMatrix.needsUpdate = true; }
}

// ---- air ---------------------------------------------------------------------------------------------------------------

let soft: THREE.DataTexture | null = null;
/** A ragged round cloud, once for all of them. */
const softly = (): THREE.DataTexture => {
  if (soft !== null) return soft;
  const n = 64, data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + .5) / n * 2 - 1, v = (y + .5) / n * 2 - 1, r = hypot(u, v), rag = cloud(u * 2.2 + 5, v * 2.2 + 9, 1) * .6 + cloud(u * 5 + 2, v * 5 + 4, 6) * .4, a = max(0, 1 - r) ** .8 * smooth(rag + .55 * (1 - r), .35, .95);
    data.set([255 * (.72 + .28 * rag), 255 * (.72 + .28 * rag), 255 * (.72 + .28 * rag), 255 * min(1, a * 1.5)], (y * n + x) * 4);
  }
  soft = new THREE.DataTexture(data, n, n);
  soft.magFilter = THREE.LinearFilter; soft.minFilter = THREE.LinearMipmapLinearFilter; soft.generateMipmaps = true; soft.colorSpace = THREE.SRGBColorSpace; soft.needsUpdate = true;
  return soft;
};
/** Clouds that hang in the air, face the lens and cast no measure: smoke, breath, spray. */
export class Air {
  readonly mesh: THREE.InstancedMesh;
  private readonly there: THREE.InstancedBufferAttribute;
  private readonly one = new THREE.Object3D();
  private readonly face = new THREE.Quaternion();
  private readonly tint = new THREE.Color();
  constructor(parent: THREE.Object3D, many: number, { lit = false, map = softly() }: { readonly lit?: boolean; readonly map?: THREE.Texture } = {}) {
    const g = new THREE.PlaneGeometry(1, 1), material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, ...(lit ? { blending: THREE.AdditiveBlending } : {}) });
    this.there = new THREE.InstancedBufferAttribute(new Float32Array(many), 1);
    this.there.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('there', this.there);
    // What is only air is no part of its outline (test/outline-of.ts), so its material says it is seen through and its places say by how much.
    material.opacity = .49;
    material.customProgramCacheKey = () => 'flesh air';
    material.onBeforeCompile = shader => {
      shader.vertexShader = `attribute float there; varying float vThere;\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vThere = there;');
      shader.fragmentShader = `varying float vThere;\n${shader.fragmentShader}`.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a *= vThere / .49;');
    };
    this.mesh = new THREE.InstancedMesh(g, material, many);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.boundingBox = new THREE.Box3(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 1, 0));
    this.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 500);
    for (let k = 0; k < many; k++) { this.mesh.setColorAt(k, this.tint.setHex(0xffffff)); this.none(k); }
    parent.add(this.mesh);
  }
  /** Before any is put: which way the lens is from what they hang on. */
  begin(): void { this.mesh.getWorldQuaternion(this.face).invert(); }
  put(k: number, x: number, y: number, z: number, size: number, there: number, color: number, turned = 0, wide = 1): void {
    if (there <= .003 || size <= 0) return this.none(k);
    const { one } = this;
    one.position.set(x, y, z);
    one.quaternion.copy(this.face).multiply(Q.setFromEuler(E.set(0, 0, turned)));
    one.scale.set(size * wide, size, 1);
    one.updateMatrix();
    this.mesh.setMatrixAt(k, one.matrix);
    this.mesh.setColorAt(k, this.tint.setHex(color));
    this.there.setX(k, there);
  }
  none(k: number): void { this.one.scale.setScalar(0); this.one.position.set(0, 1, 0); this.one.updateMatrix(); this.mesh.setMatrixAt(k, this.one.matrix); this.there.setX(k, 0); }
  end(): void { this.mesh.instanceMatrix.needsUpdate = this.there.needsUpdate = true; if (this.mesh.instanceColor !== null) this.mesh.instanceColor.needsUpdate = true; }
}

// ---- time --------------------------------------------------------------------------------------------------------------

/** What follows a moment late, and swings past: `hard` how soon it is there, `loose` how far past. */
export class Spring {
  now = 0;
  private speed = 0;
  to(goal: number, dt: number, hard: number, loose = .5): number {
    if (dt <= 0) { this.speed = 0; return (this.now = goal); }
    for (let left = min(dt, .1); left > 1e-6; left -= 1 / 120) {
      const h = min(left, 1 / 120);
      this.speed += ((goal - this.now) * hard * hard - 2 * (1 - loose) * hard * this.speed) * h;
      this.now += this.speed * h;
    }
    return this.now;
  }
}
/** A knock that dies away: 1 at 0, there and back `beats` times a second. */
export const rings = (t: number, beats: number, dies: number): number => (t < 0 ? 0 : exp(-t * dies) * cos(t * beats * 2 * PI));
export const signed = (x: number, p: number): number => sign(x) * abs(x) ** p;
/** A geometry several of a kind have. */
export const shared = (name: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry => { let g = SHAPED.get(name); if (g === undefined) SHAPED.set(name, (g = make())); return g; };
export { join };
