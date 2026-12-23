import { describe, expect, it } from 'vitest';
import { hallFor, placesOf, sizeOf } from './layout';
import type { Card, Clankers, Lane } from './types';

const BODIES = ['tinkerling', 'tungsten_walker', 'embankment', 'foundryman', 'counterweight_walker', 'scout_drone', 'heavy_assembly', 'loop_engine'];

function hall(foe: number, you: number, by: 'you' | 'foe', sent: number, blocked: number): Clankers {
  const cards: Record<string, Card> = {};
  const side = (who: string, n: number) => Array.from({ length: n }, (_, i) => {
    cards[`${who}${i}`] = { name: '', kind: 'chassis', text: '', art: `/x/${BODIES[(i * 3 + n) % 8]}.png`, printed_cost: 1, mounts: i % 4 };
    return `${who}${i}`;
  });
  const robots = { foe: side('foe', foe), you: side('you', you) }, other = by === 'you' ? 'foe' : 'you';
  const lanes = robots[by].slice(0, sent).map((attacker, i) => ({ attacker, blocker: i < blocked ? robots[other][i] : null }) as Lane);
  return { cards, foe: { robots: robots.foe }, you: { robots: robots.you }, yard: ['p'], attack: lanes.length ? { by, lanes } : null } as unknown as Clankers;
}

// The power of a robot that attacked stood under another one's body just when a block was asked for (2026-12-22).
describe('the two numbers of every robot', () => {
  it.each([[1728, 894], [1440, 860], [1280, 680], [390, 800], [360, 596]])('lie on nobody else’s, and they and the figure inside the hall: %i by %i', (w, h) => {
    const at = hallFor(w, h), wrong: string[] = [];
    for (const [foe, you] of [[1, 2], [2, 2], [3, 3], [2, 5], [5, 4], [8, 3], [6, 9], [12, 12]]) {
      for (const by of ['you', 'foe'] as const) {
        const own = by === 'you' ? you : foe, other = by === 'you' ? foe : you;
        for (let sent = 0; sent <= own; sent++) {
          for (let blocked = 0; blocked <= Math.min(sent, other); blocked++) {
            const board = hall(foe, you, by, sent, blocked), places = placesOf(at, board, (who) => board[who].robots);
            const signs = [...places].flatMap(([id, s]) => [-1, 1].map((d) => ({ id, x: s.x + d * s.spread * s.r, y: s.y, r: s.r })));
            if (places.size !== foe + you) wrong.push(`${foe} v ${you}: ${places.size} places`);
            for (const [id, s] of places) { // a robot farthest out stood with its elbow off the screen (2026-12-23)
              const { w: wide } = sizeOf(board.cards[id], s);
              if (s.x - wide / 2 < -0.01 || s.x + wide / 2 > at.w + 0.01) wrong.push(`${foe} v ${you}, ${by} sends ${sent}, ${blocked} blocked: the figure of ${id} outside`);
            }
            signs.forEach((a, i) => {
              if (a.x - a.r < -1 || a.x + a.r > at.w + 1) wrong.push(`${foe} v ${you}, ${by} sends ${sent}, ${blocked} blocked: ${a.id} outside`);
              signs.slice(i + 1).forEach((b) => {
                const near = Math.hypot(a.x - b.x, a.y - b.y) / (a.r + b.r);
                if (a.id !== b.id && near < 0.86) wrong.push(`${foe} v ${you}, ${by} sends ${sent}, ${blocked} blocked: ${a.id} on ${b.id} ${near.toFixed(2)}`);
              });
            });
          }
        }
      }
    }
    expect(wrong).toEqual([]);
  });
});
