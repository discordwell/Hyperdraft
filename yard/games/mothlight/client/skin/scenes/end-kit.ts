// What the last page's scene (end.ts) is made with: shapes with rounded edges, stones cut by many planes, and a paint that
// knows by how many small lamps it is lit. A ship has fifty of them: what each throws on her own planks is worked out once,
// as she is built, and is a colour of every point from then on.

import * as THREE from "three";
import type { Random } from "../paint.ts";
import { Clay } from "../paint.ts";

export type P2 = readonly [x: number, z: number];
export type P3 = THREE.Vector3Tuple;
export const { min, max, sin, cos, abs, exp, sqrt, PI } = Math;
export const TAU = PI * 2;
export const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
export const clamp = (x: number, low = 0, high = 1): number => min(high, max(low, x));
export const ramp = (x: number, from: number, to: number): number => { const u = clamp((x - from) / (to - from)); return u * u * (3 - 2 * u); };

/** A closed line round a plan: straight sides `long` by `wide`, its corners rounded by `r`, and its front (+x) bowed out by `bow`. */
export function plan(x0: number, x1: number, wide: number, r: number, bow = 0, n = 7): P2[] {
  const out: P2[] = [], corner = (cx: number, cz: number, from: number) => { for (let i = 0; i <= n; i++) { const a = from + (i / n) * (PI / 2); out.push([cx + r * cos(a), cz + r * sin(a)]); } };
  corner(x1 - r, wide - r, 0);
  corner(x0 + r, wide - r, PI / 2);
  corner(x0 + r, -wide + r, PI);
  corner(x1 - r, -wide + r, PI * 1.5);
  // The front is one curve from side to side.
  const front = 8;
  for (let i = 1; i < front; i++) out.push([x1, mix(-wide + r, wide - r, i / front)]);
  return bow === 0 ? out : out.map(([x, z]) => [x > x1 - r - 0.001 ? x + bow * (1 - (z / wide) ** 2) : x, z]);
}

export type Row = readonly [y: number, inset: number, color: string];
/** What stands on a plan: its line drawn in by `inset` at each height, a colour from each row to the next, and shut over with `lid`. */
export function rise(clay: Clay, line: readonly P2[], rows: readonly Row[], lid?: string): void {
  const n = line.length, out = line.map((_, i) => { const a = line[(i + n - 1) % n]!, b = line[(i + 1) % n]!, x = b[1] - a[1], z = a[0] - b[0], l = Math.hypot(x, z) || 1; return [x / l, z / l] as const; });
  const at = (i: number, [y, inset]: Row): P3 => [line[i % n]![0] - out[i % n]![0] * inset, y, line[i % n]![1] - out[i % n]![1] * inset];
  // Each face takes its light from its own slope and the turn of the line, so a corner is round and a deck's edge is an edge.
  for (let k = 1; k < rows.length; k++) {
    const low = rows[k - 1]!, high = rows[k]!, dy = high[0] - low[0], dn = high[1] - low[1], l = Math.hypot(dy, dn) || 1, p: number[] = [], m: number[] = [];
    for (let i = 0; i < n; i++) {
      const quad = [[i, low], [i + 1, low], [i, high], [i, high], [i + 1, low], [i + 1, high]] as const;
      for (const [j, row] of quad) { p.push(...at(j, row)); const o = out[j % n]!; m.push((o[0] * dy) / l, dn / l, (o[1] * dy) / l); }
    }
    clay.add(shape(turned(p), turned(m)), high[2]);
  }
  if (lid === undefined) return;
  const top = rows[rows.length - 1]!, cx = line.reduce((s, q) => s + q[0], 0) / n, p: number[] = [], m: number[] = [];
  for (let i = 0; i < n; i++) { p.push(cx, top[0], 0, ...at(i + 1, top), ...at(i, top)); m.push(0, 1, 0, 0, 1, 0, 0, 1, 0); }
  clay.add(shape(p, m), lid);
}
/** Three points at a time, the other way round. */
const turned = (p: readonly number[]): number[] => { const out: number[] = []; for (let i = 0; i < p.length; i += 9) out.push(...p.slice(i, i + 3), ...p.slice(i + 6, i + 9), ...p.slice(i + 3, i + 6)); return out; };

