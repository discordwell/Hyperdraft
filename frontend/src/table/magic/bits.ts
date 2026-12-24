/** Small things that fly for a moment, over the board: threads, splinters, dust. One canvas, and drawn on only while something is in the air. */
import { still } from '../kit/motion';

export interface Bit {
  /** ms from now until it is seen, and how long it is. */
  after: number;
  lives: number;
  /** Drawn before the others, whenever it came. */
  over?: boolean;
  /** `t`: ms since it began; `left`: from 1 to 0. */
  draw(c: CanvasRenderingContext2D, t: number, left: number): void;
}

export class Bits {
  private flying: (Bit & { at: number })[] = [];
  private on = false;
  private k = 1;

  // An empty sheet as large as the board would still be laid over every picture.
  constructor(private readonly sheet: HTMLCanvasElement) {
    sheet.style.visibility = 'hidden';
  }

  add(bits: readonly Bit[]): void {
    if (still() || !bits.length) return;
    const now = performance.now();
    this.flying.push(...bits.map((b) => ({ ...b, at: now + b.after })));
    this.flying.sort((a, b) => Number(a.over ?? false) - Number(b.over ?? false));
    if (this.on) return;
    const { sheet } = this, w = sheet.clientWidth, h = sheet.clientHeight;
    this.k = Math.min(w < 700 ? 1.6 : 1.2, devicePixelRatio || 1);
    if (sheet.width !== Math.round(w * this.k) || sheet.height !== Math.round(h * this.k)) [sheet.width, sheet.height] = [Math.round(w * this.k), Math.round(h * this.k)];
    this.on = true;
    sheet.style.visibility = '';
    requestAnimationFrame(this.tick);
  }

  private tick = () => {
    const c = this.sheet.getContext('2d'), now = performance.now();
    if (!c || !this.sheet.isConnected) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.sheet.width, this.sheet.height);
    this.flying = this.flying.filter((b) => now < b.at + b.lives);
    this.on = this.flying.length > 0;
    c.lineCap = c.lineJoin = 'round';
    for (const b of this.flying) {
      const t = now - b.at;
      if (t < 0) continue;
      c.setTransform(this.k, 0, 0, this.k, 0, 0);
      c.globalAlpha = 1;
      b.draw(c, t, 1 - t / b.lives);
    }
    if (this.on) requestAnimationFrame(this.tick);
    else this.sheet.style.visibility = 'hidden';
  };
}

/** Where something is after `s` seconds that was thrown and that the air holds back. */
export const thrown = (s: number, vx: number, vy: number, falls: number): [number, number] => {
  const far = (1 - Math.exp(-3.4 * s)) / 3.4;
  return [vx * far, vy * far + 0.5 * falls * s * s];
};
const between = (a: number, b: number) => a + Math.random() * (b - a);

interface Burst {
  x: number;
  y: number;
  /** The way of the blow; a burst without one goes everywhere. */
  dx?: number;
  dy?: number;
  n: number;
  /** px a second. */
  speed: number;
  colours: readonly string[];
  after?: number;
  size?: number;
  falls?: number;
  lives?: number;
  /** How far from the way of the blow they go, in radians. */
  wide?: number;
}
type Drawn = (c: CanvasRenderingContext2D, o: { t: number; left: number; colour: string; size: number; seed: number }) => void;
/** `n` of a thing thrown from one place. */
export function burst(draw: Drawn, { x, y, dx = 0, dy = 0, n, speed, colours, after = 0, size = 1, falls = 900, lives = 620, wide = 0.9 }: Burst): Bit[] {
  const way = dx || dy ? Math.atan2(dy, dx) : null;
  return Array.from({ length: Math.round(n) }, (_, i): Bit => {
    const turn = way === null ? (i / n) * Math.PI * 2 + between(-0.3, 0.3) : way + between(-wide, wide), v = speed * between(0.35, 1.15);
    const [vx, vy] = [Math.cos(turn) * v, Math.sin(turn) * v - speed * 0.25], colour = colours[i % colours.length], seed = Math.random(), one = size * between(0.6, 1.25);
    return {
      after: after + between(0, 30), lives: lives * between(0.6, 1.1),
      draw(c, t, left) {
        const [px, py] = thrown(t / 1000, vx, vy, falls);
        c.translate(x + px, y + py);
        c.rotate(turn + (seed - 0.5) * t * 0.022);
        c.globalAlpha = Math.min(1, left * 3);
        draw(c, { t, left, colour, size: one, seed });
      },
    };
  });
}

/** A loose end of wool, curling as it goes. */
export const wool: Drawn = (c, { t, colour, size, seed }) => {
  const long = 34 * size, bends = 2.2 + seed * 3.4;
  c.beginPath();
  for (let i = 0; i <= 14; i++) {
    const q = i / 14 - 0.5;
    c.lineTo(q * long, Math.sin(q * bends * 2.4 + seed * 9 + t * 0.013) * 6 * size);
  }
  for (const [ink, wide] of [['#21172a', 4.6], [colour, 2.6]] as const) {
    c.strokeStyle = ink;
    c.lineWidth = wide * Math.max(0.7, size);
    c.stroke();
  }
};
/** A torn corner of card. */
export const scrap: Drawn = (c, { t, colour, size, seed }) => {
  const s = 9 * size, turn = Math.cos(t * 0.016 + seed * 9);
  c.beginPath();
  c.moveTo(-s, -s * 0.7 * turn);
  c.lineTo(s * 0.9, -s * 0.35 * turn);
  c.lineTo(s * 0.2 * (1 + seed), s * turn);
  c.closePath();
  c.fillStyle = colour;
  c.strokeStyle = '#14243c';
  c.lineWidth = 2.2;
  c.stroke();
  c.fill();
};
/** A ring that goes out over the ground where something has come down. */
export const ring = (x: number, y: number, wide: number, colour: string, after = 0, lives = 380): Bit => ({
  after, lives,
  draw(c, _t, left) {
    const out = 1 - left * left;
    c.globalAlpha = left * 0.8;
    c.strokeStyle = colour;
    c.lineWidth = 7 * left + 1;
    c.beginPath();
    c.ellipse(x, y, wide * (0.4 + 0.75 * out), wide * 0.2 * (0.4 + 0.75 * out), 0, 0, Math.PI * 2);
    c.stroke();
  },
});
