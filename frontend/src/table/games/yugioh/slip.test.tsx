/** What a card does itself, on the slip that comes up beside it (critic, 2026-12-24: "Use Cannon Soldier on Cannon Soldier", over an attack that could not be made). */
import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import type { Move } from '../../types';
import game from './index';
import type { DuelBoard } from './types';

const move = (kind: string, label: string, targets: string[] = [], source = 's') => ({ id: `${kind}:${source}:${targets}`, kind, label, source, targets, modes: [], placement: null, x: null, why_not: kind === 'no' ? 'It has attacked' : null }) as unknown as Move;
const side = (grave: string[] = []) => ({ monsters: ['s'], backs: [], hand: [], grave, banished: [], extra: [] });
const board = (text: string, more = {}) => ({ you: side(), foe: side(), cards: { s: { name: 'It', kind: 'monster', yours: true, answers: [], text, ...more } } }) as unknown as DuelBoard;
const said = (m: Move, b: DuelBoard) => { const it = game.modeName!(m, b); return typeof it === 'string' ? it : render(<>{it}</>).container.querySelector('[role=img]')?.textContent; };

it('says who goes and what that takes, and never the name twice', () => {
  expect(said(move('use', 'Use It on It', ['s']), board('Give up 1 of your monsters: they take 500. As often as you like.'))).toMatch(/−500$/);
  expect(said(move('use', 'Use It'), board('It charges. Give it up: they take 1000 for each charge.', { charge: 3 }))).toMatch(/−3000$/);
  expect(said(move('use', 'Use It'), board('Flip: they take 1000. Once a turn it may turn itself face-down.'))).toBe('Turn it down');
  expect(said(move('use', 'Use It'), board('Give it up: summon Blue-Eyes White Dragon from your hand.'))).toBe('Give it up');
  expect(['they take 800', 'gain 1200'].map((end) => said(move('play', `Play Poison of the Old Man: ${end}`), board('Gain 1200, or they take 800.')))).toEqual(['−800', '+1200']);
});
it('leaves out what cannot be done', () => expect(game.modeName!(move('no', 'Attack with It'), board(''))).toBeNull());

it('takes a card out of a graveyard by the blue button', () => {
  const dead = (text: string) => ({ ...board(text), foe: side(['d']) }) as unknown as DuelBoard, plays = move('play', 'Play It on D', ['d']);
  expect(game.fires!(plays, dead(''))).toBe(true);
  expect(game.fires!(move('play', 'Play It on S', ['s']), dead(''))).toBe(false);
  expect(['Summon a monster from either graveyard.', 'Take a Warrior from your graveyard.'].map((text) => game.pickWord!(plays, dead(text)))).toEqual(['Summon it', 'Take it']);
});