const HUES = new Map<string, THREE.Color>();
export const hue = (c: string): THREE.Color => { let h = HUES.get(c); if (h === undefined) HUES.set(c, (h = new THREE.Color(c))); return h; };

/** A skin that bends: `f` says where each point of it lies, its light comes from the bend itself, and every cell has a colour of its own. */
export function skin(clay: Clay, f: (u: number, v: number) => P3, us: readonly number[], vs: readonly number[], color: (u: number, v: number) => string, flip = false): void {
  const grid = vs.map((v) => us.map((u) => {
    // Where a side of it runs together in one point the bend is asked a hair beside it.
    const e = 1e-3, w = clamp(v, 2 * e, 1 - 2 * e), a = f(min(1, u + e), w), b = f(max(0, u - e), w), c = f(u, w + e), d = f(u, w - e);
    const n = new THREE.Vector3(a[0] - b[0], a[1] - b[1], a[2] - b[2]).cross(new THREE.Vector3(c[0] - d[0], c[1] - d[1], c[2] - d[2])).normalize().multiplyScalar(flip ? -1 : 1);
    return { p: f(u, v), n: [n.x, n.y, n.z] as P3 };
  }));
  const p: number[] = [], m: number[] = [], c: number[] = [];
  for (let j = 1; j < vs.length; j++) for (let i = 1; i < us.length; i++) {
    const [a, b, d, e] = [grid[j - 1]![i - 1]!, grid[j - 1]![i]!, grid[j]![i - 1]!, grid[j]![i]!], h = hue(color((us[i - 1]! + us[i]!) / 2, (vs[j - 1]! + vs[j]!) / 2));
    for (const q of flip ? [a, d, b, b, d, e] : [a, b, d, d, b, e]) { p.push(...q.p); m.push(...q.n); c.push(h.r, h.g, h.b); }
  }
  clay.dyed(p, m, c);
}
export const steps = (n: number, from = 0, to = 1): number[] => Array.from({ length: n + 1 }, (_, i) => mix(from, to, i / n));

export function shape(position: readonly number[], normal?: readonly number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  if (normal === undefined) g.computeVertexNormals();
  else g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  return g;
}

/** A line of bars from point to point. */
export function line(clay: Clay, color: string, points: readonly P3[], thick: number, sides = 4): void {
  for (let i = 1; i < points.length; i++) clay.bar(color, points[i - 1]!, points[i]!, thick, sides);
}

/** Something that shines on what is built: where, how strong, its colour, and which way it looks (none: all ways). */
export type Shine = { readonly at: P3; readonly power: number; readonly color: THREE.Color; readonly to?: P3 };
/** Works out what `lamps` throw on every point of `geometry`, and gives it that as its attribute `name`. */
export function bake(geometry: THREE.BufferGeometry, lamps: readonly Shine[], name = "warm"): void {
  const p = geometry.getAttribute("position"), n = geometry.getAttribute("normal"), out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
    let r = 0, g = 0, b = 0;
    for (const { at, power, color, to } of lamps) {
      const dx = at[0] - x, dy = at[1] - y, dz = at[2] - z, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > 9) continue;
      const d = sqrt(d2) + 1e-4, face = (dx * nx + dy * ny + dz * nz) / d, out_ = to === undefined ? 1 : max(0, -(dx * to[0] + dy * to[1] + dz * to[2]) / d);
      // A little goes round every corner.
      const k = (power * max(0, face * 0.85 + 0.15) * out_ * (1 - d2 / 9) ** 2) / (0.09 + d2);
      r += k * color.r; g += k * color.g; b += k * color.b;
    }
    out.set([r, g, b], i * 3);
  }
  geometry.setAttribute(name, new THREE.BufferAttribute(out, 3));
}

