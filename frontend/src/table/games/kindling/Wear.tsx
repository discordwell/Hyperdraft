/** What a creature has lost can be read from its paper: it is scorched from the feet up, the higher the more it has lost, as whoever falls burns up from there. Never over its
 * face. And where a blow goes in, its paper cracks and glows for a moment (`Fx.tsx`). */
import type { CSSProperties } from 'react';
import { measure } from './figures';
import { jitter } from './Throw';

/** So high it is scorched, as a share of its height, when so much of its health is left. */
export function scorchedTo(form: string, left: number, most: number): number {
  if (left >= most) return 0;
  const [, fy, fr] = measure(form).face ?? [0.5, 0.25, 0.1], free = Math.max(0.2, Math.min(0.46, 1 - fy - fr * 1.35));
  return 0.05 + (free - 0.05) * Math.min(1, 1 - left / most) ** 0.85;
}

export function Scorch({ id, form, left, most, fresh }: { id: string; form: string; left: number; most: number; fresh: boolean }) {
  const up = scorchedTo(form, left, most);
  return <span className="kin-scorch" data-fresh={fresh ? '' : undefined} style={{ '--up': `${(up * 100).toFixed(1)}%`, '--at': `${(jitter(id.charCodeAt(id.length - 1), 5) * 900).toFixed(0)}px`, opacity: up ? undefined : 0 } as CSSProperties} />;
}

/** Of a figure as high as 100: where a blow goes in. */
export interface Spot { x: number; y: number }
const known = new Map<string, readonly Spot[]>();
/** The places on a form's own picture where a blow can go in: on its paper, off its face, and on the side it is struck from. `side`: 1 where its enemy is to the right of that. */
export function spotsOf(form: string, side: 1 | -1): readonly Spot[] {
  const key = `${form} ${side}`, had = known.get(key);
  if (had) return had;
  const { r, edge = [[0, 100]], face } = measure(form), [fx, fy, fr] = face ?? [0.5, 0.2, 0.1], hit = { x: (0.5 + 0.13 * side) * 100 * r, y: 50 };
  const all = edge.flatMap((row, i) => {
    const y = ((i + 0.5) / edge.length) * 100;
    return y < 24 || y > 74 ? [] : Array.from({ length: row.length / 2 }, (_, k) => [row[2 * k], row[2 * k + 1]]).filter(([a, b]) => (b - a) * r > 16).flatMap(([a, b]) => [0.25, 0.5, 0.75].map((at) => ({ x: (a + (b - a) * at) * r, y })));
  }).filter(({ x, y }) => Math.hypot(x - fx * 100 * r, y - fy * 100) > fr * 100 * 1.25 + 7).sort((a, b) => Math.hypot(a.x - hit.x, a.y - hit.y) - Math.hypot(b.x - hit.x, b.y - hit.y));
  const out: Spot[] = [];
  for (const s of all) if (out.length < 4 && out.every((o) => Math.hypot(o.x - s.x, o.y - s.y) > 11)) out.push(s);
  if (!out.length) out.push(hit);
  known.set(key, out);
  return out;
}

/** Cracks that run out from where it was struck, and fork. */
export function star(long: number, k: number): string {
  let d = '';
  const runs = (x: number, y: number, turn: number, reach: number, seed: number, forks: boolean) => {
    d += `M${x.toFixed(2)} ${y.toFixed(2)}`;
    for (let i = 0; i < 4; i++) {
      const a = turn + jitter(i, seed) * 1.3, step = (reach / 4) * (0.7 + (jitter(i, seed + 3) + 0.5) * 0.7);
      x += Math.cos(a) * step;
      y += Math.sin(a) * step;
      d += `L${x.toFixed(2)} ${y.toFixed(2)}`;
      if (forks && i === 1) { const at = d; d = ''; runs(x, y, turn + (jitter(i, seed + 7) > 0 ? 0.85 : -0.85), reach * 0.45, seed + 11, false); d = `${at}${d}M${x.toFixed(2)} ${y.toFixed(2)}`; }
    }
  };
  for (let b = 0, n = 5 + (k % 2); b < n; b++) runs(0, 0, ((b + jitter(b, k) * 0.7) / n) * Math.PI * 2, long * (0.6 + (jitter(b, k + 2) + 0.5) * 0.8), k * 9 + b * 5, true);
  return d;
}
