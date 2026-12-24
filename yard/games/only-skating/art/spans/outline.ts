// The outline of everybody whose body is out of a file (client/bodies.ts) as he stands on the stage at rest, seen from the
// front: what stands there until his file is here (client/skin/outline.ts). Off the file: every face of it laid flat, and the
// edge of what they cover walked round and thinned to what is seen at the size he is drawn.

import { Vector3, type Object3D } from "three";
import { cornerOf, meshesOf, settle } from "../../../../packages/shell/src/cinema/figure/read.ts";

export type Ring = readonly (readonly [x: number, y: number])[];

/** How fine he is laid flat, in the units a cast is built in (he is about one high), how far a corner may lie off the line that is left, and how small a hole is none. */
const CELL = 0.004, OFF = 0.007, LEAST = 0.0012;

/** Everything seen of a figure: each piece of it by the ring round it and the rings round its holes. */
export function outlineOf(root: Object3D): readonly (readonly Ring[])[] {
  settle(root);
  const faces: number[] = [], at = new Vector3();
  let left = Number.POSITIVE_INFINITY, right = Number.NEGATIVE_INFINITY, low = Number.POSITIVE_INFINITY, high = Number.NEGATIVE_INFINITY;
  const seen = (node: Object3D | null): boolean => node === null || (node.visible && seen(node.parent));
  for (const mesh of meshesOf(root)) {
    if (!seen(mesh)) continue;
    const { index } = mesh.geometry, places = Array.from({ length: mesh.geometry.getAttribute("position").count }, (_, i) => {
      const { x, y } = cornerOf(mesh, i, at);
      [left, right, low, high] = [Math.min(left, x), Math.max(right, x), Math.min(low, y), Math.max(high, y)];
      return [x, y] as const;
    });
    for (let i = 0; i < (index?.count ?? places.length); i++) faces.push(...places[index?.getX(i) ?? i]!);
  }
  const wide = Math.ceil((right - left) / CELL) + 5, tall = Math.ceil((high - low) / CELL) + 5, full = new Uint8Array(wide * tall);
  const px = (x: number): number => (x - left) / CELL + 2, py = (y: number): number => (y - low) / CELL + 2;
  for (let f = 0; f < faces.length; f += 6) lay(full, wide, [0, 2, 4].map((i) => [px(faces[f + i]!), py(faces[f + i + 1]!)] as const));
  const rings = ringsOf(full, wide, tall).filter((ring) => Math.abs(areaOf(ring)) * CELL * CELL > LEAST), said = (ring: Ring): Ring => thinned(ring, OFF / CELL).map(([x, y]) => [left + (x - 2) * CELL, low + (y - 2) * CELL] as const);
  return rings.filter((ring) => areaOf(ring) > 0).map((piece) => [piece, ...rings.filter((ring) => areaOf(ring) < 0 && within(piece, ring[0]!))].map(said));
}

/** Whether a corner lies inside a ring. */
const within = (ring: Ring, [x, y]: readonly [number, number]): boolean =>
  ring.filter(([ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % ring.length]!;
    return ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay);
  }).length % 2 === 1;

/** Fills the cells whose middle a face covers, and those its edges go through: a strap seen from its side is a line. */
function lay(full: Uint8Array, wide: number, [a, b, c]: readonly (readonly [number, number])[]): void {
  for (const [p, q] of [[a!, b!], [b!, c!], [c!, a!]] as const) {
    const steps = Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))) + 1;
    for (let i = 0; i <= steps; i++) full[Math.floor(p[1] + ((q[1] - p[1]) * i) / steps) * wide + Math.floor(p[0] + ((q[0] - p[0]) * i) / steps)] = 1;
  }
  const from = Math.floor(Math.min(a![1], b![1], c![1])), to = Math.ceil(Math.max(a![1], b![1], c![1]));
  for (let y = from; y <= to; y++) {
    const cuts = ([[a!, b!], [b!, c!], [c!, a!]] as const).flatMap(([p, q]) => (p[1] > y + 0.5 === q[1] > y + 0.5 ? [] : [p[0] + ((y + 0.5 - p[1]) * (q[0] - p[0])) / (q[1] - p[1])]));
    if (cuts.length === 2) for (let x = Math.ceil(Math.min(...cuts) - 0.5); x + 0.5 <= Math.max(...cuts); x++) full[y * wide + x] = 1;
  }
}

/** Walks the edge between full and empty cells, the full ones on its left: round the outside one way, round a hole the other. */
function ringsOf(full: Uint8Array, wide: number, tall: number): (readonly [number, number])[][] {
  const is = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < wide && y < tall && full[y * wide + x] === 1;
  const out = new Map<string, (readonly [number, number])[]>(), rings: (readonly [number, number])[][] = [];
  const edge = (x: number, y: number, to: readonly [number, number]): void => void out.set(`${x} ${y}`, [...(out.get(`${x} ${y}`) ?? []), to]);
  for (let y = 0; y < tall; y++) for (let x = 0; x < wide; x++) {
    if (!is(x, y)) continue;
    if (!is(x, y - 1)) edge(x, y, [x + 1, y]);
    if (!is(x + 1, y)) edge(x + 1, y, [x + 1, y + 1]);
    if (!is(x, y + 1)) edge(x + 1, y + 1, [x, y + 1]);
    if (!is(x - 1, y)) edge(x, y + 1, [x, y]);
  }
  for (const start of out.keys()) while (out.get(start)!.length > 0) {
    const ring: (readonly [number, number])[] = [];
    let at = start;
    do {
      const next = out.get(at)!.pop()!;
      ring.push(next);
      at = `${next[0]} ${next[1]}`;
    } while (at !== start);
    rings.push(ring);
  }
  return rings;
}

const areaOf = (ring: Ring): number => ring.reduce((sum, [x, y], i) => sum + x * ring[(i + 1) % ring.length]![1] - ring[(i + 1) % ring.length]![0] * y, 0) / 2;

/** Leaves out every corner that lies within `off` of the line between those that stay. */
function thinned(ring: Ring, off: number): Ring {
  const far = ring.reduce((best, p, i) => (Math.hypot(p[0] - ring[0]![0], p[1] - ring[0]![1]) > Math.hypot(ring[best]![0] - ring[0]![0], ring[best]![1] - ring[0]![1]) ? i : best), 0);
  const between = (part: Ring): Ring => {
    const [a, z] = [part[0]!, part.at(-1)!], long = Math.hypot(z[0] - a[0], z[1] - a[1]);
    let most = 0, at = 0;
    part.forEach((p, i) => {
      const by = long === 0 ? Math.hypot(p[0] - a[0], p[1] - a[1]) : Math.abs((z[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (z[1] - a[1])) / long;
      if (by > most) [most, at] = [by, i];
    });
    return most <= off ? [a] : [...between(part.slice(0, at + 1)), ...between(part.slice(at))];
  };
  return [...between(ring.slice(0, far + 1)), ...between([...ring.slice(far), ring[0]!])];
}
