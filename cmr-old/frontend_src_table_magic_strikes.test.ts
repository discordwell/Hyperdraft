import { expect, it } from 'vitest';
import type { Card, Item } from './shape';
import type { MagicBoard } from './shape';
import { clockOf } from './clock';
import { blinks, blowOf, doesOf, goes } from './strikes';

const does = (text: string, said = '') => doesOf({ text: said } as Item, { text } as Card);

// Travel Preparations killed what it made larger: its flashback's reminder says "exile it".
it('what a spell does is read from what happens, not from its costs, its moment or its reminders', () => {
  expect(does('Put a +1/+1 counter on each of up to two target creatures.\nFlashback {1}{W} (You may cast this card from your graveyard for its flashback cost. Then exile it.)')).toBe('grow');
  expect(does('Whenever this creature deals combat damage to a player, destroy target nonblack creature that player controls.')).toBe('kill');
  expect(does('Exile target creature. Its controller gains life equal to its power.')).toBe('kill');
  expect(does('Exile target creature you control, then return it to the battlefield under its owner\'s control.')).toBe('back');
  expect(does('Combustion Technique deals damage equal to 2 plus the number of Lesson cards in your graveyard to target creature. If that creature would die this turn, exile it instead.')).toBe('burn');
  expect(does('Counter target spell unless its controller pays {3}. If that spell is countered this way, exile it.')).toBe('stop');
  expect(does('Enchant creature\nYou control enchanted creature.')).toBe('seize');
  expect(does('When Keiga dies, gain control of target creature.')).toBe('seize');
  expect(does('Gain control of target creature with mana value 3 or less until end of turn. Untap that creature. It gains haste until end of turn.')).toBe('seize');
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

// The critic, 2026-12-24: the blow that ended a match was "a blow like every other".
it('the blow that ends the match is known before it lands: it is drawn back for longer, and held where it lands', () => {
  const side = (id: string, life: number) => ({ id, life, creatures: [], lands: [], others: [] });
  const board = { active: 'you', you: side('p1', 20), foe: side('p2', 3), cards: { bear: { name: 'Bear', damage: 0 } } } as unknown as MagicBoard, blow = (n: number) => blowOf({ kind: 'blow', source: 'bear', targets: ['p2'], blows: [['bear', 'p2', n]] }, board);
  const [common, last] = [blow(2), blow(3)], ms = (beat: typeof last) => 390 * Number(beat.lasts), [a, b] = [clockOf(ms(common), common), clockOf(ms(last), last)];
  expect([common.last, last.last]).toEqual([false, true]);
  expect(b.wind).toBeGreaterThan(3 * a.wind);
  expect(b.felt - b.lands).toBeGreaterThan(3 * (a.felt - a.lands));
  expect(ms(last) - ms(common)).toBeLessThan(1500);
  // Once back it stays there, and its keyframes stay in order whoever strikes.
  for (const way of ['run', 'swoop', 'pounce', 'ram', 'dash', 'slide', 'throw'] as const) {
    const at = goes(way, 300, -200, b).map((k) => Number(k.offset));
    expect(at).toEqual([...at].sort((x, y) => x - y));
  }
});
