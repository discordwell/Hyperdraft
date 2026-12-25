import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SIGNS as car, uses as carUses, withSigns as inCar } from '../games/draft/manual';
import { SIGNS as cloth, withSigns as onCloth } from '../games/mtg/manual';
import { wornBy } from '../kit/signs';
import type { Card } from './shape';
import { Signs, TERMS } from './signs';
import { printed } from './told';

afterEach(cleanup);

describe.each([['mtg', cloth], ['draft', car]] as const)('the signs of %s', (_, signs) => {
  it('are all drawn, and no two of them alike', () => {
    const drawn = new Map<string, string>();
    for (const [name, draw] of Object.entries(signs)) {
      const { container } = render(<>{draw('2')}</>);
      expect(container.firstElementChild, name).not.toBeNull();
      const lines = [...container.querySelectorAll('path')].map((p) => p.getAttribute('d')).join(' ');
      if (!lines || /^(open|closed|fetches|shut|dusk|cheaper|lamp|die|flag)$/.test(name)) continue; // the arrow is in a flower of what goes for another land; the moon is the end of the turn, as a bead, on whoever leaves then and at the price for that; the others differ in how they stand
      expect(drawn.get(lines), `${name} is drawn as`).toBeUndefined();
      drawn.set(lines, name);
    }
    expect(drawn.size).toBeGreaterThan(20);
  });
});

it('a sentence has its signs in it, and mana stays mana', () => {
  const { container } = render(<>{onCloth('A {W} land, {coin:2}counters, {plate:3/1:hurt}hurt. {R/G}')}</>);
  expect(container.textContent!.replace(/\u2060/g, '')).toBe('A  land, 2counters, 3/1hurt. ');
  expect(container.querySelectorAll('.mx-pip').length).toBe(2);
  expect(container.querySelector('.ty-told-plate [data-way=hurt]')).not.toBeNull();
  expect(render(<>{inCar('{damage:3:foe}')}</>).container.querySelector('[data-to=foe]')?.textContent).toBe('3');
});

it('over the words of a card stand the signs it wears on the table, and not those of what its text only speaks of', () => {
  expect(printed('Flying, vigilance\nWhen this creature enters, target creature gains haste until end of turn.')).toEqual(['flying', 'vigilance']);
  expect(printed('Ward—Pay 2 life. (Whenever …)\nTrample')).toEqual(['trample', 'ward']);
  expect(printed('Menace (This creature can’t be blocked except by two or more creatures.)')).toEqual(['menace']);
  expect(carUses({ text: 'Destroy target creature with flying.' })).toBeFalsy();
});

// Seen on 2026-12-24: held, Attended Knight said "First strike: Hits before creatures without it" twice, from its sign and from its words.
it('what a sign on a card means is told once, with the words of the card', () => {
  const card = { name: 'Attended Knight', text: 'First strike', keywords: ['first strike', "can't block"] } as unknown as Card;
  const { container } = render(<div><Signs card={card} /></div>);
  expect(wornBy(container.firstElementChild!, [card.name, card.text, 'First strike', TERMS['First strike']], TERMS)).toEqual({ lines: ["Can't block"], terms: [] });
});
