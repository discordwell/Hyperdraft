// Her eyes, each a part of its own: a ball with its white, its iris and one small light, and two lids of the hide round it (asked for so, 2026-12-23). What they look at and how far they are open is said in `gaze.ts`; here they are drawn. How they look is not chosen yet: the two pieces in `art/` stand in, and only `LIDS` and `BALL` know them.
import type { Dead } from '../ship/dead.ts';
import type { Sees } from '../client/ship.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { clamp, layer, picture } from './art.ts';
import { FLANK, type Socket } from './flank.ts';
import { Gaze, type Look } from './gaze.ts';

type Rgb = readonly [number, number, number];
/** The pieces of an eye and what is to be known of them, in dots of their pictures: another kind of eye changes these two and nothing else.
 *  Her lids, with the opening cut clear: the place in it that lies on the socket, how wide the opening is, the edge of a lid that keeps its shape as it moves, how much of her hide above and below goes along, and the mean colour of that hide. */
const LIDS = { picture: 'eye-lids', at: [164, 144], wide: 264, rim: 13, above: 40, below: 34, hide: [70, 38, 62] } as const;
/** The ball, looking straight at us: its middle among the lids, half as wide as it is, and its iris; as many dots to the inch as they. */
const BALL = { picture: 'eye-ball', at: [162, 164], r: 120, iris: 49 } as const;
/** How far the iris goes aside, up and down, in halves of the ball: at its farthest it still is on it. */
const ASIDE = 0.54, UP = 0.36, DOWN = 0.24;
/** Where the two lids meet, between the lower one, 0, and the upper one, as they are painted. */
const MEET = 0.14;
/** The light in each ball: never as bright as her hands (asked for so, 2026-12-23). */
const LIGHT = 'rgb(206,182,184)';

export type Eyes = {
  /** Where her picture lies in the window now, how large a dot of it is there, and the window. */ lies(ox: number, oy: number, k: number, w: number, h: number): void;
  sees(what: Sees | null): void;
  struck(at: Spot, harm: number): void;
  dead(how: Dead | null): void;
  /** Once in each picture. */ step(): void;
  readonly canvas: HTMLCanvasElement;
};
/** `hide`: the mean colour of her hide so far round a place of hers. */
export async function eyesOn(host: HTMLElement, still: boolean, hide: (x: number, y: number, r: number) => Rgb): Promise<Eyes | null> {
  if (FLANK.eyes === undefined) return null;
  const { great, small } = FLANK.eyes, all: readonly Socket[] = [...great, ...small], { white, iris } = parted(await picture(BALL.picture)), open = await picture(LIDS.picture), tones = all.map((e) => hide(e.x, e.y, e.wide * 0.85));
  const [canvas, g] = layer(host), gaze = new Gaze(great.length, small.length, still), drawn = all.map(() => ''); let lids: readonly Lids[] = [], cut = 0, ox = 0, oy = 0, k = 0, d = 1, sees: Sees | null = null, pointer: Spot | null = null, was: Dead | null = null;
  const now = (): number => performance.now() / 1000, at = (): (Spot & { readonly wide: number })[] => all.map((e) => ({ x: ox + e.x * k, y: oy + e.y * k, wide: e.wide * k }));
  function step(): void {
    if (k <= 0) return; const p = pointer, onHer = p !== null && p.x > ox && p.x < ox + FLANK.w * k && p.y > oy && p.y < oy + FLANK.h * k;
    gaze.step({ t: now(), eyes: at(), sees, pointer: p, onHer }).forEach((look, i) => {
      const e = all[i]!, l = lids[i]!, q = (n: number, of: number): number => Math.round(n * of * l.k * BALL.r * 3) / 3, key = [q(look.x, ASIDE), q(look.y, UP), q(look.up, 1), q(look.low, 0.3)].join(' ');
      if (key === drawn[i]) return; drawn[i] = key;
      // On whole dots of the window, or the lids would be blurred.
      const x = Math.round((ox + e.x * k) * d - LIDS.at[0] * l.k), y = Math.round((oy + e.y * k) * d - LIDS.at[1] * l.k); g.setTransform(1, 0, 0, 1, x, y); g.clearRect(0, 0, l.w, l.h); if (l.w < 6) return;
      g.save(); g.scale(l.k, l.k); under(g, look, white, iris); g.restore(); g.drawImage(l.at(look.up, look.low), 0, 0);
    });
  }
  const moves = (e: PointerEvent): void => { pointer = { x: e.clientX, y: e.clientY }; if (still) step(); }; addEventListener('pointermove', moves, { passive: true }); addEventListener('pointerdown', moves, { passive: true });
  return {
    canvas, step,
    lies(a, b, c, w, h) { if (Math.hypot(a - ox, b - oy) > 8 || Math.abs(c / (k || 1) - 1) > 0.02) gaze.stirs(now()); ox = a; oy = b; k = c; d = Math.min(2, Math.max(1, devicePixelRatio)); if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); if (cut !== k * d) { cut = k * d; lids = all.map((e, i) => lidsOf(open, (e.wide / LIDS.wide) * k * d, tones[i]!)); } drawn.fill(''); step(); },
    sees(what) { sees = what; if (still) step(); },
    struck(to, harm) { gaze.struck(now(), to, harm, at()); },
    dead(how) { if (how === null) gaze.lives(now()); else if (was === null) gaze.dies(now(), how === 'lies'); was = how; if (still) step(); },
  };
}

