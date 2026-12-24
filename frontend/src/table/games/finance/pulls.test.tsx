/**
 * A Trader pulled up the street, and let go at every height. It went back without a word until it was over the enemy's feet, under a sign
 * "Attack" that looked the same all the way (2026-12-24). What is lit is done when it is let go, and nothing else is; half the way is enough.
 */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import recorded from '../../recorded/finance-scenes.json';

const SIZES = { desk: [1728, 894], phone: [390, 800] } as const;
type Size = keyof typeof SIZES;

beforeAll(async () => { await loadGame('finance'); }, 30_000);

let sent: string[], looked: string[], size: Size;
const styled = (e: HTMLElement) => new DOMRect(...(['left', 'top', 'width', 'height'] as const).map((key) => parseFloat(e.style[key]) || 0));
const has = (r: DOMRect, x: number, y: number) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
beforeEach(() => {
  sent = [];
  looked = [];
  markIntro('finance');
  Element.prototype.releasePointerCapture = () => {};
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => SIZES[size][0]);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => SIZES[size][1]);
  // Halves and Traders say in their style where they are; the one that is pulled is no hindrance to itself (`data-pulls` in finance.css).
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function rect(this: HTMLElement) { return this.matches('.fi-half, .fi-trader') ? styled(this) : new DOMRect(0, 0, 0, 0); });
  document.elementFromPoint = (x, y) => [...document.querySelectorAll<HTMLElement>('.fi-trader:not([data-ghost])')].filter((e) => !e.matches('[data-pulls] [data-held]')).reverse().find((e) => has(styled(e), x, y))
    ?? [...document.querySelectorAll<HTMLElement>('.fi-half')].find((e) => has(styled(e), x, y)) ?? document.querySelector('.fi');
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

