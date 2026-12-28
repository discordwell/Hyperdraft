// Bodies that are one skin: a rule says how far each point is from it, below 0 within, and the skin is cut out of that.
// What is said as two shapes runs into one where they meet, as flesh and clay do.

import * as THREE from "three";
import type { Making } from "./scene.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";
import { Heap, TAU, abs, clamp, cos, floor, hypot, max, min, mix, sin, sqrt, times } from "./cove-stuff.ts";

export type Rule = (x: number, y: number, z: number) => number;

/** The nearer of the two, run into one another over `k`. */
export const meld = (a: number, b: number, k: number): number => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
/** `a` with `b` pressed out of it. */
export const dent = (a: number, b: number, k: number): number => -meld(-a, b, k);
export const egg = (x: number, y: number, z: number, [a, b, c]: V3, [u, v, w]: V3): number => { const X = x - a, Y = y - b, Z = z - c, k = hypot(X / u, Y / v, Z / w), g = hypot(X / (u * u), Y / (v * v), Z / (w * w)); return g < 1e-6 ? -min(u, v, w) : (k * (k - 1)) / g; };
/** A limb from one end to the other, `r` thick at the first and `s` at the second. */
export const bone = (x: number, y: number, z: number, [a, b, c]: V3, [d, e, f]: V3, r: number, s: number): number => { const X = d - a, Y = e - b, Z = f - c, t = clamp(((x - a) * X + (y - b) * Y + (z - c) * Z) / (X * X + Y * Y + Z * Z)); return hypot(x - a - t * X, y - b - t * Y, z - c - t * Z) - mix(r, s, t); };

/** The skin of a rule within a box, in faces about `cell` wide; done in many small steps. */
export function* sculpt(rule: Rule, low: V3, high: V3, cell: number): Generator<void, THREE.BufferGeometry> {
  const n = [0, 1, 2].map((i) => Math.ceil((high[i]! - low[i]!) / cell) + 1) as [number, number, number], [nx, ny, nz] = n, field = new Float32Array(nx * ny * nz), B = 4, far = cell * B * 1.3;
  const at = (i: number, j: number, k: number): number => i + nx * (j + ny * k);
  // Far from the skin a whole block of points is told at once.
  for (let k = 0; k < nz; k += B) {
    for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const d = rule(low[0] + (i + 1.5) * cell, low[1] + (j + 1.5) * cell, low[2] + (k + 1.5) * cell), all = abs(d) > far;
      for (let c = k; c < min(nz, k + B); c++) for (let b = j; b < min(ny, j + B); b++) for (let a = i; a < min(nx, i + B); a++) field[at(a, b, c)] = all ? d : rule(low[0] + a * cell, low[1] + b * cell, low[2] + c * cell);
    }
    yield;
  }
  const own = new Int32Array(nx * ny * nz).fill(-1), points: number[] = [], out: number[] = [], index: number[] = [], e = cell * 0.3;
  for (let k = 0; k < nz - 1; k++) {
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let x = 0, y = 0, z = 0, met = 0;
      const o = at(i, j, k), first = field[o]! < 0;
      if (first === field[o + 1]! < 0 && first === field[o + nx]! < 0 && first === field[o + nx + 1]! < 0) { const p = o + nx * ny; if (first === field[p]! < 0 && first === field[p + 1]! < 0 && first === field[p + nx]! < 0 && first === field[p + nx + 1]! < 0) continue; }
      const edge = (a: number, b: number, c: number, d: number, f: number, g: number): void => { const u = field[at(i + a, j + b, k + c)]!, v = field[at(i + d, j + f, k + g)]!; if (u < 0 === v < 0) return; const t = u / (u - v); x += mix(a, d, t); y += mix(b, f, t); z += mix(c, g, t); met++; };
      for (const p of [0, 1]) for (const q of [0, 1]) { edge(0, p, q, 1, p, q); edge(p, 0, q, p, 1, q); edge(p, q, 0, p, q, 1); }
      const X = low[0] + (i + x / met) * cell, Y = low[1] + (j + y / met) * cell, Z = low[2] + (k + z / met) * cell, gx = rule(X + e, Y, Z) - rule(X - e, Y, Z), gy = rule(X, Y + e, Z) - rule(X, Y - e, Z), gz = rule(X, Y, Z + e) - rule(X, Y, Z - e), g = sqrt(gx * gx + gy * gy + gz * gz) || 1;
      own[o] = points.length / 3;
      points.push(X, Y, Z);
      out.push(gx / g, gy / g, gz / g);
    }
    if (k % 3 === 2) yield;
  }
  for (let k = 1; k < nz - 1; k++) {
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const o = at(i, j, k), within = field[o]! < 0;
      for (const [step, a, b] of [[1, nx, nx * ny], [nx, nx * ny, 1], [nx * ny, 1, nx]] as const) {
        if (within === field[o + step]! < 0) continue;
        const p = own[o]!, q = own[o - a]!, r = own[o - a - b]!, s = own[o - b]!;
        if (min(p, q, r, s) < 0) continue;
        if (within) index.push(p, q, r, p, r, s); else index.push(p, r, q, p, s, r);
      }
    }
    if (k % 6 === 5) yield;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(out, 3));
  g.setIndex(index);
  return g;
}

