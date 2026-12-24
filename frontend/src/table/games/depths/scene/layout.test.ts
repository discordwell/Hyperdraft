/** Where the boats lie. */
import { expect, it } from 'vitest';
import type { Card, DepthsBoard } from '../board-state';
import { Berths, measure } from './layout';

const boat = (name: string, depth: number): Card => ({ name, kind: 'boat', power: 1, hull: 2, depth, seen: true, known: true, art: '' }) as unknown as Card;
/** So many boats of either side at one depth of a phone: how much of a boat's length lies over its neighbour's, at worst. */
function crossing(you: number, foe: number, depth: number, name = 'Escort Frigate'): number {
  const mine = Array.from({ length: you }, (_, i) => `y${i}`);
  const theirs = Array.from({ length: foe }, (_, i) => `t${i}`);
  const board = { you: { boats: mine }, foe: { boats: theirs }, cards: Object.fromEntries([...mine, ...theirs].map((id) => [id, boat(name, depth)])) } as unknown as DepthsBoard;
  const row = [...new Berths().lay(board, measure(390, 844)).values()].sort((a, b) => a.x - b.x);
  for (const b of row) expect(b.x - b.long / 2 >= 0 && b.x + b.long / 2 <= 390).toBe(true);
  return Math.max(...row.slice(1).map((b, i) => 1 - (b.x - row[i].x) / ((b.long + row[i].long) / 2)));
}

// On 2026-12-23 three boats at the Surface of a phone lay in a heap at its left edge, with nobody in the right half.
it.each([[2, 0], [3, 0], [0, 3], [3, 1], [1, 3], [3, 2]])('%i of mine and %i of theirs at the Surface of a phone lie beside each other', (you, foe) => {
  expect(crossing(you, foe, 0)).toBeLessThan(0.2);
});
