// The mirrors of Viviston in ink: a lit one is yellow, one that is out stays bare as it is painted, one that is theirs is inked in. Nothing glows:
// what goes out is struck through in red, what comes on fills with colour.
import { INKS } from '../../client/ink/inks.ts';
import type { Light, Spot } from './draw.ts';

type G = CanvasRenderingContext2D;
export const LIT = '#f0bd3e';
const oval = (c: G, { x, y }: Spot, rx: number, ry: number): void => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); };
/** `px`: pixels for each unit of the city; none is ever smaller than can be counted. */
const size = (at: Light, px: number): readonly [rx: number, ry: number] => [Math.max(at.rx, 2.3 / px), Math.max(at.ry, 1.7 / px)];
const line = (px: number): number => Math.max(2.6, 0.7 / px);
export function inkLamp(c: G, at: Light, px: number, strong: number): void {
  const [rx, ry] = size(at, px), full = Math.min(1, strong); c.save(); c.globalCompositeOperation = 'source-over';
  oval(c, at, rx, ry); c.fillStyle = INKS.paper; c.fill(); c.save(); c.clip(); c.fillStyle = LIT; c.fillRect(at.x - rx, at.y + ry - 2 * ry * full, 2 * rx, 2 * ry * full); c.restore();
  c.strokeStyle = INKS.black; c.lineWidth = line(px); c.stroke(); c.restore();
}
export function inkUnlit(c: G, at: Light, px: number): void { const [rx, ry] = size(at, px); oval(c, at, rx, ry); c.fillStyle = '#d9cdb6'; c.fill(); c.strokeStyle = '#6d6472'; c.lineWidth = line(px); c.stroke(); }
export function inkBlack(c: G, at: Light, px: number, whole: boolean): void { const [rx, ry] = size(at, px); c.save(); c.globalAlpha = 1; oval(c, at, rx, ry); if (whole) { c.fillStyle = INKS.black; c.fill(); } c.strokeStyle = whole ? INKS.black : INKS.red; c.lineWidth = (whole ? 1 : 1.8) * line(px); c.stroke(); c.restore(); }
/** It is struck: two red strokes across it, for as long as there is something `left` of the blow. */
export function inkHit(c: G, at: Light, px: number, left: number): void { const [rx, ry] = size(at, px), far = 1.5 * Math.max(rx, ry); c.save(); c.globalAlpha = Math.min(1, 2 * left); c.lineCap = 'round'; for (const [wide, ink] of [[3.4 * line(px), INKS.paper], [1.7 * line(px), INKS.red]] as const) { c.strokeStyle = ink; c.lineWidth = wide; c.beginPath(); c.moveTo(at.x - far, at.y - 0.8 * far); c.lineTo(at.x + far, at.y + 0.8 * far); c.moveTo(at.x + far, at.y - 0.8 * far); c.lineTo(at.x - far, at.y + 0.8 * far); c.stroke(); } c.restore(); }
/** A light on its way to its mirror, and a few dots behind it. */
export function inkFlies(c: G, all: readonly Spot[], px: number): void { all.forEach((p, i) => { const r = Math.max(9, 3.4 / px) * (i === 0 ? 1 : 0.42); oval(c, p, r, r); c.fillStyle = LIT; c.fill(); c.strokeStyle = INKS.black; c.lineWidth = line(px); c.stroke(); }); }
