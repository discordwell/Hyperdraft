import { expect, it } from 'vitest';
import { COMES_MS, countOf, countedBy, endsMs, heardOf, whenAt } from './last-count';
import type { Step } from '../../types';
import type { CatsBoard } from './types';

const ended = (you: number, foe: number, phase = 'over') => [{ board: { phase, you: { score: you }, foe: { score: foe } } }] as unknown as Step<CatsBoard>[];

it('is open to its last moment where one point decides, and is not where twenty do', () => {
  const close = countOf(19, 18), clear = countOf(29, 8), alone = (count: typeof close, least: number) => count.ms - whenAt(count, least);
  expect(alone(close, 18)).toBeGreaterThan(150); // the last tick is waited for
  expect(alone(close, 18) / close.ms).toBeLessThan(0.3);
  expect(alone(clear, 8) / clear.ms).toBeGreaterThan(0.7);
});

it('goes up from where both begin to the higher of the two and never back, at the time each number is heard', () => {
  for (const [you, foe] of [[3, 2], [29, 8], [7, 8], [19, 19], [62, 40], [-3, 15], [-8, -2], [0, 0]]) {
    const count = countOf(you, foe), seen = Array.from({ length: 400 }, (_, i) => countedBy(count, i * 3)), who = `${you} to ${foe}`;
    expect(seen[0], who).toBe(count.ms ? count.from : Math.max(you, foe));
    expect(seen[seen.length - 1], who).toBe(Math.max(you, foe));
    expect(seen.every((n, i) => !i || n >= seen[i - 1]), who).toBe(true);
    for (const n of heardOf(count)) expect(countedBy(count, whenAt(count, n)), `${who}: ${n}`).toBe(n);
    expect(count.top === count.from || heardOf(count).includes(count.top), who).toBe(true);
  }
});

it('nobody waits longer for the last page than the count needs, and where somebody gave up less than a second', () => {
  for (const [you, foe] of [[3, 2], [29, 8], [70, 69], [-8, -2], [0, 0]]) expect(endsMs(ended(you, foe)), `${you} to ${foe}`).toBeLessThan(2400);
  expect(endsMs(ended(3, 2))).toBeLessThan(endsMs(ended(29, 8)));
  expect(endsMs(ended(12, 9, 'answer'))).toBeLessThan(Math.min(1000, COMES_MS + 500));
});
