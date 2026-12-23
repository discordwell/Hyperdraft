import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { Dressed } from './LoadGame';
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
