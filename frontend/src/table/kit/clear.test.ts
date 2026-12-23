import { describe, expect, it } from 'vitest';
import { clearOf, covered, leavesAt, type Box } from './clear';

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

  // What they laid on one at their back was held up over the two that fight (critic-4, 2026-12-23).
  it('and does not come to lie over the others, where there is room beside them', () => {
    const bench = [box(8, 110, 70, 100), box(86, 110, 70, 100), box(164, 110, 70, 100)], fight = [box(12, 250, 170, 240), box(206, 250, 170, 240)], card = box(8, 60, 374, 185);
    const to = clearOf(card, [bench[1]], phone, [bench[0], bench[2], ...fight]);
    expect(covered(to, [bench[1], ...fight])).toBe(0);
  });
});

// On a phone the line to whom their card is aimed at ran through the sentence that was being read (critic-6a, Nine Fires, 2026-12-23).
describe('the line out of a card held up', () => {
  const face = box(230, 60, 138, 140), words = box(230, 215, 138, 145);
  const middle = (b: Box) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 });
  /** The straight way is over no part of the card, seen every px of it. */
  const crosses = (from: { x: number; y: number }, to: { x: number; y: number }, parts: readonly Box[]) => {
    const far = Math.hypot(to.x - from.x, to.y - from.y);
    return Array.from({ length: Math.floor(far) }, (_, i) => box(from.x + ((to.x - from.x) * (i + 1)) / far, from.y + ((to.y - from.y) * (i + 1)) / far, 0.1, 0.1)).some((at) => covered(at, parts) > 0);
  };

  it.each([['your hero', box(8, 690, 106, 150)], ['your stone', box(192, 440, 45, 47)], ['yours, hardly lower than the words end', box(21, 325, 81, 105)]])('goes from the foot of its words to %s', (_, at) => {
    const from = leavesAt([face, words], middle(at));
    expect(from.y).toBe(360);
    expect(from.x).toBeGreaterThan(230);
    expect(from.x).toBeLessThan(368);
    expect(crosses(from, middle(at), [face, words])).toBe(false);
  });

  it.each([['beside its face', box(21, 90, 81, 105), 230], ['beside its words', box(21, 240, 81, 105), 230], ['at its other side', box(380, 90, 40, 40), 368]])('and from the side to one %s', (_, at, x) => {
    const from = leavesAt([face, words], middle(at));
    expect(from.x).toBe(x);
    expect(crosses(from, middle(at), [face, words])).toBe(false);
  });
});
