/** What is pressed to begin something, from the press until the page has turned. */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { useOpening } from './opening';

let asked: (is: boolean) => void = () => {};
vi.mock('../anew', async (whole) => ({ ...await whole<object>(), newer: () => new Promise((then) => { asked = then; }) })); // on the way it is asked whether there is a newer build

const seen: string[] = [];
function Door() {
  const { busy, come, open } = useOpening();
  seen.push(`${busy}${come ? ', here' : ''}`);
  return <button type="button" disabled={busy !== null} onClick={() => open('match', async () => ({ to: '/play/m1' }))}>Play Ada</button>;
}

// The critic, 2026-12-24: "Play Ada" became "Back to Ada" for half a second before the match was there.
it('stays pressed until the page has turned, and is no button to press again before that', async () => {
  render(<MemoryRouter initialEntries={['/door']}><Routes><Route path="/door" element={<Door />} /><Route path="/play/:id" element={<p>The match</p>} /></Routes></MemoryRouter>);
  fireEvent.click(screen.getByRole('button'));
  await waitFor(() => expect(seen).toContain('match, here'));
  expect(screen.getByRole('button')).toBeDisabled();
  asked(false);
  expect(await screen.findByText('The match')).toBeInTheDocument();
  expect(seen).toEqual([...new Set(seen)]); // nothing, the match, the match is here: and never back
});