/** The ball without its iris, and the iris: the one stays, the other goes over it. */
function parted(ball: HTMLImageElement): { readonly white: HTMLCanvasElement; readonly iris: HTMLCanvasElement } {
  const n = ball.width, mid = n / 2, sheet = (): readonly [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(ball, 0, 0); return [c, g]; };
  const [iris, i] = sheet(), soft = i.createRadialGradient(mid, mid, BALL.iris - 3, mid, mid, BALL.iris + 1); soft.addColorStop(0, '#000'); soft.addColorStop(1, 'rgba(0,0,0,0)'); i.globalCompositeOperation = 'destination-in'; i.fillStyle = soft; i.fillRect(0, 0, n, n);
  // Under the iris it is as it is beside it.
  const [white, w] = sheet(), dots = w.getImageData(0, 0, n, n).data, beside = [0, 0, 0]; for (let q = 0; q < 24; q++) { const at = (Math.round(mid + (BALL.iris + 6) * Math.sin(q)) * n + Math.round(mid + (BALL.iris + 6) * Math.cos(q))) * 4; for (let c = 0; c < 3; c++) beside[c]! += dots[at + c]! / 24; }
  const css = (a: number): string => `rgba(${beside.map(Math.round).join()},${a})`, fill = w.createRadialGradient(mid, mid, BALL.iris + 2, mid, mid, BALL.iris + 12); fill.addColorStop(0, css(1)); fill.addColorStop(1, css(0)); w.fillStyle = fill; w.beginPath(); w.arc(mid, mid, BALL.iris + 12, 0, 7); w.fill();
  return { white, iris };
}

/** What is seen in the opening, in dots of the pieces. */
function under(g: CanvasRenderingContext2D, { x, y, up }: Look, white: HTMLCanvasElement, iris: HTMLCanvasElement): void {
  const [cx, cy] = BALL.at, R = BALL.r, [mx, my] = LIDS.at;
  // Never beyond the lids, that end softly in her hide.
  g.beginPath(); g.ellipse(mx, my, LIDS.wide * 0.52, my * 0.8, 0, 0, 7); g.clip(); g.fillStyle = '#3d1a26'; g.fillRect(0, 0, 2 * mx, 2 * my); if (up <= 0) return;
  g.imageSmoothingQuality = 'high'; g.drawImage(white, cx - R, cy - R, 2 * R, 2 * R);
  // The iris goes round the ball: towards its edge it is seen from the side, and flat.
  const ix = x * ASIDE * R, iy = y * (y < 0 ? UP : DOWN) * R, way = Math.atan2(iy, ix), flat = Math.sqrt(Math.max(0.05, 1 - (ix * ix + iy * iy) / (R * R)));
  g.save(); g.translate(cx + ix, cy + iy); g.rotate(way); g.scale(flat, 1); g.rotate(-way); g.drawImage(iris, -R, -R, 2 * R, 2 * R); g.restore();
  // The light stands still in the room, so it goes only a part of the way.
  g.fillStyle = LIGHT; g.beginPath(); g.ellipse(cx + ix * 0.8 - 0.4 * BALL.iris, cy + iy * 0.8 - 0.34 * BALL.iris, 7, 5, -0.3, 0, 7); g.fill();
  // The upper lid throws its shade on it, and in the corners it is dark.
  const top = my - 30 + (1 - up) * 90, shade = g.createLinearGradient(0, top, 0, top + 70); shade.addColorStop(0, 'rgba(24,6,20,.72)'); shade.addColorStop(0.4, 'rgba(24,6,20,.3)'); shade.addColorStop(1, 'rgba(24,6,20,0)'); g.fillStyle = shade; g.fillRect(0, 0, 2 * mx, 2 * my);
  const ends = g.createLinearGradient(mx - LIDS.wide / 2, 0, mx + LIDS.wide / 2, 0); for (const [at, a] of [[0, 0.8], [0.2, 0.12], [0.36, 0], [0.7, 0], [0.84, 0.2], [1, 0.85]] as const) ends.addColorStop(at, `rgba(40,12,28,${a})`); g.fillStyle = ends; g.fillRect(0, 0, 2 * mx, 2 * my);
}

