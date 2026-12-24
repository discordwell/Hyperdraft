import { describe, expect, it } from 'vitest';
import { amongOf, besideOf, goesTo, makesWay, roomsBeside } from './read';
import { covered, type Box } from './clear';

/** How much of each card of a hand is still seen beside the one that has come up: each lies over the one to its left. */
function seen({ n, up, wide, card, box }: { n: number; up: number; wide: number; card: number; box: number }) {
  const step = n > 1 ? Math.min(card * 0.93, (box - card) / (n - 1)) : 0, { at, middle } = makesWay({ n, up, wide, card, box, step });
  const from = middle - wide / 2, to = middle + wide / 2, slot = (up - (n - 1) / 2) * step;
  const bits = at.map((x, i) => {
    if (i === up) return to - from;
    const left = x - card / 2, right = x + card / 2, under = i + 1 < n && i + 1 !== up ? at[i + 1] - card / 2 : Infinity;
    return i < up ? Math.min(right, under, from) - left : Math.min(right, under) - Math.max(left, to);
  });
  return { bits, inside: at.every((x) => Math.abs(x) + card / 2 <= Math.max(box / 2, (n * card) / 2) + 1), covers: from <= slot - card / 2 + 1 && to >= slot - card / 2 + (up < n - 1 ? Math.min(card, step) : card) - 1, step };
}

describe('a hand makes way for the card that is read', () => {
  for (const n of [1, 2, 3, 5, 7, 10, 14]) for (const box of [700, 1050]) {
    it(`${n} cards on ${box} px: of each other one a strip is seen, and none leaves the hand`, () => {
      for (let up = 0; up < n; up++) {
        const { bits, inside, covers, step } = seen({ n, up, wide: 260, card: 146, box });
        expect(covers).toBe(true); // what is read lies over what was seen of it: the mouse is still on it
        expect(inside).toBe(true);
        bits.forEach((bit) => expect(bit).toBeGreaterThanOrEqual(Math.min(30, step * 0.4)));
      }
    });
  }
});

describe('the mouse goes along a hand while one card of it is up', () => {
  const lies = [-300, -200, -100, 0, 100, 200, 300], card = 160, to = (up: number, from: number, x: number) => goesTo({ lies, card, up, x, from });
  it('each card comes up at its own place in the row, as far from the one before in both directions', () => {
    const over = (from: number, by: number) => { // where along the way the next one comes
      let up = by < 0 ? 6 : 0, since = from; const came: number[] = [];
      for (let x = from; Math.abs(x) <= 360; x += by) { const next = to(up, since, x); if (next !== up) { up = next; since = x; came.push(x); } }
      return came;
    };
    const left = over(360, -4), right = over(-360, 4);
    expect([left.length, right.length]).toEqual([6, 6]);
    for (const all of [left, right]) all.slice(1).forEach((x, i) => expect(Math.abs(x - all[i])).toBe(100));
  });
  it('one that was pointed at beside its place stays up until the mouse has gone on', () => {
    expect([to(3, -190, -200), to(3, -190, -230), to(3, -190, -245)]).toEqual([3, 3, 1]); // it lay where 1 lies while nothing is up
    expect(to(3, -190, -120)).toBe(3); // back towards its own place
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
