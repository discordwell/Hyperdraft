import { expect, it } from 'vitest';
import { tellingOf } from '../../pace';
import type { Step } from '../../types';
import yugioh from './index';
import type { DuelBoard } from './types';

const side = { hand: [], monsters: [], backs: [], grave: [], banished: [], extra: [], life: 8000 };
const board = (cards: object, foe: object = {}, you: object = {}) => ({ turn: 2, active: 'foe', cards, chain: [], clashes: {}, moment: null, guess: { at: [] }, you: { ...side, ...you }, foe: { ...side, ...foe } }) as unknown as DuelBoard;
const text = 'Destroy every spell and trap on the field, yours and theirs alike, and nothing else.';
const card = (more: object = {}) => ({ name: 'Heavy Storm', kind: 'spell', sub: '', text, answers: [], ...more });

/** For how long the card of their next move is held up, as a part of the pace; nobody has read any card before. */
function stands(kind: string, after: DuelBoard, before = board({})): number {
  const step = (n: number, more: object, on: DuelBoard) => ({ n, by: null, kind: '', label: '', source: null, targets: [], placement: null, beats: [], undoes: null, ...more, board: on }) as unknown as Step;
  return tellingOf([step(0, {}, before), step(1, { by: 'foe', kind, source: 'x' }, after)], 1, yugioh, { others: (s) => s?.by === 'foe', read: () => false, waited: 0 }).stands;
}

it('holds a card of theirs up to be read only when it is new to you: not one that is laid face-down, nor one you hold yourself', () => {
  const fresh = stands('play', board({ x: card() }, { grave: ['x'] }));
  const mine = board({ y: card({ yours: true }) }, {}, { hand: ['y'] });
  expect(fresh).toBeGreaterThan(1);
  expect(stands('play', board({ x: card(), y: card({ yours: true }) }, { grave: ['x'] }, { hand: ['y'] }), mine)).toBeLessThan(fresh / 2);
  expect(stands('set', board({ x: { name: 'A card', hidden: true, kind: 'back', sub: '', text: '', answers: [] } }, { backs: ['x'] }))).toBeLessThan(fresh / 3);
});

/** 2026-12-24: Premature Burial names its monster once it is there, so its words were never the same, and it was held up for two seconds every time. */
it('knows a card again by its printed words, whatever it says now', () => {
  const held = (says: string, known: string) => {
    const after = board({ x: card({ says }) }, { backs: ['x'] }), read = (_: string, words: string) => words === known;
    const step = (n: number, more: object, on: DuelBoard) => ({ n, by: null, kind: '', label: '', source: null, targets: [], placement: null, beats: [], undoes: null, ...more, board: on }) as unknown as Step;
    return tellingOf([step(0, {}, board({})), step(1, { by: 'foe', kind: 'play', source: 'x' }, after)], 1, yugioh, { others: (s) => s?.by === 'foe', read, waited: 0 }).stands;
  };
  expect(held('Holds Blue-Eyes White Dragon.', '')).toBeGreaterThan(1);
  expect(held('Holds Blue-Eyes White Dragon.', text)).toBeLessThan(0.62); // 0.8 s at the common pace
});
