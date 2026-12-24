// Many small ships that lie plate to plate, so that at the first look they are one great one (The Muster; asked for so, 2026-12-24). They are all dark and have one edge of light around
// all of them, and between them there is no gap. As its seams open that goes, and each has its own edge again. Stands in until there is a picture of all twelve as one.
import type { Spot } from '../client/fight/arms-types.ts';

/** The line around all of these points, one after the other. */
function around(points: readonly Spot[]): readonly Spot[] {
  const all = points.toSorted((a, b) => a.x - b.x || a.y - b.y), half = (row: readonly Spot[]): Spot[] => {
    const out: Spot[] = [];
    for (const p of row) { for (let a = out.at(-2), b = out.at(-1); a !== undefined && b !== undefined && (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) <= 0; a = out.at(-2), b = out.at(-1)) out.pop(); out.push(p); }
    return out.slice(0, -1);
  };
  return [...half(all), ...half(all.toReversed())];
}
/** What is between them, `plate` how closed it is, 0 to 1. Drawn before the ships. */
export function paintMassed(g: CanvasRenderingContext2D, d: number, corners: readonly Spot[], plate: number): void {
  if (corners.length < 3 || plate < 0.02) return; const line = around(corners), ys = line.map((p) => p.y), top = Math.min(...ys), low = Math.max(...ys), fill = g.createLinearGradient(0, top, 0, low);
  for (const [at, c] of [[0, '#322b36'], [0.35, '#1f1a23'], [1, '#110c14']] as const) fill.addColorStop(at, c);
  g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = plate; g.lineJoin = 'round'; g.beginPath(); for (const p of line) g.lineTo(p.x, p.y); g.closePath();
  g.shadowColor = 'rgba(216,182,232,.95)'; g.shadowBlur = 3 * d; g.strokeStyle = g.fillStyle = fill; g.lineWidth = 7; g.stroke(); g.shadowBlur = 0; g.fill(); g.restore();
}
