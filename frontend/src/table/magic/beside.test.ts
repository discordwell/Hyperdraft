import { describe, expect, it } from 'vitest';
import { standsBeside, type Laid } from './beside';

const box = (left: number, top: number, right: number, bottom: number) => ({ left, top, width: right - left, height: bottom - top });
const inside = (p: { left: number; top: number }, l: Laid) => { expect(p.left).toBeGreaterThanOrEqual(0); expect(p.left + l.label.width).toBeLessThanOrEqual(l.window.width); expect(p.top + l.label.height).toBeLessThanOrEqual(l.window.height); };
const meets = (p: { left: number; top: number }, l: Laid, b: ReturnType<typeof box>) => p.left < b.left + b.width && p.left + l.label.width > b.left && p.top < b.top + b.height && p.top + l.label.height > b.top;

describe('the second way to use a card', () => {
  // Measured on the page, 24 December 2026.
  const phone: Laid = {
    card: box(115, 420, 275, 643), label: { width: 272, height: 42 }, hand: box(6, 546, 384, 716), row: box(0, 306, 390, 450), fights: false,
    buttons: [box(6, 795, 76, 838), box(232, 780, 290, 838), box(300, 756, 382, 838)], window: { width: 390, height: 844 },
  };
  const desk: Laid = {
    card: box(740, 690, 940, 934), label: { width: 314, height: 43 }, hand: box(200, 691, 1478, 931), row: box(0, 382, 1728, 564), fights: false,
    buttons: [box(1482, 750, 1714, 786), box(1586, 794, 1714, 922)], window: { width: 1728, height: 934 },
  };

  it('never stands on the table or on the way there (reported 2026-12-24: Mulldrifter let go on the table was evoked)', () => {
    for (const x of [6, 60, 115, 180, 224]) {
      const l = { ...phone, card: box(x, 420, x + 160, 643) }, p = standsBeside(l);
      inside(p, l);
      expect(p.top).toBeGreaterThanOrEqual(716);
      for (const b of l.buttons) expect(meets(p, l, b)).toBe(false);
    }
    const p = standsBeside(desk);
    inside(p, desk);
    expect(meets(p, desk, desk.row!)).toBe(false);
  });

  it('stands at the side of the card where the hand reaches down to the edge of the window', () => {
    const l: Laid = { ...phone, card: box(300, 180, 440, 376), hand: box(195, 285, 600, 390), row: box(0, 188, 844, 246), buttons: [box(702, 250, 830, 378)], window: { width: 844, height: 390 } }, p = standsBeside(l);
    inside(p, l);
    expect(meets(p, l, l.row!)).toBe(false);
    expect(meets(p, l, l.card)).toBe(false);
  });

  it('stands under a creature that can go up into the fight, and over whatever cannot', () => {
    const creature = box(260, 320, 384, 438), l = { ...phone, card: creature, hand: null };
    expect(standsBeside({ ...l, fights: true }).top).toBeGreaterThanOrEqual(438);
    expect(standsBeside(l).top).toBeLessThan(320 - 42);
  });

  it('stands in the window, beside the card, where the table goes down to its edge under the hand (24 December 2026: "Warp" in Magic lay below the window)', () => {
    const wide = (l: Laid, rests: Laid['card']) => ({ ...l, card: box(20, 71, 200, 320) /* read, large and at the top */, rests, label: { width: 121, height: 54 }, row: box(0, 422, l.window.width, l.window.height), hand: box(0, rests.top, l.window.width, l.window.height + 60) });
    for (const l of [wide(phone, box(150, 680, 240, 860)), wide(phone, box(290, 680, 380, 860)), wide(desk, box(740, 720, 880, 940))]) {
      const p = standsBeside(l);
      inside(p, l);
      expect(meets(p, l, l.rests)).toBe(false);
      expect(p.top).toBeGreaterThanOrEqual(l.rests.top);
    }
  });
});
