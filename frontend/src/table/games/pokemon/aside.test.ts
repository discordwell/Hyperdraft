import { expect, it } from 'vitest';
import type { Step } from '../../types';
import { isAside, lane } from './aside';
import { beat, striker } from './beat';
import { insideOf, toYou } from '../../Log';
import pokemon from './index';
import type { PkBeat, PokemonBoard } from './types';

const mon = (name: string) => ({ name, kind: 'Pokémon', hp_left: 100 });
const board = {
  phase: 'main', whose_turn: 'foe',
  you: { active: 'mine', bench: ['benched'], hand: [], hand_size: 4, prizes_left: 6, discard: [] },
  foe: { active: 'theirs', bench: ['monkey', 'monkey2'], hand: [], hand_size: 4, prizes_left: 6, discard: [] },
  cards: { mine: mon('Iron Hands ex'), benched: mon('Raikou'), theirs: mon('Kirlia'), monkey: mon('Munkidori'), monkey2: mon('Munkidori') },
} as unknown as PokemonBoard;
const step = (kind: string, beats: Partial<PkBeat>[], more: object = {}) =>
  ({ n: 1, by: 'foe', kind, label: '', source: null, targets: [], placement: null, undoes: null, board, beats, ...more }) as unknown as Step<PokemonBoard>;
const told = (s: Step<PokemonBoard>, i = 0) => beat(s.beats[i] as unknown as Record<string, unknown>, board, s)!;

const adrena: Partial<PkBeat>[] = [
  { kind: 'strike', by: 'monkey', name: 'Adrena-Brain', type: 'Darkness', at: ['mine'], n: 20 }, { kind: 'counters', on: 'mine', n: 20, left: 80 }, { kind: 'heal', on: 'theirs', n: 20, left: 100 },
];

it('keeps aside what is only theirs, and nothing that touches you or is an attack', () => {
  const aside = (kind: string, one: Partial<PkBeat>) => isAside(one as PkBeat, board, step(kind, [one]));
  for (const kind of ['find', 'recover', 'discard', 'draw'] as const) expect(aside('pick', { kind, seat: 'foe', n: 1 })).toBe(true);
  expect(aside('ability', { kind: 'strike', by: 'theirs', name: 'Psychic Embrace', at: ['theirs'] })).toBe(true);
  expect(aside('pick', { kind: 'counters', on: 'theirs', n: 20 })).toBe(true);
  expect(aside('ability', { kind: 'strike', by: 'monkey', at: ['benched'] })).toBe(false);
  expect(aside('attack', { kind: 'strike', by: 'theirs', at: [] })).toBe(false);
  expect(aside('pick', { kind: 'counters', on: 'mine', n: 20 })).toBe(false);
  for (const kind of ['damage', 'ko', 'prize', 'status'] as const) expect(aside('attack', { kind, on: 'mine', seat: 'foe', n: 1 })).toBe(false);
});

// Twenty damage from Adrena-Brain was the same small sticker as what their own Pokémon paid (2026-12-23).
it('lets counters they put on yours fall like a blow, for longer than anything that is only theirs', () => {
  const s = step('pick', adrena), falls = told(s, 1), heals = told(s, 2);
  expect(falls).toMatchObject({ struck_by: 'monkey', type: 'Darkness', set: { 'mine.hp_left': 80 } });
  expect(falls.aside).toBeUndefined();
  expect(heals.aside).toBe(true);
  expect(falls.lasts!).toBeGreaterThan(2 * heals.lasts!);
  expect(told(step('pick', [{ kind: 'counters', on: 'theirs', n: 20, left: 80 }])).struck_by).toBeUndefined();
});

// The second Munkidori used its Ability, and the counters flew from the first (2026-12-23).
it('knows which of two alike used the Ability', () => {
  const used = step('ability', [{ kind: 'strike', by: 'monkey2', name: 'Adrena-Brain', at: ['theirs'] }]);
  const steps = [step('energy', []), used, step('part', []), step('pick', adrena)].map((s, n) => ({ ...s, n }));
  expect(striker(steps, steps[3], adrena[0] as PkBeat)).toBe('monkey2');
  expect(striker([steps[0], { ...steps[3], n: 1 }], { ...steps[3], n: 1 }, adrena[0] as PkBeat)).toBe('monkey');
});

it('lets their cards pass beside the one in front, on a desk and on a phone', () => {
  const desk = lane({ x: 630, y: 40 }, { x: 1010, y: 380 }, { right: 760 }, 45), phone = lane({ x: 200, y: 30 }, { x: 360, y: 30 }, undefined, 28, 90);
  for (let q = 0.3; q <= 1; q += 0.05) expect(desk(q).x - 45).toBeGreaterThan(q < 0.4 ? 700 : 760);
  expect(phone(0.5).y).toBeCloseTo(90);
  expect([desk(0), desk(1)]).toEqual([{ x: 630, y: 40 }, { x: 1010, y: 380 }]);
});

