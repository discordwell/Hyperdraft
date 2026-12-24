/** The draft's door: the packs, and the decks that are ready. */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import DoorPage from '../../Door';

const deck = (id: string, name: string) => ({ id, name, line: '', art: null });
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ games: [{ id: 'draft', name: 'Draft', decks: [deck('UR', 'Spells'), deck('WG', 'Counters')], first: { you: 'UR', foe: 'WG' }, levels: ['regular', 'hard'] }] })));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

// The critic, 24 December 2026: the ready decks opened under the packs, the page jumped, and the packs hung cut off above.
it('the packs go aside while a ready deck is picked, and come back when they are pressed', async () => {
  render(<MemoryRouter initialEntries={['/draft/draft']}><Routes><Route path="/draft/:game" element={<DoorPage />} /></Routes></MemoryRouter>);
  const ready = await screen.findByRole('button', { name: 'Play a deck that is ready' }, { timeout: 30000 }), packs = () => screen.getByRole('button', { name: /packs/i });
  expect(screen.queryByRole('radiogroup', { name: 'You play' })).toBeNull();
  fireEvent.click(ready);
  expect(screen.getByRole('radiogroup', { name: 'You play' })).toBeVisible();
  expect([screen.queryByRole('heading', { name: 'Three packs, four players' }), screen.queryByRole('button', { name: 'Play a deck that is ready' })]).toEqual([null, null]);
  fireEvent.click(packs());
  expect(screen.getByRole('heading', { name: 'Three packs, four players' })).toBeVisible();
  expect(screen.queryByRole('radiogroup', { name: 'You play' })).toBeNull();
});

// The critic, 24 December 2026: "Go on 0–0, match 1 of 3" and "Continue Spells v Ada" lay side by side and were the same match.
it('a match of the draft that stands is gone on with by one way, into the match; any other match has its own', async () => {
  const left = (run?: string) => localStorage.setItem('hyperdraft:table:left', JSON.stringify({ draft: { id: 'm1', game: 'draft', you: 'Spells', foe: 'Ada', level: 'hard', turn: 'Turn 3', at: 1, run } }));
  const ways = async () => {
    const { unmount } = render(<MemoryRouter initialEntries={['/draft/draft']}><Routes><Route path="/draft/:game" element={<DoorPage />} /></Routes></MemoryRouter>);
    await screen.findByRole('button', { name: 'Play a deck that is ready' }, { timeout: 30000 });
    const all = screen.getAllByRole('link', { name: /^(Go on|Continue)/ }).map((a) => `${a.textContent} ${a.getAttribute('href')}`);
    unmount();
    return all;
  };
  localStorage.setItem('hyperdraft:draft:run', JSON.stringify([{ id: 'r1', level: 'hard', at: '0–0, match 1 of 3' }]));
  left('r1');
  expect(await ways()).toEqual(['Go on 0–0, match 1 of 3 /play/m1']);
  left();
  expect(await ways()).toEqual(['Go on 0–0, match 1 of 3 /draft/draft/run/r1', 'Continue Spells v Ada, turn 3 /play/m1']);
  left('another');
  expect(await ways()).toHaveLength(2);
});