/** The paint of all that is built here: `on` is how far its own lamps are turned up, `hers` those that come alight late, and `moon` what lies along its edges. */
export type Paint = THREE.MeshStandardMaterial & { readonly told: { readonly on: { value: number }; readonly hers: { value: number }; readonly moon: { value: THREE.Color } } };
export function paint(roughness: number, metalness: number, side: THREE.Side = THREE.FrontSide): Paint {
  const told = { on: { value: 1 }, hers: { value: 0 }, moon: { value: new THREE.Color("#a9c4ff") } };
  const m = Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness, metalness, side }), { told });
  m.customProgramCacheKey = () => "end-paint";
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, told);
    shader.vertexShader = `attribute vec3 warm, late; uniform float on, hers; varying vec3 lampsOn;\n${shader.vertexShader}`.replace("#include <begin_vertex>", "#include <begin_vertex>\nlampsOn = warm * on + late * hers;");
    shader.fragmentShader = `uniform vec3 moon; varying vec3 lampsOn;\n${shader.fragmentShader}`.replace("#include <opaque_fragment>", `
      outgoingLight += vColor.rgb * lampsOn;
      float rim = pow(1. - saturate(dot(normal, geometryViewDir)), 3.);
      outgoingLight += moon * rim * (.05 + .3 * saturate(normal.y + .25)) * (.35 + vColor.rgb);
      #include <opaque_fragment>`);
  };
  return m;
}
/** One mesh of all that was put into `clay`, lit by `lamps` at once and by `late` when they come. */
export function built(clay: Clay, material: THREE.Material, lamps: readonly Shine[] = [], late: readonly Shine[] = []): THREE.Mesh {
  const mesh = clay.mesh(material);
  bake(mesh.geometry, lamps);
  bake(mesh.geometry, late, "late");
  return mesh;
}

/** The planes a stone is cut by: which way each looks, and how far from its middle it lies. */
export type Cut = readonly [n: P3, d: number];
export const cuts = (random: Random, n: number, near = 0.72, far = 1): Cut[] => Array.from({ length: n }, (_, i) => {
  // Even over a ball, each a little off its place.
  const y = 1 - (2 * (i + 0.5)) / n, r = sqrt(1 - y * y), a = i * 2.39996 + random() * 0.9, v = new THREE.Vector3(r * cos(a) + (random() - 0.5) * 0.4, y + (random() - 0.5) * 0.4, r * sin(a) + (random() - 0.5) * 0.4).normalize();
  return [[v.x, v.y, v.z], near + (far - near) * random()];
});
/** A stone: a ball cut by planes, its edges worn by the sea. `tint` says its colour at a point (stone's own px) with the way it looks there. */
export function stone(clay: Clay, at: P3, size: P3, planes: readonly Cut[], tint: (p: THREE.Vector3, n: THREE.Vector3) => THREE.Color, fine = 14, worn = 16): void {
  const ball = new THREE.IcosahedronGeometry(1, fine), p = ball.getAttribute("position"), v = new THREE.Vector3(), n = new THREE.Vector3(), positions = new Float32Array(p.count * 3), normals = new Float32Array(p.count * 3), colors = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let sum = 0;
    n.set(0, 0, 0);
    for (const [m, d] of planes) {
      const k = (m[0] * v.x + m[1] * v.y + m[2] * v.z) / d;
      if (k <= 0) continue;
      const q = k ** (worn - 1);
      sum += q * k;
      n.x += (m[0] / d) * q; n.y += (m[1] / d) * q; n.z += (m[2] / d) * q;
    }
    v.multiplyScalar(sum ** (-1 / worn));
    v.set(v.x * size[0] + at[0], v.y * size[1] + at[1], v.z * size[2] + at[2]);
    n.set(n.x / size[0], n.y / size[1], n.z / size[2]).normalize();
    positions.set([v.x, v.y, v.z], i * 3);
    normals.set([n.x, n.y, n.z], i * 3);
    const c = tint(v, n);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  ball.dispose();
  clay.dyed(positions, normals, colors);
}
