/** Cards are held out to choose from: whoever asks is seen, either where it stands on the board or beside them. */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { Here, type Play } from '../here';
import type { Move, Step } from '../types';
import { Choice } from './Choice';

afterEach(cleanup);

const cards = { tip: { name: 'Hot Tip' }, pig: { name: 'Piggy Bank' }, goose: { name: 'Golden Goose' } };
const moves = ['pig', 'goose'].map((source) => ({ id: source, kind: 'pick', label: `Take ${source}`, source, targets: [], placement: null, x: null, why_not: null })) as unknown as Move[];
const step = (kind: string, source: string | null, undoes: number | null = null) => ({ kind, source, by: 'you', undoes }) as unknown as Step;

function shows(steps: Step[], standing: string[] = []) {
  const none = () => undefined, nowhere = { current: { x: 0, y: 0 } }, stands = document.createElement('i');
  const play = {
    game: { Face: ({ id }: { id: 'tip' }) => <b>{cards[id].name}</b> }, table: { steps, step: { n: steps.length - 1 } }, board: { cards }, card: (id: 'tip') => cards[id], landed: { current: null },
    el: (key: string) => (standing.includes(key) ? stands : null), hold: null, aimed: null, rest: none, make: none, bind: () => none, pointer: nowhere, pressedAt: nowhere,
  } as unknown as Play;
  render(<Here.Provider value={play}><Choice moves={moves} title="Take one" /></Here.Provider>);
}

it('a card that was played and is gone lies beside what it holds out', () => {
  shows([step('play', 'tip')]);
  expect(screen.getByText('Hot Tip')).toBeTruthy();
});
it('it still does when the first of two answers was given', () => {
  shows([step('play', 'tip'), step('pick', 'pig')]);
  expect(screen.getByText('Hot Tip')).toBeTruthy();
});
it('what was done after it and taken back asks nothing', () => {
  shows([step('play', 'tip'), step('pick', 'pig'), step('play', 'goose'), step('undo', null, 2), step('undo', null, 1)]);
  expect(screen.getByText('Hot Tip')).toBeTruthy();
});
it('one that stands on the board is not drawn a second time', () => {
  shows([step('play', 'tip')], ['thing:tip']);
  expect(screen.queryByText('Hot Tip')).toBeNull();
});
it('nothing is said to ask where nobody knows who does', () => {
  shows([step('play', 'tip'), step('end', null)]);
  expect(screen.queryByText('Hot Tip')).toBeNull();
  expect(screen.getByText('Piggy Bank')).toBeTruthy();
});