type Lids = { readonly w: number; readonly h: number; /** How large a dot of the pieces is. */ readonly k: number; /** As far open as this, 1 as they are painted. */ at(up: number, low: number): HTMLCanvasElement };
/** Her lids so large, of the hide that is round them. What is painted once is drawn down over the ball and up from below, each edge with its shape and the hide behind it stretched, as skin is. */
function lidsOf(open: HTMLImageElement, k: number, tone: Rgb): Lids {
  const w = Math.max(1, Math.round(open.width * k)), h = Math.max(1, Math.round(open.height * k)), sheet = document.createElement('canvas'); sheet.width = w; sheet.height = h; const g = sheet.getContext('2d', { willReadFrequently: true })!; g.imageSmoothingQuality = 'high'; g.drawImage(open, 0, 0, w, h);
  const from = g.getImageData(0, 0, w, h), a = from.data, to = g.createImageData(w, h), b = to.data;
  // The mean of their hide becomes that of hers, and neither black nor white is another.
  const gain = tone.map((v, c) => { const p = LIDS.hide[c]! / 255, q = clamp(v, 1, 250) / 255; return (q * (1 - p)) / (p * (1 - q)); }); for (let i = 0; i < a.length; i += 4) for (let c = 0; c < 3; c++) { const p = a[i + c]! / 255; a[i + c] = (255 * p * gain[c]!) / (1 + (gain[c]! - 1) * p); }
  // Where the opening begins and ends in each column, read from the picture.
  const mid = Math.round((LIDS.at[1] + 22) * k), clear = (x: number, y: number): boolean => a[(y * w + x) * 4 + 3]! < 128, edges = Array.from({ length: w }, (_, x) => { let y = -1; for (let q = 0; q < 26 * k && y < 0; q++) y = clear(x, mid + q) ? mid + q : clear(x, mid - q) ? mid - q : -1; if (y < 0 || Math.abs(x / k - LIDS.at[0]) > LIDS.wide * 0.53) return null; let u = y, l = y; while (u > 0 && clear(x, u - 1)) u--; while (l < h - 1 && clear(x, l + 1)) l++; return [u, l + 1] as const; });
  return {
    w, h, k,
    at(up, low) {
      for (let x = 0; x < w; x++) {
        const e = edges[x]; if (e == null) { for (let y = 0; y < h; y++) for (let i = (y * w + x) * 4, c = 0; c < 4; c++) b[i + c] = a[i + c]!; continue; }
        const [u, l] = e, meets = l - (l - u) * MEET, U = Math.max(meets + (u - meets) * up, 2), L = meets + (l - meets) * low - (up <= 0 ? 1.5 : 0), across = (x / k - LIDS.at[0]) / (LIDS.wide / 2), round = Math.sqrt(Math.max(0.05, 1 - across * across)), rim = LIDS.rim * k, fold = Math.max(0, u - rim - LIDS.above * k * round), bag = Math.min(h, l + rim + LIDS.below * k * round), turn = (U + L) / 2;
        for (let y = 0; y < h; y++) {
          const Y = y + 0.5, s = Y < Math.min(fold, U - rim) ? Y : Y < U - rim ? fold + ((Y - fold) * (u - rim - fold)) / Math.max(0.5, U - rim - fold) : Y < turn ? Math.min(Y - U + u, (u + l) / 2) : Y < L + rim ? Math.max(Y - L + l, (u + l) / 2) : Y < bag ? l + rim + ((Y - L - rim) * (bag - l - rim)) / Math.max(0.5, bag - L - rim) : Y;
          const at = clamp(s - 0.5, 0, h - 1), n = Math.min(h - 2, Math.floor(at)), t = at - n, i = (n * w + x) * 4, j = i + w * 4, o = (y * w + x) * 4, p = a[i + 3]!, r = a[j + 3]!, sum = p * (1 - t) + r * t;
          // Colours are mixed by how much there is of each.
          for (let c = 0; c < 3; c++) b[o + c] = sum < 1 ? 0 : (a[i + c]! * p * (1 - t) + a[j + c]! * r * t) / sum; b[o + 3] = sum;
        }
      }
      g.putImageData(to, 0, 0); return sheet;
    },
  };
}
