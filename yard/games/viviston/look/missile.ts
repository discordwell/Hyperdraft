// The missile that hangs before her or lies in a hand of hers: one of those the Lurker has in its tube, cut short from the same picture (asked for so, 2026-12-23).
import { picture } from './art.ts';
import { LOOSE, piece } from './splinter.ts';

/** In dots of its picture: its nose, so much of its body, and its engine. */
const PARTS = [[0, 80], [80, 146], [935, 71]] as const, LONG = 297, HIGH = 101;
let art: readonly [HTMLImageElement, HTMLImageElement] | null = null, asked = false;

/** Its middle here, its nose down, so long. `burns`: how much its engine burns, 0 to 1. False: its picture is not there yet. */
export function flying(g: CanvasRenderingContext2D, long: number, burns: number, now: number): boolean {
  if (art === null) { if (!asked) { asked = true; void Promise.all([picture('missile'), picture('fire')]).then((all) => { art = all; }).catch(() => { asked = false; }); } return false; }
  const [im, fire] = art, k = long / LONG, high = 64, f = burns * (0.9 + 0.16 * Math.sin(now * 23) + 0.1 * Math.sin(now * 41));
  g.save(); g.rotate(-Math.PI / 2); g.scale(k, k); g.translate(-LONG / 2, -HIGH / 2);
  if (f > 0.03) g.drawImage(fire, LONG - high / 6, (HIGH - high) / 2, (fire.width * 0.95 * f * high) / 60, high);
  let x = 0; for (const [from, wide] of PARTS) { g.drawImage(im, from, 0, wide, im.height, x, 0, wide + /* no seam */ 0.6, im.height); x += wide; }
  g.restore(); return true;
}

let bed: HTMLImageElement | null = null, sought = false;
/** What the Glasshouse throws (asked for so, 2026-12-24): one of its planters, plants and earth in a pot of the same ivory as its spars. Its middle here, its foot where a missile has its nose, so long. A stand-in, until it is painted. False: its picture is not there yet. */
export function planter(g: CanvasRenderingContext2D, long: number): boolean {
  if (bed === null) { if (!sought) { sought = true; void picture(LOOSE).then((im) => { bed = im; }).catch(() => { sought = false; }); } return false; }
  const rim = 0.33 * long, foot = 0.21 * long, top = 0.04 * long, low = 0.46 * long, thick = 0.09 * long;
  g.save(); g.save(); g.translate(0, -0.1 * long); piece(g, bed, 'plants', 0.92 * long); g.restore();
  const clay = g.createLinearGradient(-rim, 0, rim, 0); clay.addColorStop(0, '#fbf3e4'); clay.addColorStop(0.45, '#d9ccb4'); clay.addColorStop(1, '#83765f');
  g.fillStyle = clay; g.beginPath(); g.moveTo(-rim * 0.93, top); g.lineTo(rim * 0.93, top); g.quadraticCurveTo(rim * 0.9, 0.7 * low, foot, low); g.quadraticCurveTo(0, low + 0.05 * long, -foot, low); g.quadraticCurveTo(-rim * 0.9, 0.7 * low, -rim * 0.93, top); g.fill();
  // Three spars run down it, as over every hull of theirs.
  g.strokeStyle = 'rgba(94,82,62,.55)'; g.lineWidth = 0.016 * long; for (const x of [-0.5, 0.04, 0.56]) { g.beginPath(); g.moveTo(x * rim, top + thick); g.quadraticCurveTo(x * rim, 0.7 * low, x * foot, low + 0.015 * long); g.stroke(); }
  g.fillStyle = clay; g.beginPath(); g.roundRect(-rim, top - thick / 2, 2 * rim, thick, thick / 2); g.fill(); g.strokeStyle = 'rgba(70,60,44,.6)'; g.lineWidth = 0.012 * long; g.beginPath(); g.moveTo(-0.95 * rim, top + thick / 2); g.lineTo(0.95 * rim, top + thick / 2); g.stroke();
  g.restore(); return true;
}
