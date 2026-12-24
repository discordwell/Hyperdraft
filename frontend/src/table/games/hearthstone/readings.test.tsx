/** On a card across the table "you" is the one who reads it (kit/sides.ts). */
import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import game from './index';
import { Face } from './Face';
import { maybe } from './Hearth';
import type { Card, Hearthstone, Side } from './types';

const star = {
  name: 'Falling Star', kind: 'spell', class: 'Mage', cost: 4, art: '/a.png', trap: null, glow: null,
  text: 'Deal 6 damage to any target. Ember: Deal 2 damage to the enemy hero.', in_play: 'Deal 6 damage to any target.', ember: 'Deal 2 damage to the enemy hero.',
} as unknown as Card;
const theirs = { ...star, across: 'They deal 6 damage to any target. Ember: They deal 2 damage to your hero.', ember_across: 'They deal 2 damage to your hero.' };
const board = { you: { hearth: ['1'] }, foe: { hearth: ['2'] } } as unknown as Hearthstone;

it('turns the words of a card of theirs to who reads them, and of what they burn', () => {
  expect(game.about!(star, '1', board)).toMatchObject({ text: star.text, announced: undefined });
  expect(game.about!(theirs, '2', board)).toMatchObject({ text: theirs.across, announced: theirs.ember_across });
  expect(game.about!({ ...star, across: 'They draw a card.', ember: null, ember_across: null }, '2', board).announced).toBe('');
  expect(game.about!({ ...theirs, now: 3 }, '2', board).text).toBe(`${theirs.across} (Now: 3)`);
});

it('says what a trap of theirs would do to you, and names none that would have sprung by now', () => {
  const side = { traps_unseen: [
    { name: 'Jaws', text: 'When the enemy plays a minion, deal 4 damage to it.', across: 'When you play a minion, they deal 4 damage to it.', left: 2, may: ['7'] },
    { name: 'Snare', text: 'When an enemy minion attacks, it goes back.', left: 1, may: ['8'] }] } as unknown as Side;
  expect(maybe(side, '7')).toBe('It may be:\nJaws (2 left): When you play a minion, they deal 4 damage to it.');
});

it('draws the signs of a card of theirs as it draws yours', () => {
  const signs = (card: Card) => render(<Face id="2" card={card} size="hand" />).container.querySelector('.hs-card')!.innerHTML;
  expect(signs(theirs)).toBe(signs(star));
});
