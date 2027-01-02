import * as T from 'three';
import type { Pt } from './materials.ts';

/**
 * Bodies sculpted as one skin: soft shapes run together (a signed distance), then meshed. For what boxes, eggs and rods
 * cannot say: a hand with webs between its fingers, a knot of worms, a jaw that grows out of a neck. A body is a tree:
 * the parts of a node flow into each other over `k`, so fingers can lie side by side without joining while each grows out
 * of the palm. A shape names the bone it hangs on, so the skin can bend (`skinned` in the geometry's attributes).
 */
export type Shape = { readonly bone?: number } & (
  /** A rod from `a` to `b`, its ends round, `ra` and `rb` thick. */
  | { readonly a: Pt; readonly b: Pt; readonly ra: number; readonly rb: number }
  /** An egg at `at`, `r` its half sizes along its own axes, turned by `turn` (Euler, radians). */
  | { readonly at: Pt; readonly r: Pt; readonly turn?: Pt }
);
export type Body = Shape | { readonly k: number; readonly of: readonly Body[] };

type Field = (x: number, y: number, z: number) => number;
type Leaf = { readonly d: Field; readonly bone: number };
type Node = { readonly leaf: Leaf } | { readonly k: number; readonly of: readonly Node[] };

const smin = (a: number, b: number, k: number): number => {
  const h = Math.max(k-Math.abs(a-b), 0)/k;
  return Math.min(a, b)-h*h*k*.25;
};

function leafOf(s: Shape): Leaf {
  const bone = s.bone ?? 0;
  if ('a' in s) {
    // The exact distance to a cone with round ends.
    const [ax, ay, az] = s.a, bx = s.b[0]-ax, by = s.b[1]-ay, bz = s.b[2]-az;
    const l2 = bx*bx+by*by+bz*bz || 1e-9, rr = s.ra-s.rb, a2 = l2-rr*rr, il2 = 1/l2;
    const { ra, rb } = s;
    return { bone, d: (px, py, pz) => {
      const x = px-ax, y = py-ay, z = pz-az, t = x*bx+y*by+z*bz, u = t-l2;
      const qx = x*l2-bx*t, qy = y*l2-by*t, qz = z*l2-bz*t;
      const x2 = qx*qx+qy*qy+qz*qz, y2 = t*t*l2, z2 = u*u*l2, c = Math.sign(rr)*rr*rr*x2;
      if (Math.sign(u)*a2*z2 > c) return Math.sqrt(x2+z2)*il2-rb;
      if (Math.sign(t)*a2*y2 < c) return Math.sqrt(x2+y2)*il2-ra;
      return (Math.sqrt(x2*a2*il2)+t*rr)*il2-ra;
    } };
  }
  const { at, r } = s, m = new T.Matrix4().makeRotationFromEuler(new T.Euler(...(s.turn ?? [0, 0, 0]))).transpose().elements;
  const [ix, iy, iz] = [1/r[0], 1/r[1], 1/r[2]], least = Math.min(...r);
  return { bone, d: (px, py, pz) => {
    const x = px-at[0], y = py-at[1], z = pz-at[2];
    const lx = (m[0]!*x+m[4]!*y+m[8]!*z)*ix, ly = (m[1]!*x+m[5]!*y+m[9]!*z)*iy, lz = (m[2]!*x+m[6]!*y+m[10]!*z)*iz;
    const k0 = Math.hypot(lx, ly, lz), k1 = Math.hypot(lx*ix, ly*iy, lz*iz);
    return k1 < 1e-9 ? -least : k0*(k0-1)/k1;
  } };
}
const nodeOf = (b: Body): Node => 'of' in b ? { k: b.k, of: b.of.map(nodeOf) } : { leaf: leafOf(b) };
const leaves = (n: Node): Leaf[] => 'leaf' in n ? [n.leaf] : n.of.flatMap(leaves);
const reachOf = (n: Node): number => 'leaf' in n ? 0 : n.k+Math.max(0, ...n.of.map(reachOf));

/** The tree with only the leaves kept, or null where none are. */
function prune(n: Node, keep: ReadonlySet<Leaf>): Node | null {
  if ('leaf' in n) return keep.has(n.leaf) ? n : null;
  const of = n.of.map(x => prune(x, keep)).filter(x => x !== null);
  return of.length === 0 ? null : of.length === 1 ? of[0]! : { k: n.k, of };
}
function field(n: Node): Field {
  if ('leaf' in n) return n.leaf.d;
  const of = n.of.map(field), { k } = n, first = of[0]!;
  return (x, y, z) => {
    let d = first(x, y, z);
    for (let i = 1; i < of.length; i++) d = smin(d, of[i]!(x, y, z), k);
    return d;
  };
}

