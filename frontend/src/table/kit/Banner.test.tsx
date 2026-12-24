import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Banner } from './Over';

/** Where the middle of the words is, down the window: the middle of the box that holds them, which begins at its top. */
const middle = (): number => parseFloat(screen.getByText('Your turn').parentElement!.style.height) / 2;

it('"Your turn" lies on the line between the halves, not over the creatures whose turn it is', () => {
  const line = document.body.appendChild(document.createElement('i'));
  line.dataset.seam = '';
  line.getBoundingClientRect = () => new DOMRect(0, 380, 900, 12);
  render(<Banner call={{ words: 'Your turn', brief: false }} />);
  expect(middle()).toBe(386);
});
