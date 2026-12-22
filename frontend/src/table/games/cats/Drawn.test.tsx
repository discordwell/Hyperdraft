import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Painted } from './Drawn';

it('the painted bowl does not take the click that is meant for the place it stands in', () => {
  const { container } = render(<Painted job={{ what: 'bowl', fill: 1, sick: false, px: 1 }} />);
  expect(getComputedStyle(container.querySelector('canvas')!).pointerEvents).toBe('none');
});
