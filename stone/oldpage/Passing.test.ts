import { expect, it } from 'vitest';
import { arrived, spent } from './Passing';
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

/** 2026-12-23: one that came out of a deck, a graveyard or a card faded in where it stands, without a fall, dust or a sound. */
it('knows out of what each one comes that stands there now', () => {
  const side = (...monsters: (string | null)[]) => ({ monsters: [...monsters, null], backs: [], hand: [], grave: [], banished: [] });
  const board = (you: (string | null)[], foe: (string | null)[]) => ({ chain: [], you: side(...you), foe: side(...foe), cards: {} }) as unknown as DuelBoard;
  const comes = (card: string, from: string | null) => ({ what: 'comes', card, from }), was = board(['a'], ['t']);
  expect(arrived(was, board(['a', 'r'], ['t']), [comes('r', 'grave')])).toEqual([{ id: 'r', side: 'you', from: 'grave' }]);
  expect(arrived(was, board(['a'], ['t', 'sheep']), [comes('sheep', null)])).toEqual([{ id: 'sheep', side: 'foe', from: null }]);
  expect(arrived(was, board(['a', 't'], [null]), [])).toEqual([{ id: 't', side: 'you', from: 'over' }]); // it goes over to the other side
  expect(arrived(was, board(['a', 'n'], ['t']), [{ what: 'land', card: 'n', how: 'summon' }])).toEqual([]); // summoned out of a hand: the frame has it
  expect(arrived(was, was, [])).toEqual([]);
});

/** 2026-12-24: a Monarch of theirs came with a puff of dust, without a night, a fall or a sound: only one that a card had brought was seen to come. */
it('has one of theirs that cost a tribute come out of their hand, down from high above', () => {
  const side = (...monsters: (string | null)[]) => ({ monsters: [...monsters, null], backs: [], hand: [], grave: [], banished: [] });
  const board = (foe: (string | null)[], tributes: number) => ({ chain: [], you: side('a'), foe: side(...foe), cards: { k: { kind: 'monster', stands: 'atk', atk: 2400, tributes } } }) as unknown as DuelBoard;
  const told = [{ what: 'tribute', card: 't' }, { what: 'land', card: 'k', how: 'tribute' }];
  expect(arrived(board(['t'], 1), board(['k'], 1), told)).toEqual([{ id: 'k', side: 'foe', from: 'hand' }]);
  expect(arrived(board(['t'], 0), board(['k'], 0), told)).toEqual([]);
});
