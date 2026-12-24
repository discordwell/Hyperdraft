// Stone of the Court, and how it breaks: Appeal's wall (niches.ts) and Absolute's (gates.ts) are painted whole and painted broken, and
// come apart along lines that are reckoned here. With other lines the broken pictures no longer fit.

export type P = readonly [number, number];
export const share = (x: number): number => Math.max(0, Math.min(1, x)), ease = (x: number): number => { const k = share(x); return k * k * (3 - 2 * k); };
/** Half as wide as the gap between two pieces, and so far from its middle the raw stone reaches. */
const TORN = { gap: 5, raw: 24 } as const;
export const path = (s: CanvasRenderingContext2D, line: readonly P[]): void => line.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
/** Always the same for the same place. */
export const chance = (x: number, y: number): number => { const v = Math.sin(Math.round(x) * 12.9898 + Math.round(y) * 78.233) * 43758.5453; return v - Math.floor(v); };
/** From one to the other as stone breaks: the same line from both sides of it. */
export function jagged(a: P, b: P): P[] {
  if (a[0] > b[0] || (a[0] === b[0] && a[1] > b[1])) return jagged(b, a).reverse();
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.max(1, Math.round(long / 24)), [x, y] = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long];
  return Array.from({ length: n + 1 }, (_, i): P => { const px = a[0] + ((b[0] - a[0]) * i) / n, py = a[1] + ((b[1] - a[1]) * i) / n, off = i === 0 || i === n ? 0 : 15 * (chance(px, py) - 0.5) + (i % 2 === 0 ? 4 : -4); return [px + x * off, py + y * off]; });
}
export type Slab = { readonly line: readonly P[]; readonly mid: P };
/** Stone from there to there, `high` from 0 down, in as many slabs as there are `seeds`, each round its own; two side by side have one edge. */
export function slabs([from, to]: P, high: number, seeds: readonly P[]): Slab[] {
  const at = seeds.map(([x, y]): P => [from + (to - from) * x, high * y]);
  return at.map((a): Slab => {
    let line: P[] = [[from - 20, -20], [to + 20, -20], [to + 20, high + 20], [from - 20, high + 20]];
    for (const b of at) if (b !== a) {
      const side = ([x, y]: P): number => (x - (a[0] + b[0]) / 2) * (b[0] - a[0]) + (y - (a[1] + b[1]) / 2) * (b[1] - a[1]);
      line = line.flatMap((p, i) => { const q = line[(i + 1) % line.length]!, s = side(p), t = side(q), u = s / (s - t); return [...(s <= 0 ? [p] : []), ...(s * t < 0 ? [[p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u] as P] : [])]; });
    }
    return { line: line.flatMap((p, i) => jagged(p, line[(i + 1) % line.length]!).slice(0, -1)), mid: a };
  });
}
/** Seconds since it was pushed, and how far it is by then: it sets out from rest and nothing slows it down. */
export const drifts = (t: number, slow: number): number => Math.max(0, t) - slow * (1 - Math.exp(-Math.max(0, t) / slow));
/** So far along this line the stone under it is broken: `paints` lays the broken picture over the whole one, and only what is raw of it is taken. */
export function tears(s: CanvasRenderingContext2D, line: readonly P[], far: number, paints: () => void): void {
  const run = line.slice(0, Math.ceil(line.length * far)); if (run.length < 2) return;
  s.save(); s.beginPath(); run.forEach(([x, y], i) => { const [a, b] = run[Math.max(0, i - 1)]!; for (const [u, v] of [[(x + a) / 2, (y + b) / 2], [x, y]] as const) { s.moveTo(u + TORN.raw, v); s.arc(u, v, TORN.raw, 0, 2 * Math.PI); } }); s.clip(); paints(); s.restore();
  s.save(); s.globalAlpha = 1; s.globalCompositeOperation = "destination-out"; s.lineWidth = 2 * TORN.gap; s.lineJoin = "round"; s.beginPath(); path(s, run); s.stroke(); s.restore();
}
