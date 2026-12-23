import { expect, it } from 'vitest';
import { frameOf } from './paint/cat';
import { layoutOf, seats } from './layout';

const CATS = ['tabitha', 'phantom', 'mayhem', 'brigadier', 'cinnamon', 'pillow', 'burglar', 'knives', 'garyjunior', 'inkblot', 'kevin', 'loafington'];

it('the plate with the points of the sunbeam is on nobody\'s face there, however many lie in it, and also when they sit up', () => {
  const covered: string[] = [];
  for (const [w, h] of [[1728, 894], [1440, 860], [390, 800], [390, 700], [390, 620]]) for (const who of ['you', 'foe'] as const) for (let n = 1; n <= 10; n++) for (let from = 0; from < CATS.length; from++) {
    const at = layoutOf(w, h), house = at[who], plate = house.signs.sunbeam, high = house.sign, wide = high * 1.28;
    const cats = Array.from({ length: n }, (_, i) => CATS[(from + i) % CATS.length]);
    seats(house, 'sunbeam', cats, (id) => id).forEach((seat, i) => {
      for (const pose of [seat.pose, 'sit'] as const) {
        const { size, head: [x, y, , head] } = frameOf(cats[i], pose), z = seat.u * at.s * size, r = 30 * z * head;
        const far = Math.hypot(Math.max(0, Math.abs(seat.x + (seat.flip ? -x : x) * z - plate.x) - wide / 2), Math.max(0, Math.abs(seat.y + y * z - plate.y) - high / 2));
        if (far < r * 0.9) covered.push(`${w}x${h} ${who}: ${cats[i]} (${pose}), one of ${n}`);
      }
    });
  }
  expect(covered).toEqual([]);
});

/** The top of a sitting cat's ears. */
const earsOf = (key: string, at: { y: number; u: number }, s: number) => { const { size, head: [, y, , big] } = frameOf(key, 'sit'); return at.y + (y - 37 * big) * size * at.u * s; };
const PHONES = [[390, 800], [412, 760], [390, 700], [375, 623], [360, 596], [360, 560]];

it('the ears of your head of the house are over no sign, on a short phone too', () => {
  for (const [w, h] of PHONES) for (const key of ['karen', 'reginald', 'mayhem3', 'gary', 'greg', 'zoomies']) {
    const { you: { head }, marks, rivals: { covered }, s } = layoutOf(w, h), ears = earsOf(key, head, s);
    expect(ears, `the signs under their cat, ${key} at ${w}x${h}`).toBeGreaterThanOrEqual(marks.foe.y + marks.high / 2);
    expect(ears, `who may lie under the blanket, ${key} at ${w}x${h}`).toBeGreaterThanOrEqual(covered.y + covered.h);
  }
});

it('their cat on the sill hides no part of the number of their couch', () => {
  for (const [w, h] of PHONES) for (const key of CATS) {
    const { foe: { signs: { couch }, sign }, stand, standU, s } = layoutOf(w, h), { size, head: [x, , , big] } = frameOf(key, 'sit'), ears = earsOf(key, { ...stand.foe, u: standU }, s);
    const right = stand.foe.x + (Math.abs(x) + 32 * big) * size * standU * s, r = sign * 0.55;
    expect(ears >= couch.y + r || right <= couch.x - r, `${key} at ${w}x${h}: ears ${ears}, right ${right}, number ${couch.x - r} ${couch.y + r}`).toBe(true);
  }
});