/** A piece of a scene, or of a cove, that is too much for one frame: goes on with it at each step until it is done. For one scene, not for all of its kind. */
export function slowly<M = Making>(work: (it: M) => Generator<void, void>): (it: M) => void | boolean {
  let on: Generator<void, void> | null = null;
  return (it) => { on ??= work(it); const until = performance.now() + 5; while (on.next().done !== true) if (performance.now() > until) return true; return false; };
}

/** A limb that bends as it is told, from its root at 0 to its tip at 1: `r` thick along it. */
export function strand(s: Stuff, material: THREE.Material, rows: number, facets: number, r: (t: number) => number, at: (t: number) => V3): { readonly mesh: THREE.Mesh; bend(at: (t: number) => V3): void } {
  const mesh = new Heap().limb(s, Array.from({ length: rows + 1 }, (_, i) => at(i / rows)), r, rows, facets).mesh(material), p = mesh.geometry.getAttribute("position"), n = mesh.geometry.getAttribute("normal");
  const here = new THREE.Vector3(), before = new THREE.Vector3(), next = new THREE.Vector3(), way = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  mesh.frustumCulled = false;
  const bend = (to: (t: number) => V3): void => {
    a.set(0.31, 0.2, 0.93);
    for (let j = 0; j <= rows; j++) {
      here.set(...to(j / rows));
      next.set(...to(min(1, (j + 1) / rows)));
      way.subVectors(next, j === 0 ? here : before).normalize();
      a.addScaledVector(way, -a.dot(way)).normalize();
      b.crossVectors(a, way);
      const k = r(j / rows);
      for (let i = 0; i <= facets; i++) { const w = (i / facets) * TAU, c = cos(w), d = sin(w), m = j * (facets + 1) + i, x = c * a.x + d * b.x, y = c * a.y + d * b.y, z = c * a.z + d * b.z; p.setXYZ(m, here.x + k * x, here.y + k * y, here.z + k * z); n.setXYZ(m, x, y, z); }
      before.copy(here);
    }
    p.needsUpdate = n.needsUpdate = true;
  };
  bend(at);
  return { mesh, bend };
}

/** Short hairs that stand off a skin and lie the way `comb` says: with a light behind it, its edge is fur and not a line. */
export function fuzz(heap: Heap, skin: THREE.BufferGeometry, n: number, long: number, color: string, comb: V3, roll: () => number, keep: (x: number, y: number, z: number) => number = () => 1): void {
  const p = skin.getAttribute("position"), o = skin.getAttribute("normal"), at: number[] = [], out: number[] = [], c = new THREE.Vector3(...comb), v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Vector3(), side = new THREE.Vector3();
  times(n, () => {
    const i = floor(roll() * p.count);
    v.fromBufferAttribute(p, i); w.fromBufferAttribute(o, i);
    const k = keep(v.x, v.y, v.z);
    if (roll() > k) return;
    q.copy(c).addScaledVector(w, -c.dot(w)).multiplyScalar(0.9).addScaledVector(w, 0.55 + 0.3 * roll()).add(side.set(roll() - 0.5, roll() - 0.5, roll() - 0.5).multiplyScalar(0.5)).normalize();
    side.crossVectors(q, w).normalize().multiplyScalar(long * 0.13);
    const l = long * (0.55 + 0.8 * roll()) * (0.5 + 0.5 * k);
    // Seen from either side it is lit as the skin under it is: once for each, for a material that has one side.
    for (const way of [1, -1]) for (const [s, t] of [[-way, 0], [way, 0], [0, 1]] as const) { at.push(v.x + s * side.x + t * l * q.x - 0.012 * w.x, v.y + s * side.y + t * l * q.y - 0.012 * w.y, v.z + s * side.z + t * l * q.z - 0.012 * w.z); out.push(w.x, w.y, w.z); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(out, 3));
  heap.add(g, { color, rough: 0.9, of: "wool" });
}

/** What `fuzz` is drawn with: each hair has a face to both sides already, with a normal of its own. */
export const hairs = (stuff: THREE.Material): THREE.Material => { stuff.side = THREE.FrontSide; return stuff; };
