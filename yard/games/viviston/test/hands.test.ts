import { describe, expect, it } from 'vitest';
import { forearmIn } from '../look/jib.ts';

describe('a painted hand is drawn in at its forearm', () => {
  // Laid flat: the forearm goes from the left edge to the right, and fingers of the same hand hang beside it (Bone Plate).
  const w = 40, h = 30, data = new Uint8ClampedArray(w * h * 4), dot = (x: number, y: number): void => { data[4 * (y * w + x) + 3] = 255; };
  for (let x = 0; x < w; x++) for (let y = 18 + Math.floor(x / 10); y < 26; y++) dot(x, y);
  for (let x = 8; x < w; x++) for (let y = 2; y < 7; y++) dot(x, y);
  it('and what hangs beside the forearm is not of it, so it is neither drawn in nor cut', () => {
    const arm = forearmIn({ data, width: w, height: h }, [20, 23, 4]);
    expect(arm.map((at) => at?.[0])).toEqual(Array.from({ length: w }, (_, x) => 18 + Math.floor(x / 10))); expect(arm.every((at) => at?.[1] === 26)).toBe(true);
  });
});
