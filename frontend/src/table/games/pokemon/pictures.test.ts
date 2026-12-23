import { expect, it } from 'vitest';
import { hasCome, layers, painted } from './pictures';

// A Pokémon that changed places with one of the Bench was a card without a picture for a moment: only the same width counted (2026-12-23).
it('paints a card with whatever picture of it has come', () => {
  expect(painted('a', 360)).toEqual([]);
  expect(layers(painted('a', 360))).toBeUndefined();
  hasCome('a', 150, 'small');
  expect(painted('a', 360)).toEqual(['small']);
  hasCome('a', 360, 'large');
  expect(painted('a', 360)).toEqual(['large', 'small']);
  expect(painted('a', 170)).toEqual(['large']);
  expect(layers(['large', 'small'])).toBe('url("large"), url("small")');
  expect(painted(null, 150)).toEqual([]);
});
