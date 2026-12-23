// What stands in her open hold, each a thing of its own, the lower ones first. Behind it is the sky, and nothing is drawn there. Her walls, the level ribs and the rim are her own picture, drawn over this.
import { gold } from '../client/fight/gold.ts';
import type { Place, Room } from './bays.ts';
import type { Colour } from './hide.ts';

/** A container that stands there. `gold`: how far it has turned to gold; `lit`: how brightly it is lit. */
export type Stowed = { readonly at: Place; readonly picture: HTMLImageElement; /** its paint, #rrggbb */ readonly paint: string; readonly lit: number; readonly gold?: number; /** how much of the shade of a bay lies on it, when it is on its way */ readonly shade?: number };
/** A part that joined her, grown into its storey. */
export type Grown = { readonly at: Room; readonly picture: HTMLImageElement; readonly lit: number; /** Containers stand over it, over her back: a level rib goes across for them there. */ readonly bears: boolean; /** the hide round it, in her own colour there */ readonly hide: Hide; /** how far it has come in and how far the hide has closed round it, 0 to 1 each */ readonly in: number; readonly shut: number };
/** Hide in the light, as it is, and in the shade. */
export type Hide = readonly [string, string, string];
export const hideOf = (tone: Colour): Hide => [1.12, 0.84, 0.48].map((how) => `rgb(${tone.map((c) => Math.min(255, Math.round(255 * c * how))).join()})`) as unknown as Hide;
/** How much of the top of a box is seen from where we stand, and how much narrower it is at the back; and how far the wall to the left keeps the light from it. */
const LID = { high: 7, in: 8 }, WALL = 26;
/** How thick the level rib over an upper storey is. */
const RIB = 13;

const mixed = (paint: string, to: readonly [number, number, number], how: number): string => `rgb(${[1, 3, 5].map((i, n) => Math.round(parseInt(paint.slice(i, i + 2), 16) * (1 - how) + to[n]! * how)).join()})`;

export function box(g: CanvasRenderingContext2D, b: Stowed): void {
  const { x, y, wide: w, high: h } = b.at, shade = b.shade ?? (b.at.deck ? 0 : 1), l = x - w / 2, t = y - h / 2, r = l + w;
  // Its top, seen a little from above: the light comes from there.
  g.fillStyle = mixed(b.paint, [255, 226, 200], 0.34 - 0.14 * shade); g.beginPath(); g.moveTo(l + 1, t + 1); g.lineTo(l + LID.in, t - LID.high); g.lineTo(r - LID.in, t - LID.high); g.lineTo(r - 1, t + 1); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(20,6,16,.55)'; g.lineWidth = 1.4; g.stroke();
  g.drawImage(b.picture, l, t, w, h);
  if (b.lit > 0) { g.fillStyle = `rgba(255,236,190,${0.25 * b.lit})`; g.fillRect(l, t, w, h); }
  if (shade > 0) { g.globalAlpha = shade; const side = g.createLinearGradient(l, 0, l + WALL, 0); side.addColorStop(0, 'rgba(14,4,16,.5)'); side.addColorStop(1, 'rgba(14,4,16,.08)'); g.fillStyle = side; g.fillRect(l, t, w, h); g.globalAlpha = 1; }
  // One stands on another: a dark line between them.
  g.fillStyle = 'rgba(12,3,12,.5)'; g.fillRect(l, t + h - 2, w, 2.5);
  if (b.gold !== undefined) gold(g, { x, y, r: w / 2 - 1, high: h - 2 }, b.gold, false);
}
/** A band of her hide from wall to wall, that holds the thing in a collar: its far half behind it, its near half before it. Before the thing is in, it stands open and low; then it draws together, a little too far, and gives (asked for so, 2026-12-23). */
function grown(g: CanvasRenderingContext2D, { at: { x, y, wide, high }, picture: im, lit, bears, hide: HIDE, in: set, shut }: Grown): void {
  const l = x - wide / 2 - 8, r = x + wide / 2 + 8, foot = y + high / 2, open = 1 - shut, ring = { x, y: foot - (0.2 - 0.07 * open) * high, a: wide * (0.36 + 0.09 * open), b: high * (0.12 + 0.03 * open) }, skin = g.createLinearGradient(0, ring.y - ring.b, 0, foot + 4); HIDE.forEach((c, i) => skin.addColorStop(i / 2, c));
  const hide = (path: () => void): void => { g.beginPath(); path(); g.closePath(); g.fillStyle = skin; g.fill(); };
  hide(() => { g.moveTo(l, foot - 0.44 * high); g.quadraticCurveTo(x - 0.9 * ring.a, ring.y - ring.b, x, ring.y - ring.b); g.quadraticCurveTo(x + 0.9 * ring.a, ring.y - ring.b, r, foot - 0.44 * high); g.lineTo(r, foot + 4); g.lineTo(l, foot + 4); });
  g.fillStyle = 'rgba(40,12,28,.85)'; g.beginPath(); g.ellipse(ring.x, ring.y, ring.a, ring.b, 0, 0, 7); g.fill();
  const s = Math.min((wide * 0.96) / im.naturalWidth, (high * 0.98) / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s, t = y - high / 2 + Math.max(2, high * 0.92 - h); if (set > 0) { /* it comes in from the front, nearer and larger */ const near = 1 + 0.22 * (1 - set); g.globalAlpha = Math.min(1, 3 * set); g.drawImage(im, x - (w * near) / 2, t + h - h * near - 0.1 * high * (1 - set), w * near, h * near); g.globalAlpha = 1; }
  // The near lip of the collar lies over its foot.
  const lip = g.createLinearGradient(0, ring.y, 0, ring.y + 2.2 * ring.b); lip.addColorStop(0, HIDE[0]); lip.addColorStop(1, HIDE[1]);
  g.beginPath(); g.ellipse(ring.x, ring.y, ring.a, ring.b, 0, 0, Math.PI); g.quadraticCurveTo(x - ring.a, foot + 4, x, foot + 4); g.quadraticCurveTo(x + ring.a, foot + 4, x + ring.a, ring.y); g.closePath(); g.fillStyle = lip; g.fill();
  g.strokeStyle = 'rgba(255,220,206,.7)'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(ring.x, ring.y + 1.5, ring.a - 1, ring.b, 0, 0.1, Math.PI - 0.1); g.stroke();
  if (bears) { const top = y - high / 2, rib = g.createLinearGradient(0, top, 0, top + RIB); HIDE.forEach((c, i) => rib.addColorStop(i / 2, c)); g.fillStyle = rib; g.beginPath(); g.moveTo(l, top); g.lineTo(r, top); g.lineTo(r, top + RIB * 2.2); g.quadraticCurveTo(r - 10, top + RIB, r - 34, top + RIB); g.lineTo(l + 34, top + RIB); g.quadraticCurveTo(l + 10, top + RIB, l, top + RIB * 2.2); g.closePath(); g.fill(); }
  if (lit > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const c = g.createRadialGradient(x, y, 4, x, y, high * 0.7); c.addColorStop(0, `rgba(255,206,130,${0.35 * lit})`); c.addColorStop(1, 'rgba(255,206,130,0)'); g.fillStyle = c; g.fillRect(l, y - high / 2, r - l, high); g.restore(); }
}
export function stow(g: CanvasRenderingContext2D, containers: readonly Stowed[], parts: readonly Grown[]): void {
  for (const p of parts) grown(g, p);
  for (const b of [...containers].sort((p, q) => q.at.y - p.at.y)) box(g, b);
}
