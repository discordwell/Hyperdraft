import { describe, expect, it } from 'vitest';
import { clearOf, covered, type Box } from './clear';

const phone: Box = { left: 8, top: 50, width: 374, height: 786 };
const box = (left: number, top: number, width: number, height: number): Box => ({ left, top, width, height });

// On a phone the card the other side played lay over the creature it hit (2026-12-22).
describe('a card held up over the board', () => {
  const home = box(95, 100, 200, 340);

  it('stays where the board puts it when it hides nothing it is aimed at', () => {
    expect(clearOf(home, [box(10, 690, 100, 140)], phone)).toBe(home);
  });

  it.each([['their creature', box(160, 210, 80, 100)], ['yours', box(20, 325, 80, 100)], ['their hero', box(10, 50, 100, 95)], ['your stones', box(140, 440, 240, 95)]])('stands clear of %s', (_, at) => {
    const to = clearOf(home, [at], phone);
    expect(covered(to, [at])).toBe(0);
    expect(to.top).toBeGreaterThanOrEqual(phone.top);
    expect(to.top + to.height).toBeLessThanOrEqual(phone.top + phone.height);
  });
});
