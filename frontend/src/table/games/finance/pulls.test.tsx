/** Your Traders under a hand, on the whole page: a mouse at a desk, a finger on a phone. Above each test: what a player met (24 December 2026). */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import recorded from '../../recorded/finance-scenes.json';

const SIZES = { desk: [1728, 894], phone: [390, 800] } as const;
type Size = keyof typeof SIZES;

beforeAll(async () => { await loadGame('finance'); }, 30_000);

let sent: string[], looked: string[], size: Size, ahead = 0;
const styled = (e: HTMLElement) => new DOMRect(...(['left', 'top', 'width', 'height'] as const).map((key) => parseFloat(e.style[key]) || 0));
const has = (r: DOMRect, x: number, y: number) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
beforeEach(() => {
  ahead = 0;
  const now = performance.now.bind(performance);
  vi.spyOn(performance, 'now').mockImplementation(() => now() + ahead);
  sent = [];
  looked = [];
  markIntro('finance');
  Element.prototype.releasePointerCapture = () => {};
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => SIZES[size][0]);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => SIZES[size][1]);
  // Halves and Traders say in their style where they are; the one that is pulled is no hindrance to itself (`data-pulls` in finance.css).
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function rect(this: HTMLElement) { return this.matches('.fi-half, .fi-trader, .fi-cash, .fi-pump') ? styled(this) : new DOMRect(0, 0, 0, 0); });
  document.elementFromPoint = (x, y) => [...document.querySelectorAll<HTMLElement>('.fi-trader:not([data-ghost])')].filter((e) => !e.matches('[data-pulls] [data-held]')).reverse().find((e) => has(styled(e), x, y))
    ?? [...document.querySelectorAll<HTMLElement>('.fi-cash, .fi-pump, .fi-half')].find((e) => has(styled(e), x, y)) ?? document.querySelector('.fi');
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

async function sit(name: 'ready' | 'lined') {
  const { board, moves, ask } = recorded.turns[name];
  let last = 0;
  const page = {
    id: 'm1', game: 'finance', level: 'hard', decks: { you: { id: 'Bull Run', name: 'Bull Run' }, foe: { id: 'Quick Money', name: 'Quick Money' } }, last: 0,
    steps: [{ n: 0, by: null, kind: 'deal', label: 'The cards are dealt', source: null, targets: [], placement: null, board, beats: [], undoes: null }],
    turn: 'you', ask, moves, undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/preview')) looked.push(JSON.parse(init!.body as string).move);
    if (url.endsWith('/move')) { // the board is the same after it, and yet another one
      sent.push(moves.find((m) => m.id === JSON.parse(init!.body as string).move)!.label);
      last++;
      return new Response(JSON.stringify({ ...page, last, steps: [{ ...page.steps[0], n: last, by: 'you', kind: 'send', label: sent[sent.length - 1] }] }));
    }
    return new Response(JSON.stringify(url.endsWith('/preview') ? { ok: true, sure: true, board } : page));
  });
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await waitFor(() => expect(document.querySelector('.fi-trader[data-can=use]')).toBeTruthy(), { timeout: 5000 });
}
const idOf = (name: string, of: keyof typeof recorded.turns) => Object.entries(recorded.turns[of].board.cards as Record<string, { name: string; side?: string }>).find(([, c]) => c.name === name && c.side === 'you')![0];
const point = (type: string, on: Element | Window, x: number, y: number, pointerType: string) =>
  fireEvent(on, new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerType, pointerId: 1, isPrimary: true }));
const later = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
/** Two presses within a moment are one: the page's clock goes on, and nobody waits. */
const pause = async () => { ahead += 1000; await later(0); };

/** Taken in the middle and pulled by so much of its way to the other half; what is lit then, and what is done. */
async function pull(scene: 'ready' | 'lined', name: string, by: string, far: (to: number) => number, held: () => void = () => {}) {
  await sit(scene);
  const it = document.querySelector<HTMLElement>(`.fi-trader[data-thing="${idOf(name, scene)}"]`)!, r = styled(it), edge = styled(document.querySelector<HTMLElement>('.fi-half[data-who=you]')!).top;
  const x = r.left + r.width / 2, y = r.top + r.height / 2, to = y + far(edge - y);
  point('pointerdown', it, x, y, by);
  for (const part of [0.2, 0.5, 0.8, 1, 1]) { point('pointermove', window, x, y + (to - y) * part, by); await later(5); }
  const lit = document.querySelector('.fi-half-word[data-on]')?.textContent ?? null;
  held();
  point('pointerup', window, x, to, by);
  await later(30);
  const made = [...sent];
  cleanup();
  sent = [];
  return { lit, made };
}

