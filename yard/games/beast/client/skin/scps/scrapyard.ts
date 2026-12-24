import * as THREE from 'three';
import type { Kit, Piece, Point } from '../kit.ts';
import { flat } from '../man.ts';
import { coated, lumps, mix, painted, scratches, step, type Make } from '../fodder/coats.ts';
import type { Hangs, Shade } from '../fodder/puppet.ts';
import { join } from '../../../../../packages/shell/src/cinema/shared.ts';

// What a robot of old tools, a statue of scrap, a crab, a snake of doors and a grub are put together with (2026-12-24): bones
// with several stuffs on them, each stuff one mesh and one picture however many parts are made of it; worn steel, rust, chipped
// paint and wood; and limbs that bend where their two ends are.
const { sin, cos, abs, max, min, floor, sqrt, hypot, PI } = Math;
export const V = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);

// ---- bones and what hangs on them ----------------------------------------------------------------------------------------

/** What a part is made of: the stuff it is one of, its colour over that stuff's picture, how much of a metal it is, what it shines by itself, and how many units one picture is wide (0: the shape has a measure of its own). */
export type Stuff = { readonly of: string; readonly color: number; readonly metal: number; readonly glow: number; readonly size: number };
export const stuff = (of: string, color = 0xffffff, metal = .35, size = 26, glow = .03): Stuff => ({ of, color, metal, glow, size });

export type Puts = {
  /** Hangs a shape on one bone, in that bone's own measure. */
  readonly rigid: (bone: THREE.Bone, stuff: Stuff, geometry: THREE.BufferGeometry, at?: Point, shade?: Shade) => void;
  /** One that bends on several, in the whole figure's measure. */
  readonly soft: (stuff: Stuff, geometry: THREE.BufferGeometry, hangs: (x: number, y: number, z: number, n: number) => Hangs, shade?: Shade) => void;
};
type Heap = { readonly position: number[]; readonly normal: number[]; readonly color: number[]; readonly coat: number[]; readonly uv: number[]; readonly on: number[]; readonly share: number[]; readonly index: number[] };

/** What is shaped already, by the name of the figure and the stuff. */
const SHAPED = new Map<string, ReadonlyMap<string, THREE.BufferGeometry>>();

/** A figure on bones, drawn in one go for each stuff it is made of; shaped once for all of its kind. */
export class Welded {
  /** Everything of it stands on this. */
  readonly root: THREE.Bone;
  private readonly bones: THREE.Bone[] = [];
  private readonly stage: Piece;
  constructor(kit: Kit) { this.stage = kit.joint(kit.body); this.root = this.bone([0, 0, 0], null); }

  bone(at: Point = [0, 0, 0], parent: THREE.Bone | null = this.root, [x, y, z]: Point = [0, 0, 0]): THREE.Bone {
    const bone = new THREE.Bone();
    bone.position.set(...at); bone.rotation.set(x, y, z);
    (parent ?? this.stage).add(bone);
    this.bones.push(bone);
    return bone;
  }

