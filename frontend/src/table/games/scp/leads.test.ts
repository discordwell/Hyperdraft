import { expect, it } from 'vitest';
import type { Move } from '../../types';
import { elsewhere, leads } from './leads';
import type { Scp } from './types';

const place = (n: number, doors: string[]) => ({ place: `cell/${n}`, corridor: `door/${n}`, heat: 0, doors, card: null });
const board = {
  cards: {
    past: { name: 'Past', kind: 'job', text: 'Break in past one door. Every other door is met as always.' },
    wreck: { name: 'Wreck', kind: 'job', text: 'Wreck a door, open or closed.' },
    look: { name: 'Look', kind: 'job', text: 'Look at a cell: what is in it and every door before it.' },
    cool: { name: 'Cool', kind: 'job', text: 'Take all the heat off a laid card.' },
    wall: { name: 'Wall', kind: 'door', text: 'This door is open until the guards close it.' },
  },
  office: place(0, ['desk']), cells: [place(1, ['d1']), place(2, ['d2', 'd3']), place(3, [])],
} as unknown as Scp;
const spots = (...at: string[]) => new Map(at.map((s): [string, Move[]] => [s, [{ kind: 'play' } as Move]]));

// "Break in past one door" went back when it was let go on the cell behind that door, and "Look at a cell" on the door before it (2026-12-24).
it('takes a card that names a door on the door as well as on the cell behind it', () => {
  const doors = spots('thing:d1', 'thing:d2', 'thing:d3'), cells = spots('place:cell/1', 'place:cell/2', 'place:cell/3');
  for (const held of ['past', 'wreck']) {
    expect(leads('place:cell/1', doors, board, held)).toBe('thing:d1');
    expect(leads('place:door/1', doors, board, held)).toBe('thing:d1');
    expect(leads('place:cell/2', doors, board, held)).toBeNull(); // which of the two?
    expect(leads('place:cell/3', doors, board, held)).toBeNull();
  }
  expect(leads('thing:d3', cells, board, 'look')).toBe('place:cell/2');
  expect(leads('place:door/3', cells, board, 'look')).toBe('place:cell/3');
  expect(leads('thing:d1', cells, board, 'cool')).toBeNull();
  expect(leads('place:cell/1', spots('place:door/1'), board, 'wall')).toBeNull(); // into a cell it is laid as a lie
});

it('says where a card goes that was let go beside all of it', () => {
  const of = (kind: string) => new Map([['place:cell/1', [{ kind } as Move]]]);
  expect([elsewhere(of('door')), elsewhere(of('lay')), elsewhere(of('play')), elsewhere(new Map())]).toEqual(
    ['A door goes before a cell, or into one as a lie', 'This goes into an empty cell', 'This goes on a cell', null]);
});
