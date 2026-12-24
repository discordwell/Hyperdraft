// The dark outline of a figure of the 3D cast, seen from the front as the stage stands it: what skin/outlines.ts holds, and
// what test/outlines.test.ts holds it against. No browser: the figure's triangles are filled on a grid here.

import * as THREE from "three";
import type { Figure } from "../skin/cast.ts";
import type { Outline } from "../skin/outlines.ts";

type P = readonly [number, number];
/** How many rows of the grid a figure is high as it is filled there. */
const TALL = 160;
/** An outline's own points are half as large as the grid's squares, so that its line runs through the middles of their edges. */
export const FINE = 2;
/** A grid some of whose squares are covered: `left` and `top` are its first column and row, from the point between the feet. */
export type Mask = { readonly left: number; readonly top: number; readonly w: number; readonly h: number; readonly at: Uint8Array };
/** The stage's measure (packages/shell/src/cinema/stage.tsx): a figure's own unit is 0.92 of its height, and its middle 0.53 of it over the floor. */
const UNIT = 0.92 * TALL, OVER = 0.53 * TALL;
/** What is seen through this far is light on it, not the figure. */
const SOLID = 0.5;

function solid(m: THREE.Material): boolean {
  return m.visible && m.colorWrite && m.blending !== THREE.AdditiveBlending && !(m.transparent && m.opacity < SOLID);
}

/** Where a figure covers the grid as it stands at rest, a second into its idle (the moment its still is taken). */
export function maskOf(figure: Figure): Mask {
  const root = new THREE.Group();
  figure.animate(1, 0, 0);
  root.add(figure.root);
  root.updateMatrixWorld(true);
  const triangles: number[] = [], v = new THREE.Vector3(), one = new THREE.Matrix4(), world = new THREE.Matrix4();
  root.traverseVisible((o) => {
    if (!(o instanceof THREE.Mesh) || ![o.material].flat().every(solid)) return;
    const g = o.geometry as THREE.BufferGeometry, at = g.getAttribute("position"), alpha = g.getAttribute("color"), index = g.index, points = new Float32Array(at.count * 2);
    for (let copy = 0; copy < (o instanceof THREE.InstancedMesh ? o.count : 1); copy++) {
      world.copy(o.matrixWorld);
      if (o instanceof THREE.InstancedMesh) { o.getMatrixAt(copy, one); world.multiply(one); }
      for (let i = 0; i < at.count; i++) { o.getVertexPosition(i, v).applyMatrix4(world); points[2 * i] = v.x * UNIT; points[2 * i + 1] = -v.y * UNIT - OVER; }
      for (let i = 0; i < (index ?? at).count; i += 3) {
        const abc = [0, 1, 2].map((k) => (index === null ? i + k : index.getX(i + k)));
        if (alpha?.itemSize === 4 && abc.every((k) => alpha.getW(k) < SOLID)) continue;
        for (const k of abc) triangles.push(points[2 * k]!, points[2 * k + 1]!);
      }
    }
  });
  let [l, t, r, b] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < triangles.length; i += 2) { l = Math.min(l, triangles[i]!); r = Math.max(r, triangles[i]!); t = Math.min(t, triangles[i + 1]!); b = Math.max(b, triangles[i + 1]!); }
  const left = Math.floor(l) - CLOSES - 1, top = Math.floor(t) - CLOSES - 1, w = Math.ceil(r) + CLOSES + 1 - left, h = Math.ceil(b) + CLOSES + 1 - top, on = new Uint8Array(w * h);
  for (let i = 0; i < triangles.length; i += 6) {
    const [ax, ay, bx, by, cx, cy] = [0, 1, 2, 3, 4, 5].map((k) => triangles[i + k]! - (k % 2 === 0 ? left : top)) as [number, number, number, number, number, number];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (area === 0) continue;
    for (let y = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)); y <= Math.min(h - 1, Math.max(ay, by, cy) - 0.5); y++)
      for (let x = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)); x <= Math.min(w - 1, Math.max(ax, bx, cx) - 0.5); x++) {
        const px = x + 0.5, py = y + 0.5, p = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area, q = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area;
        if (p >= 0 && q >= 0 && p + q <= 1) on[y * w + x] = 1;
      }
  }
  return closed({ left, top, w, h, at: on });
}

/** Gaps up to twice this wide between two parts of it are its own dark, not holes in it. */
const CLOSES = 2;
function closed(m: Mask): Mask {
  const { w, h } = m;
  const grown = (from: Uint8Array, value: 0 | 1): Uint8Array => {
    const to = Uint8Array.from(from);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (from[y * w + x] === value) for (let dy = -CLOSES; dy <= CLOSES; dy++) for (let dx = -CLOSES; dx <= CLOSES; dx++) if (dx * dx + dy * dy <= CLOSES * CLOSES + 1 && x + dx >= 0 && x + dx < w && y + dy >= 0 && y + dy < h) to[(y + dy) * w + x + dx] = value;
    return to;
  };
  return { ...m, at: grown(grown(m.at, 1), 0) };
}

