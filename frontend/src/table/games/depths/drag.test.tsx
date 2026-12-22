/** On 2026-12-22 a boat that was pulled a depth up on a phone and let go on the right half of the screen went back without a word. */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import { loadGame } from '../../module';
import recorded from '../../recorded/depths.json';

vi.mock('./scene/stage', () => ({ Stage: class { start() {} stop() {} set() {} follow() {} settle() {} berth() { return null; } where() { return null; } tipAt() { return null; } } }));
beforeAll(async () => { await loadGame('depths'); }, 30_000);
afterEach(() => vi.unstubAllGlobals());

const W = 390;
const rise = { id: 'rise:f0', label: 'Your Flagship rises to Periscope', kind: 'rise', source: 'f0', targets: [], modes: [], placement: 'depth_1', x: null, why_not: null, chance: false, attackers: [], blocks: [] };

/** What lies under a point of the water: of a depth, whatever in it is as wide as that. */
function under(x: number, y: number): Element {
  const wide = (el: Element) => parseFloat((el as HTMLElement).style.width) >= x;
  for (const place of document.querySelectorAll<HTMLElement>('[data-place^=depth_]')) {
    const top = parseFloat(place.style.top);
    if (y >= top && y < top + parseFloat(place.style.height)) return [...place.children].find(wide) ?? (wide(place) ? place : document.querySelector('.dp')!);
  }
  return document.querySelector('.dp')!;
}

it.each([60, 180, 230, 330, 380])('a boat let go at a depth it can go to goes there, wherever across the screen: %i', async (x) => {
  vi.stubGlobal('innerWidth', W);
  vi.stubGlobal('innerHeight', 844);
  markIntro('depths');
  const board = (recorded as unknown as { board: object }[])[0].board, sent: string[] = [];
  const step = { n: 0, by: null, kind: 'deal', label: 'The cards are dealt', source: null, targets: [], placement: null, board, beats: [], undoes: null };
  const page = {
    id: 'm1', game: 'depths', level: 'hard', decks: { you: { id: 'wolfpack', name: 'Wolfpack' }, foe: { id: 'silent', name: 'Silent Hunter' } }, last: 0,
    steps: [step], turn: 'you', ask: 'main', moves: [rise], undo: { can: false, why: '' }, over: null, watch: false, moving: 'you', guest: null,
  };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.endsWith('/move')) sent.push(JSON.parse(init!.body as string).move);
    return new Response(JSON.stringify(url.endsWith('/preview') ? { ok: true, sure: true, board } : page));
  });
  document.elementFromPoint = under;
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  const boat = await screen.findByLabelText('Flagship Fenris');
  await waitFor(() => expect(boat.dataset.can).toBe('use'));
  const y = parseFloat(document.querySelector<HTMLElement>('[data-place=depth_1]')!.style.top) + 40;
  const point = (type: string, on: Element | Window, px: number, py: number) =>
    fireEvent(on, new PointerEvent(type, { bubbles: true, cancelable: true, clientX: px, clientY: py, button: 0, pointerType: 'touch', pointerId: 1 }));
  point('pointerdown', boat, 100, y + 110);
  point('pointermove', window, (100 + x) / 2, y + 50);
  point('pointermove', window, x, y);
  point('pointerup', window, x, y);
  await waitFor(() => expect(sent).toEqual(['rise:f0']));
});
