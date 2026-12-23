import { expect, it, vi } from 'vitest';
import META from '../hulls/hulls.json';
import { Dresses, hullOf } from './hulls';
import { measure } from './layout';

it('keeps a hull in sight while it is painted at another size', async () => {
  vi.stubGlobal('Image', class {
    width = 800;
    height = 200;
    onload = () => {};
    decode = () => Promise.resolve();
    set src(_: string) { queueMicrotask(() => this.onload()); }
  });
  const g = new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(g as never);
  const dresses = new Dresses(), hull = hullOf({ art: 'type_vii_veteran.png' });
  expect(dresses.get(hull, 300)).toBeNull();
  await vi.waitFor(() => expect(dresses.get(hull, 300)).not.toBeNull());
  for (const px of [260, 120, 420]) expect(dresses.get(hull, px)).not.toBeNull(); // the row closes up or opens, in this very picture
});

// On 2026-12-23 the Magnetic Mine was drawn no wider than her own number, and nobody could see her behind it.
it('draws every hull wider than the number that hangs on it, on a phone too', () => {
  const { boat } = measure(390, 844);
  for (const [art, { long }] of Object.entries(META)) expect(boat * long, art).toBeGreaterThan(50);
});