it('says in words what a step of theirs did', () => {
  const says = (kind: string, beats: Partial<PkBeat>[], more: object = {}) => pokemon.tell!(step(kind, beats, more), board);
  expect(says('pick', [{ kind: 'discard', seat: 'foe', names: ['Kirlia'], asked_by: 'Refinement' }])).toBe('discards Kirlia for Refinement');
  expect(says('pick', [{ kind: 'recover', seat: 'foe', names: ['Water Energy', 'Water Energy', 'Water Energy'], asked_by: 'Superior Energy Retrieval' }])).toBe('takes 3 Water Energy with Superior Energy Retrieval');
  expect(says('pick', adrena)).toBe('moves 20 damage from Kirlia to Iron Hands ex');
  expect(says('pick', [], { label: 'Put Raikou on the Bench', targets: ['monkey'] })).toBe('puts Raikou on the Bench');
  expect(says('pick', [], { label: 'Fire Energy to Charizard ex (Bench 2)', targets: ['monkey'] })).toBe('attaches Fire Energy to Charizard ex');
  const grown = { ...board, foe: { ...board.foe, bench: [...board.foe.bench, 'new1', 'new2'] }, cards: { ...board.cards, theirs: mon('Gardevoir ex'), new1: mon('Ralts'), new2: mon('Ralts') } };
  expect(says('pick', [], { label: '2 Ralts', board: grown })).toBe('puts 2 Ralts on the Bench');
  expect(says('pick', [], { label: 'Evolve Kirlia (Active)', targets: ['theirs'], board: grown })).toBe('evolves Kirlia into Gardevoir ex');
  expect(says('stop', [{ kind: 'ko', on: 'mine' }], { label: 'Strike for 360' })).toBe('strikes for 360, and Iron Hands ex is Knocked Out');
  expect(says('pick', [{ kind: 'strike' }, { kind: 'damage', on: 'benched', n: 0, held: 'monkey' }], { label: 'Hit their Raikou (Bench 1)' })).toBe('hits their Raikou: Munkidori lets no damage through');
});

// "You attack with Arm Press: 160 damage, and Knocks Out Scream Tail": only the first word is turned for the one who did it (2026-12-24).
it('is right too when you are the one who did it', () => {
  const says = (kind: string, beats: Partial<PkBeat>[], more: object = {}) => toYou(pokemon.tell!(step(kind, beats, { by: 'you', source: 'benched', ...more }), board));
  const blow = (on: string): Partial<PkBeat>[] => [{ kind: 'damage', on, n: 160, left: 0 }, { kind: 'ko', on }];
  expect(says('attack', blow('theirs'), { label: 'Arm Press: 160 damage to Kirlia (100 → 0)', targets: ['theirs'] })).toBe('attack with Arm Press: 160 damage, and Kirlia is Knocked Out');
  expect(says('attack', [...blow('monkey'), ...blow('monkey2')], { label: 'Shred' })).toBe('attack with Shred: 160 to Munkidori, 160 to Munkidori, and 2 Munkidori are Knocked Out');
  expect(says('ability', [{ kind: 'ko', on: 'theirs' }], { label: '' })).toBe('use an Ability: Kirlia is Knocked Out');
  expect(says('play', [{ kind: 'find', seat: 'you', names: ['Switch'] }])).toBe('play Raikou, which finds Switch');
  expect(says('play', [{ kind: 'nothing' }])).toBe('play Raikou, which finds nothing');
});

// "Gone: Drifloon" of one in the discard pile, "80 hp left", and what the step's own line had said, said again (2026-12-23).
it('the record of the match uses the words of the cards, and says nothing twice', () => {
  const lines = (kind: string, beats: Partial<PkBeat>[]) => insideOf({ ...step(kind, beats), } as never, board, pokemon as never, { decks: { you: { name: 'Miraidon' }, foe: { name: 'Gardevoir' } } } as never).map((l) => l.says);
  expect(lines('pick', adrena)).toEqual(['Iron Hands ex: 100 → 80 HP']);
  expect(lines('attack', [{ kind: 'damage', on: 'mine', n: 100, left: 0 }, { kind: 'ko', on: 'mine' }, { kind: 'prize', seat: 'foe', n: 2 }])).toEqual(['Iron Hands ex: 100 → 0 HP', '2 Prize cards taken, 4 left']);
  expect(lines('turn', [{ kind: 'counters', on: 'mine', n: 100, left: 0 }, { kind: 'ko', on: 'mine' }])).toEqual(['Iron Hands ex: 100 → 0 HP', 'Iron Hands ex is Knocked Out']);
});
