// What the two ships that burn her have on her for as long as they are there, caught or not: the Oxpecker a line from its drill that drinks, the Eider a few of its loose blades, that rub.
// It is seen on her side, and that it ends with the ship (asked for so, 2026-12-23). Places are in CSS pixels of the canvas, `z` how large a point is.
import type { Painting } from './softly.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { clamp, herBack } from './art.ts';
import { inked } from './dress.ts';

type G = CanvasRenderingContext2D;
/** The place on her back that is nearest to being under this one, and not on her tail or her brow; null: she is not there. */
function under(x: number, inward: number): Spot | null {
  const STEP = 8; let at: number | null = null; for (let far = 0; far < 2400 && at === null; far += STEP) at = herBack.at(x - far) !== null ? x - far : herBack.at(x + far) !== null ? x + far : null;
  if (at === null) return null; for (const way of [-1, 1]) for (let n = 0; n < inward && herBack.at(at - way * inward) === null; n += STEP) at += way * STEP;
  const y = herBack.at(at); return y === null ? null : { x: at, y };
}
/** `from`: the mouth of its drill, and where that points; `out`: how far the line is out, 0 to 1. */
export function drinks(g: G, from: Spot, way: number, out: number, z: number, now: number, calm: boolean): void {
  const foot = under(from.x, 150 * z); if (foot === null || out < 0.02) return; const t = calm ? 0 : now, sway = 7 * z * Math.sin(t * 0.8), end = { x: from.x + (foot.x - from.x) * out, y: from.y + (foot.y + 3 * z - from.y) * out }, far = Math.hypot(end.x - from.x, end.y - from.y); if (far < 12 * z) return;
  const on = clamp((out - 0.92) / 0.08), beats = calm ? 0.6 : 0.6 + 0.4 * Math.sin(t * 3.4), was = g.globalAlpha;
  // Where it stands in her she is sore.
  if (on > 0 && inked) { g.globalAlpha = was * on * (0.45 + 0.2 * beats); g.fillStyle = '#b3432f'; g.beginPath(); g.ellipse(foot.x, foot.y + 4 * z, 21 * z, 6 * z, 0, 0, 7); g.fill(); g.globalAlpha = was; }
  else if (on > 0) { g.save(); g.translate(foot.x, foot.y + 5 * z); g.scale(1, 0.42); const sore = g.createRadialGradient(0, 0, 0, 0, 0, 30 * z); sore.addColorStop(0, 'rgba(255,72,52,.85)'); sore.addColorStop(0.4, 'rgba(214,34,34,.42)'); sore.addColorStop(1, 'rgba(160,16,30,0)'); g.fillStyle = sore; g.globalAlpha = was * on * (0.6 + 0.4 * beats); g.beginPath(); g.arc(0, 0, 30 * z, 0, 7); g.fill(); g.restore(); }
  const line = new Path2D(); line.moveTo(from.x, from.y); line.bezierCurveTo(from.x + 0.36 * far * Math.cos(way), from.y + 0.36 * far * Math.sin(way), end.x + sway, end.y - 0.5 * far, end.x, end.y); g.lineCap = 'butt';
  for (const [wide, tone] of [[6.4, 'rgba(12,6,12,.8)'], [4.6, '#8d868c'], [3.1, '#4a0a10']] as const) { g.lineWidth = wide * z; g.strokeStyle = tone; g.stroke(line); }
  // What it drinks runs up through it, in gulps.
  g.lineWidth = 2.6 * z; g.strokeStyle = '#d8281f'; g.globalAlpha = was * (0.35 + 0.65 * on); g.setLineDash([17 * z, 13 * z]); g.lineDashOffset = t * 46 * z; g.stroke(line); g.setLineDash([]); g.globalAlpha = was;
  g.lineWidth = 0.8 * z; g.strokeStyle = 'rgba(255,236,226,.4)'; g.save(); g.translate(-1.1 * z, -0.7 * z); g.stroke(line); g.restore();
  // Its foot: a cup of steel pressed on her hide.
  g.save(); g.translate(end.x, end.y); for (const [x, y, w, h, tone] of [[-8, -3, 16, 5, '#2b272c'], [-7, -3.4, 14, 3.4, '#a9a4a8'], [-7, -3.4, 5, 1.6, '#e4dfdf'], [-3.4, -8.5, 6.8, 6, '#77717a'], [-3.4, -8.5, 2.2, 6, '#c3bdc2']] as const) { g.fillStyle = tone; g.fillRect(x * z, y * z, w * z, h * z); } g.restore();
}

/** How many of its blades lie on her, how far one is from the next, and how long each is. */
const BLADES = 5, APART = 92, LONG = 96;
/** `from`: the ship they came off; `on`: how far they have come, 0 to 1; the light between it and her is where they touch. */
export function rubs(g: G, blade: Painting, from: Spot, on: number, z: number, now: number, calm: boolean): void {
  if (on < 0.02) return; const was = g.globalAlpha, k = ((inked ? 0.8 : 1) * LONG * z) / blade.width, mid = under(from.x, (0.5 * BLADES * APART + 40) * z); if (mid === null) return;
  for (let i = 0; i < BLADES; i++) {
    const t = calm ? i : now * 0.9 + i * 1.9, x = mid.x + (i - (BLADES - 1) / 2) * APART * z + 15 * z * Math.sin(t), y = herBack.at(x), a = herBack.at(x - 20 * z), b = herBack.at(x + 20 * z); if (y === null || a === null || b === null) continue;
    const own = clamp(on * 1.6 - i * 0.12), come = own * own * (3 - 2 * own), slope = /* her roofs are folded back there in ink, and it lies over them */ inked ? clamp(Math.atan2(b - a, 40 * z), -0.22, 0.22) : Math.atan2(b - a, 40 * z), /* it presses as it goes one way and is lighter as it goes back */ press = calm ? 0.7 : 0.5 + 0.5 * Math.cos(t), at = { x: from.x + (x - from.x) * come, y: from.y + (y + (1 - 3 * (1 - press)) * z - from.y) * come };
    if (come > 0.96 && !inked) { g.save(); g.translate(x, y + 3 * z); g.rotate(slope); g.scale(1, 0.2); const lit = g.createRadialGradient(0, 0, 0, 0, 0, 40 * z); lit.addColorStop(0, 'rgba(206,240,110,.95)'); lit.addColorStop(0.35, 'rgba(150,214,60,.5)'); lit.addColorStop(1, 'rgba(110,190,40,0)'); g.fillStyle = lit; g.globalAlpha = was * (0.25 + 0.6 * press); g.beginPath(); g.arc(0, 0, 40 * z, 0, 7); g.fill(); g.restore(); }
    g.save(); g.globalAlpha = was * clamp(own * 4); g.translate(at.x, at.y); g.rotate(slope + 0.21 + 0.05 * (1 - press) + (1 - come) * (2.2 - i * 0.7)); g.scale(k, k); g.drawImage(blade, -blade.width / 2, -blade.height * 0.62); g.restore();
  }
  g.globalAlpha = was;
}
