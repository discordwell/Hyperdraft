import { afterEach, expect, it, vi } from 'vitest';
import { says } from './losses';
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
