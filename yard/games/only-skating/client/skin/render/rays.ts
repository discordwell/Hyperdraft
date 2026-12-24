// Draws a figure out of its files with no browser: rays, in node. For the few pictures of a person that a page shows large
// and still, where a stage's own light (one hard shadow, no light thrown back from cloth to skin) looks thin: here the lamp
// has a breadth, folds are dark because the sky does not reach them, and a warm shawl warms the arm over it.
//
// `openSurfaces` reads a file's shapes and its pictures, `trace` draws what stands in a scene. The work is cut in strips for
// this machine's processors; every number below is in metres and in three's own measure of light.

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";
import * as T from "three";

export type Three = readonly [number, number, number];
export interface Lamp { readonly color: number; readonly power: number; /** Where it stands, from the middle of the picture: right, up, to the one who looks. */ readonly from: Three; /** Its breadth: how far from its middle a ray may start, over how far off it is. */ readonly broad: number }
/** A bright rectangle in the dark round the figure: what folds are lit by and metal mirrors. */
export interface Window { readonly color: number; readonly power: number; readonly from: Three; readonly wide: number; readonly high: number }
export interface Light {
  readonly key: Lamp; readonly edges: readonly Lamp[];
  readonly sky: { readonly above: number; readonly below: number; readonly power: number };
  readonly windows: readonly Window[];
  readonly exposure: number;
  /** How dark the figure's shadow is on the ground it stands on, 0 for none. */
  readonly shade: number;
}
export interface View { /** The middle of the picture, and what of the world it holds there. */ readonly middle: Three; readonly wide: number; readonly high: number; readonly far: number; /** How far the lens looks down, degrees. */ readonly down: number }

export type Picture = { readonly wide: number; readonly high: number; readonly px: Uint8Array };
type Surface = { readonly color: Picture; readonly bumps: Picture; readonly orm: Picture; readonly glow: Picture; readonly glows: number; readonly gloss: number };
const shared = (of: Uint8Array): Uint8Array => { const a = new Uint8Array(new SharedArrayBuffer(of.length)); a.set(of); return a; };

type Json = { materials: { name: string; pbrMetallicRoughness: Record<string, unknown>; [k: string]: unknown }[]; textures?: { source?: number; extensions?: Record<string, { source: number }> }[]; images?: { bufferView: number }[]; bufferViews: { byteOffset?: number; byteLength: number }[]; samplers?: unknown; extensionsUsed?: string[]; extensionsRequired?: string[] };

/** A .glb without its pictures, which three reads only in a browser, and its pictures by the name of the surface they lie on. */
export function openSurfaces(file: string): { readonly bare: ArrayBuffer; readonly surfaces: ReadonlyMap<string, Surface> } {
  const b = readFileSync(file), l = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + l).toString()) as Json, surfaces = new Map<string, Surface>(), made = new Map<number, Picture>(), at = mkdtempSync(join(tmpdir(), "rays-"));
  const picture = (of: unknown): Picture => {
    const t = j.textures![(of as { index: number }).index]!, i = Object.values(t.extensions ?? {})[0]?.source ?? t.source!, known = made.get(i);
    if (known !== undefined) return known;
    const v = j.bufferViews[j.images![i]!.bufferView]!, from = 28 + l + (v.byteOffset ?? 0), whole = join(at, `${i}`);
    // An AVIF does not come out of a pipe.
    writeFileSync(whole, b.subarray(from, from + v.byteLength));
    const { stdout } = spawnSync("ffmpeg", ["-v", "error", "-i", whole, "-frames:v", "1", "-pix_fmt", "rgb24", "-c:v", "ppm", "-f", "image2pipe", "-"], { maxBuffer: 1 << 28 }), head = /^P6\s+(\d+)\s+(\d+)\s+255\s/.exec(stdout.toString("latin1", 0, 40))!;
    const p = { wide: Number(head[1]), high: Number(head[2]), px: shared(stdout.subarray(head[0].length)) };
    made.set(i, p);
    return p;
  };
  for (const m of j.materials) {
    const pbr = m.pbrMetallicRoughness;
    surfaces.set(m.name, { color: picture(pbr["baseColorTexture"]), bumps: picture(m["normalTexture"]), orm: picture(pbr["metallicRoughnessTexture"]), glow: picture(m["emissiveTexture"]), glows: (m["emissiveFactor"] as number[])[0]!, gloss: ((m["extensions"] as Record<string, { specularFactor?: number }> | undefined)?.["KHR_materials_specular"]?.specularFactor) ?? 1 });
    for (const k of ["normalTexture", "occlusionTexture", "emissiveTexture"]) delete m[k];
    delete pbr["baseColorTexture"]; delete pbr["metallicRoughnessTexture"];
  }
  rmSync(at, { recursive: true });
  delete j.images; delete j.textures; delete j.samplers;
  for (const k of ["extensionsUsed", "extensionsRequired"] as const) j[k] = (j[k] ?? []).filter((x) => !x.includes("texture"));
  let s = Buffer.from(JSON.stringify(j)); s = Buffer.concat([s, Buffer.alloc((4 - s.length % 4) % 4, " ")]);
  const rest = b.subarray(20 + l), bare = Buffer.alloc(20 + s.length + rest.length);
  bare.write("glTF", 0); [2, bare.length, s.length].forEach((n, i) => bare.writeUInt32LE(n, 4 + i * 4)); bare.write("JSON", 16); s.copy(bare, 20); rest.copy(bare, 20 + s.length);
  return { bare: bare.buffer.slice(bare.byteOffset, bare.byteOffset + bare.length) as ArrayBuffer, surfaces };
}

