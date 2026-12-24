import { describe, expect, it } from 'vitest';
import type { Move } from '../../types';
import { elsewhere, leads, moves } from './leads';
import { moveAt, type Scp } from './types';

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

describe('what a press on a cell and a card let go there mean', () => {
  const move = (id: string, more: Partial<Move>): Move => ({ id, kind: 'heat', label: id, source: null, targets: [], placement: null, why_not: null, ...more }) as Move;
  const guards = { ...board, you: { side: 'guards', hand: ['mon', 'lie', 'wall', 'past'] }, cards: { ...board.cards, mon: { kind: 'monster' }, lie: { kind: 'trap' } } } as unknown as Scp;
  const heat = (n: number) => move(`h${n}`, { placement: `cell/${n}` }), lock = (n: number, why: string | null) => move(`l${n}`, { kind: 'lock', placement: `lock/${n}`, why_not: why });

  // Pressed once more, a monster that was ready took a third heat for its two (2026-12-24).
  it('is the lock once the heat is there, and until then heat', () => {
    const all = moves([heat(1), lock(1, null), heat(2), lock(2, 'It needs 2 more heat')], guards), cell = (n: number) => all.filter((m) => m.placement === `cell/${n}`).map((m) => m.id);
    expect([cell(1), cell(2)]).toEqual([['l1'], ['h2']]);
    expect(all.map((m) => m.id)).toEqual(['h1', 'l1', 'h2', 'l2']); // the heat is still there, under its number
    const at = document.createElement('div');
    at.dataset.place = 'cell/1';
    expect(moveAt(all, at)?.id).toBe('h1'); // and in a lamp carried there
  });

  // "A card lies here already", and the way was three presses through his picture (2026-12-24).
  it('is the trade of the Archivist for what belongs in a cell, while he can make it', () => {
    const trade = (id: string, card: string, why: string | null = null) => move(id, { kind: 'use', source: 'boss', targets: [card], placement: 'cell/1', why_not: why });
    const found = (...all: Move[]) => moves(all, guards).filter((m) => m.source !== 'boss').map(({ id, source, targets, placement }) => ({ id, source, targets, placement }));
    expect(found(trade('t1', 'mon'), trade('t2', 'lie'), trade('t3', 'wall'), trade('t4', 'past'))).toEqual([
      { id: 't1', source: 'mon', targets: [], placement: 'cell/1' }, { id: 't2', source: 'lie', targets: [], placement: 'cell/1' }]);
    expect(found(trade('t1', 'mon', 'Once a turn'))).toEqual([]);
  });

  // Its gear stood framed and wanted a card, the Embassy was carried onto it, and was played (2026-12-24).
  it('is a sale for a card of the hand let go on The Broken Auction, as for one pressed after it', () => {
    const sell = (id: string, card: string, why: string | null = null) => move(id, { kind: 'use', source: 'auction', targets: [card], placement: null, why_not: why });
    const thieves = { ...guards, you: { side: 'thieves', hand: ['embassy', 'bell'] } } as unknown as Scp, all = [sell('s1', 'embassy'), sell('s2', 'bell')];
    expect(moves(all, thieves).slice(2).map(({ id, source, targets }) => ({ id, source, targets }))).toEqual([{ id: 's1', source: 'embassy', targets: ['auction'] }, { id: 's2', source: 'bell', targets: ['auction'] }]);
    const used = [sell('s1', 'embassy', 'Once a turn')];
    expect(moves(used, thieves)).toBe(used);
  });

  it('is nothing else for the thieves, or where neither is to be had', () => {
    const all = [heat(1), lock(1, null)];
    expect(moves(all, { ...guards, you: { side: 'thieves', hand: [] } } as unknown as Scp)).toBe(all);
    const cold = [heat(1), lock(1, 'It needs 2 more heat')];
    expect(moves(cold, guards)).toBe(cold);
  });
});
