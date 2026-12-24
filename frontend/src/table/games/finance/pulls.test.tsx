/**
 * A Trader pulled up the street, and let go at every height. It went back without a word until it was over the enemy's feet, under a sign
 * "Attack" that looked the same all the way (2026-12-24). What is lit is done when it is let go, and nothing else is; half the way is enough.
 */
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import recorded from '../../recorded/finance-scenes.json';

const SIZES = { desk: [1728, 894], phone: [390, 800] } as const;
type Size = keyof typeof SIZES;

beforeAll(async () => { await loadGame('finance'); }, 30_000);

let sent: string[], size: Size;
const styled = (e: HTMLElement) => new DOMRect(...(['left', 'top', 'width', 'height'] as const).map((key) => parseFloat(e.style[key]) || 0));
const has = (r: DOMRect, x: number, y: number) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
beforeEach(() => {
  sent = [];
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
  const page = {
    id: 'm1', game: 'finance', level: 'hard', decks: { you: { id: 'Bull Run', name: 'Bull Run' }, foe: { id: 'Quick Money', name: 'Quick Money' } }, last: 0,
    steps: [{ n: 0, by: null, kind: 'deal', label: 'The cards are dealt', source: null, targets: [], placement: null, board, beats: [], undoes: null }],
    turn: 'you', ask, moves, undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/move')) sent.push(moves.find((m) => m.id === JSON.parse(init!.body as string).move)!.label);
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

  it('one that is only moved aside stays where it is', async () => {
    expect(await pull('ready', 'Stag', 'mouse', () => 0, 90)).toEqual({ lit: null, made: [] });
  });

  it('one that is lined up is called back by pulling it back, and by nothing else', async () => {
    expect(await pull('lined', 'Stag', 'mouse', () => 60)).toEqual({ lit: 'Call back', made: ['Call Stag back'] });
    expect(await pull('lined', 'Stag', 'mouse', () => -120)).toEqual({ lit: null, made: [] });
  });
});
