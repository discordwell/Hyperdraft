/** The last seconds of a match (a critic, 2026-12-24): once it was over their "80" went back to "40", a dashed frame asked for a Pokémon that is never sent in, and on the page
 *  of a win the card that struck was missing where the attack had asked something. */
import { expect, it } from 'vitest';
import type { Step } from '../../types';
import { lastBlow, stoodWith } from './beat';
import type { PokemonBoard } from './types';

const frog = (damage: number, now?: number) => ({ name: 'Chien-Pao ex', place: 'active', attacks: [{ name: 'Hail Blade', printed: '60×', damage, ...(now && { now }) }] });
const board = (foe: string | null, card: object) => ({ you: { active: 'a' }, foe: { active: foe }, cards: { a: card, ...(foe && { b: { name: 'Pecharunt ex', place: 'active', attacks: [] } }) } }) as unknown as PokemonBoard;
const step = (n: number, kind: string, by: 'you' | null, of: PokemonBoard, beats: object[] = [], source: string | null = null) => ({ n, kind, by, source, targets: [], undoes: null, board: of, beats }) as unknown as Step<PokemonBoard>;
const strike = [{ kind: 'strike', by: 'a', name: 'Hail Blade', at: ['b'], n: 120 }, { kind: 'damage', on: 'b', n: 120, left: 0, by: 'a' }, { kind: 'ko', on: 'b', prizes: 1, seat: 'foe' }, { kind: 'prize', n: 1, seat: 'you', arts: ['x'] }];
/** It is struck with the last answer to what the attack asked: that move has no card of its own. */
const asked = [step(0, 'deal', null, board('b', frog(60))), step(1, 'attack', 'you', board('b', frog(60, 120)), [], 'a'), step(2, 'stop', 'you', board(null, frog(60)), strike), step(3, 'over', null, board(null, frog(60)))];

it('knows whose blow it was when the last move was only an answer', () => {
  const blow = lastBlow(asked)!;
  expect([blow.card.name, blow.name, blow.n, blow.step.n]).toEqual(['Chien-Pao ex', 'Hail Blade', 120, 2]);
  expect(lastBlow([asked[0], step(1, 'over', null, asked[0].board)])).toBeNull(); // given up
});

it('counts nothing back once nobody stands there to be hit', () => {
  expect(stoodWith(asked, 'a')?.[0]).toMatchObject({ name: 'Hail Blade', now: 120 });
  const both = [...asked.slice(0, 2), step(2, 'stop', 'you', board('b', frog(60)), strike.slice(0, 2)), step(3, 'over', null, board('b', frog(60)))];
  expect(stoodWith(both, 'a')).toBeUndefined(); // both stand there yet: the cards say what is so
});