async function sit(name: 'ready' | 'lined' | 'two') {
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

/** Taken in the middle and pulled by so much of its way to the other half; what is lit then, and what is done. */
async function pull(scene: 'ready' | 'lined' | 'two', name: string, by: string, far: (to: number) => number, aside = 0) {
  await sit(scene);
  const it = document.querySelector<HTMLElement>(`.fi-trader[data-thing="${idOf(name, scene)}"]`)!, r = styled(it), edge = styled(document.querySelector<HTMLElement>('.fi-half[data-who=you]')!).top;
  const x = r.left + r.width / 2, y = r.top + r.height / 2, to = y + far(edge - y);
  point('pointerdown', it, x, y, by);
  for (const part of [0.2, 0.5, 0.8, 1, 1]) { point('pointermove', window, x + aside * part, y + (to - y) * part, by); await later(5); }
  const lit = document.querySelector('.fi-half-word[data-on]')?.textContent ?? null;
  point('pointerup', window, x + aside, to, by);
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

describe.each(['desk', 'phone'] as const)('at a %s', (at) => {
  beforeEach(() => { size = at; });

  it.each(['mouse', 'touch'])('what is lit is done, with a %s', async (by) => {
    for (const name of ['Stag', 'Bear Cub']) {
      const taken: number[] = [];
      for (const part of [-0.4, 0.15, 0.3, 0.42, 0.65, 0.9, 1.1, 1.6]) {
        const { lit, made } = await pull('ready', name, by, (to) => to * part);
        expect([part, made]).toEqual([part, lit ? [`Line up ${name} to attack`] : []]);
        if (lit) taken.push(part);
      }
      expect(taken).toEqual([0.65, 0.9, 1.1, 1.6]);
    }
  }, 30_000);

  // Six attackers were six drags (2026-12-24).
  it.each(['mouse', 'touch'])('drawn along the row it takes the others along, and they all attack, with a %s', async (by) => {
    const stroke = async (name: string, many: number, ...way: ((row: DOMRect[], edge: number) => [number, number])[]) => {
      await sit('ready');
      const all = [...document.querySelectorAll<HTMLElement>('.fi-trader[data-who=you]')], row = all.map(styled), it = document.querySelector<HTMLElement>(`.fi-trader[data-thing="${idOf(name, 'ready')}"]`)!;
      const edge = styled(document.querySelector<HTMLElement>('.fi-half[data-who=you]')!).top, r = styled(it), from = [r.left + r.width / 2, r.top + r.height / 2];
      point('pointerdown', it, from[0], from[1], by);
      point('pointermove', window, from[0] + 12, from[1], by);
      await later(5);
      for (const to of way) { point('pointermove', window, ...to(row, edge), by); await later(5); }
      const forward = all.filter((e) => e.dataset.lined !== undefined).length;
      point('pointerup', window, ...way[way.length - 1](row, edge), by);
      if (many) await waitFor(() => expect(sent).toHaveLength(many), { timeout: 5000 });
      await later(60);
      const made = [...sent], asked = [...looked];
      cleanup();
      sent = [];
      looked = [];
      return { forward, made, asked };
    };
    const middle = (r: DOMRect) => r.top + r.height / 2, name = (recorded.turns.ready.board.cards as unknown as Record<string, { name: string }>)[recorded.turns.ready.board.you.floor[0]].name;
    const along = (row: DOMRect[]): [number, number] => [Math.max(...row.filter((r) => Math.abs(r.bottom - row[0].bottom) < 40).map((r) => r.right)), middle(row[0])];
    const swept = await stroke(name, at === 'desk' ? 4 : 3, along, (row, edge) => [along(row)[0], edge - 60]);
    expect(swept.forward).toBe(at === 'desk' ? 3 : 2); // on a phone the fourth stands behind them
    expect(new Set(swept.made).size).toBe(swept.made.length);
    expect(swept.asked.some((line) => line.split('\n').length === swept.made.length)).toBe(true); // what all of them do, asked of the rules
    expect((await stroke(name, 0, along, (row) => [row[0].left + row[0].width / 2, middle(row[0])])).made).toEqual([]); // let go where it was taken
    expect((await stroke(name, 1, (row, edge) => [row[0].left + row[0].width / 2, edge - 60])).made).toEqual([`Line up ${name} to attack`]);
  }, 30_000);

  // The second one pressed let go of the first (2026-12-24).
  it.each(['mouse', 'touch'])('pressed one after another they all attack, and one of them pressed again goes home, with a %s', async (by) => {
    const forward = () => [...document.querySelectorAll<HTMLElement>('.fi-trader[data-who=you][data-lined]')].length;
    await sit('ready');
    await press(by, 'Stag');
    expect([sent, forward()]).toEqual([[], 0]); // held, as before: it may be for the pump
    await press(by, 'Bear Cub', 'Bear Cub'); // a double click is one
    await waitFor(() => expect(sent).toEqual(['Line up Stag to attack', 'Line up Bear Cub to attack']), { timeout: 5000 });
    cleanup();
    sent = [];
    await sit('lined');
    expect(forward()).toBe(1);
    await press(by, 'Bear Cub');
    await waitFor(() => expect(sent).toEqual(['Line up Bear Cub to attack']), { timeout: 5000 });
    await later(400);
    await press(by, 'Stag');
    await waitFor(() => expect(sent).toEqual(['Line up Bear Cub to attack', 'Call Stag back']), { timeout: 5000 });
  }, 30_000);

  // Who else could go along was not to be seen, and with Stag lined up a press on Magpie sent her into the attack: her own use could only be dragged (2026-12-24).
  it('while one is held those that would go along are lit; and one with a use of its own is taken up, whoever is lined up', async () => {
    await sit('ready');
    const lit = () => ['Stag', 'Unicorn', 'Bear Cub', 'Magpie'].filter((name) => mine(name).dataset.can === 'use');
    await press('mouse', 'Stag');
    expect(lit()).toEqual(['Unicorn', 'Bear Cub', 'Magpie']);
    cleanup();
    await sit('lined');
    await press('mouse', 'Magpie');
    await later(400);
    expect(sent).toEqual([]);
    await press('mouse', 'Bear Cub');
    await waitFor(() => expect(sent).toHaveLength(1), { timeout: 5000 });
    expect(sent[0]).toMatch(/^Use Magpie/);
  }, 30_000);

  // Toxic Loan was tapped and then their Squirrel, and nothing said that she was only aimed at (2026-12-24).
  it('a finger that has only aimed is told so at the one it aimed at, and the next touch does it', async () => {
    await sit('ready');
    await press('touch', 'Magpie');
    expect(screen.queryByText('Tap again')).toBeNull();
    await press('touch', 'Stag');
    expect(mine('Stag')).toContainElement(screen.getByText('Tap again'));
    expect(sent).toEqual([]);
    await later(400);
    await press('touch', 'Stag');
    await waitFor(() => expect(sent).toHaveLength(1), { timeout: 5000 });
    expect(sent[0]).toMatch(/^Use Magpie/);
    cleanup();
    sent = [];
    await sit('ready');
    await press('mouse', 'Magpie');
    await press('mouse', 'Stag'); // what a mouse does it has seen
    await waitFor(() => expect(sent).toHaveLength(1), { timeout: 5000 });
  }, 30_000);

  it('one that is only moved aside stays where it is', async () => {
    expect(await pull('ready', 'Stag', 'mouse', () => 0, 90)).toEqual({ lit: null, made: [] });
  });

  it('one that is lined up is called back by pulling it back, and by nothing else', async () => {
    expect(await pull('lined', 'Stag', 'mouse', () => 60)).toEqual({ lit: 'Call back', made: ['Call Stag back'] });
    expect(await pull('lined', 'Stag', 'mouse', () => -120)).toEqual({ lit: null, made: [] });
  });
});
