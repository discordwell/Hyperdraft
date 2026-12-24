/** Whoever takes control of another reaches over the table: an arm goes out from it, closes its claws round whom it wants, and draws them over to its own side. */
import type { Bit } from './bits';

interface Point {
  x: number;
  y: number;
}
export interface Reach {
  from: Point;
  to: Point;
  /** How far it draws them before the board changes and they walk the rest. */
  pull: Point;
  /** In ms: it goes out, it has them, it begins to draw, and it has let go. */
  wind: number;
  lands: number;
  grips: number;
  until: number;
  colour: string;
  size: number;
}

const INK = '#14243c', LIGHT = '#fff6e2', PARTS = 16, GOES = 150; // ms until it has let go and is no more
const part = (now: number, from: number, to: number) => Math.max(0, Math.min(1, (now - from) / (to - from)));
/** How they are drawn: slow, and faster and faster. The same as `DRAWS` says to an animation. */
const drawn = (t: number) => t * t;
export const DRAWS = 'cubic-bezier(.3333, 0, .6667, .3333)';

export const reach = ({ from, to, pull, wind, lands, grips, until, colour, size }: Reach): Bit => ({
  after: wind, lives: until - wind + GOES, over: true,
  draw(c, t) {
    const now = wind + t, out = part(now, wind, lands) ** 1.7, d = drawn(part(now, grips, until)), shuts = part(now, lands - 50, lands + 30) - part(now, until, until + 70), gone = part(now, until, until + GOES);
    const head = { x: from.x + (to.x - from.x) * out + pull.x * d, y: from.y + (to.y - from.y) * out + pull.y * d }, tail = { x: from.x + (head.x - from.x) * gone, y: from.y + (head.y - from.y) * gone };
    const dx = head.x - tail.x, dy = head.y - tail.y, far = Math.hypot(dx, dy) || 1, ux = dx / far, uy = dy / far, sag = Math.min(90, far * 0.2);
    const spine = Array.from({ length: PARTS + 1 }, (_, i) => {
      const q = i / PARTS, side = -Math.sin(q * Math.PI) * sag + Math.sin(q * 9 - now * 0.016) * 5 * size * Math.sin(q * Math.PI);
      return { x: tail.x + dx * q - uy * side, y: tail.y + dy * q + ux * side, wide: (17 - 9 * q) * size * Math.min(1, 0.12 + q * 5) };
    });
    const edge = (way: 1 | -1) => spine.map((p, i) => { const a = spine[Math.max(0, i - 1)], b = spine[Math.min(PARTS, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [p.x - ((b.y - a.y) / l) * p.wide * way, p.y + ((b.x - a.x) / l) * p.wide * way] as const; });
    const shape = (points: (readonly [number, number])[]) => { c.beginPath(); for (const [x, y] of points) c.lineTo(x, y); };
    const inked = (wide: number) => { c.closePath(); c.strokeStyle = INK; c.lineWidth = wide; c.stroke(); c.fillStyle = colour; c.fill(); };
    c.globalAlpha = 1 - part(gone, 0.3, 1);
    shape([...edge(1), ...edge(-1).reverse()]);
    inked(7);
    shape(edge(1).slice(1, -2).map(([x, y], i) => [x + (spine[i + 1].x - x) * 0.55, y + (spine[i + 1].y - y) * 0.55] as const));
    c.strokeStyle = LIGHT;
    c.lineWidth = 3.5 * size;
    c.stroke();
    // The hand: its claws are spread as it comes and shut round whom it has.
    const near = spine[PARTS - 2];
    c.translate(head.x, head.y);
    c.rotate(Math.atan2(head.y - near.y, head.x - near.x));
    c.scale(size, size);
    for (const way of [-1, 1, 0]) {
      c.save();
      c.rotate(way * (1.05 - 0.62 * shuts));
      c.beginPath();
      c.moveTo(-10, -11);
      c.quadraticCurveTo(34, -13 + way * 22, 66, -way * 17 * shuts);
      c.quadraticCurveTo(26, 9 + way * 15, -10, 12);
      inked(7);
      c.restore();
    }
    c.beginPath();
    c.arc(-2, 0, 15, 0, Math.PI * 2);
    inked(6);
  },
});
