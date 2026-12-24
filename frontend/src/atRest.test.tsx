import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { restsUntilMoved } from './atRest';

// The mouse rests where Play was: over the new table the words of the pile under it stood there, and nobody had moved (2026-12-23).
it('points at nothing of a new page until the mouse is moved, and then at what lies there', () => {
  const points = vi.fn(), leaves = vi.fn();
  render(<button type="button" onPointerEnter={points} onPointerLeave={leaves}>A card</button>);
  const card = screen.getByRole('button'), at = (x: number) => ({ pointerType: 'mouse', clientX: x, clientY: 100, bubbles: true });
  restsUntilMoved();
  fireEvent.pointerOver(card, at(100));
  fireEvent.pointerMove(card, at(101)); // a hand on the mouse is never quite still
  expect(points).not.toHaveBeenCalled();
  fireEvent.pointerMove(card, at(110));
  expect(points).toHaveBeenCalledTimes(1);
  fireEvent.pointerOut(card, at(300));
  expect(leaves).toHaveBeenCalledTimes(1);
  fireEvent.pointerOver(card, at(110));
  expect(points).toHaveBeenCalledTimes(2);
});

it('points at what is pressed without a move, and never keeps a finger waiting', () => {
  const points = vi.fn();
  render(<button type="button" onPointerEnter={points}>A card</button>);
  const card = screen.getByRole('button');
  restsUntilMoved();
  fireEvent.pointerOver(card, { pointerType: 'mouse', clientX: 100, clientY: 100 });
  fireEvent.pointerDown(card, { pointerType: 'mouse', clientX: 100, clientY: 100 });
  expect(points).toHaveBeenCalledTimes(1);
  restsUntilMoved();
  fireEvent.pointerOver(card, { pointerType: 'touch', clientX: 100, clientY: 100 });
  expect(points).toHaveBeenCalledTimes(2);
});