  /** Shapes it. Every bone is there before this. `makes`: the coat of each stuff; one that is not named has the cast's own. */
  skin(name: string, makes: Readonly<Record<string, () => THREE.Material>>, make: (put: Puts) => void): void {
    this.root.updateMatrixWorld(true);
    const { bones, stage } = this, inverses = bones.map(bone => bone.matrixWorld.clone().invert());
    let shaped = SHAPED.get(name);
    if (shaped === undefined) {
      const heaps = new Map<string, Heap>(), turn = new THREE.Matrix3(), p = V(), n = V(), tint = new THREE.Color(), nth = new Map(bones.map((bone, k) => [bone, k]));
      let many = 0;
      const heap = (of: string): Heap => { let h = heaps.get(of); if (h === undefined) heaps.set(of, h = { position: [], normal: [], color: [], coat: [], uv: [], on: [], share: [], index: [] }); return h; };
      const take = (s: Stuff, g: THREE.BufferGeometry, to: THREE.Matrix4 | null, hangs: (i: number) => Hangs, shade?: Shade): void => {
        const { from, uv, index } = laid(g, s.size, many++), h = heap(s.of), base = h.position.length / 3, P = g.getAttribute('position'), N = g.getAttribute('normal'), C = g.getAttribute('color') as THREE.BufferAttribute | undefined, U = g.getAttribute('uv') as THREE.BufferAttribute | undefined;
        tint.set(s.color);
        if (to !== null) turn.getNormalMatrix(to);
        for (let n_ = 0; n_ < from.length; n_++) {
          const i = from[n_]!; p.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i);
          const k = shade?.(p.x, p.y, p.z, n.x, n.y, n.z) ?? 1, of = (j: 0 | 1 | 2): number => (typeof k === 'number' ? k : k[j]!) * (C?.getComponent(i, j) ?? 1);
          h.color.push(tint.r * of(0), tint.g * of(1), tint.b * of(2)); h.coat.push(s.metal, s.glow, 0); if (uv === null) h.uv.push(U?.getX(i) ?? 0, U?.getY(i) ?? 0); else h.uv.push(uv[n_ * 2]!, uv[n_ * 2 + 1]!);
          const all = hangs(i), sum = all.reduce((t, [, share]) => t + share, 0);
          for (let j = 0; j < 4; j++) { const one = all[j]; h.on.push(one === undefined ? 0 : nth.get(one[0])!); h.share.push(one === undefined ? 0 : one[1] / sum); }
          if (to !== null) { p.applyMatrix4(to); n.applyMatrix3(turn).normalize(); }
          h.position.push(p.x, p.y, p.z); h.normal.push(n.x, n.y, n.z);
        }
        for (const k of index) h.index.push(k + base);
        g.dispose();
      };
      make({
        rigid: (bone, s, geometry, at = [0, 0, 0], shade) => { const on: Hangs = [[bone, 1]]; take(s, geometry.translate(...at), bone.matrixWorld, () => on, shade); },
        soft: (s, geometry, hangs, shade) => { const P = geometry.getAttribute('position'); take(s, geometry, null, i => hangs(P.getX(i), P.getY(i), P.getZ(i), i), shade); },
      });
      shaped = new Map([...heaps].map(([of, h]) => {
        const g = new THREE.BufferGeometry();
        for (const [k, a, by] of [['position', h.position, 3], ['normal', h.normal, 3], ['color', h.color, 3], ['coat', h.coat, 3], ['uv', h.uv, 2], ['skinWeight', h.share, 4]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(a, by));
        g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(h.on, 4)); g.setIndex(h.index);
        return [of, g] as const;
      }));
      SHAPED.set(name, shaped);
    }
    const whole = shaped;
    stage.finish = material => {
      const skeleton = new THREE.Skeleton(bones, inverses);
      for (const [of, geometry] of whole) {
        const mesh = new THREE.SkinnedMesh(join(geometry), makes[of]?.() ?? material);
        // Its bones take it further than it was shaped.
        mesh.frustumCulled = false;
        stage.add(mesh);
        mesh.bind(skeleton, new THREE.Matrix4());
      }
    };
  }
}

/** Each face of a shape laid flat on the picture of its stuff from the side it looks to, `size` units to a picture, no two parts at the same place of it; 0 leaves it the measure it has. Which of its points each new one is, and the faces through them. */
function laid(g: THREE.BufferGeometry, size: number, salt: number): { readonly from: ArrayLike<number>; readonly uv: readonly number[] | null; readonly index: Iterable<number> } {
  const p = g.getAttribute('position').array, count = p.length / 3, old = g.index?.array ?? null, many = old?.length ?? count, each = (n: number): number[] => Array.from({ length: n }, (_, k) => k);
  if (size === 0) return { from: each(count), uv: null, index: old ?? each(count) };
  const had = new Int32Array(count * 3).fill(-1), from: number[] = [], uv: number[] = [], index: number[] = [], dx = (salt * .377) % 1, dy = (salt * .619) % 1;
  for (let i = 0; i < many; i += 3) {
    const [a, b, c] = old === null ? [i * 3, i * 3 + 3, i * 3 + 6] : [old[i]! * 3, old[i + 1]! * 3, old[i + 2]! * 3], ux = p[b]! - p[a]!, uy = p[b + 1]! - p[a + 1]!, uz = p[b + 2]! - p[a + 2]!, vx = p[c]! - p[a]!, vy = p[c + 1]! - p[a + 1]!, vz = p[c + 2]! - p[a + 2]!;
    const x = abs(uy * vz - uz * vy), y = abs(uz * vx - ux * vz), z = abs(ux * vy - uy * vx), side = x > y && x > z ? 0 : y > z ? 1 : 2;
    for (const k of [a, b, c]) { const key = k + side; if (had[key]! < 0) { had[key] = from.length; from.push(k / 3); uv.push((side === 0 ? p[k + 2]! : p[k]!) / size + dx, (side === 1 ? p[k + 2]! : p[k + 1]!) / size + dy); } index.push(had[key]!); }
  }
  return { from, uv, index };
}

