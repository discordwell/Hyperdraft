import { describe, expect, it } from 'vitest';
import { COMING_MS, comingOf, type Coming, type McCard } from '../board';
import { STANDS, comes } from './giants';

const card = (kind: McCard['kind'], attack: number, health: number, ...keywords: string[]) => ({ name: 'x', kind, attack, health, max_health: health, keywords, says: '', text: '' }) as McCard;

describe('the largest', () => {
  it('come out of the ground, out of the sky or as a weight, and nobody smaller does', () => {
    expect(comingOf(card('monster', 6, 6))).toBe('ground');
    expect(comingOf(card('monster', 7, 7, 'Flies'))).toBe('sky');
    expect(comingOf(card('folk', 5, 7))).toBe('falls');
    expect(comingOf(card('monster', 4, 5))).toBeUndefined();
    expect(comingOf(card('building', 0, 12))).toBeUndefined();
  });

  it.each(Object.keys(COMING_MS) as Coming[])('by %s: hidden or far off at first, and in the end exactly where they stand', (way) => {
    expect(Math.abs(comes(way, 0).up)).toBeGreaterThan(2);
    expect(STANDS[way]).toBeLessThan(0.6); // the rest of the time it is seen
    const end = comes(way, 1);
    for (const v of Object.values(end)) expect(v).toBeCloseTo(0, 5);
  });
});