const mine = (name: string) => document.querySelector<HTMLElement>(`.fi-trader[data-thing="${idOf(name, 'ready')}"]`)!;
async function press(by: string, ...names: string[]) {
  for (const name of names) {
    const it = mine(name), r = styled(it), x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (const [type, on] of [['pointerdown', it], ['pointerup', window]] as const) point(type, on, x, y, by);
  }
  await later(60);
}

const HANDS = [['desk', 'mouse'], ['phone', 'touch']] as const;

// It went back without a word until it was over the enemy's feet, under a sign "Attack" that looked the same all the way. Half the way is enough.
it.each(HANDS)('what is lit is done when he is let go, and nothing else is: %s', async (at, by) => {
  size = at;
  const done = [];
  for (const part of [-0.4, 0.3, 0.65, 1.6]) {
    const { lit, made } = await pull('ready', 'Stag', by, (to) => to * part);
    expect([part, made]).toEqual([part, lit ? ['Line up Stag to attack'] : []]);
    done.push(!!lit);
  }
  expect(done).toEqual([false, false, true, true]);
  expect(await pull('lined', 'Stag', by, () => 60)).toEqual({ lit: 'Call back', made: ['Call Stag back'] });
  expect(await pull('lined', 'Stag', by, () => -120)).toEqual({ lit: null, made: [] });
}, 30_000);

// 29 (2026-12-29): the copy at the pointer had been given the mark by which the card it is a copy of is hidden, and in all twelve games one pulled nothing that could be seen.
it('what is pulled is seen at the pointer, and only what it is a copy of is hidden', async () => {
  size = 'desk';
  let hidden: Element[] = [], copy: Element | null = null;
  await pull('ready', 'Stag', 'mouse', (to) => to, () => { hidden = [...document.querySelectorAll('[data-carried]')]; copy = document.querySelector('.t-held > .t-held-card'); });
  expect([!!copy, hidden.length, hidden.includes(copy!)]).toEqual([true, 1, false]);
});

// The gavel stayed up over nothing, its arrow hung on the pointer, and one had to press "Put back" (2026-12-29).
it('an order let go over nothing goes home', async () => {
  size = 'desk';
  await sit('ready');
  const id = recorded.turns.ready.moves.find((m) => m.label.startsWith('Play Merger'))!.source, order = document.querySelector<HTMLElement>(`.t-hand-card [data-thing="${id}"], .t-hand-card[data-thing="${id}"]`)!;
  await pause();
  point('pointerdown', order, 700, 860, 'mouse');
  for (const y of [800, 700, 600, 600]) { point('pointermove', window, 200, y, 'mouse'); await later(5); }
  expect(order.dataset.held).toBe('drag');
  point('pointerup', window, 200, 600, 'mouse');
  await later(30);
  expect([sent, order.dataset.held]).toEqual([[], undefined]);
});

// The ring with the bomb lay over the middle of their row, on somebody's head, as if he were hit; the attack goes to their banner (2026-12-29, the last look).
it.each(HANDS)('the sign of an attack hangs at their banner, over none of their Traders: %s', async (at, by) => {
  size = at;
  await sit('ready');
  await press(by, 'Stag');
  const sign = document.querySelector<HTMLElement>('.fi-half-word')!, x = parseFloat(sign.style.left), y = parseFloat(sign.style.top), [W] = SIZES[at];
  expect([x > W * 0.78, y < 140, document.querySelector('.fi-banner[data-who=foe]')!.getAttribute('data-aim')]).toEqual([true, true, 'may']);
  expect([...document.querySelectorAll<HTMLElement>('.fi-trader[data-who=foe]')].some((it) => has(styled(it), x, y))).toBe(false);
}, 30_000);

