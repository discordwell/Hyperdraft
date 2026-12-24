/** A hero power that asks for no target: one click of a mouse uses it. For a finger, and where it cannot be taken back, it is chosen with one
 * press and used with another on it or on the big button (2026-12-24: it opened a small box with its own name, and a second click on the
 * power put it down again). */
import { fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import recorded from '../../recorded/hearthstone.json';
import { wordOf } from './Power';
import type { Card } from './types';

beforeAll(async () => { await loadGame('hearthstone'); }, 30_000);

let made: string[], looked: string[], now: number, lies: Element | null;
beforeEach(() => {
  made = [];
  looked = [];
  lies = null;
  now = 1000;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  markIntro('hearthstone');
  document.elementFromPoint = () => lies;
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const move = (id: string, kind: string, more: object = {}) => ({ id, kind, label: id, source: null, targets: [], modes: [], placement: null, x: null, why_not: null, ...more });
async function sit(moves: object[]) {
  const first = recorded[0].board!, board = { ...first, turn: 3, active: 'you', phase: 'main', you: { ...first.you, mana: 3, hand: [], minions: [] } };
  const step = { n: 0, by: null, kind: 'deal', label: 'The cards are dealt', source: null, targets: [], placement: null, board, beats: [], undoes: null };
  const page = {
    id: 'm1', game: 'hearthstone', level: 'hard', decks: { you: { id: 'Paladin', name: 'Paladin' }, foe: { id: 'Warrior', name: 'Warrior' } }, last: 0,
    steps: [step], turn: 'you', ask: 'main', moves: [...moves, move('end', 'end')], undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/move')) made.push(JSON.parse(init!.body as string).move);
    if (url.endsWith('/preview')) looked.push(JSON.parse(init!.body as string).move);
    return new Response(JSON.stringify(url.endsWith('/preview') ? { ok: true, sure: true, board } : page));
  });
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect(document.querySelector('.hs-power[data-can=use]')).toBeTruthy(), { timeout: 5000 });
  const power = document.querySelector<HTMLElement>('.hs-power[data-can=use]')!;
  const click = (on: Element, pointerType = 'mouse') => {
    const at = { clientX: 100, clientY: 500, button: 0, isPrimary: true, pointerId: 1, pointerType, timeStamp: now };
    lies = on;
    for (const type of ['pointerdown', 'pointerup'] as const) {
      const e = new MouseEvent(type, { bubbles: true, cancelable: true, ...at });
      Object.defineProperties(e, { pointerType: { value: pointerType }, pointerId: { value: 1 }, isPrimary: { value: true }, timeStamp: { value: now } });
      fireEvent(on, e);
    }
    fireEvent.click(on);
  };
  return { power, click, use: () => document.querySelector<HTMLButtonElement>('.hs-use') };
}

const POWER = move('power:3', 'power', { source: '3' });

it('one click of a mouse uses it, shown before by pointing at it, and the second of two quick ones asks for nothing (the critic, 2026-12-24)', async () => {
  const { power, click, use } = await sit([POWER]);
  fireEvent(power, Object.defineProperties(new MouseEvent('pointerover', { bubbles: true }), { pointerType: { value: 'mouse' } }));
  await waitFor(() => expect(looked).toEqual(['power:3']));
  expect(made).toEqual([]);
  click(power);
  expect(use()).toBeNull();
  await waitFor(() => expect(made).toEqual(['power:3']));
  now += 120;
  click(power);
  expect(document.querySelector('.t-note')).toBeNull();
  expect(made).toEqual(['power:3']);
});

it.each([['mouse', { ...POWER, chance: true }], ['touch', POWER]] as const)('where it turns a card up, and for a finger, one press chooses it, the second uses it, and the second of two quick ones does not (%s)', async (by, move) => {
  const { power, click, use } = await sit([move]);
  click(power, by);
  expect(use()!.textContent).toBe('Summon');
  now += 120;
  click(power, by);
  expect(made).toEqual([]);
  now += 500;
  click(power, by);
  await waitFor(() => expect(made).toEqual(['power:3']));
});

it('the big button uses it, and a second quick press there does not end the turn', async () => {
  const { power, click, use } = await sit([{ ...POWER, chance: true }]);
  click(power);
  click(use()!);
  await waitFor(() => expect(made).toEqual(['power:3']));
  expect(use()).toBeTruthy();
  click(use()!);
  expect(made).toEqual(['power:3']);
});

it('pressed anywhere else, or with Escape, it is let be', async () => {
  const { power, click, use } = await sit([{ ...POWER, chance: true }]);
  click(power);
  now += 500;
  click(document.querySelector('.hs-kiln')!);
  expect(use()).toBeNull();
  now += 500;
  click(power);
  expect(use()).toBeTruthy();
  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(use()).toBeNull();
  expect(made).toEqual([]);
});

it('one that is aimed, and one with several ways, are not used by a second press', async () => {
  const { power, click, use } = await sit([move('a', 'power', { source: '3', targets: ['34'] }), move('b', 'power', { source: '3', targets: ['2'] })]);
  click(power);
  expect(use()).toBeNull();
  now += 500;
  click(power);
  expect(made).toEqual([]);
});

it('says what each does in a word or two', () => {
  const says = (text: string) => wordOf({ name: 'Its name', text } as Card);
  expect(['Summon a 1/1 Retainer. Costs 1 less for each Glow in your hearth.', 'Deal 2 damage to the enemy hero.', 'Your hero has +1 Attack this turn. Burn the top card of your deck.',
    'Gain 3 Armor. If you melted a stone this turn, burn the top card of your deck.', 'Take 2 damage. Draw a card.', 'Something of its own.'].map(says))
    .toEqual(['Summon', 'Hit for 2', '+1 Attack', '+3 Armor', 'Draw', 'Its name']);
});
