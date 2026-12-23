import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { groundHere, keepGround } from './ground';
import { Dressed } from './LoadGame';
import { forget, remember } from './memory';
import type { Page } from './types';
import type { GameModule } from './module';

// Finance's preview and SCP's door each took the whole page down to nothing (2026-12-22).
it('keeps a way back when a game trips over its own drawing', () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const Trips = (): never => {
    throw new Error('no width');
  };
  render(<MemoryRouter><Dressed game={{ id: 'x', name: 'X' } as GameModule} page="match"><Trips /></Dressed></MemoryRouter>);
  expect(screen.getByRole('button', { name: 'Pick it up' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'All card games' })).toBeInTheDocument();
});

// A match that is over is forgotten as soon as its page is asked for: opened again, it went from its own ground to the dark and back (2026-12-23).
it('keeps the ground of a match that turns out to be over while it is still coming', () => {
  keepGround('x', '#204a4e');
  remember({ id: 'm1', game: 'x', level: 'regular', over: null, decks: { you: { name: 'One' }, foe: { name: 'Two' } } } as Page, 10);
  expect(groundHere('/play/m1')).toBe('#204a4e');
  forget('m1');
  expect(groundHere('/play/m1')).toBe('#204a4e');
  expect(groundHere('/play/m2')).toBe('#14181b');
});