// Six attackers were six drags.
it.each(HANDS)('drawn along the row he takes the others along, and they all attack: %s', async (at, by) => {
  size = at;
  await sit('ready');
  const all = [...document.querySelectorAll<HTMLElement>('.fi-trader[data-who=you]')], row = all.map(styled), [r] = row, y = r.top + r.height / 2;
  const right = Math.max(...row.filter((one) => Math.abs(one.bottom - r.bottom) < 40).map((one) => one.right)), edge = styled(document.querySelector<HTMLElement>('.fi-half[data-who=you]')!).top;
  point('pointerdown', all[0], r.left + r.width / 2, y, by);
  for (const [x, to] of [[r.left + r.width / 2 + 12, y], [right, y], [right, edge - 60]]) { point('pointermove', window, x, to, by); await later(5); }
  point('pointerup', window, right, edge - 60, by);
  const many = at === 'desk' ? 4 : 3; // on a phone the fourth stands behind them
  await waitFor(() => expect(new Set(sent).size).toBe(many), { timeout: 5000 });
  expect(sent).toHaveLength(many);
  expect(looked.some((line) => line.split('\n').length === many)).toBe(true); // what all of them do, asked of the rules
}, 30_000);

// Each attacker was sent by himself, seven drags for seven (2026-12-29).
it('one press lines up everybody who can attack, and fights nothing yet', async () => {
  size = 'desk';
  await sit('ready');
  fireEvent.click(screen.getByText('All attack'));
  await waitFor(() => expect(new Set(sent)).toEqual(new Set(['Stag', 'Unicorn', 'Bear Cub', 'Magpie'].map((name) => `Line up ${name} to attack`))), { timeout: 5000 });
}, 30_000);

// The second one pressed let go of the first.
it.each(HANDS)('pressed one after another they all attack, and one of them pressed again goes home: %s', async (at, by) => {
  size = at;
  await sit('ready');
  await press(by, 'Stag');
  expect(sent).toEqual([]); // held: he may be for the pump
  await press(by, 'Bear Cub', 'Bear Cub'); // a double click is one
  await waitFor(() => expect(sent).toEqual(['Line up Stag to attack', 'Line up Bear Cub to attack']), { timeout: 5000 });
  cleanup();
  sent = [];
  await sit('lined');
  await press(by, 'Bear Cub');
  await waitFor(() => expect(sent).toEqual(['Line up Bear Cub to attack']), { timeout: 5000 });
  await pause();
  await press(by, 'Stag');
  await waitFor(() => expect(sent).toEqual(['Line up Bear Cub to attack', 'Call Stag back']), { timeout: 5000 });
}, 30_000);

// With Stag lined up a press on Magpie sent her into the attack: her own use could only be dragged. And who else could go along was not to be seen.
it('while one is held those that would go along are lit; and one with a use of its own is taken up, whoever is lined up', async () => {
  size = 'desk';
  await sit('ready');
  await press('mouse', 'Stag');
  expect(['Stag', 'Unicorn', 'Bear Cub', 'Magpie'].filter((name) => mine(name).dataset.can === 'use')).toEqual(['Unicorn', 'Bear Cub', 'Magpie']);
  cleanup();
  await sit('lined');
  await press('mouse', 'Magpie');
  await pause();
  expect(sent).toEqual([]);
  await press('mouse', 'Bear Cub');
  await waitFor(() => expect(sent.join()).toMatch(/^Use Magpie/), { timeout: 5000 });
}, 30_000);

// Toxic Loan was tapped and then their Squirrel, and nothing said that she was only aimed at.
it('a finger that has only aimed is told so at the one it aimed at, and the next touch does it', async () => {
  size = 'phone';
  await sit('ready');
  await press('touch', 'Magpie');
  await press('touch', 'Stag');
  expect(mine('Stag')).toContainElement(screen.getByText('Tap again'));
  expect(sent).toEqual([]);
  await pause();
  await press('touch', 'Stag');
  await waitFor(() => expect(sent.join()).toMatch(/^Use Magpie/), { timeout: 5000 });
}, 30_000);

// 23: held over the coin, which would not have him, a Trader went to the pump beside it, and had borrowed.
it('a Trader without Debt let go on the coin does not borrow at the pump beside it', async () => {
  size = 'phone';
  await sit('ready');
  for (const [of, left] of [['.fi-cash', 10], ['.fi-pump', 70]] as const) Object.assign(document.querySelector<HTMLElement>(of)!.style, { left: `${left}px`, top: '740px', width: '56px', height: '56px' });
  const it = mine('Stag'), r = styled(it), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (const [onto, made] of [[60, []], [98, ['Borrow 1 on Stag']]] as const) {
    point('pointerdown', it, x, y, 'touch');
    for (const part of [0.3, 0.7, 1, 1]) { point('pointermove', window, x + (onto - x) * part, y + (768 - y) * part, 'touch'); await later(5); }
    point('pointerup', window, onto, 768, 'touch');
    await later(30);
    expect(sent).toEqual(made);
    await pause();
  }
}, 30_000);
