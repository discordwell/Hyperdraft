import { expect, it } from 'vitest';
import { fracture, type Point } from './paint/fracture';
import { dealt, type Hearthstone } from './types';

const area = (path: Point[]) => Math.abs(path.reduce((s, [x, y], i) => { const [a, b] = path[(i + 1) % path.length]; return s + x * b - a * y; }, 0)) / 2;

it('breaks a window into pieces that fill the hole they leave, at a desk and on a phone', () => {
  for (const [w, h, rise, rays] of [[290, 432, 124, 15], [92, 94, 38, 11], [106, 196, 42, 11]]) {
    for (let seed = 0; seed < 40; seed++) {
      const { pieces, hole, cracks } = fracture(w, h, rise, seed, rays), all = pieces.reduce((s, p) => s + area(p.path), 0);
      expect(all / area(hole)).toBeCloseTo(1, 1);
      expect(area(hole)).toBeGreaterThan(w * h * 0.5);
      expect(cracks.length).toBeGreaterThan(rays * 3);
    }
  }
});

it('tells a blow and not the life that was left', () => {
  const side = (life: number, armor: number, damage_this_turn: number) => ({ life, armor, damage_this_turn });
  const board = (turn: number, foe: object) => ({ turn, active: 'you', you: side(30, 0, 0), foe }) as unknown as Hearthstone;
  expect(dealt(board(7, side(7, 0, 3)), board(7, side(0, 0, 17)), 'foe')).toBe(14);
  expect(dealt(board(7, side(9, 3, 6)), board(8, side(8, 3, 1)), 'foe')).toBe(1); // it counts anew each turn
  expect(dealt(board(7, side(9, 0, 0)), board(7, side(12, 0, 0)), 'foe')).toBe(0);
});
