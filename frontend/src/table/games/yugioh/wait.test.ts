import { expect, it } from 'vitest';
import type { Step } from '../../types';
import { patched } from '../../kit/compare';
import { beat } from './beat';
import type { DuelBoard } from './types';
import { stirOf, waitOf } from './wait';

/** 2026-12-23: after letting go of an attack nothing moved until the blow. What fills that time may not give away whether an answer lies there. */
it('stirs every card that could answer, and tells them apart only once one of them does', () => {
  const side = (backs: string[], monsters: string[] = []) => ({ monsters, backs, hand: [], grave: [], banished: [], extra: [], life: 8000 });
  const back = (live: boolean) => ({ kind: 'back', hidden: true, answers: [], live });
  const before = { active: 'you', phase: 'main', you: side([], ['a']), foe: side(['p', 'q', 'new'], ['t']), cards: { a: { name: 'Blade' }, t: { name: 'Wall' }, p: back(true), q: back(true), new: back(false) }, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
  const told = (asked: 'foe' | null, phase = 'main') => {
    const raw = { what: 'attack', who: 'you', card: 'a', target: 't' }, board = { ...before, phase };
    const step = { n: 1, by: 'you', kind: 'attack', source: 'a', targets: ['t'], beats: [raw], board: { ...board, moment: asked && { asked, kind: 'attack', by: 'you', cards: ['a'], target: 't' } } } as unknown as Step<DuelBoard>;
    const own = beat(raw, board as DuelBoard, step)!;
    return { step, own, board: patched(board as DuelBoard, own.set) };
  };
  const { step, own, board } = told('foe'), table = { beats: [own], lookingBack: false, over: null, page: null };
  const seen = (coming: Partial<Step<DuelBoard>> | null, beats: unknown[] = []) => {
    const now = waitOf(coming === step ? board : step.board, { ...table, coming: coming as Step<DuelBoard> | null, beats: beats as [] });
    return ['p', 'q', 'new'].map((id) => stirOf(board, now, id));
  };
  expect(seen(step, [own])).toEqual(['stirs', 'stirs', undefined]);
  expect(seen(null)).toEqual(['stirs', 'stirs', undefined]);
  expect(seen({ by: 'foe', kind: 'pass', source: null })).toEqual(['lies', 'lies', undefined]);
  expect(seen({ by: 'foe', kind: 'answer', source: 'q' })).toEqual(['lies', 'springs', undefined]);
  expect(seen({ by: 'foe', kind: 'pass', source: null }, [{}])).toEqual([undefined, undefined, undefined]); // the blow itself
  expect(told('foe', 'battle').own.lasts).toBeLessThan(own.lasts!);
  expect(waitOf(told(null).board, { ...table, coming: null, beats: [] })).toBeNull();
});
