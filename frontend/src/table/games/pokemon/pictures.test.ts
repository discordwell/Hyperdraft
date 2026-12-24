import { expect, it, vi } from 'vitest';
import { decksAhead, hasCome, layers, painted } from './pictures';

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

it('fetches the cards of the two decks small, each once and a few at a time', async () => {
  const card = (name: string) => ({ key: { name }, art: `pokemon/${name}` });
  const decks = [{ name: 'A', cards: [1, 2, 3, 4, 5].map((n) => card(`a${n}`)) }, { name: 'B', cards: [card('a1'), card('b1')] }, { name: 'C', cards: [card('c1')] }];
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ cards: decks.flatMap((d) => d.cards), decks })));
  const got: string[] = [];
  let under = 0, most = 0;
  vi.stubGlobal('Image', class {
    onload = () => {};
    currentSrc = '';
    set src(to: string) {
      this.currentSrc = to;
      got.push(to);
      most = Math.max(most, ++under);
      setTimeout(() => { under -= 1; this.onload(); }, 1);
    }
  });
  await decksAhead(['B', 'A']);
  vi.unstubAllGlobals();
  expect(got).toEqual(['a1', 'b1', 'a2', 'a3', 'a4', 'a5'].map((n) => `/api/pic/pokemon/${n}?w=160`));
  expect(most).toBe(3);
  expect(painted('pokemon/a4', 360)).toEqual(['/api/pic/pokemon/a4?w=160']);
});
