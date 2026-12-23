import { describe, expect, it } from 'vitest';
import { played } from '../../beats';
import type { Step } from '../../types';
import { beat } from './beat';
import type { FinanceBoard } from './types';

/** Your Stag and Bull Calf (which owes 2) against their Fox, and what a move does to them. */
const before = {
  cards: {
    stag: { name: 'Stag', called: 'Stag', side: 'you', attack: 2, health: 4, debt: 0 }, calf: { name: 'Bull Calf', called: 'Bull Calf', side: 'you', attack: 2, health: 5, debt: 2 },
    fox: { name: 'Fox', called: 'their Fox', side: 'foe', attack: 3, health: 2, debt: 1 },
  },
  you: { capital: 20, bill: 6, floor: ['stag', 'calf'], fixtures: [], face_down: [], hand: [] }, foe: { capital: 20, bill: 3, floor: ['fox'], fixtures: [], face_down: [], hand: [] },
} as unknown as FinanceBoard;
const shown = (by: 'you' | 'foe', ...beats: object[]) => played({ n: 1, by, kind: 'play', source: null, undoes: null, beats, board: before } as unknown as Step<FinanceBoard>, before, beat);

describe('what happened inside a move', () => {
  it('names a Trader from your side, whoever did it', () => {
    const says = (by: 'you' | 'foe') => shown(by, { what: 'clash', attacker: 'fox', blocker: 'stag', there: 3, back: 2 })[0].beat.says;
    expect(says('foe')).toBe('Their Fox hits your Stag for 3 and takes 2');
    expect(says('you')).toBe(says('foe'));
  });
  it('sends the slips of the Debt that is paid, and of no Debt that is not', () => {
    const [dies, pays] = shown('foe', { what: 'leave', id: 'calf', to: 'discard', debt: 2 }, { what: 'capital', seat: 'you', n: -2, why: 'due', by: 'calf' });
    expect(dies.beat.owes).toEqual([{ id: 'calf', n: 2 }]);
    expect(pays.board.you.capital).toBe(18);
    expect(shown('foe', { what: 'leave', id: 'calf', to: 'excused', debt: 2 })[0].beat.owes).toEqual([]);
    expect(shown('you', { what: 'bill', seat: 'you', rate: 3 }, { what: 'capital', seat: 'you', n: -6, why: 'rate' })[0].beat.owes).toEqual([{ id: 'calf', n: 6 }]);
  });
  it('does not call a Trader dead that was merged into another', () => {
    const [joins, grows] = shown('you', { what: 'leave', id: 'calf', to: 'discard', debt: 0, into: 'stag' }, { what: 'grow', id: 'stag', attack: 1, health: 3 });
    expect(joins.beat.kind).toBe('join');
    expect(joins.board.you.floor).toEqual(['stag', 'calf']);
    expect(grows.board.you.floor).toEqual(['stag']);
  });
});
