// What a figure carries, cut up beforehand into the pieces it breaks into when it lands under him: its loose parts as they
// are, and a box into the boards of its sides.

import * as THREE from "three";
import { cornerOf } from "./read.ts";

/** One piece, about its own middle, and where that middle is in the bone it hung on. */
export type Piece = { readonly shape: THREE.BufferGeometry; readonly at: THREE.Vector3 };
export type Pieces = { readonly bone: string; readonly all: readonly Piece[] };

/** A part with more of the whole than this is boards nailed together: each of its sides comes off, sawn along into so many, each as thick as this share of the longest of it. */
const BIG = 0.12, BOARDS = 2, THICK = 0.05;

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

/** A corner of a piece: its place, the way its face looks and where it is in the picture. */
type Corner = { readonly at: THREE.Vector3; readonly looks: THREE.Vector3; readonly u: number; readonly v: number };
type Triangle = readonly [Corner, Corner, Corner];

/** What of a triangle is between `from` and `to` along a way. */
function sawn(triangle: Triangle, along: THREE.Vector3, from: number, to: number): readonly Triangle[] {
  const cut = (all: readonly Corner[], over: (c: Corner) => number): readonly Corner[] => all.flatMap((a, i) => {
    const b = all[(i + 1) % all.length]!, x = over(a), y = over(b), k = x / (x - y);
    const between = (): Corner => ({ at: a.at.clone().lerp(b.at, k), looks: a.looks.clone().lerp(b.looks, k), u: a.u + (b.u - a.u) * k, v: a.v + (b.v - a.v) * k });
    return [...(x >= 0 ? [a] : []), ...(x >= 0 === y >= 0 ? [] : [between()])];
  });
  const left = cut(cut(triangle, (c) => c.at.dot(along) - from), (c) => to - c.at.dot(along));
  return left.slice(2).map((c, i) => [left[0]!, left[i + 1]!, c] as const);
}

/** The three ways the sides of a box look, whichever way it is held: where most of its surface looks, and most of what is square to that. */
function squareOf(all: readonly Triangle[]): readonly [THREE.Vector3, THREE.Vector3, THREE.Vector3] {
  // Its largest faces say it; the rest is rivets.
  const sides = all.map(([a, b, c]) => b.at.clone().sub(a.at).cross(c.at.clone().sub(a.at))).map((n) => ({ much: n.length(), way: n.normalize() })).toSorted((a, b) => b.much - a.much).slice(0, 300);
  const most = (of: typeof sides): THREE.Vector3 => {
    const tried = of.slice(0, 40).map(({ way }) => ({ way, much: of.reduce((sum, o) => sum + (Math.abs(o.way.dot(way)) > 0.95 ? o.much : 0), 0) }));
    return tried.reduce((a, b) => (b.much > a.much ? b : a)).way.clone();
  };
  const first = most(sides), second = most(sides.filter(({ way }) => Math.abs(way.dot(first)) < 0.2)).projectOnPlane(first).normalize();
  return [first, second, first.clone().cross(second)];
}

/** A box's boards: what of it looks the same way, sawn along, with a back as far behind it as a board is thick. */
function boardsOf(all: readonly Triangle[]): readonly (readonly Triangle[])[] {
  const ways = squareOf(all), long = (of: readonly Triangle[], way: THREE.Vector3): readonly [number, number] => {
    const far = of.flatMap((t) => t.map((c) => c.at.dot(way)));
    return [far.reduce((a, b) => Math.min(a, b)), far.reduce((a, b) => Math.max(a, b))];
  };
  const thick = THICK * Math.max(...ways.map((way) => long(all, way)).map(([from, to]) => to - from)), n = new THREE.Vector3();
  return ways.flatMap((way, i) => [1, -1].flatMap((side) => {
    const mine = all.filter((t) => {
      n.set(0, 0, 0);
      for (const c of t) n.add(c.looks);
      const by = ways.map((w) => Math.abs(n.dot(w)));
      return by.indexOf(Math.max(...by)) === i && n.dot(way) * side > 0;
    });
    if (mine.length === 0) return [];
    const [across] = ways.filter((w) => w !== way).map((w) => ({ w, is: long(mine, w) })).toSorted((a, b) => a.is[1] - a.is[0] - (b.is[1] - b.is[0])), [from, to] = across!.is;
    return Array.from({ length: BOARDS }, (_, k) => {
      const front = mine.flatMap((t) => sawn(t, across!.w, from + ((to - from) * k) / BOARDS, from + ((to - from) * (k + 1)) / BOARDS));
      const behind = way.clone().multiplyScalar(-side * thick), turned = (c: Corner): Corner => ({ ...c, at: c.at.clone().add(behind), looks: c.looks.clone().negate() });
      return [...front, ...front.map(([a, b, c]): Triangle => [turned(a), turned(c), turned(b)])];
    }).filter((board) => board.length > 0);
  }));
}

export function piecesOf(mesh: THREE.SkinnedMesh): Pieces {
  const whole = mesh.geometry as THREE.BufferGeometry, index = whole.index!.array, bone = mesh.skeleton.bones[whole.getAttribute("skinIndex").getX(0)]!;
  const back = bone.matrixWorld.clone().invert(), turn = new THREE.Matrix3().getNormalMatrix(back.clone().multiply(mesh.matrixWorld));
  const points = Array.from({ length: whole.getAttribute("position").count }, (_, i) => cornerOf(mesh, i, new THREE.Vector3()).applyMatrix4(back));
  const normal = whole.getAttribute("normal"), uv = whole.getAttribute("uv");
  const corner = (i: number): Corner => ({ at: points[i]!, looks: new THREE.Vector3().fromBufferAttribute(normal, i).applyMatrix3(turn).normalize(), u: uv.getX(i), v: uv.getY(i) });
  const heaps = [...parts(points, index).values()].flatMap((triangles): readonly (readonly Triangle[])[] => {
    const all = triangles.map((i): Triangle => [corner(index[i]!), corner(index[i + 1]!), corner(index[i + 2]!)]);
    return all.length < (index.length / 3) * BIG ? [all] : boardsOf(all);
  });
  return { bone: bone.name, all: heaps.map((heap) => {
    const corners = heap.flat(), at = new THREE.Box3().setFromPoints(corners.map((c) => c.at)).getCenter(new THREE.Vector3()), shape = new THREE.BufferGeometry();
    shape.setAttribute("position", new THREE.Float32BufferAttribute(corners.flatMap((c) => c.at.clone().sub(at).toArray()), 3));
    shape.setAttribute("normal", new THREE.Float32BufferAttribute(corners.flatMap((c) => c.looks.clone().normalize().toArray()), 3));
    shape.setAttribute("uv", new THREE.Float32BufferAttribute(corners.flatMap((c) => [c.u, c.v]), 2));
    return { shape, at };
  }) };
}
