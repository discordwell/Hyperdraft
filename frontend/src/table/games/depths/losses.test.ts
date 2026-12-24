import { afterEach, expect, it, vi } from 'vitest';
import { says, sharesOf } from './losses';
import type { XY } from './scene/maths';

afterEach(() => { document.body.innerHTML = ''; });

/** Water in which boats swim, and the numbers that go along with them. */
function water(boats: Record<string, XY>) {
  const follows = new Map<string, () => XY | null>();
  return { boats, follows, above: (id: string) => boats[id] ?? null, follow: vi.fn((key: string, el: HTMLElement | null, at?: () => XY | null) => { el && at ? follows.set(key, at) : follows.delete(key); }) };
}
const up = () => [...document.querySelectorAll('.dp-took')].map((e) => e.textContent);

// On 2026-12-23 "-4" lay on the hull it was taken from and read "-421", and stood there at the first of four hits.
it('counts up what falls together, each blow as it strikes, over the tower and along with the boat', () => {
  const sea = water({ b1: { x: 400, y: 200 }, f1: { x: 700, y: 300 } });
  for (const [i, n] of [1, 1, 1].entries()) {
    says(document.body, sea, 'b1', -n);
    expect(up()).toEqual([`\u2212${i + 1}`]);
  }
  says(document.body, sea, 'f1', -2);
  expect(up()).toEqual(['\u22123', '\u22122']);
  const at = sea.follows.get('loss:b1')!;
  sea.boats.b1.y = 260;
  expect(at()).toMatchObject({ x: 400, y: 260 });
  delete sea.boats.b1; // the dark has it: the number stays where it was
  expect(at()).toMatchObject({ x: 400, y: 260 });
  document.querySelector('.dp-took')!.dispatchEvent(new Event('animationend'));
  expect(up()).toEqual(['\u22122']);
  expect(sea.follows.has('loss:b1')).toBe(false);
});

// On 2026-12-24 a dive done twice took 3 and 3, and "-6" stood over the boat, and then "-3" once more.
it('writes the number of a blow that falls by itself, and takes away the one before it', () => {
  const sea = water({ f1: { x: 700, y: 300 } }), at = vi.spyOn(performance, 'now');
  at.mockReturnValue(1000);
  says(document.body, sea, 'f1', -3);
  at.mockReturnValue(1420);
  says(document.body, sea, 'f1', -3);
  expect(up()).toEqual(['\u22123']);
  expect(sea.follows.has('loss:f1')).toBe(true);
  at.mockRestore();
});

it('is one blow of all it takes where five torpedoes strike in one go, and counts up with each', () => {
  expect(sharesOf({ n: 5, sinks: true }, 5)).toEqual([0, 0, 0, 0, 5].map((whole) => ({ n: 1, sinks: whole > 0, whole })));
  expect(sharesOf({ n: 1, sinks: false }, 1)).toEqual([{ n: 1, sinks: false, whole: 1 }]);
});
