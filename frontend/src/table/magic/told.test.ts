import { expect, it } from 'vitest';
import { insideOf } from '../Log';
import type { GameModule } from '../module';
import type { Page, Step } from '../types';
import { magic } from './rules';

const side = (creatures: string[], more = {}) => ({ creatures, others: [], hand: [], lands: [], graveyard: [], exile: [], life: 20, ...more });
const board = (creatures: string[], more = {}) => ({ turn: 7, active: 'foe', combat: null, stack: [], cards: { cub: { name: 'Badgermole Cub' }, elf: { name: 'Llanowar Elves' } }, you: side([]), foe: side(creatures, more) });
const step = (label: string, after: object) => ({ n: 3, by: 'you', kind: 'resolve', label, source: null, targets: [], undoes: null, beats: [], board: after }) as unknown as Step;
const under = (label: string, after: object) => insideOf(step(label, after), board(['cub', 'elf']) as never, magic as unknown as GameModule, {} as Omit<Page, 'steps'>).map((l) => l.says);

it('the record says once who is gone: under the line only whom the line has not named', () => {
  expect(under("Aang's Iceberg's ability: their Badgermole Cub exiled", board(['elf'], { exile: ['cub'] }))).toEqual([]);
  expect(under("Aang's Iceberg's ability: their Badgermole Cub exiled", board([], { exile: ['cub'], graveyard: ['elf'] }))).toEqual(['Gone: Llanowar Elves']);
  expect(under('Day of Judgment', board([], { graveyard: ['cub', 'elf'] }))).toEqual(['Gone: Badgermole Cub, Llanowar Elves']);
});
