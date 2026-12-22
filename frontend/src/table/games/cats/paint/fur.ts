/** How fur is laid on: one part of a cat at a time, each a flat colour with its pattern, its hairs and the light of the window. */
import type { Coat } from './coats';
import { TAU, brushOf, canvas, curve, furry, limb, lum, pathOf, rgba, type Box, type Brush, type Poly, type Rand, type Sheet } from './tools';

/** A sheet that is painted in a cat's own units: `box` is what of them it shows, `px` the pixels to one. */
export interface Leaf {
  c: Sheet;
  g: Brush;
  box: Box;
  px: number;
}
let spare: { c: Sheet; g: Brush }[] | null = null;
export function leaf(box: Box, px: number): Leaf {
  const c = canvas(box[2] * px, box[3] * px),
    g = brushOf(c);
  g.setTransform(px, 0, 0, px, -box[0] * px, -box[1] * px);
  return { c, g, box, px };
}
function scratch(i: number, L: Leaf) {
  spare ??= [0, 1].map(() => canvas(8, 8)).map((c) => ({ c, g: brushOf(c) }));
  const s = spare[i],
    w = L.c.width,
    h = L.c.height;
  if (s.c.width < w + 8 || s.c.height < h + 8) {
    s.c.width = Math.max(w + 8, s.c.width);
    s.c.height = Math.max(h + 8, s.c.height);
  }
  const g = s.g;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, w + 8, h + 8);
  g.setTransform(L.px, 0, 0, L.px, -L.box[0] * L.px, -L.box[1] * L.px);
  return s;
}

interface PartWays {
  R?: Rand;
  hair?: number;
  flow?: (x: number, y: number) => number;
  shade?: number;
  rim?: number;
  len?: number;
  deep?: number;
}
/** One part of a cat: flat colour, its pattern, hairs, shade on the far side from the window, light on the near side. */
export function part(L: Leaf, poly: Poly, base: string, paint: ((g: Brush) => void) | null, o: PartWays = {}) {
  const { R = Math.random, hair = 1, flow = () => 1.4, shade = 1, rim = 1, len = 4 } = o,
    w = L.c.width,
    h = L.c.height,
    P = pathOf(poly),
    A = scratch(0, L),
    a = A.g,
    dark = lum(base) < 0.3;
  a.fillStyle = base;
  a.fill(P);
  a.globalCompositeOperation = 'source-atop';
  paint?.(a);
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  for (const [x, y] of poly) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const N = (((x1 - x0) * (y1 - y0)) / 7) * hair;
  a.lineCap = 'round';
  for (let i = 0; i < N; i++) {
    const x = x0 + R() * (x1 - x0),
      y = y0 + R() * (y1 - y0),
      t = flow(x, y) + (R() - 0.5) * 0.5,
      l = len * (0.6 + R());
    a.strokeStyle = R() < (dark ? 0.72 : 0.45) ? `rgba(255,250,240,${dark ? 0.11 : 0.2})` : `rgba(50,30,60,${dark ? 0.2 : 0.085})`;
    a.lineWidth = 0.45 + R() * 0.6;
    a.beginPath();
    a.moveTo(x, y);
    a.quadraticCurveTo(x + Math.cos(t) * l * 0.5 + (R() - 0.5), y + Math.sin(t) * l * 0.5, x + Math.cos(t + 0.15) * l, y + Math.sin(t + 0.15) * l);
    a.stroke();
  }
  const band = (dx: number, dy: number, col: string, al: number, mode: GlobalCompositeOperation) => {
    const B = scratch(1, L),
      b = B.g;
    b.fillStyle = col;
    b.fill(P);
    b.globalCompositeOperation = 'destination-out';
    b.translate(dx, dy);
    b.fill(P);
    a.save();
    a.setTransform(1, 0, 0, 1, 0, 0);
    a.globalCompositeOperation = mode;
    a.globalAlpha = al;
    a.drawImage(B.c, 0, 0, w, h, 0, 0, w, h);
    a.restore();
  };
  const S = o.deep || 1;
  if (shade) {
    band(-8 * S, -6 * S, '#7a6fb0', 0.3 * shade, 'multiply');
    band(-4.5 * S, -3.4 * S, '#6a5a9c', 0.34 * shade, 'multiply');
  }
  if (rim) {
    band(1.5, 1.7, dark ? '#9aa6d8' : '#fff6dc', (dark ? 0.5 : 0.75) * rim, 'source-atop');
    if (dark) band(3.6, 4, '#7d86c0', 0.16 * rim, 'source-atop');
  }
  L.g.drawImage(A.c, 0, 0, w, h, L.box[0], L.box[1], L.box[2], L.box[3]);
}

export const edge = (s: Coat) => (s.fur ? [4.2 * s.fur, 5.2] : [0, 5]);
export function stripe(g: Brush, pts: Poly, w: number, col: string, R: Rand, a = 0.88) {
  g.fillStyle = rgba(col, a);
  g.fill(
    pathOf(
      furry(limb(pts, (t) => w * (1 - t * 0.85) * (0.75 + 0.5 * Math.sin(t * 3.1)), 6), 0.7, 2, R, 0.3, ), ));
}
export function blob(g: Brush, x: number, y: number, r: number, col: string, R: Rand) {
  const n = 9,
    p = Array.from({ length: n }, (_, i) => {
      const t = (i / n) * TAU,
        q = r * (0.72 + R() * 0.55);
      return [x + Math.cos(t) * q * 1.15, y + Math.sin(t) * q];
    });
  g.fillStyle = col;
  g.fill(pathOf(furry(curve(p), 1.2, 2.2, R, 0.4)));
}

