import { expect, it } from 'vitest';
import { pic } from './face';

it('asks for a painting at the width it is drawn, also when the rules sent its whole address', () => {
  expect(pic('card/beyond/a b.png', 140)).toBe('/api/pic/card/beyond/a%20b.png?w=160');
  // The class chooser fetched nine portraits of 640 pixels for tiles of 98 (2026-12-22).
  expect(pic('/api/pic/card/beyond/a%20b.png', 98)).toBe('/api/pic/card/beyond/a%20b.png?w=160');
  expect(pic('/api/pic/card/beyond/a.png?w=640', 300)).toBe('/api/pic/card/beyond/a.png?w=320');
  expect(pic('https://elsewhere/x.png', 98)).toBe('https://elsewhere/x.png');
});
