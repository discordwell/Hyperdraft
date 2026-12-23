/** Fire on a tapestry is thread too: tongues of it that lick up and are gone, and sparks. */
import { thrown, type Bit } from '../../magic/bits';
import { INK } from './cloth/dye';

const TONGUES: readonly [colour: string, high: number, wide: number, thick: number][] = [['#b0232f', 1, 1, 9], ['#e8655f', 0.84, 0.82, 8], ['#f0973c', 0.66, 0.6, 7], ['#f6cf62', 0.46, 0.4, 6], ['#fff3c9', 0.26, 0.2, 5]];
const NODES = 9;

interface From { x: number; y: number }
/**
 * It burns at (x, y), its foot a little lower; `size` 1 is as high as a small creature. With `from` it comes from there first, in
 * `flew` ms, its tongues blown back, and is there at `lands`.
 */
export function blaze({ x, y, size, lands, from, flew = 0, lives = 520 }: From & { size: number; lands: number; from?: From; flew?: number; lives?: number }): Bit[] {
  const tall = 128 * size, broad = 54 * size, begins = lands - (from ? flew : 0), whole = lands - begins + lives;
  const tongues = TONGUES.flatMap(([colour, high, wide, thick], ring) => Array.from({ length: 5 - Math.floor(ring / 2) }, (_, i) => ({ colour, thick, off: ((i + 0.5) / (5 - Math.floor(ring / 2)) - 0.5) * 2 * broad * wide, high: tall * high * (0.72 + 0.45 * Math.random()), seed: Math.random() * 9, late: Math.random() * 60 })));
  const fire: Bit = {
    after: begins, lives: whole,
    draw(c, t) {
      const flies = from && t < lands - begins, part = flies ? (t / (lands - begins)) ** 1.8 : 1, s = t - (lands - begins);
      const ox = from ? from.x + (x - from.x) * part : x, oy = from ? from.y + (y - from.y) * part : y, far = from ? Math.hypot(x - from.x, y - from.y) || 1 : 1;
      const [ux, uy] = flies ? [(from.x - x) / far, (from.y - y) / far] : [0, -1]; // the way its tongues go
      for (const { colour, thick, off, high, seed, late } of tongues) {
        const age = Math.max(0, s - late), up = flies ? 0.5 + 0.25 * Math.sin(t * 0.05 + seed) : Math.min(1, 0.35 + age / 80) * Math.min(1, Math.max(0, (lives - late - age) / (lives * 0.55))) * (0.86 + 0.16 * Math.sin(t * 0.04 + seed * 3));
        const long = high * up, side = flies ? off * 0.42 : off;
        if (long < 6) continue;
        const node = (q: number): [number, number] => {
          const sway = Math.sin(q * 4.2 - t * 0.021 + seed) * 11 * size * q, across = side * (1 - q * 0.75) + sway, along = long * q - (flies ? 14 : 26) * size;
          return [ox - uy * across + ux * along, oy + ux * across + uy * along];
        };
        // Thick at its foot, a thread at its tip.
        for (const [ink, more] of [[INK, 4.5], [colour, 0]] as const) for (const [to, wide] of [[1, 0.42], [0.72, 0.78], [0.42, 1.15]] as const) {
          c.beginPath();
          for (let i = 0; i <= NODES; i++) c.lineTo(...node((i / NODES) * to));
          c.strokeStyle = ink;
          c.lineWidth = thick * size * wide + more;
          c.stroke();
        }
      }
    },
  };
  const sparks = Array.from({ length: Math.round(9 + size * 9) }, (): Bit => {
    const vx = (Math.random() - 0.5) * 460 * size, vy = -(180 + 420 * Math.random()) * size, colour = ['#f6cf62', '#f0973c', '#e8655f'][Math.floor(Math.random() * 3)], big = 2.4 + 2.6 * Math.random(), ox = (Math.random() - 0.5) * broad;
    return {
      after: lands + Math.random() * 120, lives: 420 + 380 * Math.random(),
      draw(c, t, left) {
        const [dx, dy] = thrown(t / 1000, vx, vy, -60), px = x + ox + dx + Math.sin(t * 0.012 + vx) * 7, py = y + dy;
        c.globalAlpha = Math.min(1, left * 2.4);
        c.fillStyle = INK;
        c.beginPath();
        c.arc(px, py, big + 1.6, 0, 7);
        c.fill();
        c.fillStyle = colour;
        c.beginPath();
        c.arc(px, py, big, 0, 7);
        c.fill();
      },
    };
  });
  return [fire, ...sparks];
}

/** The cloth is ripped from one side to the other, from its middle out: `reaches` ms after `after` the rip is at both edges. */
export function rip({ x, y, wide, after, reaches }: { x: number; y: number; wide: number; after: number; reaches: number }): Bit[] {
  const lives = 640, teeth = Array.from({ length: 49 }, (_, i) => ({ q: i / 24 - 1, up: (Math.random() - 0.5) * 20, gap: 0.5 + Math.random() * 0.7, frays: Math.random() * 40 - 20 }));
  return [{
    after, lives,
    draw(c, t, left) {
      const out = Math.min(1, t / reaches), shuts = Math.min(1, left * 2.2) ** 1.5, there = teeth.filter(({ q }) => Math.abs(q) <= out), half = wide / 2;
      const edge = (side: 1 | -1) => there.map(({ q, up, gap }) => [x + q * half, y + up + side * 17 * gap * shuts * Math.sqrt(Math.max(0, 1.05 - Math.abs(q) / Math.max(0.05, out)))] as const);
      const over = edge(-1), under = edge(1).reverse();
      if (over.length < 2) return;
      const shape = () => {
        c.beginPath();
        for (const [px, py] of [...over, ...under]) c.lineTo(px, py);
        c.closePath();
      };
      shape();
      c.strokeStyle = '#ffe9a9';
      c.lineWidth = 15 * shuts;
      c.globalAlpha = 0.5 * shuts;
      c.stroke();
      c.globalAlpha = Math.min(1, left * 3);
      c.strokeStyle = INK;
      c.lineWidth = 6;
      c.stroke();
      c.fillStyle = t < reaches + 70 ? '#fffbe6' : '#f3d58a';
      c.fill();
      // Ends of the warp hang over it.
      for (const { q, up, frays } of there) {
        c.beginPath();
        c.moveTo(x + q * half, y + up - 20 * shuts);
        c.quadraticCurveTo(x + q * half + frays * 0.4, y + up, x + q * half + frays, y + up + 15);
        for (const [ink, w] of [[INK, 4.4], ['#dcb25c', 2.2]] as const) {
          c.strokeStyle = ink;
          c.lineWidth = w;
          c.stroke();
        }
      }
    },
  }];
}
