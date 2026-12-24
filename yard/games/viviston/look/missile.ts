// The missile that hangs before her or lies in a hand of hers: one of those the Lurker has in its tube, cut short from the same picture (asked for so, 2026-12-23).
import { picture } from './art.ts';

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

let shell: HTMLImageElement | null = null, sought = false;
/**
 * What the Glasshouse throws (asked for so, 2026-12-24): a piece of its floor with what grows there, a smooth half shell of its ivory, a little longer than deep, seamless, with no rim and no grooves,
 * and the root ball and its earth stand out of it. Its open side is turned to the hand that throws it back. Its middle here, its foot where a missile has its nose, so long. A stand-in, until it is painted. False: its picture is not there yet.
 */
export function planter(g: CanvasRenderingContext2D, long: number): boolean {
  if (shell === null) { if (!sought) { sought = true; void picture('planter').then((im) => { shell = im; }).catch(() => { sought = false; }); } return false; }
  const high = 1.02 * long, wide = (high * shell.width) / shell.height; g.drawImage(shell, -wide / 2, -0.55 * high, wide, high); return true;
}
