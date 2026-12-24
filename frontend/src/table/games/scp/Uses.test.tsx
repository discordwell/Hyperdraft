import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SIGNS } from './marks';
import { Uses, usesOf } from './Uses';
import uses from './uses.json';

const all = Object.keys(uses).map((name) => ({ name, text: '' }));

describe('what a card is for, in signs', () => {
  it('uses only signs the house has', () => {
    for (const card of all) for (const { when, what } of usesOf(card)) for (const { is } of [...when, ...what]) expect(SIGNS, `${card.name}: ${is}`).toHaveProperty(is);
  });

  it('says when before what, and what is crossed out', () => {
    expect(usesOf({ name: 'The Janitor Who Knows Too Much', text: '' })).toEqual([{ when: [{ is: 'back', n: '', not: false }], what: [{ is: 'card', n: '+1', not: false }, { is: 'coin', n: '+2', not: false }], or: false }]);
    expect(usesOf({ name: 'The Broken Curfew', text: '' })[0].what[1]).toEqual({ is: 'close', n: '', not: true });
    expect(renderToStaticMarkup(<Uses of={{ name: 'The Press Conference', text: '' }} />)).toMatch(/data-is="eye".*<i>\/<\/i>.*data-is="coin".*\+4/);
  });

  it('goes by the words this match has given a card', () => {
    expect(usesOf({ name: 'The Mirror That Interviews You', text: 'It has gone back to your hand once. The next time it is found, it is stolen.' })).toEqual([]);
  });

  it('is short enough to stand on a third of a card: three lines at most, one sign and its number each', () => {
    for (const card of all) {
      expect(usesOf(card).flatMap(({ what }) => what).length, card.name).toBeLessThanOrEqual(2);
      for (const { when } of usesOf(card)) expect(when.length, card.name).toBeLessThanOrEqual(2);
    }
  });
});
