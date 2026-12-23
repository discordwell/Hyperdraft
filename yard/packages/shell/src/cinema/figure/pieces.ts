// What a figure carries, cut up beforehand into the pieces it breaks into when it lands under him: its loose parts as they
// are, and a big one sawn across into planks.

import * as THREE from "three";
import { cornerOf } from "./read.ts";

/** One piece, about its own middle, and where that middle is in the bone it hung on. */
export type Piece = { readonly shape: THREE.BufferGeometry; readonly at: THREE.Vector3 };
export type Pieces = { readonly bone: string; readonly all: readonly Piece[] };

/** A part with more of the whole than this is sawn, into so many. */
const BIG = 0.12, PLANKS = 5;

/** Which loose part each triangle belongs to: those that share a corner's place are one. */
function parts(points: readonly THREE.Vector3[], index: ArrayLike<number>): ReadonlyMap<number, number[]> {
  const up = new Map<string, number>(), to: number[] = [];
  const place = points.map((p) => {
    const key = `${Math.round(p.x * 4000)},${Math.round(p.y * 4000)},${Math.round(p.z * 4000)}`;
    const known = up.get(key) ?? to.push(to.length) - 1;
    up.set(key, known);
    return known;
  });
  const root = (i: number): number => {
    while (to[i] !== i) i = to[i] = to[to[i]!]!;
    return i;
  };
  for (let i = 0; i < index.length; i += 3) for (const k of [1, 2]) to[root(place[index[i + k]!]!)] = root(place[index[i]!]!);
  const all = new Map<number, number[]>();
  for (let i = 0; i < index.length; i += 3) {
    const part = root(place[index[i]!]!);
    all.set(part, [...(all.get(part) ?? []), i]);
  }
  return all;
}

export function piecesOf(mesh: THREE.SkinnedMesh): Pieces {
  const whole = mesh.geometry as THREE.BufferGeometry, index = whole.index!.array, bone = mesh.skeleton.bones[whole.getAttribute("skinIndex").getX(0)]!;
  const back = bone.matrixWorld.clone().invert(), turn = new THREE.Matrix3().getNormalMatrix(back.clone().multiply(mesh.matrixWorld));
  const points = Array.from({ length: whole.getAttribute("position").count }, (_, i) => cornerOf(mesh, i, new THREE.Vector3()).applyMatrix4(back));
  const heaps: number[][] = [];
  for (const triangles of parts(points, index).values()) {
    if (triangles.length < (index.length / 3) * BIG) {
      heaps.push(triangles);
      continue;
    }
    const size = new THREE.Box3().setFromPoints(triangles.map((i) => points[index[i]!]!)), long = size.getSize(new THREE.Vector3());
    const [along] = (["x", "y", "z"] as const).toSorted((a, b) => long[b] - long[a]), planks = Array.from({ length: PLANKS }, (): number[] => []);
    for (const i of triangles) {
      const middle = (points[index[i]!]![along!] + points[index[i + 1]!]![along!] + points[index[i + 2]!]![along!]) / 3;
      planks[Math.min(PLANKS - 1, Math.floor(((middle - size.min[along!]) / long[along!]) * PLANKS))]!.push(i);
    }
    heaps.push(...planks.filter((p) => p.length > 0));
  }
  const normal = whole.getAttribute("normal"), uv = whole.getAttribute("uv"), n = new THREE.Vector3();
  return { bone: bone.name, all: heaps.map((triangles) => {
    const corners = triangles.flatMap((i) => [index[i]!, index[i + 1]!, index[i + 2]!]), at = new THREE.Box3().setFromPoints(corners.map((c) => points[c]!)).getCenter(new THREE.Vector3());
    const shape = new THREE.BufferGeometry();
    shape.setAttribute("position", new THREE.Float32BufferAttribute(corners.flatMap((c) => points[c]!.clone().sub(at).toArray()), 3));
    shape.setAttribute("normal", new THREE.Float32BufferAttribute(corners.flatMap((c) => n.fromBufferAttribute(normal, c).applyMatrix3(turn).normalize().toArray()), 3));
    shape.setAttribute("uv", new THREE.Float32BufferAttribute(corners.flatMap((c) => [uv.getX(c), uv.getY(c)]), 2));
    return { shape, at };
  }) };
}
