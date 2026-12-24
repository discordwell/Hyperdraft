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
/** What is between them, `plate` how closed it is, 0 to 1; `ships`: the corners of each, one rank of `abreast` after the other. Drawn before the ships. */
export function paintMassed(g: CanvasRenderingContext2D, d: number, ships: readonly (readonly Spot[])[], abreast: number, plate: number): void {
  if (ships.length < 2 || plate < 0.02) return; const ys = ships.flat().map((p) => p.y), fill = g.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
  for (const [at, c] of [[0, '#2a2330'], [0.4, '#1b161f'], [1, '#0f0b12']] as const) fill.addColorStop(at, c);
  g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = plate; g.beginPath();
  // From each to the next beside it and to the one behind it: so the outline keeps the notches between their bows.
  ships.forEach((own, i) => { for (const next of [i % abreast === abreast - 1 ? undefined : ships[i + 1], ships[i + abreast]]) if (next !== undefined) { around([...own, ...next]).forEach((p, j) => { if (j === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y); }); g.closePath(); } });
  g.fillStyle = fill; g.shadowColor = 'rgba(216,182,232,.95)'; g.shadowBlur = 3 * d; g.fill(); g.restore();
}