export type Sculpture = {
  /** The size of a cell: a crease thinner than two of them is lost. */
  readonly cell: number;
  /** Cuts and swellings on the finished skin: what is added to the distance at a point (a crease is above 0). Kept small and smooth. */
  readonly carve?: Field;
  /** What is cut away: everything where this is above 0 (a hem at the ground, an opening). Its slope is about 1. */
  readonly cut?: Field;
  /** How far around a point the skin looks for what shades it. */
  readonly shade?: number;
  /** How far a bone's pull runs into the next one's skin. */
  readonly blend?: number;
};

/** A body in the making: it stops after every little piece of work (well under a millisecond of it on a desk), for whoever asks to go on when he likes. */
export type Making<T> = Generator<undefined, T, undefined>;
/** Meshes a body: `position`, `normal`, `ao` (1 open, 0 deep in a fold), and `skinIndex` and `skinWeight` by its shapes' bones. */
export function* sculpting(body: Body, { cell, carve, cut, shade = cell*5, blend = cell*4 }: Sculpture): Making<T.BufferGeometry> {
  const tree = nodeOf(body), all = leaves(tree), reach = reachOf(tree), uncut = field(tree);
  const whole: Field = cut ? (x, y, z) => Math.max(uncut(x, y, z), cut(x, y, z)) : uncut;
  // The box around every shape, found by its distances: march in from far off on each side.
  const lo: Pt = [Infinity, Infinity, Infinity], hi: Pt = [-Infinity, -Infinity, -Infinity];
  const grow = (p: Pt, r: number) => { for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i]!, p[i]!-r); hi[i] = Math.max(hi[i]!, p[i]!+r); } };
  const boxes = (b: Body): void => {
    if ('of' in b) b.of.forEach(boxes);
    else if ('a' in b) { grow(b.a, b.ra); grow(b.b, b.rb); }
    else grow(b.at, Math.max(...b.r));
  };
  boxes(body);
  const pad = cell*2+reach*.3;
  const n = [0, 1, 2].map(i => Math.ceil((hi[i]!-lo[i]!+pad*2)/cell)+1) as Pt;
  const o: Pt = [lo[0]-pad, lo[1]-pad, lo[2]-pad];
  const [nx, ny, nz] = n, at = (i: number, j: number, k: number) => i+nx*(j+ny*k);
  const d = new Float32Array(nx*ny*nz).fill(1e3);
  // Only blocks near the skin are filled, each from the shapes near it.
  const B = 8, half = cell*B/2, R = half*Math.sqrt(3)+cell;
  const cutBy = carve ? cell*2 : 0;
  for (let bk = 0; bk < nz; bk += B) for (let bj = 0; bj < ny; bj += B) for (let bi = 0; bi < nx; bi += B) {
    const cx = o[0]+bi*cell+half, cy = o[1]+bj*cell+half, cz = o[2]+bk*cell+half;
    const near = all.map(l => l.d(cx, cy, cz)), least = Math.min(...near);
    if (least > R+reach+cutBy) continue;
    const mid = whole(cx, cy, cz);
    if (mid > R+cutBy || mid < -R-cutBy) {
      if (mid < 0) for (let k = bk; k < Math.min(nz, bk+B); k++) for (let j = bj; j < Math.min(ny, bj+B); j++) for (let i = bi; i < Math.min(nx, bi+B); i++) d[at(i, j, k)] = -1e3;
      continue;
    }
    const f = field(prune(tree, new Set(all.filter((_, i) => near[i]! < least+2*R+reach)))!);
    for (let k = bk; k < Math.min(nz, bk+B); k++) {
      for (let j = bj; j < Math.min(ny, bj+B); j++) for (let i = bi; i < Math.min(nx, bi+B); i++) {
        const x = o[0]+i*cell, y = o[1]+j*cell, z = o[2]+k*cell;
        const own = f(x, y, z)+(carve ? carve(x, y, z) : 0);
        d[at(i, j, k)] = cut ? Math.max(own, cut(x, y, z)) : own;
      }
      yield;
    }
  }
  // Surface nets: a point in each cell the skin passes through, a face across each edge it crosses.
  const carved: Field = carve ? (x, y, z) => uncut(x, y, z)+carve(x, y, z) : uncut;
  const full: Field = cut ? (x, y, z) => Math.max(carved(x, y, z), cut(x, y, z)) : carved;
  const pos: number[] = [], index: number[] = [], where = new Int32Array(nx*ny*nz).fill(-1);
  const corner = [0, 1, nx, nx+1, nx*ny, nx*ny+1, nx*ny+nx, nx*ny+nx+1];
  for (let k = 0; k < nz-1; k++) for (let j = 0; j < ny-1; j++) for (let i = 0; i < nx-1; i++) {
    if (i === 0 && j%16 === 0) yield;
    const c = at(i, j, k);
    let inside = 0;
    for (let q = 0; q < 8; q++) if (d[c+corner[q]!]! < 0) inside++;
    if (inside === 0 || inside === 8) continue;
    let sx = 0, sy = 0, sz = 0, m = 0;
    for (let q = 0; q < 8; q++) for (const bit of [1, 2, 4]) {
      if (q & bit) continue;
      const a = d[c+corner[q]!]!, b = d[c+corner[q|bit]!]!;
      if (a < 0 === b < 0) continue;
      const t = a/(a-b);
      sx += (q&1)+(bit === 1 ? t : 0); sy += (q>>1&1)+(bit === 2 ? t : 0); sz += (q>>2&1)+(bit === 4 ? t : 0); m++;
    }
    where[c] = pos.length/3;
    pos.push(o[0]+(i+sx/m)*cell, o[1]+(j+sy/m)*cell, o[2]+(k+sz/m)*cell);
  }
  const quad = (a: number, b: number, c: number, e: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || e < 0) return;
    if (flip) index.push(a, c, b, a, e, c); else index.push(a, b, c, a, c, e);
  };
  for (let k = 1; k < nz-1; k++) for (let j = 1; j < ny-1; j++) for (let i = 1; i < nx-1; i++) {
    if (i === 1 && j%16 === 1) yield;
    const c = at(i, j, k), v = d[c]!;
    if (v < 0 !== d[c+1]! < 0) quad(where[c-nx-nx*ny]!, where[c-nx*ny]!, where[c]!, where[c-nx]!, v >= 0);
    if (v < 0 !== d[c+nx]! < 0) quad(where[c-1-nx*ny]!, where[c-1]!, where[c]!, where[c-nx*ny]!, v >= 0);
    if (v < 0 !== d[c+nx*ny]! < 0) quad(where[c-1-nx]!, where[c-nx]!, where[c]!, where[c-1]!, v >= 0);
  }
  const count = pos.length/3, normal = new Float32Array(count*3), ao = new Float32Array(count);
  const bones = Math.max(0, ...all.map(l => l.bone))+1, skinIndex = new Uint16Array(count*4), skinWeight = new Float32Array(count*4);
  const e = cell*.5;
  for (let p = 0; p < count; p++) {
    if (p%32 === 0) yield;
    let x = pos[p*3]!, y = pos[p*3+1]!, z = pos[p*3+2]!;
    const f0 = full(x, y, z);
    let gx = full(x+e, y, z)-f0, gy = full(x, y+e, z)-f0, gz = full(x, y, z+e)-f0;
    const l = Math.hypot(gx, gy, gz) || 1;
    gx /= l; gy /= l; gz /= l;
    // Onto the skin itself.
    const step = Math.max(-cell*.6, Math.min(cell*.6, f0));
    x -= gx*step; y -= gy*step; z -= gz*step;
    pos[p*3] = x; pos[p*3+1] = y; pos[p*3+2] = z;
    normal.set([gx, gy, gz], p*3);
    let open = 0;
    for (const [w, far] of [[.4, .35], [.35, .8], [.25, 1.6]] as const) open += w*Math.min(1, Math.max(0, full(x+gx*shade*far, y+gy*shade*far, z+gz*shade*far)/(shade*far)));
    ao[p] = open;
    if (bones > 1) {
      const pull = new Array<number>(bones).fill(Infinity);
      for (const s of all) pull[s.bone] = Math.min(pull[s.bone]!, s.d(x, y, z));
      const by = pull.map((v, b) => [b, Math.exp(-Math.max(0, v)/blend*2)] as const).sort((a, b) => b[1]-a[1]).slice(0, 4);
      const sum = by.reduce((s, [, w]) => s+w, 0) || 1;
      by.forEach(([b, w], i) => { skinIndex[p*4+i] = b; skinWeight[p*4+i] = w/sum; });
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new T.BufferAttribute(normal, 3));
  geo.setAttribute('ao', new T.BufferAttribute(ao, 1));
  if (bones > 1) {
    geo.setAttribute('skinIndex', new T.BufferAttribute(skinIndex, 4));
    geo.setAttribute('skinWeight', new T.BufferAttribute(skinWeight, 4));
  }
  geo.setIndex(index);
  return geo;
}
