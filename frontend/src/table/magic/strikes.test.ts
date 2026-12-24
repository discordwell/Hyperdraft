import { expect, it } from 'vitest';
import type { Card, Item } from './shape';
import { blinks, doesOf } from './strikes';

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

// The critic, 2026-12-23: a red skull lay on their Vivien Reid while she was cast, for what she could do turns later.
it('of what comes to stay only what it does as it arrives is told while it is cast', () => {
  const cast = (line: string, text: string, targets: string[] = []) => doesOf({ kind: 'spell', text: '', targets } as unknown as Item, { line, text } as Card);
  expect(cast('Legendary Planeswalker — Vivien', '+1: Look at the top four cards of your library.\n−3: Destroy target artifact, enchantment, or creature with flying.')).toBeNull();
  expect(cast('Creature — Devil', '{T}: This creature deals 1 damage to any target.')).toBeNull();
  expect(cast('Artifact Creature — Construct', 'When this creature dies, destroy target creature.')).toBeNull();
  expect(cast('Creature — Zombie', 'Deathtouch\nWhen this creature enters, destroy target nonblack creature. It can\'t be regenerated.')).toBe('kill');
  expect(cast('Enchantment — Saga', '(As this Saga enters and after your draw step, add a lore counter. Sacrifice after II.)\nI — Destroy all creatures.\nII — Return a creature card.')).toBe('kill');
  expect(cast('Enchantment — Aura', 'Enchant creature\nEnchanted creature can\'t attack or block.', ['knight'])).toBe('hold');
  expect(cast('Sorcery', 'Destroy all creatures.')).toBe('kill');
});

it('only who comes back at once is seen to leave and come down again', () => {
  const back = (text: string, targets = ['knight']) => blinks({ text: '', targets } as unknown as Item, { text } as Card);
  expect(back('Exile target creature you control, then return it to the battlefield under its owner\'s control.\nRebound (If you cast this spell from your hand, exile it as it resolves.)')).toBe(true);
  expect(back('When this creature enters, you may exile target non-Angel creature you control, then return that card to the battlefield under your control.')).toBe(true);
  expect(back('When this creature enters, you may exile target non-Angel creature you control, then return that card to the battlefield under your control.', [])).toBe(false); // it goes for nobody
  expect(back('When this creature enters, exile another target permanent. Return that card to the battlefield under its owner\'s control at the beginning of the next end step.')).toBe(false);
  expect(back('Return target creature to its owner\'s hand.')).toBe(false);
});