// ---- stuffs ----------------------------------------------------------------------------------------------------------------

const DRAWN = new Map<string, THREE.DataTexture>();
/** A picture that is drawn once. */
export function once(name: string, make: () => THREE.DataTexture): THREE.DataTexture {
  let map = DRAWN.get(name);
  if (map === undefined) { map = make(); map.wrapT = THREE.MirroredRepeatWrapping; DRAWN.set(name, map); }
  return map;
}
type Four = readonly [number, number, number, number];
const over = (a: Four, b: Four, k: number): Four => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k), mix(a[3], b[3], k)];
const hex = (color: number): readonly [number, number, number] => [(color >> 16 & 255) / 255, (color >> 8 & 255) / 255, (color & 255) / 255];

/** Bare steel that has been about for years, at a place of its picture: clouded, brushed, pitted, browned in patches. */
function steelAt(u: number, v: number, cut: number): Four {
  const cloud = .6 * lumps(u * 4, v * 4, 4) + .4 * lumps(u * 11, v * 11, 11), fine = lumps(u * 70, v * 70, 70), brushed = lumps(u * 6, v * 110, 6);
  const g = .6 + .3 * (cloud - .5) + .1 * (fine - .5) + .08 * (brushed - .5), brown = step(.52, .84, .42 * lumps(u * 6 + 3, v * 6 + 2, 6) + .34 * lumps(u * 19, v * 19 + 5, 19) + .24 * lumps(u * 52, v * 52 + 8, 52)), pit = step(.78, .9, lumps(u * 40, v * 40 + 9, 40));
  let c = over([g, g * .985, g * .96, .62 - .25 * step(.5, .8, cloud)], [.35 + .1 * fine, .22 + .06 * fine, .14, .14], .9 * brown);
  c = over(c, [.16, .13, .11, .1], .6 * pit);
  return [c[0] + .24 * cut, c[1] + .24 * cut, c[2] + .24 * cut, min(1, c[3] + .2 * cut)];
}
/** Iron that has rusted through: scale over scale, orange where it is fresh, and here and there the metal. */
function rustAt(u: number, v: number, cut: number): Four {
  const big = .55 * lumps(u * 5, v * 5 + 3, 5) + .45 * lumps(u * 13, v * 13, 13), fine = .5 * lumps(u * 34, v * 34, 34) + .5 * lumps(u * 80, v * 80, 80), fresh = step(.45, .75, .6 * big + .4 * fine), scab = step(.6, .72, lumps(u * 21 + 7, v * 21, 21));
  const l = .72 + .5 * fine;
  let c = over([.33 * l, .2 * l, .145 * l, .2], [.66 * l, .36 * l, .19 * l, .1], fresh);
  c = over(c, [.15, .1, .085, .12], .65 * scab);
  c = over(c, [.46, .43, .41, .6], .7 * step(.66, .8, big) * step(.4, .6, fine));
  return [c[0] + .2 * cut, c[1] + .18 * cut, c[2] + .17 * cut, min(1, c[3] + .3 * cut)];
}
/** Old paint in a colour, chipped down to what is under it, dirty in its low places. */
const paintAt = (color: number, much: number, under: (u: number, v: number, cut: number) => Four) => (u: number, v: number, cut: number): Four => {
  const [r, g, b] = hex(color), n = .5 * lumps(u * 8, v * 8, 8) + .32 * lumps(u * 25, v * 25 + 4, 25) + .18 * lumps(u * 60, v * 60, 60), chip = step(1 - much - .01, 1 - much + .02, n), rim = step(1 - much - .07, 1 - much - .01, n) * (1 - chip);
  const dirt = .8 + .4 * (.6 * lumps(u * 3, v * 3 + 6, 3) + .4 * lumps(u * 17, v * 17, 17)), old: Four = [r * dirt, g * dirt, b * dirt, .4];
  return over(over(old, [r * .5, g * .42, b * .36, .2], .55 * rim), under(u, v, cut), max(chip, .75 * step(.55, .8, cut)));
};
const metal = (name: string, at: (u: number, v: number, cut: number) => Four, many = 50, wide = 256) => (): THREE.DataTexture => once(name, () => { const cuts = scratches(wide, wide, many, 46, .8, .5, name.length * 3 + many); return painted(wide, wide, (u, v) => at(u, v, cuts(u, v))); });
export const steelMap = metal('steel', steelAt), rustMap = metal('rust', rustAt, 24);
export const paintMap = (color: number, much = .36, rusty = false): (() => THREE.DataTexture) => metal(`paint ${color} ${much} ${rusty}`, paintAt(color, much, rusty ? rustAt : steelAt), 34);
/** Wood along its picture's height, in a colour: its grain, a darker line here and there. */
export const woodMap = (color: number, name = `wood ${color}`): (() => THREE.DataTexture) => () => once(name, () => painted(256, 256, (u, v) => {
  const [r, g, b] = hex(color), way = u + .02 * sin(v * 5) + .03 * (lumps(u * 5, v * 2, 5) - .5), ring = .5 + .5 * sin((way * 13 + 1.6 * lumps(u * 4, v * 1.5, 4)) * 2 * PI), grain = lumps(u * 90, v * 5, 90), pore = step(.72, .9, lumps(u * 120, v * 14, 120)), l = .74 + .22 * ring + .22 * (grain - .5) - .22 * pore;
  return [r * l, g * l, b * l * (.94 + .06 * ring), .34 + .1 * ring];
}));
/** Concrete with its stones, chipped. */
export const stoneMap = (): THREE.DataTexture => once('stone', () => painted(256, 256, (u, v) => {
  const c = .5 * lumps(u * 6, v * 6, 6) + .5 * lumps(u * 19, v * 19, 19), fine = lumps(u * 90, v * 90, 90), stone = step(.7, .76, lumps(u * 26, v * 26 + 3, 26)), hole = step(.84, .9, lumps(u * 44, v * 44, 44)), l = .5 + .2 * (c - .5) + .14 * (fine - .5);
  const k = l + .1 * stone * (lumps(u * 9, v * 9, 9) - .3) - .26 * hole;
  return [k * 1.02, k * .98, k * .9, .1];
}));

