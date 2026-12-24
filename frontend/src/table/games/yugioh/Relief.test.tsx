/** The floor is this match's own: both leaders are in it, and what a life has lost stays in the stone. */
import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import DOOR from './door.json';
import { courtOf } from './layout';
import { Relief, scars } from './Relief';
import { Place3 } from './Slab';

it('every deck of the door has its leader in the floor, on either side', () => {
  for (const id of Object.keys(DOOR)) for (const side of ['you', 'foe'] as const) {
    const play = { board: { you: { life: 8000 }, foe: { life: 8000 } }, table: { page: { decks: { you: { id }, foe: { id } } } } } as unknown as Play;
    const { container } = render(<Here.Provider value={play}><Place3.Provider value={courtOf(1728, 894)}><Relief side={side} /></Place3.Provider></Here.Provider>);
    expect(container.querySelector('.yg-relief')?.getAttribute('src')).toMatch(new RegExp(`relief-${id}`));
    expect(container.querySelector('.yg-scars')).toBeNull();
  }
});

it.each([['at a desk', 1728, 894], ['on a phone', 390, 804], ['on a phone on its side', 844, 350]])('each blow opens the stone further, and life that is gained closes it, %s', (_where, w, h) => {
  const court = courtOf(w, h), at = (life: number) => scars(court, 'you', life).reduce((sum, s) => sum + s.open, 0);
  expect(at(8000)).toBe(0);
  const lives = [7500, 6900, 5000, 3100, 900], opens = lives.map(at);
  expect(opens).toEqual([...opens].sort((a, b) => a - b));
  expect(new Set(opens).size).toBe(lives.length);
  expect(at(9200)).toBe(0);
  const water = court.project(0, 0, 0)[1];
  for (const side of ['you', 'foe'] as const) for (const { d } of scars(court, side, 100)) for (const [, y] of d.matchAll(/[ML][\d.-]+ ([\d.-]+)/g)) expect(side === 'you' ? +y > water : +y < water).toBe(true);
});
