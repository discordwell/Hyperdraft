import { describe, expect, it } from 'vitest';
import { drawnIn, forearmIn, ownIn } from '../look/jib.ts';

describe('a painted hand is drawn in at its forearm', () => {
  // Laid flat: the forearm goes from the left edge to the right, and fingers of the same hand hang beside it (Bone Plate).
  const w = 40, h = 30, data = new Uint8ClampedArray(w * h * 4), dot = (x: number, y: number): void => { data[4 * (y * w + x) + 3] = 255; };
  for (let x = 0; x < w; x++) for (let y = 18 + Math.floor(x / 10); y < 26; y++) dot(x, y);
  for (let x = 8; x < w; x++) for (let y = 2; y < 7; y++) dot(x, y);
  it('and what hangs beside the forearm is not of it, so it is neither drawn in nor cut', () => {
    const runs = forearmIn({ data, width: w, height: h }, [20, 23, 4]);
    expect(runs.map((at) => at?.[0])).toEqual(Array.from({ length: w }, (_, x) => 18 + Math.floor(x / 10))); expect(runs.every((at) => at?.[1] === 26)).toBe(true);
  });
  it('and what the forearm stands before keeps its outer edges, and leaves no gap beside it (Clot, Squeeze Engine)', () => {
    const disc = new Uint8ClampedArray(w * h * 4); for (let x = 5; x < w; x++) for (let y = 1; y < 29; y++) disc[4 * (y * w + x) + 3] = 255; for (let x = 0; x < 5; x++) for (let y = 11; y < 19; y++) disc[4 * (y * w + x) + 3] = 255;
    const runs = forearmIn({ data: disc, width: w, height: h }, [2, 15, 4]);
    const all = drawnIn(runs[10]!, ownIn(runs[10]!, 15, 4, true), 15, 0.5), [above, below, own] = all; expect(all.length).toBe(3); expect(own!.to).toEqual([13, 17]);
    expect(above!.to[0]).toBe(1); expect(below!.to[1]).toBe(29); expect(above!.to[1]).toBeGreaterThanOrEqual(13); expect(below!.to[0]).toBeLessThanOrEqual(17);
    expect(drawnIn(runs[2]!, ownIn(runs[2]!, 15, 4, true), 15, 0.5)).toEqual([{ from: [11, 19], to: [13, 17] }]);
  });
});
