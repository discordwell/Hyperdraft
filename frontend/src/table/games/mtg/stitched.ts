/** Words worked in wool, as the figures are: rows of stitches in steps of one dye, a dark thread round each letter, and the light
 *  cloth they are sewn on with a running stitch along its edge. Those of a loss have begun to come out at the foot. */
import { INK, dice, mix } from './cloth/dye';
import { ribs } from './cloth/weave';

export interface Sewn {
  text: string;
  /** The most there is room for, in units. */
  w: number;
  h: number;
  /** Pixels in a unit. */
  k: number;
  /** From the shade to the light. */
  wool: readonly string[];
  cloth: string;
  loose: boolean;
}

const EM = 100, FONT = (em: number) => `800 ${em}px Grenze, Palatino, serif`;
/** Round the letters, and below them for the threads that hang, in units. */
const ROUND = 16, HANGS = 46;

function sew({ text, w, h, k, wool, cloth, loose }: Sewn): HTMLCanvasElement | null {
  const page = document.createElement('canvas'), c = page.getContext('2d');
  if (!c) return null;
  c.font = FONT(EM);
  const box = c.measureText(text), wide = box.actualBoundingBoxLeft + box.actualBoundingBoxRight, high = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
  const em = Math.min((w - 2 * ROUND) / wide, (h - 2 * ROUND) / high) * EM * k, by = em / EM;
  const W = page.width = Math.ceil(wide * by + 2 * ROUND * k), H = page.height = Math.ceil(high * by + (2 * ROUND + (loose ? HANGS : 0)) * k);
  const x = ROUND * k + box.actualBoundingBoxLeft * by, y = ROUND * k + box.actualBoundingBoxAscent * by, r = dice(11), foot = y + box.actualBoundingBoxDescent * by;
  c.font = FONT(em);
  c.lineJoin = 'round';
  const round = (colour: string, out: number, dash: number[] = []) => {
    c.strokeStyle = colour;
    c.lineWidth = 2 * out * k;
    c.setLineDash(dash);
    c.strokeText(text, x, y);
  };
  round(INK, 14);
  round(cloth, 12.5);
  round(mix(cloth, INK, 0.6), 9.6, [7 * k, 5 * k]);
  round(cloth, 8);
  round(INK, 3.6);

  // The letters: each pass of the thread is a little lighter or darker than the last and ends where it likes.
  const body = document.createElement('canvas'), b = body.getContext('2d')!;
  body.width = W;
  body.height = H;
  b.font = FONT(em);
  b.fillText(text, x, y);
  b.globalCompositeOperation = 'source-in';
  b.fillStyle = wool[1];
  b.fillRect(0, 0, W, H);
  b.globalCompositeOperation = 'source-atop';
  const row = 2.4 * k, top = y - box.actualBoundingBoxAscent * by;
  for (let j = 0, at = top; at < foot; at += row, j++) {
    const light = 1 - (at - top) / (foot - top);
    for (let from = -r() * 30 * k; from < W;) {
      const long = (12 + r() * 26) * k, tone = Math.min(wool.length - 1, Math.max(0, light * (wool.length - 1) + (r() - 0.5) * 1.5)), n = Math.floor(tone);
      b.fillStyle = mix(wool[n], wool[Math.min(wool.length - 1, n + 1)], Math.round((tone - n) * 4) / 4);
      b.fillRect(from, at, long, row);
      b.fillStyle = 'rgba(33,23,42,.3)';
      b.fillRect(from + long - 0.8 * k, at, 0.8 * k, row);
      from += long;
    }
    b.fillStyle = 'rgba(33,23,42,.16)';
    b.fillRect(0, at + row - 0.7 * k, W, 0.7 * k);
  }
  c.drawImage(body, 0, 0);
  // The ribs of the warp under all of it.
  const tile = c.createPattern(ribs(document.createElement('canvas'), k), 'repeat');
  if (tile) {
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = tile;
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
  }
  return loose ? unsewn(page, body, foot, k) : page;
}

/** The last rows are gone from under the letters, and their threads hang. */
function unsewn(whole: HTMLCanvasElement, body: HTMLCanvasElement, foot: number, k: number): HTMLCanvasElement {
  const { width: W, height: H } = whole, out = document.createElement('canvas'), c = out.getContext('2d')!, r = dice(29), step = Math.max(2, Math.round(3 * k)), tall = foot - ROUND * k;
  out.width = W;
  out.height = H;
  let edge = tall * 0.2;
  for (let x = 0; x < W; x += step) {
    edge += (r() - 0.5) * tall * 0.07 + (tall * (0.15 + 0.07 * Math.sin((x / W) * 9)) - edge) * 0.14;
    const end = Math.round(foot + ROUND * k * 0.5 - Math.max(0, edge) - (r() < 0.2 ? r() * tall * 0.08 : 0));
    c.drawImage(whole, x, 0, step, end, x, 0, step, end);
    if (r() < 0.55) c.drawImage(r() < 0.7 ? body : whole, x, end - 4 * k, step, 2, x, end, Math.max(1.5, 1.3 * k), (H - end) * (0.25 + r() * 0.75));
  }
  return out;
}

const kept = new Map<string, HTMLCanvasElement | null>();
/** The words as they are sewn; null where nothing can be drawn. The last few are kept. */
export function stitched(of: Sewn): HTMLCanvasElement | null {
  const key = JSON.stringify(of);
  if (kept.has(key)) return kept.get(key)!;
  if (kept.size > 5) kept.delete(kept.keys().next().value!);
  let out: HTMLCanvasElement | null = null;
  try {
    out = sew(of);
  } catch { /* no canvas to draw on: they are written */ }
  if (!document.fonts || document.fonts.check(FONT(EM))) kept.set(key, out);
  return out;
}
