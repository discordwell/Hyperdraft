/** What a person meets at an open pile: it is there at once, and Escape, the cross and a click beside it send it away at once, whatever still moves. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Sheet } from './Sheet';

const moves: { onfinish: (() => void) | null; cancel(): void }[] = [];
beforeEach(() => {
  moves.length = 0;
  HTMLElement.prototype.animate = (() => {
    const one = { onfinish: null, cancel() {} };
    moves.push(one);
    return one;
  }) as never;
  HTMLElement.prototype.getBoundingClientRect = () => new DOMRect(100, 100, 300, 200);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function Table() {
  const [open, setOpen] = useState(true);
  return <div className="t-table"><button onClick={() => setOpen(true)}>Pile</button>{open && <Sheet title="Your graveyard" onClose={() => setOpen(false)}><p>Two cards</p></Sheet>}</div>;
}

const ways: [string, () => void][] = [
  ['Escape', () => fireEvent.keyDown(window, { key: 'Escape' })],
  ['the cross', () => fireEvent.click(screen.getByLabelText('Close'))],
  ['a click beside it', () => fireEvent.pointerDown(document.querySelector('.t-shade')!)],
];
for (const [how, close] of ways) it(`${how} closes it at once; its picture goes back by itself and is taken away`, async () => {
  render(<Table />);
  expect(screen.getByRole('dialog', { name: 'Your graveyard' })).toBeTruthy();
  await act(async () => close());
  expect(screen.queryByRole('dialog')).toBeNull();
  const picture = document.querySelector<HTMLElement>('.t-goes');
  expect(picture?.getAttribute('aria-hidden')).toBe('true');
  fireEvent.click(screen.getByText('Pile')); // it can be opened again while that still moves
  expect(screen.getByRole('dialog')).toBeTruthy();
  act(() => moves.forEach((m) => m.onfinish?.()));
  expect(document.querySelector('.t-goes')).toBeNull();
  expect(screen.getByRole('dialog')).toBeTruthy();
});
