// Many small ships that lie plate to plate, so that at the first look they are one great one (The Muster; asked for so, 2026-12-24). What is open between them is as dark as they are.
// It has no outline of its own and no edge of light: a thin pale line ran round all twelve, straight from tip to tip (asked for so, 2026-12-24). As its seams open it goes. Stands in until
// there is a picture of all twelve as one.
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
const DARK = '#17111c';
/** What is between them, `plate` how closed it is, 0 to 1; `ships`: the corners of each within its hull, one rank of `abreast` after the other. Drawn before the ships, which cover all of its edges but those between two of them. */
export function paintMassed(g: CanvasRenderingContext2D, d: number, ships: readonly (readonly Spot[])[], abreast: number, plate: number): void {
  if (ships.length < 2 || plate < 0.02) return;
  g.save(); g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = plate; g.beginPath();
  // From each to the next beside it and to the one behind it.
  ships.forEach((own, i) => { for (const next of [i % abreast === abreast - 1 ? undefined : ships[i + 1], ships[i + abreast]]) if (next !== undefined) { around([...own, ...next]).forEach((p, j) => { if (j === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y); }); g.closePath(); } });
  g.fillStyle = g.shadowColor = DARK; g.shadowBlur = 12 * d; g.fill(); g.restore();
}
