/** Who comes out of a graveyard rises out of that pile (the critic, 2026-12-24: a dragon came back from the dead like anybody): grey until it is up, with what lay
 *  over it coming along, and the pile gives after it. */
import type { Bit } from './bits';
import type { MagicBoard } from './shape';

/** In whose graveyard it lies. */
export const graveOf = (board: MagicBoard, id: string): 'you' | 'foe' | null => (board.you.graveyard.includes(id) ? 'you' : board.foe.graveyard.includes(id) ? 'foe' : null);

interface Point { x: number; y: number }
const UP = 430; // ms that a wisp is on its way
/** Wisps that go up out of the pile behind it, each on a curve of its own. `to`: where it is just now, null when it is gone. */
export function wisps(from: Point, to: () => Point | null, wide: number): Bit[] {
  let is: Point | null = null, seen = 0;
  const goal = () => { const now = performance.now(); if (now - seen > 4) { seen = now; is = to() ?? is; } return is; }; // asked once for each picture
  return Array.from({ length: 9 }, (_, i): Bit => {
    const side = (i - 4) / 4, aside = side * (18 + Math.random() * 30), bows = (i % 2 ? 1 : -1) * (24 + Math.random() * 46), colour = i % 3 === 0 ? '#fff6e2' : i % 3 === 1 ? '#8a6fd0' : '#4b3a86', thick = 3 + Math.random() * 5;
    return {
      after: i * 22, lives: UP + 170, over: true,
      draw(c, t) {
        const goes = goal();
        if (!goes) return;
        const dx = goes.x - from.x, dy = goes.y - from.y, far = Math.hypot(dx, dy) || 1;
        const at = (q: number): Point => { const bow = Math.sin(q * Math.PI) * bows + aside * q; return { x: from.x + side * wide * 0.4 * (1 - q) + dx * q - (dy / far) * bow, y: from.y + dy * q + (dx / far) * bow }; };
        const head = Math.min(1, t / UP) ** 0.8, tail = Math.max(0, (t - 170) / UP) ** 0.9, n = 12;
        c.fillStyle = colour;
        c.beginPath();
        const way = Array.from({ length: n + 1 }, (_, k) => at(tail + (head - tail) * (k / n)));
        for (const k of [1, -1]) for (let j = 0; j <= n; j++) {
          const p = way[k > 0 ? j : n - j], q = (k > 0 ? j : n - j) / n, w = (thick * Math.sin(Math.PI * Math.min(1, q * 0.92 + 0.04)) * k);
          c.lineTo(p.x - (dy / far) * w, p.y + (dx / far) * w);
        }
        c.closePath();
        c.fill();
      },
    };
  });
}

const DEAD = 'grayscale(1) brightness(.34) sepia(.5) hue-rotate(205deg) contrast(1.1)';
/** The card that is held up has no colour yet, and gets it once it is there. */
export const revives = (face: Element | null): void => void face?.animate([{ filter: DEAD }, { filter: DEAD, offset: 0.42 }, { filter: 'grayscale(0) brightness(1.35) sepia(0) hue-rotate(0deg) contrast(1)', offset: 0.8 }, { filter: 'none' }], { duration: 720 });
/** The pile it lay in heaves, and settles. */
export const heaves = (pile: HTMLElement): void => void pile.animate?.([{ transform: 'none' }, { transform: 'translateY(-5px) rotate(-5deg) scale(1.08)', offset: 0.2 }, { transform: 'translateY(2px) rotate(4deg) scale(.94)', offset: 0.45 }, { transform: 'translateY(-1px) rotate(-2deg)', offset: 0.7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out', composite: 'add' });
