import { expect, it } from 'vitest';
import type { Card, Item } from './shape';
import { doesOf } from './strikes';

const does = (text: string, said = '') => doesOf({ text: said } as Item, { text } as Card);

// Travel Preparations killed what it made larger: its flashback's reminder says "exile it".
it('what a spell does is read from what happens, not from its costs, its moment or its reminders', () => {
  expect(does('Put a +1/+1 counter on each of up to two target creatures.\nFlashback {1}{W} (You may cast this card from your graveyard for its flashback cost. Then exile it.)')).toBe('grow');
  expect(does('Whenever this creature deals combat damage to a player, destroy target nonblack creature that player controls.')).toBe('kill');
  expect(does('Exile target creature. Its controller gains life equal to its power.')).toBe('kill');
  expect(does('Exile target creature you control, then return it to the battlefield under its owner\'s control.')).toBe('back');
  expect(does('Combustion Technique deals damage equal to 2 plus the number of Lesson cards in your graveyard to target creature. If that creature would die this turn, exile it instead.')).toBe('burn');
  expect(does('Counter target spell unless its controller pays {3}. If that spell is countered this way, exile it.')).toBe('stop');
  expect(does('', 'Sacrifice: 1 damage')).toBe('burn');
  expect(does('', 'Look at target opponent\'s hand. You may exile a nonland card from it until this creature leaves the battlefield.')).toBeNull();
});
