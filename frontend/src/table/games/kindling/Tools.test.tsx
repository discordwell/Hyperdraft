/** A strike ends the turn, and nothing said so: while one was aimed, the bell was grey under "Put back" (2026-12-24). */
import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import type { Move } from '../../types';

beforeAll(async () => { await loadGame('kindling'); }, 30_000);

const creature = (id: string) => ({ name: id, form: 'twiglet', kind: 'creature', size: 'small', art: '', text: '', health: 6, full_health: 6, lights: [], powers: [], haunts: [], can_become: [], attacks: [{ name: 'Poke', cost: 0, damage: 2, times: 1, text: '' }] });
const side = (front: string) => ({ candles: 6, front, bench: [], ghosts: [], hand_size: 0, deck: 9, used: [] });
const board = { turn: 2, whose: 'you', deciding: 'main', turn_of: 'you', no_attack_yet: false, you: { ...side('a1'), hand: [] }, foe: side('b1'), cards: { a1: creature('a1'), b1: creature('b1') } };
const move = (id: string, kind: string, more: Partial<Move>): Move => ({ id, label: id, kind, source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more });

let sent: string[], lies: Element | null, foreseen: object;
beforeEach(async () => {
  sent = [];
  foreseen = board;
  localStorage.clear();
  markIntro('kindling');
  document.elementFromPoint = () => lies;
  const page = {
    id: 'm1', game: 'kindling', level: 'hard', decks: { you: { id: 'orchard', name: 'A' }, foe: { id: 'storm', name: 'B' } }, last: 0, turn: 'you', ask: 'main',
    steps: [{ n: 0, by: null as string | null, kind: 'deal', label: 'The cards are dealt', source: null as string | null, targets: [] as string[], placement: null, board, beats: [], undoes: null }],
    moves: [move('attack', 'attack', { source: 'a1', targets: ['b1'], modes: [0] }), move('end', 'end_turn', {})], undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/move')) {
      sent.push(JSON.parse(init!.body as string).move);
      page.last += 1;
      page.steps = [...page.steps, { ...page.steps[0], n: page.last, by: 'you', kind: 'attack', label: 'Poke', source: 'a1', targets: ['b1'] }];
    }
    return new Response(JSON.stringify(url.endsWith('/preview') ? { ok: true, sure: true, board: foreseen } : page));
  });
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect(document.querySelector('[data-thing=a1]')).toBeTruthy());
});
afterEach(() => vi.unstubAllGlobals());

const at = (type: string, on: Element, clientX: number, pointerType: string) => {
  lies = on;
  fireEvent(on, new PointerEvent(type, { bubbles: true, cancelable: true, clientX, clientY: 400, button: 0, pointerType, pointerId: 1, isPrimary: true }));
};
const says = () => document.querySelector('.kin-says')!;
const aims = () => document.querySelector('.kin')!.getAttribute('data-aims');

it.each(['mouse', 'touch'])('held over the enemy, a strike says that it ends the turn, and not over the open table: %s', async (by) => {
  const [mine, theirs, table] = ['[data-thing=a1]', '[data-thing=b1]', '.kin'].map((s) => document.querySelector(s)!);
  at('pointerdown', mine, 300, by);
  at('pointermove', table, 500, by);
  await waitFor(() => expect(document.querySelector('.t-play')).toHaveAttribute('data-holding'));
  expect(aims()).toBe(null);
  at('pointermove', theirs, 800, by);
  await waitFor(() => expect(aims()).toBe('attack')); // the bell is lit by that
  expect(document.querySelector('.kin-tools')).toHaveAttribute('data-say', 'Attacking ends your turn.');
  expect(says()).toHaveTextContent('');
  await waitFor(() => expect(says()).toHaveTextContent('Attacking ends your turn.'), { timeout: 3000 });
  at('pointermove', table, 500, by);
  await waitFor(() => expect(aims()).toBe(null));
  expect(says()).toHaveTextContent('');
  at('pointerup', table, 500, by);
  await act(async () => { await new Promise((ok) => setTimeout(ok, 20)); });
  expect(sent).toEqual([]);
});

it('says so at the first three strikes; after that the bell says it alone', async () => {
  const on = (s: string) => document.querySelector(s)!;
  for (let strike = 1; strike <= 4; strike++) {
    await waitFor(() => expect(on('[data-thing=a1]')).toHaveAttribute('data-can', 'use'), { timeout: 8000 });
    at('pointerdown', on('[data-thing=a1]'), 300, 'mouse');
    at('pointermove', on('.kin'), 500, 'mouse');
    await waitFor(() => expect(on('.t-play')).toHaveAttribute('data-holding'));
    at('pointermove', on('[data-thing=b1]'), 800, 'mouse');
    await waitFor(() => expect(aims()).toBe('attack'));
    if (strike <= 3) await waitFor(() => expect(says()).toHaveTextContent('Attacking ends your turn.'), { timeout: 3000 });
    else await act(async () => { await new Promise((ok) => setTimeout(ok, 1200)); });
    expect(says().textContent).toBe(strike <= 3 ? 'Attacking ends your turn.' : '');
    at('pointerup', on('[data-thing=b1]'), 800, 'mouse');
    await waitFor(() => expect(sent).toHaveLength(strike));
  }
}, 60_000);

it('a tap on the lit bell makes the attack that is pointed out: it put it back', async () => {
  const [mine, theirs] = ['[data-thing=a1]', '[data-thing=b1]'].map((s) => document.querySelector(s)!);
  const tap = (on: Element, x: number) => { at('pointerdown', on, x, 'touch'); at('pointerup', on, x, 'touch'); };
  tap(mine, 300);
  await waitFor(() => expect(document.querySelector('.t-play')).toHaveAttribute('data-holding'));
  expect(document.querySelector('.t-end')).toHaveTextContent('Put back');
  tap(theirs, 800);
  await waitFor(() => expect(aims()).toBe('attack'));
  expect(sent).toEqual([]);
  expect(document.querySelector('.t-end')).toHaveTextContent('Attack');
  fireEvent.click(document.querySelector('.t-end')!);
  await waitFor(() => expect(sent).toEqual(['attack']));
});

// It was a black cross at the corner of the box beside it, read as the button that closes that, and stayed there through the whole blow (2026-12-24).
it('whom the strike would bring down has a skull at its heart, until the strike is let go', async () => {
  foreseen = { ...board, cards: { ...board.cards, b1: { ...board.cards.b1, health: 0 } } };
  const [mine, theirs, table] = ['[data-thing=a1]', '[data-thing=b1]', '.kin'].map((s) => document.querySelector(s)!), last = () => document.querySelector('.kin-will[data-last]');
  at('pointerdown', mine, 300, 'mouse');
  at('pointermove', table, 500, 'mouse');
  await waitFor(() => expect(document.querySelector('.t-play')).toHaveAttribute('data-holding'));
  at('pointermove', theirs, 800, 'mouse');
  await waitFor(() => expect(last()?.querySelector('svg')).toBeTruthy(), { timeout: 3000 });
  expect(last()).toHaveTextContent('');
  at('pointerup', theirs, 800, 'mouse');
  expect(last()).toBeNull();
  await waitFor(() => expect(sent).toEqual(['attack']));
  expect(last()).toBeNull();
});
