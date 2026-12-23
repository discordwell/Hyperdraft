// Her eyes, each a part of its own: a ball with its white, its iris and one small light, and two lids of the hide round it (asked for so, 2026-12-23). What they look at and how far they are open is said in `gaze.ts`; here they are drawn.
import type { Dead } from '../ship/dead.ts';
import type { Sees } from '../client/ship.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { clamp, layer, picture } from './art.ts';
import { FLANK, type Socket } from './flank.ts';
import { Gaze, type Look } from './gaze.ts';

type Rgb = readonly [number, number, number];
/** The iris in the picture of the ball: half as wide as it is there, and the light on it, which is ours to place. */
const IRIS = { r: 53, light: [104, 98, 11] } as const;
/** All in halves of an opening: the ball, the iris on it, how far aside and how far up and down its middle goes. At its farthest its rim is still on the ball. */
const BALL = 1.03, ROUND = 0.46, ASIDE = 0.56, UP = 0.27, DOWN = 0.2;
/** Where the lids meet, how far the upper one goes up and the lower one down. */
const MEET = 0.24, HIGH = 0.56, LOW = 0.4;
/** How far her hide goes with the lids. */
const WIDE = 1.42, TALL = 1.02;
/** The light in each ball: never as bright as her hands (asked for so, 2026-12-23). */
const LIGHT = 'rgb(202,178,186)';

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
  const { great, small } = FLANK.eyes, all: readonly Socket[] = [...great, ...small], ball = await picture('eye-ball'), { white, iris } = parted(ball), lids = all.map((e) => tones(hide(e.x, e.y, e.wide * 0.85)));
  const [canvas, g] = layer(host), gaze = new Gaze(great.length, small.length, still), drawn = all.map(() => ''); let ox = 0, oy = 0, k = 0, d = 1, sees: Sees | null = null, pointer: Spot | null = null, was: Dead | null = null;
  const now = (): number => performance.now() / 1000, at = (): (Spot & { readonly wide: number })[] => all.map((e) => ({ x: ox + e.x * k, y: oy + e.y * k, wide: e.wide * k }));
  function step(): void {
    if (k <= 0) return; const p = pointer, onHer = p !== null && p.x > ox && p.x < ox + FLANK.w * k && p.y > oy && p.y < oy + FLANK.h * k;
    gaze.step({ t: now(), eyes: at(), sees, pointer: p, onHer }).forEach((look, i) => {
      const e = all[i]!, a = (e.wide / 2) * k * d, q = (n: number, of: number): number => Math.round(n * a * of * 3) / 3, key = [q(look.x, ASIDE), q(look.y, UP), q(look.up, 1), q(look.low, 0.3)].join(' ');
      if (key === drawn[i]) return; drawn[i] = key; const x = (ox + e.x * k) * d, y = (oy + e.y * k) * d;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(x - WIDE * a - 1, y - TALL * a * 1.2, 2 * WIDE * a + 2, 2.4 * TALL * a); if (a < 2) return;
      g.setTransform(a, 0, 0, a, x, y); g.rotate(e.turn ?? 0); draw(g, look, lids[i]!, white, iris);
    });
  }
  const moves = (e: PointerEvent): void => { pointer = { x: e.clientX, y: e.clientY }; if (still) step(); }; addEventListener('pointermove', moves, { passive: true }); addEventListener('pointerdown', moves, { passive: true });
  return {
    canvas, step,
    lies(a, b, c, w, h) { if (Math.hypot(a - ox, b - oy) > 8 || Math.abs(c / (k || 1) - 1) > 0.02) gaze.stirs(now()); ox = a; oy = b; k = c; d = Math.min(2, Math.max(1, devicePixelRatio)); if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); drawn.fill(''); step(); },
    sees(what) { sees = what; if (still) step(); },
    struck(to, harm) { gaze.struck(now(), to, harm, at()); },
    dead(how) { if (how === null) gaze.lives(now()); else if (was === null) gaze.dies(now(), how === 'lies'); was = how; if (still) step(); },
  };
}

