import { expect, it } from 'vitest';
import { abilitySays, cardSays, onIt, strikeSays } from './says';
import type { Card, PokemonBoard, Strike } from './types';

const mon = (more: Partial<Card>): Card => ({ name: 'Charmander', kind: 'Pokémon', type: 'Fire', text: '', art: '', hp: 70, hp_left: 70, ...more });
const ember = (more: Partial<Strike>): Strike => ({ name: 'Ember', cost: ['Fire'], text: '', damage: 30, paid: true, missing: [], now: 30, now_most: 30, leaves: 40, ...more });
const says = (a: Partial<Strike>, at: Partial<Card> = {}, by: Partial<Card> = {}, whose: 'you' | 'foe' = 'you') => strikeSays(ember(a), mon(by), mon({ name: 'Grookey', type: 'Grass', ...at }), whose).replace(/\u00a0/g, ' ');

it('says what the attack does to whom, from what to what', () => {
  expect(says({})).toBe('30 damage to Grookey: 70 → 40 HP.');
  expect(says({ now: 70, now_most: 70, leaves: 0, knocks_out: true }, { hp_left: 60 })).toBe('70 damage to Grookey, which has 60 HP: Knocked Out.');
  expect(says({ attacks_twice: true, leaves: 10 })).toBe('30 damage, and 30 again, to Grookey: 70 → 10 HP.');
  expect(says({ now: 10 })).toBe('10 to 30 damage to Grookey, which has 70 HP.');
  expect(says({ now: 0, now_most: 240, knocks_out: true, leaves: 70 })).toBe('Up to 240 damage to Grookey, which has 70 HP: it can be Knocked Out.');
  expect(says({ now: 0, now_most: 100, anywhere: true }, {}, {}, 'foe')).toBe('Up to 100 damage to any one of your Pokémon.');
});

it('says what is lacking, and what holds it back', () => {
  expect(says({ paid: false, missing: ['Fire', 'Fire'] })).toBe('Needs 2 Fire Energy more. Then 30 damage to Grookey: 70 → 40 HP.');
  expect(says({ paid: false, missing: ['Fire', 'Colorless', 'Colorless'], now: 0, now_most: 0, text: 'Draw a card.' })).toBe('Needs 1 Fire Energy more, and 2 of any kind.\nDraw a card.');
  expect(says({ paid: false, missing: ['Colorless'] })).toMatch(/^Needs 1 Energy more, of any kind\. Then /);
  expect(says({ cannot: "Charmander can't attack this turn" })).toBe("Charmander can't attack this turn. Otherwise 30 damage to Grookey: 70 → 40 HP.");
  expect(says({}, {}, { hurts_itself_on_tails: 30 })).toBe('30 damage to Grookey: 70 → 40 HP.\nCharmander is Confused.');
});

it('says how the number came to be', () => {
  const of = (more: object) => ({ from: 30, adds: [], doubled: false, resisted: 0, ...more });
  expect(says({ made_of: of({}) })).toBe('30 damage to Grookey: 70 → 40 HP.');
  expect(says({ now: 60, now_most: 60, leaves: 10, weakness: true, made_of: of({ doubled: true }) })).toBe('60 damage to Grookey: 70 → 10 HP.\n30, doubled: Grookey is weak to Fire.');
  expect(says({ now: 60, now_most: 60, leaves: 10, made_of: of({ adds: [{ name: 'Defiance Band', n: 30 }] }) })).toMatch(/\n30 \+ 30 \(Defiance Band\)\.$/);
  expect(says({ now: 70, now_most: 70, leaves: 0, made_of: of({ from: 100, resisted: 30 }) })).toMatch(/\n100, 30 less: Grookey resists Fire\.$/);
  expect(says({ now: 0, now_most: 0, leaves: 70, nothing: 'Safeguard lets no damage from a Pokémon ex through' })).toBe('0 damage: Safeguard lets no damage from a Pokémon ex through.');
});

it('counts damage counters by themselves', () => {
  expect(says({ now: 0, now_most: 0, counters: 70, leaves: 0, knocks_out: true, text: 'Put 7 damage counters on it.' })).toBe('7 damage counters on Grookey, which has 70 HP: Knocked Out.');
  expect(says({ now: 0, now_most: 0, counters: 70, leaves: 30 }, { hp_left: 100 })).toBe('7 damage counters on Grookey: 100 → 30 HP.');
});

it('says why an Ability cannot be used', () => {
  const safe = mon({ ability: { name: 'Safeguard', text: 'Prevent it.' } });
  expect(abilitySays(safe, null)).toBe('Prevent it.');
  expect(abilitySays(safe, 'Used this turn')).toBe('Used this turn.\nPrevent it.');
  expect(abilitySays({ ...safe, ability_silenced: true, silenced_by: 'Flutter Mane' }, undefined)).toBe('Flutter Mane takes this Ability away.\nPrevent it.');
});

it('says what a Pokémon has on it, and until when it is held back', () => {
  const on = (more: Partial<Card>, turn: 'you' | 'foe' = 'you') => onIt(mon({ side: 'you', place: 'active', ...more } as Partial<Card>), { whose_turn: turn } as PokemonBoard);
  expect(on({})).toBe('');
  expect(on({ energy: [{ type: 'Fire' }, { type: 'Fire' }, { type: 'Water' }] as Card['energy'], conditions: ['Asleep', 'Burned', 'Poisoned'] })).toBe('On it: 2 Fire Energy and 1 Water Energy.\nIt is Asleep, Burned and Poisoned.');
  expect(on({ notes: ["Can't attack"] })).toBe("It can't attack this turn.");
  expect(on({ notes: ["Can't retreat", 'Attacks and retreat cost 1 more'] }, 'foe')).toBe("It can't retreat in its next turn.\nIts attacks and its retreat each cost 1 Energy more in its next turn.");
  expect(on({ ability_silenced: true, silenced_by: 'Flutter Mane' })).toBe('Flutter Mane takes its Ability away.');
});

it('says every attack of a card with its printed damage, and the Hit Points that are left', () => {
  const attacks = [{ name: 'Scratch', cost: ['Colorless'], text: '', printed: '20' }, { name: 'Evolution', cost: ['Colorless'], text: 'Search your deck.', printed: '' }] as unknown as Card['attacks'];
  expect(cardSays(mon({ stage: 'Basic', attacks, retreat: 1, weakness: 'Water', hp_left: 50 }))).toEqual({ line: 'Basic · Fire · 50 of 70 HP', text: 'Scratch 20.\nEvolution: Search your deck.\nWeak to Water. Retreats for 1 Energy.' });
  expect(cardSays(mon({ stage: 'Basic', prizes: 2 })).text).toContain('When it is Knocked Out, the other side takes 2 Prize cards.');
});
