import { expect, it } from 'vitest';
import type { Move } from '../../types';
import { between, brings } from './gives';
import type { PokemonBoard } from './types';

const move = (kind: string, source: string | null, targets: string[]) => ({ id: '', label: '', kind, source, targets }) as unknown as Move;
const board = (gives: Record<string, number>, ask: object | null = null) => ({ cards: { munki: { name: 'Munkidori', gives }, ralts: { name: 'Ralts' } }, ask }) as unknown as PokemonBoard;
const none = new Map<string, number>();

it('Adrena-Brain takes the most along, or as many fewer as wanted', () => {
  const uses = move('ability', 'munki', ['theirs']), inFront = move('ability', 'munki:ability', ['theirs']);
  expect(brings(uses, board({ guard: 3 }), none)).toEqual(['pick|3']);
  expect(brings(inFront, board({ guard: 3 }), new Map([['guard', 2]]))).toEqual(['pick|1']);
  expect(brings(uses, board({ guard: 1 }), none)).toEqual([]); // the rules do not ask how many there
  expect(brings(move('ability', 'ralts', ['theirs']), board({ guard: 3 }), none)).toEqual([]);
});

it('of several that are hurt one is chosen, and what stands ready on it goes with that', () => {
  const gives = { guard: 3, munki: 2 }, asked = board({}, { source: 'Adrena-Brain', where: 'play', gives });
  expect(brings(move('ability', 'munki', ['theirs']), board(gives), none)).toEqual([]);
  expect(brings(move('pick', null, ['munki']), asked, new Map([['guard', 1]]))).toEqual(['pick|2']);
  expect([between(asked), between(board(gives)), between(board({}, { source: 'Arven', where: 'deck' }))]).toEqual([true, false, false]);
});
