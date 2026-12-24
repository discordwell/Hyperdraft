import { expect, it } from 'vitest';
import { fit } from './Ground';
import type { Card } from './types';

const card = (art: string, attacks: number, ability = false) => ({ art: `pokemon/${art}`, attacks: Array.from({ length: attacks }, () => ({})), ability: ability ? { name: '', text: '' } : null }) as unknown as Card;

it('a small printed picture grows until it reaches the boxes, however many there are, and shows nothing of the card beside it', () => {
  for (const [art, attacks, ability] of [['me1-48', 1, false], ['sv6-14', 2, false], ['swsh12-68', 1, true], ['sv6-17', 1, false]] as const) {
    const { grown, middle, ends } = fit(card(art, attacks, ability));
    const boxes = 1 - (attacks === 2 ? 0.41 : ability ? 0.34 : 0.23);
    expect(ends).toBeGreaterThan(boxes - 0.05);
    expect(middle - 0.466 / grown).toBeGreaterThanOrEqual(0.0879);
    expect(middle + 0.466 / grown).toBeLessThanOrEqual(0.9121);
  }
  expect(fit(card('me1-48', 1)).grown).toBeGreaterThan(fit(card('sv6-14', 2)).grown);
});

it('a picture that fills its card stays as it is, down to its first printed word', () => {
  expect(fit(card('sv1-245', 1, true))).toEqual({ framed: false, grown: 1, middle: 0.5, ends: 0.53 });
  expect(fit(card('sv1-211', 1)).ends).toBeGreaterThan(fit(card('sv8pt5-165', 2)).ends);
});
