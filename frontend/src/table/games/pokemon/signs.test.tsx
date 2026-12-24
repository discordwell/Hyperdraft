/** The signs of this table: each has a thing of its own to say, and stands in the wiki. */
import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { force } from './Mon';
import { SIGNS, platesOf, withSigns } from './manual';
import { MARKS } from './says';
import { Back, COLOURS, CONDITIONS, Coin, ConditionSign, Counters, FlagSign, Glyph, MARK_SIGNS, MarkSign, PersonSign, SwapSign, WeakSign } from './signs';
import type { Type } from './types';

const drawn = (node: React.ReactNode) => render(<>{node}</>).container;
const lines = (node: React.ReactNode) => [...drawn(node).querySelectorAll('path')].map((p) => p.getAttribute('d')).join('|');

it('stands in the wiki, whichever the table can draw', () => {
  const all = Object.keys(SIGNS).map((name) => lines(withSigns(`{${name}:2}`)));
  const table = {
    ...Object.fromEntries((Object.keys(COLOURS) as Type[]).map((type) => [type, <Glyph type={type} />])), ...Object.fromEntries(Object.keys(CONDITIONS).map((name) => [name, <ConditionSign name={name} />])),
    ...Object.fromEntries(Object.keys(MARK_SIGNS).map((note) => [note, <MarkSign note={note} />])), person: <PersonSign />, flag: <FlagSign />, swap: <SwapSign />, burst: <WeakSign />, back: <Back />, heads: <Coin heads />, tails: <Coin heads={false} />,
  };
  expect(Object.entries(table).filter(([, sign]) => { const d = lines(sign); return !d || !all.some((one) => one === d); }).map(([name]) => name)).toEqual([]);
  expect(Object.keys(MARK_SIGNS).sort()).toEqual(Object.keys(MARKS).sort());
  expect(drawn(withSigns('{counters:70}')).innerHTML).toContain(drawn(<Counters n={70} />).innerHTML);
});

// The flame of Burned, the bolt of Paralyzed and the drop of Poisoned were those of the Energy that lies on the same card (2026-12-23).
it('is one for each thing', () => {
  const shapes = [...(Object.keys(COLOURS) as Type[]).map((type) => <Glyph type={type} />), ...Object.keys(CONDITIONS).map((name) => <ConditionSign name={name} />), ...Object.keys(MARK_SIGNS).map((note) => <MarkSign note={note} />)].map(lines);
  expect(new Set(shapes).size).toBe(shapes.length);
});

it('stands in a sentence with its number, and leaves other words alone', () => {
  expect(drawn(withSigns('Does {force:30}damage, {person::used}done.')).textContent).toBe('Does 30damage, done.');
  expect(drawn(withSigns('{person::used}')).querySelector('[data-used]')).toBeTruthy();
  expect(withSigns('Draw a card.')).toBe('Draw a card.');
});

it('says over the sentence of a card what its plates say', () => {
  const box = drawn(platesOf({ text: 'Dive (Ability): Draw.\nGust (2 Colorless): 10 damage.\nBalloon Blast (2 Psychic, 1 Fire): 30× damage. This attack does 30 damage for each.\nGhost Eye (1 Psychic): Put 7 damage counters on your opponent\'s Active Pokémon.' }));
  expect([...box.children].map((e) => [[...e.querySelectorAll('[data-type]')].map((b) => (b as HTMLElement).dataset.type).join(' '), e.querySelector('b, .pk-counter')?.textContent])).toEqual([['Colorless Colorless', '10'], ['Psychic Psychic Fire', '30×'], ['Psychic', '70']]);
  expect(platesOf({ text: 'Draw 7 cards.' })).toBeFalsy();
});

// "Ready" looked ahead to a turn in which nobody knew yet whom the attack would meet, and the page fell over (2026-12-24).
it('an attack whose number nobody knows yet has its printed one', () => {
  const unsure = { unsure: true } as unknown as number;
  expect(force({ name: 'Photon Blaster', cost: [], text: '', printed: '220', now: unsure, now_most: unsure } as never)).toEqual({ n: '220', upTo: false });
});
