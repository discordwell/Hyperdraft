/** Letters cut into the floor of the court with a chisel: walls that slope to a sharp bottom, one in the sun and one in the shade.
 *  Gold is let into those of a win, and into those of a loss cold steel: bare stone was read last on the whole page (three pairs of eyes, 29 December 2026). The letters are the board's own (`nib.woff2`). */
export type Cut = 'gold' | 'cold' | 'bare';

/** What the walls look like from the shade to the sun. */
const WALLS: Record<Cut, readonly [number, number, number][]> = {
  gold: [[104, 54, 18], [186, 118, 32], [240, 184, 66], [255, 226, 134], [255, 250, 222]],
  cold: [[18, 26, 66], [62, 88, 146], [132, 168, 214], [206, 228, 246], [255, 255, 255]],
  bare: [[30, 22, 52], [62, 44, 74], [120, 92, 104], [196, 176, 160], [250, 242, 226]],
};
const CAP = 0.74, STEEP = 1.15;
/** Where the light comes from over the whole court. */
export const SUN = [-0.5, -0.62, 0.6] as const;

/** How wide a line is, in heights of its capitals. */
const wide = new Map<string, number>();
export function widthOf(line: string): number {
  const known = wide.get(line);
  if (known) return known;
  const pen = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  if (!pen) return line.length * 0.8;
  pen.font = '100px Nib';
  const out = pen.measureText(line).width / 100 / CAP;
  if (document.fonts?.check?.('100px Nib')) wide.set(line, out);
  return out;
}

/** How far each point of a shape is from its edge, in pixels (Felzenszwalb and Huttenlocher, one row or column after another). */
export function depthOf(inside: (i: number) => boolean, w: number, h: number): Float32Array {
  const FAR = 1e9, far = new Float32Array(w * h), n = Math.max(w, h);
  for (let i = 0; i < w * h; i++) far[i] = inside(i) ? FAR : 0;
  const f = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1);
  const pass = (at: number, step: number, count: number) => {
    let k = 0, any = false;
    for (let q = 0; q < count; q++) any = (f[q] = far[at + q * step]) > 0 || any;
    if (!any) return;
    v[0] = 0; z[0] = -FAR; z[1] = FAR;
    for (let q = 1; q < count; q++) {
      let s: number;
      do s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); while (s <= z[k] && --k >= 0);
      if (k < 0) k = -1;
      v[++k] = q; z[k] = k ? s : -FAR; z[k + 1] = FAR;
    }
    k = 0;
    for (let q = 0; q < count; q++) {
      while (z[k + 1] < q) k++;
      far[at + q * step] = (q - v[k]) ** 2 + f[v[k]];
    }
  };
  for (let x = 0; x < w; x++) pass(x, w, h);
  for (let y = 0; y < h; y++) pass(y * w, 1, w);
  for (let i = 0; i < w * h; i++) far[i] = Math.sqrt(far[i]);
  return far;
}

function chisel(lines: readonly string[], cap: number, gap: number, cut: Cut): HTMLCanvasElement | null {
  const edge = Math.ceil(cap * 0.05), w = Math.ceil(Math.max(...lines.map(widthOf)) * cap) + 2 * edge, h = Math.ceil(lines.length * cap + (lines.length - 1) * gap) + 2 * edge;
  const page = document.createElement('canvas'), pen = page.getContext('2d', { willReadFrequently: true });
  page.width = w; page.height = h;
  if (!pen) return null;
  pen.font = `${cap / CAP}px Nib, sans-serif`;
  pen.textAlign = 'center';
  lines.forEach((line, i) => pen.fillText(line, w / 2, edge + cap + i * (cap + gap)));
  const sheet = pen.getImageData(0, 0, w, h), px = sheet.data, d = depthOf((i) => px[i * 4 + 3] > 127, w, h), walls = WALLS[cut], n = walls.length - 1, soft = cap * 0.018;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, a = px[i * 4 + 3];
      if (!a) continue;
      // Over two points, so that the bottom of the cut is a line and not a row of teeth.
      const gx = (d[i + 1] - d[i - 1]) * STEEP / 2, gy = (d[i + w] - d[i - w]) * STEEP / 2, long = Math.hypot(gx, gy, 1);
      const lit = Math.max(0, (gx * SUN[0] + gy * SUN[1] + SUN[2]) / long), lip = Math.min(1, 0.55 + d[i] / (3 * soft)); // under the edge it is a little darker
      const at = Math.min(n - 1e-3, Math.max(0, lit * lip * 1.06 * n)), j = Math.floor(at), t = at - j;
      for (let c = 0; c < 3; c++) px[i * 4 + c] = walls[j][c] + (walls[j + 1][c] - walls[j][c]) * t;
    }
  }
  pen.putImageData(sheet, 0, 0);
  return page;
}

/** The last few that were cut: a page that is laid out anew does not wait for the chisel again. */
const kept = new Map<string, HTMLCanvasElement | null>();
export function hew(lines: readonly string[], cap: number, gap: number, cut: Cut): HTMLCanvasElement | null {
  const key = `${cut} ${cap} ${gap} ${lines.join('/')}`;
  if (kept.has(key)) return kept.get(key)!;
  if (kept.size > 5) kept.delete(kept.keys().next().value!);
  const out = typeof document === 'undefined' || !lines.length ? null : chisel(lines, cap, gap, cut);
  kept.set(key, out);
  return out;
}
