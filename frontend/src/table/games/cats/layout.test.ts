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