/** Everything a strip needs: nine numbers a triangle for its corners, nine for its normals, six for its place in the pictures, its surface; and the boxes they are found by. */
export type Work = { readonly at: Float32Array; readonly up: Float32Array; readonly uv: Float32Array; readonly on: Uint8Array; readonly box: Float32Array; readonly link: Int32Array; readonly surfaces: readonly Surface[]; readonly view: View; readonly light: Light; readonly size: readonly [number, number]; readonly rays: number; readonly next: Int32Array; readonly out: Float32Array };
const floats = (n: number): Float32Array => new Float32Array(new SharedArrayBuffer(n * 4)), whole = (n: number): Int32Array => new Int32Array(new SharedArrayBuffer(n * 4));

/** The triangles of what stands under `root`, as it is posed now. */
function triangles(root: T.Object3D, surfaces: ReadonlyMap<string, Surface>): Pick<Work, "at" | "up" | "uv" | "on" | "surfaces"> {
  root.updateMatrixWorld(true);
  const at: number[] = [], up: number[] = [], uv: number[] = [], on: number[] = [], names = [...surfaces.keys()], p = new T.Vector3(), n = new T.Vector3(), one = new T.Matrix4(), skin = new T.Matrix4();
  root.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const g = o.geometry as T.BufferGeometry, P = g.getAttribute("position"), N = g.getAttribute("normal"), U = g.getAttribute("uv"), I = g.index!, S = g.getAttribute("skinIndex"), W = g.getAttribute("skinWeight"), k = names.indexOf((o.material as T.Material).name), flips = o.matrixWorld.determinant() < 0;
    if (k < 0) throw new Error(`a surface with no pictures: ${(o.material as T.Material).name}`);
    const ps = new Float32Array(P.count * 3), ns = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) {
      const whole = new T.Matrix4();
      if (o instanceof T.SkinnedMesh) {
        whole.elements.fill(0);
        for (let q = 0; q < 4; q++) { const w = W.getComponent(i, q); if (w === 0) continue; const b = S.getComponent(i, q); one.multiplyMatrices(o.skeleton.bones[b]!.matrixWorld, o.skeleton.boneInverses[b]!); for (let e = 0; e < 16; e++) whole.elements[e]! += one.elements[e]! * w; }
        whole.premultiply(skin.copy(o.bindMatrixInverse)).multiply(o.bindMatrix);
      }
      whole.premultiply(o.matrixWorld);
      p.fromBufferAttribute(P, i).applyMatrix4(whole).toArray(ps, i * 3); n.fromBufferAttribute(N, i).transformDirection(whole).toArray(ns, i * 3);
    }
    for (let i = 0; i < I.count; i += 3) {
      for (const d of flips ? [0, 2, 1] : [0, 1, 2]) { const v = I.getX(i + d); at.push(ps[v * 3]!, ps[v * 3 + 1]!, ps[v * 3 + 2]!); up.push(ns[v * 3]!, ns[v * 3 + 1]!, ns[v * 3 + 2]!); uv.push(U.getX(v), U.getY(v)); }
      on.push(k);
    }
  });
  return { at: Float32Array.from(at), up: Float32Array.from(up), uv: Float32Array.from(uv), on: Uint8Array.from(on), surfaces: [...surfaces.values()] };
}

