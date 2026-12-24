/** Lightning Vortex and Raigeki Break: out of the dark over the court into every monster it takes, one close after the other. */
import { useMemo, type CSSProperties } from 'react';

/** How long after the one before it each comes down, ms, as `bolts` is heard. */
export const BOLTS_APART = 85;

type Point = [x: number, y: number];

/** From one point to another in straight breaks, no two alike. */
function zigzag([x0, y0]: Point, [x1, y1]: Point, parts: number, wild: number): Point[] {
  return Array.from({ length: parts + 1 }, (_, i) => {
    const t = i / parts, off = i === 0 || i === parts ? 0 : (i % 2 ? 1 : -1) * wild * (0.45 + Math.random() * 0.75);
    return [x0 + (x1 - x0) * t + off, y0 + (y1 - y0) * (t + (i === 0 || i === parts ? 0 : (Math.random() - 0.5) * 0.5 / parts))];
  });
}

/** A blade along those points: `wide` at its root, a point at its end. */
function blade(points: Point[], wide: number): string {
  const n = points.length - 1, at = (i: number, way: number) => {
    const [x, y] = points[i], w = i === n ? 0 : wide * (1 - 0.62 * (i / n));
    return `${(x + way * w).toFixed(1)} ${(y - way * w * 0.35).toFixed(1)}`;
  };
  return `M${points.map((_, i) => at(i, -1)).join('L')}L${points.map((_, i) => at(n - i, 1)).join('L')}Z`;
}

const BURST = Array.from({ length: 13 }, (_, i) => {
  const a = ((i + ((i * 7) % 5) * 0.14) / 13) * Math.PI * 2, r = 58 + ((i * 11) % 7) * 12, at = (b: number, d: number) => `${(Math.cos(b) * d).toFixed(1)} ${(Math.sin(b) * d * 0.72).toFixed(1)}`;
  return `M${at(a - 0.17, 18)}L${at(a, r)}L${at(a + 0.17, 18)}Z`;
}).join('');

/** `s`: the measure of the court; all in px from its corner. */
export function Bolts({ spots, s }: { spots: readonly { x: number; y: number }[]; s: number }) {
  const all = useMemo(() => spots.map(({ x, y }) => {
    const from: Point = [x + (Math.random() - 0.5) * 300 * s, -40], main = zigzag(from, [x, y], 6, 44 * s);
    const twigs = [2, 3, 4].map((i, k): Point[] => zigzag(main[i], [main[i][0] + (k % 2 ? -1 : 1) * (90 + Math.random() * 80) * s, main[i][1] + (60 + Math.random() * 70) * s], 3, 16 * s));
    const cut = (k: number) => [blade(main, 15 * s * k), ...twigs.map((t) => blade(t, 6 * s * k))].join('');
    return { x, y, far: cut(3.4), glow: cut(1.75), core: cut(0.8) };
  }), []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <svg className="yg-bolts">
      <defs><radialGradient id="yg-struck"><stop offset="0" stopColor="#fffdf2" /><stop offset=".34" stopColor="#ffe27a" stopOpacity=".95" /><stop offset=".68" stopColor="#a98bff" stopOpacity=".45" /><stop offset="1" stopColor="#7d5cff" stopOpacity="0" /></radialGradient></defs>
      {all.map((b, i) => (
        <g key={i} style={{ '--at': `${i * BOLTS_APART}ms` } as CSSProperties}>
          <g className="yg-bolt"><path d={b.far} fill="#9a7bff" fillOpacity=".34" /><path d={b.glow} fill="#ffc93d" /><path d={b.core} fill="#fffdf2" /></g>
          <g transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) scale(${(1.5 * s).toFixed(3)})`}><g className="yg-bolt-hits"><circle r="118" fill="url(#yg-struck)" /><path d={BURST} fill="#fffdf2" /></g></g>
        </g>
      ))}
    </svg>
  );
}
