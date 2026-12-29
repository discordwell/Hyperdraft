import { expect, it } from 'vitest';
import { plainly, saysItself } from './plainly';

const says = (name: string, text: string) => plainly({ name, text }).map((l) => (l.lead ? `${l.also ? '+ ' : ''}${l.lead}${l.means ? ': …' : ''}` : l.text));

// Decided by the coordinator, 29 December 2026: "nobody can choose what to give back without knowing what it does".
it('a card one may choose says what its words mean while it has room, and always all of its own', () => {
  expect(says('Crocanura', 'Reach (This creature can block creatures with flying.)\nEvolve (Whenever a creature you control enters, put a counter on it.)')).toEqual(['Reach: …', 'Evolve: …']);
  expect(says('Into the Roil', 'Kicker {1}{U} (You may pay more.)\nReturn target nonland permanent to its owner\'s hand.')).toEqual(['Kicker {1}{U}: …', 'Return target nonland permanent to its owner\'s hand.']);
  expect(says('Boon', 'Creatures you control gain trample until end of turn.')).toEqual(['Creatures you control gain trample until end of turn.', '+ Trample: …']);
  const long = `Flying, lifelink\n${'It does a thing and then another. '.repeat(6).trim()}`;
  expect(says('Long', long)).toEqual(['Flying', 'Lifelink', long.split('\n')[1]]);
  expect([saysItself({ name: 'Bird', text: 'Flying' }, 'Flying'), saysItself({ name: 'Long', text: long }, 'Flying')]).toEqual([true, false]);
});