/** The boxes round the triangles, halved until four are left in one; the triangles are laid in the boxes' order. A box: its least and most corner; its link: its first triangle and how many, or its second half and 0 (the first half is the box after it). */
function boxed(t: ReturnType<typeof triangles>): Pick<Work, "at" | "up" | "uv" | "on" | "box" | "link"> {
  const n = t.on.length, order = Uint32Array.from({ length: n }, (_, i) => i), mid = Float32Array.from({ length: n * 3 }, (_, i) => { const a = Math.floor(i / 3) * 9 + i % 3; return (t.at[a]! + t.at[a + 3]! + t.at[a + 6]!) / 3; }), box: number[] = [], link: number[] = [];
  const cut = (from: number, to: number): void => {
    const me = link.length / 2, b = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9], c = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9];
    for (let i = from; i < to; i++) for (let a = 0; a < 3; a++) { const k = order[i]!, m = mid[k * 3 + a]!; c[a] = Math.min(c[a]!, m); c[a + 3] = Math.max(c[a + 3]!, m); for (let v = 0; v < 3; v++) { const q = t.at[k * 9 + v * 3 + a]!; b[a] = Math.min(b[a]!, q); b[a + 3] = Math.max(b[a + 3]!, q); } }
    box.push(...b); link.push(from, to - from);
    if (to - from <= 4) return;
    // Where halving costs a ray least: twelve tries along the longest side.
    const side = [0, 1, 2].reduce((l, a) => c[a + 3]! - c[a]! > c[l + 3]! - c[l]! ? a : l, 0), low = c[side]!, long = c[side + 3]! - low;
    if (long < 1e-9) return;
    const TRIES = 12, count = new Uint32Array(TRIES), bs = Array.from({ length: TRIES }, () => [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]), into = (k: number): number => Math.min(TRIES - 1, Math.floor((mid[k * 3 + side]! - low) / long * TRIES));
    for (let i = from; i < to; i++) { const k = order[i]!, w = into(k), q = bs[w]!; count[w]!++; for (let a = 0; a < 3; a++) for (let v = 0; v < 3; v++) { const x = t.at[k * 9 + v * 3 + a]!; q[a] = Math.min(q[a]!, x); q[a + 3] = Math.max(q[a + 3]!, x); } }
    const grown = (list: readonly (readonly number[])[]): number => { const r = [0, 1, 2].map((a) => Math.max(...list.map((q) => q[a + 3]!)) - Math.min(...list.map((q) => q[a]!))); return r[0]! * r[1]! + r[1]! * r[2]! + r[2]! * r[0]!; };
    let best = Number.POSITIVE_INFINITY, where = 1;
    for (let w = 1; w < TRIES; w++) { const l = count.subarray(0, w).reduce((s, v) => s + v, 0), r = to - from - l; if (l === 0 || r === 0) continue; const cost = l * grown(bs.slice(0, w).filter((_, i) => count[i]! > 0)) + r * grown(bs.slice(w).filter((_, i) => count[w + i]! > 0)); if (cost < best) { best = cost; where = w; } }
    const mine = [...order.subarray(from, to)], left = mine.filter((k) => into(k) < where);
    order.set([...left, ...mine.filter((k) => into(k) >= where)], from);
    cut(from, from + left.length); link[me * 2] = link.length / 2; link[me * 2 + 1] = 0; cut(from + left.length, to);
  };
  cut(0, n);
  const laid = (of: Float32Array, each: number): Float32Array => { const out = floats(n * each); order.forEach((k, i) => out.set(of.subarray(k * each, k * each + each), i * each)); return out; };
  const on = shared(Uint8Array.from(order, (k) => t.on[k]!)), b = floats(box.length), l = whole(link.length); b.set(box); l.set(link);
  return { at: laid(t.at, 9), up: laid(t.up, 9), uv: laid(t.uv, 6), on, box: b, link: l };
}

/** What stands under `root` as `view` sees it by `light`: straight RGBA, a byte each. `rays`: how many a point of the picture gets. */
export async function trace(root: T.Object3D, surfaces: ReadonlyMap<string, Surface>, view: View, light: Light, size: readonly [number, number], rays: number): Promise<Buffer> {
  const t = triangles(root, surfaces), work: Work = { ...boxed(t), surfaces: t.surfaces, view, light, size, rays, next: whole(1), out: floats(size[0] * size[1] * 5) };
  await Promise.all(Array.from({ length: Math.min(8, availableParallelism()) }, () => new Promise<void>((ok, no) => { const w = new Worker(fileURLToPath(new URL("rays-strips.ts", import.meta.url)), { workerData: work }); w.once("message", () => ok()); w.once("error", no); })));
  return laidOver(work.out, size);
}

/** The colour of a shadow: what little light a dark place has. */
const DARK: Three = [.016, .02, .04];

/** The figure over its shadow. The shadow is made smooth first, from what of each point the figure leaves free: grain in it would weigh more than all of her. */
function laidOver(out: Float32Array, [W, H]: readonly [number, number]): Buffer {
  const R = Math.max(2, Math.round(H / 130)), bell = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-(((i - R) / R * 2) ** 2) / 2));
  const smooth = (of: Float32Array, step: number, count: number, end: number): Float32Array => Float32Array.from(of, (_, i) => { const at = Math.floor(i / step) % count; let s = 0; for (let d = -R; d <= R; d++) { const j = at + d; if (j >= 0 && j < end) s += of[i + d * step]! * bell[d + R]!; } return s; });
  const both = (of: Float32Array): Float32Array => smooth(smooth(of, 1, W, W), W, H, H);
  const dark = both(Float32Array.from({ length: W * H }, (_, i) => out[i * 5 + 4]!)), free = both(Float32Array.from({ length: W * H }, (_, i) => 1 - out[i * 5 + 3]!)), px = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const own = out[i * 5 + 3]!, under = free[i]! > 1e-3 ? dark[i]! / free[i]! * (1 - own) : 0, all = own + under;
    if (all < .004) continue;
    for (let c = 0; c < 3; c++) px[i * 4 + c] = Math.round(Math.min(1, (out[i * 5 + c]! + DARK[c]! * under) / all) * 255);
    // In 32 steps: a finer edge is not seen, and weighs a third of her.
    px[i * 4 + 3] = Math.round(Math.round(Math.min(1, all) * 31) / 31 * 255);
  }
  return px;
}