/** A coat for a stuff: worn metal, or what else coats.ts makes, with its picture. */
export const worn = (kit: Kit, map: () => THREE.Texture, make: Make = 'worn', both = false) => (): THREE.Material => coated(kit, make, { map: map(), both });

/** Its edges rubbed bright, `much` of it, and its sides that look down in their own shade. */
export const rubbed = (much = .4, low = .3) => (_x: number, _y: number, _z: number, nx: number, ny: number, nz: number): number => { const most = max(abs(nx), abs(ny), abs(nz)); return (most > .985 ? 1 : 1 + much) * (1 - low * max(0, -ny)); };

// ---- parts -----------------------------------------------------------------------------------------------------------------

/** A shape turned so that what stood along +y goes from one point to another, its foot at the first. */
export function between(g: THREE.BufferGeometry, from: Point, to: Point): THREE.BufferGeometry {
  const a = V(...from), way = V(...to).sub(a).normalize();
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), way)).translate(a.x, a.y, a.z);
}
/** Turned by its outline, from its foot up: pairs of how far out and how high; `cuts` of its rings are sharp. */
export function turned(line: readonly (readonly [out: number, up: number])[], round = 18, sharp = true): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry(line.map(([x, y]) => new THREE.Vector2(max(.001, x), y)), round);
  return sharp ? edged(g) : g;
}
/** Smooth round it, hard along it: each ring of a turned shape has an edge of its own. */
function edged(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const s = g.toNonIndexed(), p = s.getAttribute('position'), n = s.getAttribute('normal'), a = V(), b = V(), c = V();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c).normalize();
    const out = hypot(b.x, b.z), way = Math.atan2(b.x, b.z);
    for (let k = i; k < i + 3; k++) { const x = p.getX(k), z = p.getZ(k), r = hypot(x, z), own = r > .01 ? Math.atan2(x, z) : way, turn = cos(own - way) < 0 ? own + PI : own; n.setXYZ(k, sin(turn) * out, b.y, cos(turn) * out); }
  }
  g.dispose();
  return s;
}
/** A round plate or a drum lying to the lens, its middle at 0. */
export const disc = (r: number, thick: number, cut = min(r, thick) * .22, round = 18): THREE.BufferGeometry => turned([[0, -thick / 2], [r - cut, -thick / 2], [r, -thick / 2 + cut], [r, thick / 2 - cut], [r - cut, thick / 2], [0, thick / 2]], round).rotateX(PI / 2);
/** A nut or a bolt's head with its corners cut, lying to the lens. */
export function nut(r: number, thick: number, corners = 6): THREE.BufferGeometry {
  const cut = min(r * .16, thick * .3), g = new THREE.LatheGeometry([[0, -thick / 2], [r - cut, -thick / 2], [r, -thick / 2 + cut], [r, thick / 2 - cut], [r - cut, thick / 2], [0, thick / 2]].map(([x, y]) => new THREE.Vector2(max(.001, x!), y)), corners);
  return flat(g).rotateX(PI / 2);
}
/** A round-headed screw with its slot turned some way, lying to the lens. */
export function screw(r: number, turn: number): THREE.BufferGeometry[] {
  return [turned([[r, 0], [r * .92, r * .3], [r * .6, r * .5], [0, r * .56]], 12, false).rotateX(PI / 2), new THREE.BoxGeometry(r * 1.5, r * .3, r * .2).translate(0, 0, r * .5).rotateZ(turn)];
}
/** A toothed wheel lying to the lens. */
export function gear(r: number, teeth: number, thick: number, hole = r * .3): THREE.BufferGeometry {
  const shape = new THREE.Shape(), many = teeth * 4;
  for (let k = 0; k < many; k++) { const a = (k + .5) / many * 2 * PI, far = k % 4 < 2 ? r : r * .82; if (k === 0) shape.moveTo(far * cos(a), far * sin(a)); else shape.lineTo(far * cos(a), far * sin(a)); }
  shape.closePath();
  shape.holes.push(new THREE.Path().absarc(0, 0, hole, 0, 2 * PI, true));
  const g = new THREE.ExtrudeGeometry(shape, { depth: thick * .7, bevelEnabled: true, bevelThickness: thick * .15, bevelSize: thick * .15, bevelOffset: -thick * .15, bevelSegments: 1, curveSegments: 10 });
  return flat(g.translate(0, 0, -thick * .35));
}
/** A tube along a line of points; `thick` may change along it. */
export function hose(line: readonly Point[], thick: number | ((t: number) => number), round = 8, many = line.length * 4, closed = false): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(line.map(p => V(...p)), closed), g = new THREE.TubeGeometry(curve, many, 1, round, closed), p = g.getAttribute('position'), c = V(), q = V();
  for (let i = 0; i <= many; i++) { curve.getPointAt(min(1, i / many), c); const r = typeof thick === 'number' ? thick : thick(i / many); for (let k = 0; k <= round; k++) { const n = i * (round + 1) + k; q.fromBufferAttribute(p, n).sub(c).multiplyScalar(r).add(c); p.setXYZ(n, q.x, q.y, q.z); } }
  if (typeof thick !== 'number') g.computeVertexNormals();
  return g;
}
/** A line of weld: drop beside drop. */
export const weld = (line: readonly Point[], thick: number, drops: number, closed = false): THREE.BufferGeometry => hose(line, t => thick * (.72 + .5 * abs(sin(t * drops * PI))), 7, max(line.length * 4, Math.ceil(drops * 4)), closed);
/** A box of sheet metal that has been dropped: round at its corners, dented between them. */
export function dented(wide: number, high: number, thick: number, edge: number, deep: number, salt: number, fine = 12): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(wide, high, thick, fine, fine, fine), p = g.getAttribute('position'), n = g.getAttribute('normal'), q = V(), m = V(), box = V(wide / 2 - edge, high / 2 - edge, thick / 2 - edge), low = box.clone().negate();
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i); m.copy(q).clamp(low, box); q.sub(m);
    const l = q.length() || 1; q.multiplyScalar(edge / l);
    const [x, y, z] = [m.x + q.x, m.y + q.y, m.z + q.z], c = lumps(x * .19 + salt * 3 + z * .13, y * .19 + 40 + z * .17), d = deep * (step(.5, .9, c) * 1.6 + .5 * (lumps(x * .5 + salt, y * .5 + z * .4 + 9) - .5));
    p.setXYZ(i, x - q.x / edge * d, y - q.y / edge * d, z - q.z / edge * d); n.setXYZ(i, q.x / edge, q.y / edge, q.z / edge);
  }
  g.computeVertexNormals();
  // Where two sides of it meet, the points of both have one normal.
  const by = new Map<string, THREE.Vector3>(), key = (i: number): string => `${p.getX(i).toFixed(2)} ${p.getY(i).toFixed(2)} ${p.getZ(i).toFixed(2)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i), had = by.get(k) ?? V(); by.set(k, had.add(q.fromBufferAttribute(n, i))); }
  for (let i = 0; i < p.count; i++) { q.copy(by.get(key(i))!).normalize(); n.setXYZ(i, q.x, q.y, q.z); }
  return g;
}
/** A flat strip of iron along a line of points, `wide` and `thick`, its flat side turned away from the points of `inside`. */
export function band(line: readonly Point[], inside: readonly Point[], wide: number | ((t: number) => number), thick: number, many = line.length * 3): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(line.map(p => V(...p))), core = inside.length === 1 ? null : new THREE.CatmullRomCurve3(inside.map(p => V(...p))), p = V(), way = V(), out = V(), side = V(), rows: Point[][] = [], at: number[] = [];
  for (let i = 0; i <= many; i++) {
    const t = i / many, w = (typeof wide === 'number' ? wide : wide(t)) / 2, cut = min(w, thick) * .35;
    curve.getPoint(t, p); curve.getTangent(t, way); if (core === null) out.set(...inside[0]!); else core.getPoint(t, out); out.sub(p).negate(); out.addScaledVector(way, -out.dot(way)).normalize(); side.crossVectors(way, out);
    rows.push(([[-w, 0], [-w, thick - cut], [cut - w, thick], [w - cut, thick], [w, thick - cut], [w, 0]] as const).map(([a, b]): Point => [p.x + side.x * a + out.x * b, p.y + side.y * a + out.y * b, p.z + side.z * a + out.z * b]));
  }
  const n = rows[0]!.length, put = (q: Point): void => { at.push(...q); };
  for (let i = 0; i < many; i++) for (let k = 0; k < n; k++) { const j = (k + 1) % n, [a, b, c, d] = [rows[i]![k]!, rows[i]![j]!, rows[i + 1]![k]!, rows[i + 1]![j]!]; for (const q of [a, c, b, b, c, d]) put(q); }
  for (const [row, back] of [[rows[0]!, false], [rows[many]!, true]] as const) for (let k = 1; k < n - 1; k++) for (const q of back ? [row[0]!, row[k + 1]!, row[k]!] : [row[0]!, row[k]!, row[k + 1]!]) put(q);
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.computeVertexNormals();
  return g;
}
/** An outline drawn up through several heights, each a share of it and a little on: a flat-iron, a foot, a cap. */
export function heaped(outline: readonly (readonly [x: number, z: number])[], rows: readonly (readonly [up: number, share: number, on?: number])[], sharp = true): THREE.BufferGeometry {
  const points: number[] = [], index: number[] = [], many = outline.length;
  for (const [y, k, on = 0] of rows) for (const [x, z] of outline) points.push(x * k + on, y, z * k);
  for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < many; i++) { const a = r * many + i, b = r * many + (i + 1) % many, c = a + many, d = b + many; index.push(a, c, b, b, c, d); }
  const top = points.length / 3, [y, , on = 0] = rows.at(-1)!; points.push(on, y, 0);
  for (let i = 0; i < many; i++) index.push(top - many + i, top, top - many + (i + 1) % many);
  const g = new THREE.BufferGeometry();
  g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.computeVertexNormals();
  return sharp ? half(g) : g;
}
/** Half its own soft light and half a hard edge between its faces. */
export function half(g: THREE.BufferGeometry, hard = 1.1): THREE.BufferGeometry {
  const s = g.index === null ? g : g.toNonIndexed(), f = s.clone(); f.deleteAttribute('normal'); f.computeVertexNormals();
  const n = s.getAttribute('normal'), m = f.getAttribute('normal'), q = V(), r = V();
  for (let i = 0; i < n.count; i++) { q.fromBufferAttribute(n, i).addScaledVector(r.fromBufferAttribute(m, i), hard).normalize(); n.setXYZ(i, q.x, q.y, q.z); }
  f.dispose();
  return s;
}

// ---- how it stands ---------------------------------------------------------------------------------------------------------

/** How a figure stands: a list of numbers under each name. */
export type Stand = Readonly<Record<string, readonly number[]>>;
/** A share of the way from how it stands now to another way of standing, for as much of it as that names. */
export function go<T extends Stand>(now: { -readonly [K in keyof T]: number[] }, to: Partial<T>, share: number): void {
  if (share <= 0) return;
  for (const k in to) { const a = now[k], b = to[k]!; for (let i = 0; i < b.length; i++) a[i] = a[i]! + (b[i]! - a[i]!) * min(1, share); }
}
export const copied = <T extends Stand>(of: T): { -readonly [K in keyof T]: number[] } => Object.fromEntries(Object.entries(of).map(([k, v]) => [k, [...v]])) as { -readonly [K in keyof T]: number[] };

const X = V(), Y = V(), Z = V(), M = new THREE.Matrix4();
/** Lays a bone from one point toward another: what is shaped along its -y goes there, and its front is as near to `front` as it can be. */
export function lay(bone: THREE.Bone, from: THREE.Vector3, to: THREE.Vector3, front: THREE.Vector3): void {
  Y.copy(from).sub(to).normalize(); Z.copy(front).addScaledVector(Y, -front.dot(Y));
  if (Z.lengthSq() < 1e-6) Z.set(0, 1, 0).addScaledVector(Y, -Y.y);
  Z.normalize(); X.crossVectors(Y, Z); bone.position.copy(from); bone.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z));
}
const W = V();
/** Where the joint between two bones is, from their two ends: bent toward `toward`. An end that is too far off is brought as near as they reach. */
export function bent(out: THREE.Vector3, from: THREE.Vector3, to: THREE.Vector3, one: number, two: number, toward: THREE.Vector3): THREE.Vector3 {
  W.copy(to).sub(from); const far = W.length() || 1, l = min((one + two) * .998, max(abs(one - two) + .01, far)); W.divideScalar(far); to.copy(from).addScaledVector(W, l);
  const a = (one * one - two * two + l * l) / (2 * l), h = sqrt(max(0, one * one - a * a));
  return out.copy(toward).addScaledVector(W, -toward.dot(W)).normalize().multiplyScalar(h).addScaledVector(W, a).add(from);
}
/** A smooth line through points that are laid anew every frame, and which way it runs. */
export class Line {
  readonly at: THREE.Vector3[];
  constructor(many: number) { this.at = Array.from({ length: many }, () => V()); }
  on(t: number, out: THREE.Vector3): THREE.Vector3 {
    const { at } = this, last = at.length - 1, s = min(last - 1e-6, max(0, t * last)), i = floor(s), u = s - i, a = at[max(0, i - 1)]!, b = at[i]!, c = at[i + 1]!, d = at[min(last, i + 2)]!;
    const way = (k: 'x' | 'y' | 'z'): number => b[k] + .5 * u * (c[k] - a[k] + u * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + u * (3 * (b[k] - c[k]) + d[k] - a[k])));
    return out.set(way('x'), way('y'), way('z'));
  }
  way(t: number, out: THREE.Vector3): THREE.Vector3 { this.on(min(1, t + .01), out); return out.sub(this.on(max(0, t - .01), W)).normalize(); }
}
/** The room it is measured by, whatever it does in it: two points at its corners, drawn as nothing. */
export const measure = (low: Point, high: Point): THREE.BufferGeometry => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([...low, ...high, ...low], 3)).setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
