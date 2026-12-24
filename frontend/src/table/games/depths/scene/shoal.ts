/** Fish: a small shoal that crosses the water while nothing happens, and is gone in a flick when something goes off near it. */
import { canvas } from './hulls';
import type { Metrics } from './layout';
import { clamp, mix, type XY } from './maths';

interface Fish extends XY {
  vx: number;
  vy: number;
  /** Its place in the shoal, and its own time. */
  slot: XY;
  beat: number;
  size: number;
}

let drawn: HTMLCanvasElement | null = null;
/** Two strokes: the back in shadow, the belly in the light. The bow is to the right. */
function fish(): HTMLCanvasElement {
  if (drawn) return drawn;
  drawn = canvas(48, 20);
  const g = drawn.getContext('2d')!;
  for (const [colour, y, h] of [['#17353b', 10, 7], ['#b9d2c1', 12, 4]] as const) {
    g.fillStyle = colour;
    g.beginPath();
    g.moveTo(47, y);
    g.quadraticCurveTo(32, y - h, 12, y - 1);
    g.lineTo(1, y - h * 0.9);
    g.lineTo(5, y);
    g.lineTo(1, y + h * 0.8);
    g.lineTo(12, y + 1);
    g.quadraticCurveTo(32, y + h * 0.9, 47, y);
    g.fill();
  }
  return drawn;
}

export class Shoal {
  private all: Fish[] = [];
  private at: XY = { x: 0, y: 0 };
  private way = 1;
  /** Seconds until the next one comes. */
  private away = 9;
  private t = 0;

  private comes(m: Metrics): void {
    const z = m.phone ? 0.6 : 1;
    this.way = Math.random() < 0.5 ? 1 : -1;
    this.at = { x: this.way > 0 ? -90 * z : m.W + 90 * z, y: mix(m.band[1], m.band[3], Math.random()) };
    this.all = Array.from({ length: m.phone ? 9 : 17 }, () => {
      const [a, r] = [Math.random() * 6.283, Math.sqrt(Math.random())];
      const slot = { x: Math.cos(a) * r * 74 * z, y: Math.sin(a) * r * 27 * z };
      return { x: this.at.x + slot.x, y: this.at.y + slot.y, vx: this.way * 26 * z, vy: 0, slot, beat: Math.random() * 6, size: (9 + Math.random() * 6) * z };
    });
  }

  /** Something goes off there. */
  fright(at: XY, r: number): void {
    for (const f of this.all) {
      const d = Math.max(12, Math.hypot(f.x - at.x, f.y - at.y));
      const v = clamp((r * r * 5) / (d * d), 0, 1) * 620;
      f.vx += ((f.x - at.x) / d) * v;
      f.vy += ((f.y - at.y) / d) * v * 0.8;
    }
  }

  draw(g: CanvasRenderingContext2D, dt: number, m: Metrics): void {
    if (!this.all.length) {
      this.away -= dt;
      if (this.away <= 0) this.comes(m);
      return;
    }
    const z = m.phone ? 0.6 : 1;
    this.t += dt;
    this.at.x += this.way * 27 * z * dt;
    this.at.y = clamp(this.at.y + Math.sin(this.t * 0.31) * 7 * z * dt, m.band[0] + m.pitch * 0.4, m.H);
    const slow = Math.exp(-dt * 1.9);
    const img = fish();
    for (const f of this.all) {
      const to = { x: this.at.x + f.slot.x, y: this.at.y + f.slot.y + Math.sin(this.t * 0.8 + f.beat) * 5 * z };
      f.vx = f.vx * slow + ((to.x - f.x) * 1.5 + this.way * 52 * z) * dt;
      f.vy = f.vy * slow + (to.y - f.y) * 1.5 * dt;
      f.x += f.vx * dt;
      f.y = Math.max(m.water + 14, f.y + f.vy * dt);
      const v = Math.hypot(f.vx, f.vy);
      f.beat += dt * (5 + v * 0.05);
      const dir = f.vx < 0 ? -1 : 1;
      g.save();
      g.globalAlpha = 0.62;
      g.translate(f.x, f.y);
      g.scale(dir, 1);
      g.rotate(clamp(Math.atan2(f.vy, Math.abs(f.vx) + 8), -0.9, 0.9) + Math.sin(f.beat) * 0.09);
      g.drawImage(img, -f.size, -f.size * 0.42, f.size * 2, f.size * 0.84);
      g.restore();
    }
    if (this.way > 0 ? this.at.x > m.W + 140 : this.at.x < -140) {
      this.all = [];
      this.away = 25 + Math.random() * 40;
    }
  }
}
