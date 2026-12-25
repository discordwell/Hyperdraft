import { describe, expect, it } from 'vitest';
import { meantOf } from '../reading';
import { amongOf, besideOf, makesWay, overRow, roomsBeside } from './read';
import { covered, type Box } from './clear';

/** What is seen of each card of a hand while one is up, from where to where: each lies over the one to its left, and the one that is up over all. */
function seen({ n, up, wide, card, box }: { n: number; up: number; wide: number; card: number; box: number }) {
  const step = n > 1 ? Math.min(card * 0.93, (box - card) / (n - 1)) : 0, { at, middle } = makesWay({ n, up, wide, card, box, step });
  const lies = at.map((_, i) => (i - (n - 1) / 2) * step), from = middle - wide / 2, to = middle + wide / 2;
  const bits = at.map((x, i): [number, number] => {
    if (i === up) return [from, to];
    const left = x - card / 2, right = Math.min(x + card / 2, i + 1 < n && i + 1 !== up ? at[i + 1] - card / 2 : Infinity);
    return i < up ? [left, Math.min(right, from)] : [Math.max(left, to), right];
  });
  return { bits, at, lies, step, inside: at.every((x) => Math.abs(x) + card / 2 <= Math.max(box / 2, (n * card) / 2) + 1) };
}

describe('a hand with one of its cards up', () => {
  // One went to a card one saw beside it, another came up on the way and was laid (the Archivist instead of the Answer Box, SCP, 2026-12-24).
  for (const n of [1, 2, 3, 5, 7, 10, 14]) for (const box of [700, 1050]) for (const wide of [200, 264]) {
    it(`${n} cards on ${box} px, read ${wide} px wide: what is seen of another lies at its own place, and none leaves the hand`, () => {
      for (let up = 0; up < n; up++) {
        const { bits, inside, lies, step } = seen({ n, up, wide, card: 146, box });
        expect(inside).toBe(true);
        bits.forEach(([from, to], i) => {
          if (i === up || to - from < 2) return;
          for (const x of [from + 1, (from + to) / 2, Math.min(to - 1, from + step - 1)]) expect(overRow(lies, 146, x)).toBe(i);
        });
      }
    });
  }
  it('stands over its own place, where the mouse is, and in the middle of it where there is room', () => {
    for (let up = 0; up < 6; up++) {
      const { bits: { [up]: [from, to] }, lies, step } = seen({ n: 6, up, wide: 264, card: 157, box: 694 }), left = lies[up] - 157 / 2, right = left + (up < 5 ? step : 157);
      expect([from <= left + 0.01, to >= right - 0.01]).toEqual([true, true]);
      if (up > 0 && up < 4) expect((from + to) / 2).toBeCloseTo((left + right) / 2);
    }
  });
});

describe('the card that is meant by the place the mouse is over', () => {
  const lies = [-300, -200, -100, 0, 100, 200, 300];
  it('is the same wherever the mouse came from', () => {
    expect([-600, -380, -281, -279, -181, 19, 121, 379, 600].map((x) => overRow(lies, 160, x))).toEqual([0, 0, 0, 1, 1, 3, 5, 6, 6]);
  });
  it('is found under the one that is up, which lies over it', () => {
    const hand = document.createElement('div'), rect = (el: Element, left: number, width: number) => { el.getBoundingClientRect = () => new DOMRect(left, 700, width, 220); };
    rect(hand, 0, 1000);
    const cards = lies.map((x) => { const c = hand.appendChild(document.createElement('div')); c.className = 't-hand-card'; c.dataset.lies = String(x); Object.defineProperty(c, 'offsetWidth', { value: 160 }); rect(c, 500 + x - 80, 160); return c; });
    hand.dataset.hand = '';
    expect([415, 425, 519, 521, 625].map((x) => cards.findIndex((c) => c === meantOf(cards[3], x)))).toEqual([2, 3, 3, 4, 5]);
    const other = document.createElement('div');
    expect(meantOf(other, 415)).toBe(other);
  });
});

const room: Box = { left: 8, top: 48, width: 1424, height: 844 }, own = { width: 300, height: 180 };

describe('what is told of a thing on the table', () => {
  it('stands inside the window, beside the thing and never over it, wherever that is', () => {
    for (let left = 10; left < 1300; left += 90) for (let top = 50; top < 760; top += 90) {
      const at = { left, top, width: 120, height: 130 }, to = besideOf(at, own, [], room);
      expect(covered(to, [at])).toBe(0);
      expect(to.left >= room.left && to.top >= room.top && to.left + to.width <= room.left + room.width && to.top + to.height <= room.top + room.height).toBe(true);
    }
  });
  it('goes to the side where it covers nothing else', () => {
    const at = { left: 600, top: 400, width: 120, height: 130 };
    expect(besideOf(at, own, [{ left: 730, top: 300, width: 300, height: 300 }], room).side).toBe('left');
  });
  it('steps along the thing where a question lies at its side', () => {
    const at = { left: 780, top: 390, width: 160, height: 265 }, asks = { left: 500, top: 390, width: 700, height: 62 };
    const to = besideOf(at, { width: 340, height: 300 }, [asks], room);
    expect(covered(to, [asks, at])).toBe(0);
    expect(['left', 'right']).toContain(to.side);
  });
  it('leaves room beside a finger, and never under it', () => {
    const phone = { left: 8, top: 50, width: 374, height: 780 };
    for (const finger of [{ x: 195, y: 355 }, { x: 20, y: 700 }, { x: 370, y: 80 }]) {
      const rooms = roomsBeside(finger, phone).filter((r) => r.width > 0 && r.height > 0), tip = { left: finger.x - 22, top: finger.y - 30, width: 44, height: 56 };
      expect(rooms.length).toBeGreaterThan(1);
      expect(covered(tip, rooms)).toBe(0);
      expect(covered(phone, rooms)).toBeGreaterThan(0.7 * phone.width * phone.height);
    }
  });
});

it('what is told of one card among several covers none of those it is compared with', () => {
  const cards = Array.from({ length: 10 }, (_, i) => ({ left: 90 + (i % 5) * 250, top: i < 5 ? 100 : 460, width: 230, height: 320 }));
  for (const at of cards) {
    const to = amongOf(at, { width: 230, height: 70 }, cards.filter((c) => c !== at), room);
    expect(covered(to, cards)).toBe(0);
  }
});

it('the only card of an open pile is told wholly in the window, beside it where there is no room above or below', () => {
  const at = { left: 540, top: 370, width: 116, height: 158 }, own = { width: 345, height: 481 }, to = amongOf(at, own, [], room);
  expect(covered(to, [at])).toBe(0);
  expect(to.top).toBeGreaterThanOrEqual(room.top);
  expect(to.top + own.height).toBeLessThanOrEqual(room.top + room.height);
});
