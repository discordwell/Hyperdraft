import { expect, it } from 'vitest';
import { spent } from './Passing';
import type { DuelBoard } from './types';

/** 2026-12-23: a used spell stood in the middle and in its place at once; the one in its place went to the graveyard, the one that was read just vanished. */
it('sends a used card to the graveyard from where it was held up, and leaves alone one that stays', () => {
  const side = (grave: string[], backs: string[] = []) => ({ grave, backs, monsters: [], hand: [], banished: [] });
  const link = (card: string) => ({ card, by: 'you', targets: [], undone: false });
  const board = (chain: string[], you: string[], foe: string[], backs: string[] = []) => ({ chain: chain.map(link), you: side(you, backs), foe: side(foe), cards: {} }) as unknown as DuelBoard;
  expect(spent(board(['s', 't'], [], [], ['w']), board([], ['s'], ['t'], ['w']))).toEqual([{ id: 's', side: 'you' }, { id: 't', side: 'foe' }]);
  expect(spent(board(['w'], [], [], ['w']), board([], [], [], ['w']))).toEqual([]);
  expect(spent(board(['s'], [], []), board(['s'], ['s'], []))).toEqual([]); // still at work
});
