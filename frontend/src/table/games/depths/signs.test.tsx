/** Every sign the table can draw stands in `SIGNS`, which the wiki's chapter "The signs" is drawn from. */
import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import * as drawn from './signs';
import { DEPTHS } from './board-state';

const all = Object.values(drawn.SIGNS).map((sign) => sign() as ReactElement<Record<string, unknown>>);
const has = (of: unknown, props: Record<string, unknown> = {}) => all.some((e) => e.type === of && Object.entries(props).every(([k, v]) => e.props[k] === v));

it('names every sign the table can draw for the wiki', () => {
  const made = Object.entries(drawn).filter(([name, it]) => /^[A-Z][a-z]/.test(name) && typeof it === 'function' && name !== 'Price'); // a price is its torpedo and its glass
  expect(made.length).toBeGreaterThan(9);
  expect(made.filter(([, it]) => !has(it)).map(([name]) => name)).toEqual([]);
  expect(drawn.PLATES.filter((is) => !has(drawn.Plate, { is }))).toEqual([]);
  expect(drawn.TUBES.filter((tube) => !has(drawn.Plate, { tube }))).toEqual([]);
  expect(drawn.GUARDS.filter((who) => !has(drawn.Guard, { who }))).toEqual([]);
  expect(DEPTHS.slice(1).filter((depth) => !render(drawn.SIGNS.pennant(depth)).container.querySelector('path[fill]'))).toEqual([]);
});

it('draws no two of them alike', () => {
  const looks = Object.values(drawn.SIGNS).map((sign) => render(<>{sign(3)}</>).container.innerHTML);
  expect(new Set(looks).size).toBe(looks.length);
});

it('puts the signs of a sentence into it, and leaves its words', () => {
  const { container } = render(<>{drawn.withSigns('On a boat: {plate}its hull, {pennant:2}Mid.')}</>);
  expect(container.textContent).toBe('On a boat: 12its hull, Mid.');
  expect(container.querySelectorAll('.dp-chip')).toHaveLength(2);
  expect(drawn.withSigns('No sign at all.')).toBe('No sign at all.');
});
