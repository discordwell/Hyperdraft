/** Fire on a tapestry is thread too: tongues of it that lick up and are gone, and sparks. */
import { thrown, type Bit } from '../../magic/bits';
import { INK } from './cloth/dye';

/** From behind to the front: how high and how wide a ring of tongues is, how many there are and how thick each. */
const RINGS: readonly { colour: string; lit: string; high: number; wide: number; many: number; thick: number }[] = [
  { colour: '#a8262c', lit: '#e8655f', high: 1, wide: 1, many: 7, thick: 14 }, { colour: '#e2553f', lit: '#f6a45c', high: 0.8, wide: 0.82, many: 6, thick: 13 },
  { colour: '#f0a03c', lit: '#fbdc86', high: 0.56, wide: 0.62, many: 5, thick: 12 }, { colour: '#fbe39a', lit: '#fffbe6', high: 0.32, wide: 0.42, many: 4, thick: 10 },
];
const NODES = 8;

interface From { x: number; y: number }
/**
 * It burns with its foot at (x, y), `wide` to each side; at `size` 1 it is 128 px high. With `from` it comes from there first, in `flew` ms, its tongues
 * blown back, and is there at `lands`.
 */
export function blaze({ x, y, size, wide: broad = 54 * size, lands, from, flew = 0, lives = 560 }: From & { size: number; wide?: number; lands: number; from?: From; flew?: number; lives?: number }): Bit[] {
  const comes = from ? flew : 0, edge = Math.max(1.4, Math.min(2.4, size * 2.4)), more = Math.max(1, Math.min(1.7, broad / (54 * size)));
  const tongues = RINGS.flatMap(({ colour, lit, high, wide, many: few, thick }) => Array.from({ length: Math.round(few * more) }, (_, i) => {
    const off = ((i + 0.5) / Math.round(few * more) - 0.5) * 2;
    return { colour, lit, off: off * broad * wide, high: 128 * size * high * (1 - 0.42 * off * off) * (0.7 + 0.5 * Math.random()), foot: (1 - off * off) * 13 * size * wide, thick: thick * size, seed: Math.random() * 9, late: Math.random() * 50 };
  }));
  const fire: Bit = {
    after: lands - comes, lives: comes + lives, over: true,
    draw(c, t) {
      const flies = t < comes, part = flies ? (t / comes) ** 1.8 : 1, s = t - comes, far = from ? Math.hypot(x - from.x, y - from.y) || 1 : 1;
      const [ox, oy] = from ? [from.x + (x - from.x) * part, from.y + (y - from.y) * part] : [x, y], [ux, uy] = from && flies ? [(from.x - x) / far, (from.y - y) / far] : [0, -1]; // the way its tongues go
      for (const { colour, lit, off, high, foot, thick, seed, late } of tongues) {
        const age = Math.max(0, s - late), licks = 0.88 + 0.14 * Math.sin(t * 0.035 + seed * 3), up = flies ? 0.62 * licks : Math.min(1, 0.45 + age / 70) * Math.min(1, Math.max(0, (lives - late - age) / (lives * 0.5))) * licks, long = high * up;
        if (long < 8) continue;
        const side = flies ? off * 0.45 : off, broads = thick * Math.min(1, 0.35 + up * 0.75), node = (q: number, across: number): [number, number] => {
          const a = side * (1 - q * 0.42) + Math.sin(q * 5.2 - t * 0.022 + seed) * 17 * size * q ** 1.3 + across, along = (long + foot) * q - foot - (flies ? 10 : 0) * size;
          return [ox - uy * a + ux * along, oy + ux * a + uy * along];
        };
        // A leaf: round at its foot, drawn out to a thread at its tip.
        const half = (q: number) => broads * (1 - q) ** 0.85 * (0.5 + 1.9 * q);
        c.beginPath();
        for (let i = 0; i <= NODES; i++) c.lineTo(...node(i / NODES, -half(i / NODES)));
        for (let i = NODES; i >= 0; i--) c.lineTo(...node(i / NODES, half(i / NODES)));
        c.closePath();
        c.strokeStyle = '#5a1a24'; // the darkest wool of the fire itself, and no ink: with that it was a picture laid on the cloth
        c.lineWidth = edge;
        c.stroke();
        c.fillStyle = colour;
        c.fill();
        // One stitch of a lighter wool along it.
        c.beginPath();
        for (let i = 1; i < NODES; i++) c.lineTo(...node(i / NODES, -half(i / NODES) * 0.3));
        c.strokeStyle = lit;
        c.lineWidth = 2.6 * size;
        c.stroke();
      }
    },
  };
  const sparks = Array.from({ length: Math.round(9 + size * 9) }, (): Bit => {
    const vx = (Math.random() - 0.5) * 460 * size, vy = -(180 + 420 * Math.random()) * size, colour = ['#f6cf62', '#f0973c', '#e8655f'][Math.floor(Math.random() * 3)], big = (2.4 + 2.6 * Math.random()) * Math.min(1, 0.3 + size * 0.7), ox = (Math.random() - 0.5) * 1.6 * broad;
    return {
      after: lands + Math.random() * 120, lives: 420 + 380 * Math.random(), over: true,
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
