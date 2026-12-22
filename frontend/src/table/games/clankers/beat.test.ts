import { expect, it } from 'vitest';
import type { Step } from '../../types';
import { beat } from './beat';
import type { Clankers } from './types';

const board = { cards: {}, you: { core: 'a', robots: [], workshop: 9 }, foe: { core: 'b', robots: [], workshop: 9 }, yard: [] } as unknown as Clankers;
const says = (cause: string) => beat({ what: 'workshop', side: 'foe', amount: 2, cause }, board, { board } as Step<Clankers>)?.says;

it('what a card takes off a workshop is told as that card, not as overtime', () => {
  expect(says('Riot Mortar')).toMatch(/Riot Mortar/);
  expect(says('overtime')).toMatch(/Overtime/);
  expect(says('Riot Mortar')).toMatch(/their workshop/);
});
