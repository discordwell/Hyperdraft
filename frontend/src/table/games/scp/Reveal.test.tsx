import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Cloth } from './Reveal';

// On a phone the door hides its curtain, so it had no width, and painting it took the whole page down (2026-12-22).
it('paints no curtain that is out of sight', () => {
  const paint = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
    throw new Error('painted');
  });
  expect(() => render(<Cloth power={1} />)).not.toThrow();
  expect(paint).not.toHaveBeenCalled();
});
