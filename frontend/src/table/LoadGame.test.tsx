/** A drawing that threw took the whole table away until the page was loaded again (Kindling, their charm at the fast pace, 2026-12-23). */
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Dressed } from './LoadGame';
import type { GameModule } from './module';

const game = { id: 'kindling', name: 'Kindling' } as unknown as GameModule;
let throws = false;
function Table() {
  if (throws) throw new Error('a drawing trips');
  return <p>the table</p>;
}
const page = () => <MemoryRouter><Dressed game={game} page="match"><Table /></Dressed></MemoryRouter>;

beforeEach(() => {
  throws = false;
  vi.useFakeTimers();
  vi.stubGlobal('fetch', async () => new Response(''));
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('lays the table anew by itself once what tripped it has gone by', () => {
  const { rerender } = render(page());
  throws = true;
  rerender(page());
  expect(screen.queryByText('the table')).toBeNull();
  throws = false;
  act(() => vi.advanceTimersByTime(600));
  expect(screen.getByText('the table')).toBeTruthy();
});

it('says so when it trips again and again', () => {
  throws = true;
  render(page());
  act(() => vi.advanceTimersByTime(600));
  act(() => vi.advanceTimersByTime(1100));
  expect(screen.getByText('The table tripped. Your match is kept.')).toBeTruthy();
});