/** The ball without its iris, and the iris without the light on it: the one stays, the other goes over it. */
function parted(ball: HTMLImageElement): { readonly white: HTMLCanvasElement; readonly iris: HTMLCanvasElement } {
  const n = ball.width, mid = n / 2, sheet = (): readonly [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d')!]; }, disc = (g: CanvasRenderingContext2D, x: number, y: number, r: number): void => { g.beginPath(); g.arc(x, y, r, 0, 7); };
  const [iris, i] = sheet(), [lx, ly, lr] = IRIS.light; i.drawImage(ball, 0, 0);
  // Where the light was it takes what lies opposite.
  i.save(); disc(i, lx, ly, lr); i.clip(); i.translate(n, n); i.rotate(Math.PI); i.drawImage(ball, 0, 0); i.restore();
  i.globalCompositeOperation = 'destination-in'; const soft = i.createRadialGradient(mid, mid, IRIS.r - 7, mid, mid, IRIS.r); soft.addColorStop(0, '#000'); soft.addColorStop(1, 'rgba(0,0,0,0)'); i.fillStyle = soft; i.fillRect(0, 0, n, n);
  const [white, w] = sheet(); w.drawImage(ball, 0, 0); const dots = w.getImageData(0, 0, n, n).data, tone = (r: number): Rgb => { const sum = [0, 0, 0]; for (let q = 0; q < 24; q++) { const at = (Math.round(mid + r * Math.sin(q)) * n + Math.round(mid + r * Math.cos(q))) * 4; for (let c = 0; c < 3; c++) sum[c]! += dots[at + c]! / 24; } return sum as unknown as Rgb; };
  const inner = tone(IRIS.r + 8), whole = w.createRadialGradient(mid, mid, 0, mid, mid, mid * 0.98); whole.addColorStop(0, css(inner)); whole.addColorStop((IRIS.r + 8) / (mid * 0.98), css(inner)); for (const r of [0.72, 0.86, 0.96]) whole.addColorStop(r, css(tone(r * mid * 0.98))); w.clearRect(0, 0, n, n); w.fillStyle = whole; disc(w, mid, mid, mid); w.fill();
  // Beside so dark an iris the white is lifted a little, or nobody would see where she looks; it stays far below her hands.
  w.globalCompositeOperation = 'source-atop'; const lit = w.createRadialGradient(mid * 0.86, mid * 0.8, 0, mid, mid, mid * 1.05); lit.addColorStop(0, 'rgba(198,164,168,.86)'); lit.addColorStop(0.62, 'rgba(158,122,132,.72)'); lit.addColorStop(1, 'rgba(70,40,58,.5)'); w.fillStyle = lit; w.fillRect(0, 0, n, n);
  return { white, iris };
}

type Tones = { readonly mid: string; readonly lit: string; readonly rim: string; readonly dark: string; readonly clear: string };
const css = (c: Rgb, a = 1): string => `rgba(${c.map((v) => Math.round(clamp(v, 0, 255))).join()},${a})`;
const tones = (c: Rgb): Tones => { const by = (k: number, more = 0): Rgb => [c[0] * k + more, c[1] * k + more * 0.8, c[2] * k + more * 0.9]; return { mid: css(c), lit: css(by(1.13, 5)), rim: css(by(1.24, 12)), dark: css(by(0.42)), clear: css(c, 0) }; };

/** From one corner of the eye to the other, highest or lowest in its middle at `y`. `out`: how far beyond the corners. */
const bow = (g: CanvasRenderingContext2D | Path2D, y: number, out = 0, back = false): void => { const h = (y - 0.02) / 0.75, a = [-1 - out, 0.08] as const, b = [1 + out, 0.03] as const; if (back) g.bezierCurveTo(0.42, h, -0.56, h, a[0], a[1]); else { g.lineTo(a[0], a[1]); g.bezierCurveTo(-0.56, h, 0.42, h, b[0], b[1]); } };
/** What lies between two such lines. */
const between = (top: number, foot: number, out = 0, outFoot = out): Path2D => { const p = new Path2D(); p.moveTo(-1 - out, 0.08); bow(p, top, out); p.lineTo(1 + outFoot, 0.03); bow(p, foot, outFoot, true); p.closePath(); return p; };

/** One eye, about the middle of it, half an opening long to 1. */
function draw(g: CanvasRenderingContext2D, { x, y, up, low }: Look, c: Tones, white: HTMLCanvasElement, iris: HTMLCanvasElement): void {
  const top = MEET + (-HIGH - MEET) * up, foot = MEET + 0.04 + (LOW - MEET - 0.04) * low;
  // Her hide goes over into the lids without an edge.
  g.save(); g.scale(WIDE, TALL); const round = g.createRadialGradient(0, -0.04, 0.55, 0, -0.04, 1); round.addColorStop(0, c.mid); round.addColorStop(1, c.clear); g.fillStyle = round; g.beginPath(); g.arc(0, -0.04, 1, 0, 7); g.fill(); g.restore();
  // The hollow under the brow and the bag under the eye.
  g.fillStyle = c.dark; for (const [a, b, out, how] of [[-0.98, -0.62, 0.16, 0.16], [-0.86, -0.66, 0.1, 0.26], [0.5, 0.7, 0.02, 0.18], [0.5, 0.6, -0.04, 0.2]] as const) { g.globalAlpha = how; g.fill(between(a, b, out)); }
  g.globalAlpha = 1;
  if (up > 0.02) {
    g.save(); g.clip(between(top, foot)); g.fillStyle = '#12060f'; g.fillRect(-1.2, -1, 2.4, 2); g.imageSmoothingQuality = 'high'; g.drawImage(white, -BALL, -BALL, 2 * BALL, 2 * BALL);
    // The iris goes round the ball: towards its edge it is seen from the side, and flat.
    const ix = x * ASIDE, iy = y * (y < 0 ? UP : DOWN), way = Math.atan2(iy, ix), flat = Math.sqrt(Math.max(0.05, 1 - (Math.hypot(ix, iy) / BALL) ** 2)), s = ROUND / IRIS.r, n = iris.width * s;
    g.save(); g.translate(ix, iy); g.rotate(way); g.scale(flat, 1); g.rotate(-way); g.drawImage(iris, -n / 2, -n / 2, n, n); g.restore();
    // The light stands still in the room, so it goes only half as far.
    g.fillStyle = LIGHT; g.globalAlpha = 0.9; g.beginPath(); g.arc(ix * 0.7 - 0.13, iy * 0.7 - 0.17, 0.055, 0, 7); g.fill(); g.globalAlpha = 1;
    // The upper lid throws its shade on it, and in the corners it is dark.
    const shade = g.createLinearGradient(0, top, 0, top + 0.46); shade.addColorStop(0, 'rgba(16,4,16,.78)'); shade.addColorStop(0.45, 'rgba(16,4,16,.30)'); shade.addColorStop(1, 'rgba(16,4,16,0)'); g.fillStyle = shade; g.fillRect(-1.2, -1, 2.4, 2);
    const ends = g.createLinearGradient(-1, 0, 1, 0); for (const [at, a] of [[0, 0.7], [0.2, 0], [0.8, 0], [1, 0.75]] as const) ends.addColorStop(at, `rgba(24,6,20,${a})`); g.fillStyle = ends; g.fillRect(-1.2, -1, 2.4, 2); g.restore();
  }
  // The upper lid: a fold over it, and it goes over the ball, so its middle takes the light.
  const lid = between(-0.7, top, 0.05, 0), over = g.createLinearGradient(0, -0.7, 0, top + 0.02); over.addColorStop(0, c.mid); over.addColorStop(0.55, c.lit); over.addColorStop(1, c.mid); g.fillStyle = over; g.fill(lid);
  g.fillStyle = c.dark; g.globalAlpha = 0.62; g.fill(between(-0.78, -0.68, 0.08, 0.04)); g.globalAlpha = 0.8; g.fill(between(top - 0.03, top + (up > 0.02 ? 0.05 : 0.06), 0.03, 0)); g.globalAlpha = 1;
  g.fillStyle = c.rim; g.fill(between(top - 0.11, top - 0.02, 0.02)); if (up > 0.02) { g.fill(between(foot - 0.01, foot + 0.07, 0.01)); g.fillStyle = c.dark; g.globalAlpha = 0.3; g.fill(between(foot + 0.07, foot + 0.14, 0)); g.globalAlpha = 1; }
}