/** The edges of what is covered as closed lines. */
function edges({ w, h, at }: Mask): P[][] {
  const on = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && at[y * w + x] === 1, next = new Map<string, P[]>();
  const edge = (a: P, b: P): void => void next.set(a.join(), [...(next.get(a.join()) ?? []), b]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!on(x, y)) continue;
      if (!on(x, y - 1)) edge([x, y], [x + 1, y]);
      if (!on(x + 1, y)) edge([x + 1, y], [x + 1, y + 1]);
      if (!on(x, y + 1)) edge([x + 1, y + 1], [x, y + 1]);
      if (!on(x - 1, y)) edge([x, y + 1], [x, y]);
    }
  const lines: P[][] = [];
  for (const start of next.keys())
    while ((next.get(start)?.length ?? 0) > 0) {
      const line: P[] = [];
      for (let k = start; (next.get(k)?.length ?? 0) > 0; ) {
        const p = next.get(k)!.pop()!;
        line.push(p);
        k = p.join();
        if (k === start) break;
      }
      lines.push(line);
    }
  return lines;
}

const areaOf = (l: readonly P[]): number => Math.abs(l.reduce((a, p, i) => a + p[0] * l[(i + 1) % l.length]![1] - l[(i + 1) % l.length]![0] * p[1], 0) / 2);
/** The same line in fewer points, none of it further than `off` from where it was. */
function fewer(l: readonly P[], off: number): readonly P[] {
  if (l.length < 3) return l;
  const [ax, ay] = l[0]!, [bx, by] = l.at(-1)!, long = Math.hypot(bx - ax, by - ay);
  const away = l.map(([x, y]) => (long === 0 ? Math.hypot(x - ax, y - ay) : Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / long)), far = Math.max(...away), k = away.indexOf(far);
  return far <= off ? [l[0]!, l.at(-1)!] : [...fewer(l.slice(0, k + 1), off).slice(0, -1), ...fewer(l.slice(k), off)];
}
/** How far a line may leave the middles of the squares' edges, in the outline's points, and the least a piece of it covers, in squares. */
const OFF = 1.3, LEAST = 26;

/** The square a figure's still is taken in (packages/shell/src/cinema/still.ts `stand`), in the outline's points: its corner and its side. */
function frameOf(figure: Figure): Outline[0] {
  const box = new THREE.Box3().setFromObject(figure.root), middle = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()), half = Math.max(size.x, size.y) * 0.52;
  return [Math.round(FINE * (middle.x - half) * UNIT), Math.round(-FINE * ((middle.y + half) * UNIT + OVER)), Math.round(FINE * 2 * half * UNIT)];
}

/** A figure as the file writes it, from the point between its feet. */
export function outlineOf(figure: Figure): Outline {
  const m = maskOf(figure), lines = edges(m).filter((l) => areaOf(l) > LEAST).map((l) => l.map(([x, y], i): P => { const [a, b] = l[(i + 1) % l.length]!; return [x + a + FINE * m.left, y + b + FINE * m.top]; })).map((l) => fewer([...l, l[0]!], OFF).slice(0, -1));
  const all = lines.flat(), xs = all.map(([x]) => x), ys = all.map(([, y]) => y);
  let path = "";
  for (const line of lines) {
    let [px, py] = line[0]!;
    path += `M${px} ${py}l${line.slice(1).map(([x, y]) => { const step = `${x - px} ${y - py}`; [px, py] = [x, y]; return step; }).join(" ")}z`;
  }
  return [frameOf(figure), [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], path.replace(/ -/g, "-")];
}

/** What a written outline covers, on a grid as fine as its points. */
export function covered([, [l, t, r, b], path]: Outline): Mask {
  const w = r - l, h = b - t, at = new Uint8Array(w * h), lines: P[][] = [];
  for (const line of path.split("M").slice(1)) {
    let [x, y] = [0, 0];
    lines.push([...line.matchAll(/(-?\d+)[ ]?(-?\d+)/g)].map(([, dx, dy], i): P => ([x, y] = i === 0 ? [+dx!, +dy!] : [x + +dx!, y + +dy!]) as P));
  }
  for (let row = 0; row < h; row++) {
    const y = t + row + 0.5, cuts = lines.flatMap((line) => line.flatMap(([ax, ay], i) => { const [bx, by] = line[(i + 1) % line.length]!; return ay > y === by > y ? [] : [ax + ((y - ay) * (bx - ax)) / (by - ay)]; })).sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) for (let x = Math.max(0, Math.ceil(cuts[i]! - l - 0.5)); x < Math.min(w, cuts[i + 1]! - l - 0.5); x++) at[row * w + x] = 1;
  }
  return { left: l, top: t, w, h, at };
}

/** How much of what either of two covers both cover, 0 to 1; `k`: how large the second stands for the first. */
export function alike(a: Mask, b: Mask, k = 1): number {
  const on = (m: Mask, x: number, y: number): boolean => { const c = Math.floor(x) - m.left, r = Math.floor(y) - m.top; return c >= 0 && r >= 0 && c < m.w && r < m.h && m.at[r * m.w + c] === 1; };
  let both = 0, either = 0;
  for (let y = Math.floor(Math.min(a.top, b.top * k)); y < Math.max(a.top + a.h, (b.top + b.h) * k); y++)
    for (let x = Math.floor(Math.min(a.left, b.left * k)); x < Math.max(a.left + a.w, (b.left + b.w) * k); x++) {
      const p = on(a, x + 0.5, y + 0.5), q = on(b, (x + 0.5) / k, (y + 0.5) / k);
      both += Number(p && q);
      either += Number(p || q);
    }
  return both / either;
}
