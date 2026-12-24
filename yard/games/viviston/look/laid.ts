// A painted strip laid along a line: her hide along an arm, whatever way that goes. Each dot of the picture is told from where it is beside the line, so that no bend has a seam, a gap or a tooth.
import type { Spot } from '../client/fight/arms-types.ts';

/** The strip stands upright, its foot below, `fine` of its own dots to one of the line's. */
export type Strip = { readonly dots: Uint8ClampedArray; readonly w: number; readonly h: number; readonly fine: number };
/** A place of the line: where, which way the line goes there (0 up, clockwise, in radians), how far along the strip that is, and how many times as broad it is there. */
export type Along = Spot & { readonly way: number; readonly s: number; readonly broad?: number };
export type Laid = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly dots: Uint8ClampedArray<ArrayBuffer> };

let scratch = new Float32Array(0);
/** The strip along that line, `fine` dots of the picture to one of the line's; `x` and `y` is its left upper corner on the line's page. */
export function laid({ dots: from, w, h, fine: own }: Strip, line: readonly Along[], fine: number, /** its left is its right */ turned = false, /** how bright it is, 1 as it is painted, and how much of its colour is gone */ [light, grey]: readonly [number, number] = [1, 0]): Laid {
  const half = w / own / 2, reach = Math.max(...line.map((p) => p.broad ?? 1)) * half, xs = line.map((p) => p.x), ys = line.map((p) => p.y), x0 = Math.floor(Math.min(...xs) - reach), y0 = Math.floor(Math.min(...ys) - reach);
  const W = Math.ceil((Math.max(...xs) + reach - x0) * fine), H = Math.ceil((Math.max(...ys) + reach - y0) * fine), dots = new Uint8ClampedArray(W * H * 4); if (scratch.length < W * H) scratch = new Float32Array(W * H); const near = scratch.fill(half, 0, W * H);
  for (let k = 0; k + 1 < line.length; k++) {
    const a = line[k]!, b = line[k + 1]!, ax = Math.sin(a.way), ay = -Math.cos(a.way), bx = Math.sin(b.way), by = -Math.cos(b.way), ra = half * (a.broad ?? 1), rb = half * (b.broad ?? 1);
    /* its four corners: across the line is a quarter turn on from along it */ const cx = [a.x + ay * ra, a.x - ay * ra, b.x + by * rb, b.x - by * rb], cy = [a.y - ax * ra, a.y + ax * ra, b.y - bx * rb, b.y + bx * rb];
    const l = Math.max(0, Math.floor((Math.min(...cx) - x0) * fine)), r = Math.min(W - 1, Math.ceil((Math.max(...cx) - x0) * fine)), t = Math.max(0, Math.floor((Math.min(...cy) - y0) * fine)), d = Math.min(H - 1, Math.ceil((Math.max(...cy) - y0) * fine));
    for (let py = t; py <= d; py++) for (let px = l; px <= r; px++) {
      const x = (px + 0.5) / fine + x0, y = (py + 0.5) / fine + y0, past = (x - a.x) * ax + (y - a.y) * ay, to = (b.x - x) * bx + (b.y - y) * by; if (past < 0 || to <= 0) continue;
      const u = past / (past + to), way = a.way + (b.way - a.way) * u, side = ((x - a.x - (b.x - a.x) * u) * Math.cos(way) + (y - a.y - (b.y - a.y) * u) * Math.sin(way)) / ((a.broad ?? 1) + ((b.broad ?? 1) - (a.broad ?? 1)) * u), n = py * W + px;
      if (Math.abs(side) >= near[n]!) continue; near[n] = Math.abs(side);
      const sx = Math.max(0, Math.min(w - 1.001, ((turned ? -side : side) + half) * own - 0.5)), sy = Math.max(0, Math.min(h - 1.001, h - 1 - (a.s + (b.s - a.s) * u) * own)), i = Math.floor(sx), j = Math.floor(sy), fx = sx - i, fy = sy - j, q = (j * w + i) * 4, p = q + w * 4;
      const o = n * 4; for (let c = 0; c < 4; c++) dots[o + c] = (from[q + c]! * (1 - fx) + from[q + 4 + c]! * fx) * (1 - fy) + (from[p + c]! * (1 - fx) + from[p + 4 + c]! * fx) * fy;
      if (light !== 1 || grey > 0) { const all = grey * (0.3 * dots[o]! + 0.59 * dots[o + 1]! + 0.11 * dots[o + 2]!); for (let c = 0; c < 3; c++) dots[o + c] = (dots[o + c]! * (1 - grey) + all) * light; }
    }
  }
  return { x: x0, y: y0, w: W, h: H, dots };
}
