// One ship of the Melk as a painter would lay it down, in the dots of its own picture: whole, with its bow open, bent over a hand, or what is left of it. Where it is, how large and how it leans is for whoever asks.
import type { Ship } from './ships.ts';

type G = CanvasRenderingContext2D;
export type Art = (name: string) => HTMLImageElement;
/** `open`: how far its bow stands open, 0 to 1. `buckled`: how far bow and stern hang down on both sides of a hand, in radians. `burst`: how plainly its plates have burst there, 0 to 1. */
export type Stands = { readonly open: number; readonly buckled: number; readonly burst: number };

/** How far each half of a bow opens, in radians. */
const WIDE = 0.17;
/** The torn plates were painted for a corvette's hull: so thick it is, and there their middle is in their picture. */
const TORN = { thick: 110, x: 655, y: 112, wide: 0.72, high: 0.86 } as const;

function whole(g: G, art: Art, { made }: Ship, open: number): void {
  const part = (name: string): void => g.drawImage(art(name), 0, 0);
  if (made.t === 'whole') { part(made.strikes !== null && open > 0.5 ? made.strikes : made.rest); return; }
  const [x, y] = made.hinge;
  // Dark between the jaws, and both of them open.
  if (open > 0.02) { const far = x - 60, c = Math.cos(WIDE * open), z = Math.sin(WIDE * open); g.fillStyle = '#17070f'; g.beginPath(); g.moveTo(x, y - 26); g.lineTo(x - far * 0.55 * c, y - far * 0.55 * z); g.lineTo(x - far * 0.30, y); g.lineTo(x - far * 0.55 * c, y + far * 0.55 * z); g.lineTo(x, y + 26); g.closePath(); g.fill(); }
  part(made.body); for (const [name, way] of [[made.beak, 1], [made.jaw, -1]] as const) { g.save(); g.translate(x, y); g.rotate(way * WIDE * open); g.translate(-x, -y); part(name); g.restore(); }
}

export function paintShip(g: G, art: Art, s: Ship, { open, buckled, burst }: Stands): void {
  const [x, y] = s.mid, under = y + 0.55 * s.thick, was = g.globalAlpha;
  // It breaks its back: bow and stern hang down on both sides of the hand.
  if (buckled < 0.01) whole(g, art, s, open); else for (const side of [-1, 1]) { g.save(); g.translate(x, under); g.rotate(side * buckled); g.translate(-x, -under); g.beginPath(); g.rect(side < 0 ? -s.w : x - 1, -s.w, side < 0 ? s.w + x + 2 : 2 * s.w, 3 * s.w); g.clip(); whole(g, art, s, open); g.restore(); }
  if (burst > 0.02) { const k = s.thick / TORN.thick; g.save(); g.globalAlpha = was * Math.min(1, burst); g.translate(x, y); g.scale(TORN.wide * Math.min(1.2, k), TORN.high * k); g.drawImage(art('burst'), -TORN.x, -TORN.y); g.restore(); }
}

/** What is left of it, its middle at 0,0 and `long` from end to end. */
export function paintWreck(g: G, art: Art, s: Ship, long: number): void {
  g.save();
  if (s.broken !== null) { const im = art(s.broken), k = long / im.width; g.scale(k, k); g.drawImage(im, -im.width / 2, -im.height / 2); } else { const k = long / s.w; g.scale(k, k); g.translate(-s.mid[0], -s.mid[1]); paintShip(g, art, s, { open: 0, buckled: 0.17, burst: 1 }); }
  g.restore();
}
