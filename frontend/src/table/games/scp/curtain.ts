/** A curtain on a small canvas, for the ones that are torn aside. The shader in `glow.ts` hangs the same cloth. */
const RAMP = [[0, 13, 4, 8], [0.12, 52, 7, 18], [0.3, 128, 13, 36], [0.52, 208, 36, 58], [0.74, 247, 104, 100], [0.95, 255, 190, 168], [1.25, 255, 244, 228]];
const lut = Array.from({ length: 512 }, (_, i) => {
  const v = Math.min(1.249, (i / 511) * 1.25);
  let k = 0;
  while (v > RAMP[k + 1][0]) k++;
  const a = RAMP[k], b = RAMP[k + 1], f = (v - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map((q) => a[q] + (b[q] - a[q]) * f);
});

export function paintCurtain(canvas: HTMLCanvasElement, w: number, h: number, power: number, folds: number, seed: number, front = 0.1): void {
  canvas.width = w;
  canvas.height = h;
  const x = canvas.getContext('2d');
  if (!x) return;
  const im = x.createImageData(w, h), d = im.data, { sin, cos, exp, sqrt } = Math, tau = Math.PI * 2;
  let r = 7;
  for (let j = 0; j < h; j++) {
    const v = j / h, sag = 0.3 + 0.7 * v, top = 0.45 + 0.55 * Math.min(1, v / 0.13);
    for (let i = 0; i < w; i++) {
      const u = i / w;
      const a = tau * (folds * u + 0.24 * sin(tau * (u * 1.3 + seed * 0.31)) + 0.13 * sin(tau * (u * 3.1 + seed * 0.7)) * sag + 0.035 * v * sin(tau * (v * 1.1 + u * 2.3 + seed)));
      const q = 2 * a + 1.1 + 0.9 * sin(v * 2 + seed), hh = cos(a) + 0.3 * cos(q), dh = -sin(a) - 0.6 * sin(q), len = sqrt(1 + 2.4 * dh * dh);
      const through = exp(-0.62 * (len - 1)) * (0.8 + 0.2 * hh), lx = u - 0.5, ly = v - 0.8;
      r = (r * 1103515245 + 12345) & 0x7fffffff;
      const weave = 0.965 + 0.07 * (r / 0x7fffffff);
      const glow = (1 / (1 + 4.6 * lx * lx + 2.1 * ly * ly)) * (0.42 + 0.58 * Math.min(1, v * 1.7));
      const L = lut[Math.max(0, Math.min(511, ((glow * through * weave * power * top) / 1.25) * 511 | 0))];
      const fr = front * (0.62 - 0.38 * dh) * (0.55 + 0.45 * hh) * weave * top * (1 - 0.35 * v), o = (j * w + i) * 4;
      d[o] = L[0] + 235 * fr;
      d[o + 1] = L[1] + 52 * fr;
      d[o + 2] = L[2] + 74 * fr;
      d[o + 3] = 255;
    }
  }
  x.putImageData(im, 0, 0);
}

const sewn = new Map<string, HTMLCanvasElement>();
/** The same curtain, painted once: it takes a tenth of a second, and hangs in many places. */
export function curtainOf(w: number, h: number, power: number, folds: number, seed: number): HTMLCanvasElement {
  const key = [w, h, power.toFixed(2), folds, seed].join(' ');
  let own = sewn.get(key);
  if (!own) {
    own = document.createElement('canvas');
    paintCurtain(own, w, h, power, folds, seed);
    if (sewn.size > 24) sewn.delete(sewn.keys().next().value!);
    sewn.set(key, own);
  }
  return own;
}

const round = (n: number, by: number) => Math.max(by, Math.round(n / by) * by);
/** How sharply a cloth is painted that is so large on the page. */
export const clothSize = (width: number, height: number, small: number): [number, number] => [round(Math.min(700, small * 2), 20), round(Math.min(500, Math.max(40, (height * small * 2) / width)), 20)];

/** The great curtain that tears: its folds, and how bright it is for the heat behind it. */
export const GREAT = { folds: 15, small: 300, wide: 1 } as const;
export function warmGreat(board: { w: number; h: number }, power: number, seed: number): void {
  const [w, h] = clothSize(board.w * GREAT.wide, board.h, GREAT.small);
  const work = () => void curtainOf(w, h, power, GREAT.folds, seed);
  if (typeof requestIdleCallback === 'function') requestIdleCallback(work, { timeout: 600 });
  else setTimeout(work, 60);
}
