// The lining of a body: a thin skin behind it for each of its paintings, that shows the painting wherever the body falls short
// of the painting's outline (a hem's last curl, a fingertip, the gap a sculptor left). It hangs from the same bones as the
// body beside it and lies just behind it in depth, so it moves with it; paint.ts lets it show only while the body stands
// in that painting's pose, and cuts it to the painting's outline.

import * as THREE from "three";

export interface Lined {
  /** The body as it stands in the painting's pose, and its triangles. */
  readonly at: ArrayLike<number>;
  readonly normal: readonly number[];
  readonly index: readonly number[];
  readonly skinIndex: readonly number[];
  readonly skinWeight: readonly number[];
  /** Where each bone has carried what hangs from it. */
  readonly carries: readonly THREE.Matrix4[];
  /** The canvas in cells: the depth of what stands foremost in each (four to a cell, `channel` this painting's), and which triangle that is (-1: none). */
  readonly depths: Float32Array;
  readonly channel: number;
  readonly foremost: Int32Array;
  readonly width: number;
  readonly height: number;
  /** A cell's place in the body's own measure. */
  place(x: number, y: number): readonly [x: number, y: number];
}

export interface Lining {
  /** Where each point is in the body at rest, its normal there, and where it stands in the painting's pose. */
  readonly rest: number[];
  readonly normal: number[];
  readonly stood: number[];
  /** The body's point each takes its bones, colour and light from. */
  readonly like: number[];
  readonly index: number[];
}

/** The lining's own grid, in the canvas's cells; how far past the body it reaches; how far behind the body it lies, in pixels. */
const STEP = 6, REACH = 30, BEHIND = 10;

export function lining(b: Lined): Lining {
  const { width: W, height: H } = b;
  // The covered cell nearest to each cell, by two sweeps.
  const nearest = new Int32Array(W * H).fill(-1);
  for (let c = 0; c < nearest.length; c++) if (b.foremost[c]! >= 0) nearest[c] = c;
  const far = (c: number, n: number): number => (n < 0 ? Infinity : Math.hypot((c % W) - (n % W), Math.floor(c / W) - Math.floor(n / W)));
  const sweep = (from: number, by: number, sides: readonly (readonly [number, number])[]): void => {
    for (let c = from; c >= 0 && c < W * H; c += by) {
      if (nearest[c] === c) continue;
      const x = c % W, y = Math.floor(c / W);
      let best = far(c, nearest[c]!);
      for (const [dx, dy] of sides) {
        if (x + dx < 0 || x + dx >= W || y + dy < 0 || y + dy >= H) continue;
        const n = nearest[c + dy * W + dx]!, d = far(c, n);
        if (d < best) {
          best = d;
          nearest[c] = n;
        }
      }
    }
  };
  sweep(0, 1, [[-1, 0], [0, -1], [-1, -1], [1, -1]]);
  sweep(W * H - 1, -1, [[1, 0], [0, 1], [1, 1], [-1, 1]]);

  const out: Lining = { rest: [], normal: [], stood: [], like: [], index: [] };
  const cols = Math.ceil(W / STEP), rows = Math.ceil(H / STEP), made = new Int32Array((cols + 1) * (rows + 1)).fill(-2);
  const m = new THREE.Matrix4(), sum = new THREE.Matrix4(), p = new THREE.Vector3(), n = new THREE.Vector3();
  const cellAt = (x: number, y: number): number => Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x));
  /** The grid's point there, made when first asked for; -1 where the body is too far away. */
  const point = (i: number, j: number): number => {
    const key = j * (cols + 1) + i;
    if (made[key] !== -2) return made[key]!;
    made[key] = -1;
    const c = cellAt(i * STEP, j * STEP), near = nearest[c]!;
    if (near < 0 || far(c, near) > REACH) return -1;
    const [x, y] = b.place(i * STEP, j * STEP), [nx, ny] = b.place(near % W, Math.floor(near / W));
    const face = b.foremost[near]!;
    let like = -1, least = Infinity;
    for (let k = 0; k < 3; k++) {
      const v = b.index[face + k]!, d = Math.hypot(b.at[v * 3]! - nx, b.at[v * 3 + 1]! - ny);
      if (d < least) [like, least] = [v, d];
    }
    let z = Infinity;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) z = Math.min(z, b.depths[nearest[cellAt(i * STEP + dx * 3, j * STEP + dy * 3)]! * 4 + b.channel]!);
    sum.elements.fill(0);
    for (let k = 0; k < 4; k++) {
      const share = b.skinWeight[like * 4 + k]!;
      if (share > 0) m.copy(b.carries[b.skinIndex[like * 4 + k]!]!).elements.forEach((e, l) => (sum.elements[l]! += e * share));
    }
    // What hangs from a bone that is folded away in this pose has no place to be brought back to.
    if (Math.abs(sum.determinant()) < 0.02) return -1;
    n.fromArray(b.normal, like * 3).transformDirection(sum);
    n.z += 1;
    sum.invert();
    p.set(x, y, z - BEHIND);
    out.stood.push(p.x, p.y, p.z);
    p.applyMatrix4(sum);
    n.transformDirection(sum);
    out.rest.push(p.x, p.y, p.z);
    out.normal.push(n.x, n.y, n.z);
    out.like.push(like);
    return (made[key] = out.like.length - 1);
  };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    // Where the body itself lies over all of it, and a little round it, nothing is wanted.
    let bare = false;
    for (let y = j * STEP - 3; y <= (j + 1) * STEP + 3 && !bare; y++) for (let x = i * STEP - 3; x <= (i + 1) * STEP + 3 && !bare; x++) bare = b.foremost[cellAt(x, y)]! < 0;
    if (!bare) continue;
    const a = point(i, j), r = point(i + 1, j), d = point(i, j + 1), s = point(i + 1, j + 1);
    if (a < 0 || r < 0 || d < 0 || s < 0) continue;
    out.index.push(a, d, r, r, d, s);
  }
  return out;
}
