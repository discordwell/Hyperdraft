// Her eye: the lids with their folds as a picture, and under them a ball that turns. It looks at what happens (asked for so, 2026-12-23). A look and nothing more: it turns slowly to what is far and quickly to what hurts, and now and then its lid comes down.
import type { Spot } from '../client/fight/arms-types.ts';
import { clamp, has, picture } from './art.ts';
import { FLANK } from './flank.ts';

/** The pictures of the lids, all of one size: the middle of the opening in them, half as wide and half as high as it is, and how large a dot of theirs is among the dots of her picture; the ball, how wide it is drawn there, and how far it may turn aside, up and down. */
const LIDS = { x: 308, y: 304, wide: 102, high: 35, dot: 0.29 }, BALL = { wide: 200, aside: 44, up: 13, down: 9 };
/** How far away something is, in pixels of the window, for which the ball turns nearly as far as it can. */
const FAR = 420;
/** How fast it turns: to what it is shown, and back when there is nothing. */
const TURNS = 9, RETURNS = 2.4;

export type Eye = {
  /** Where her picture lies in the window now, and how large a dot of it is there. */ lies(ox: number, oy: number, k: number): void;
  /** What it looks at, a place in the window; null: nothing. */ sees(at: Spot | null): void;
  /** Once in each picture. True: it has moved. */ step(now: number): void;
  readonly canvas: HTMLCanvasElement;
};
export async function eyeOn(host: HTMLElement, still: boolean): Promise<Eye | null> {
  const place = FLANK.eye; if (place === undefined || !has('eye-open')) return null;
  const [open, ball] = await Promise.all([picture('eye-open'), picture('eye-ball')]), canvas = document.createElement('canvas'), g = canvas.getContext('2d')!; canvas.className = 'hff-look'; canvas.style.cssText = 'position:absolute;left:0;top:0'; host.append(canvas);
  const under = document.createElement('canvas'), u = under.getContext('2d')!, d = Math.min(2, Math.max(1, devicePixelRatio)); let ox = 0, oy = 0, k = 0, want: Spot | null = null, x = 0, y = 0, then = 0, drawn = '';
  const middle = (): Spot => ({ x: ox + place[0] * k, y: oy + place[1] * k });
  function draw(): void {
    const s = LIDS.dot * k * d, w = Math.ceil(open.width * s), h = Math.ceil(open.height * s); if (w < 2) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = under.width = w; canvas.height = under.height = h; canvas.style.width = `${w / d}px`; canvas.style.height = `${h / d}px`; }
    canvas.style.left = `${middle().x - LIDS.x * LIDS.dot * k}px`; canvas.style.top = `${middle().y - LIDS.y * LIDS.dot * k}px`;
    // The ball is seen in the opening only: the lids have it cut out, and round them it is dark.
    u.setTransform(s, 0, 0, s, 0, 0); u.globalCompositeOperation = 'copy'; u.beginPath(); u.fillStyle = '#000'; u.ellipse(LIDS.x, LIDS.y, LIDS.wide + 14, LIDS.high + 10, 0, 0, 7); u.fill(); u.globalCompositeOperation = 'source-in'; u.imageSmoothingQuality = 'high'; u.drawImage(ball, LIDS.x + x - BALL.wide / 2, LIDS.y + y - BALL.wide / 2, BALL.wide, BALL.wide);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.drawImage(under, 0, 0); g.setTransform(s, 0, 0, s, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(open, 0, 0);
  }
  return {
    canvas, lies(a, b, c) { ox = a; oy = b; k = c; drawn = ''; }, sees(at) { want = at; },
    step(now) {
      const gone = Math.min(0.1, Math.max(0, now - then)); then = now; if (k <= 0) return;
      const m = middle(), far = want === null ? 1 : Math.hypot(want.x - m.x, want.y - m.y) || 1, much = want === null ? 0 : far / (far + FAR * 0.35), dx = want === null ? 0 : ((want.x - m.x) / far) * much * BALL.aside, dy = want === null ? 0 : ((want.y - m.y) / far) * much * (want.y < m.y ? BALL.up : BALL.down), t = still ? 1 : 1 - Math.exp(-gone * (want === null ? RETURNS : TURNS));
      x += (clamp(dx, -BALL.aside, BALL.aside) - x) * t; y += (dy - y) * t; const key = `${x.toFixed(1)} ${y.toFixed(1)}`; if (key !== drawn) { drawn = key; draw(); }
    },
  };
}
