// The limiter a bed goes through before it is encoded. A module of its own, which imports nothing, for the reason ebur.ts
// gives.

/** Samples a second of every bed. */
export const RATE = 48_000;

/**
 * A look-ahead peak limiter in place: no sample passes `ceilingDb` dBFS (sample
 * peak, with the codec headroom standing in for the inter-sample margin). The
 * gain is the minimum required over the next `look` frames, averaged over
 * `look` frames so it ramps down before a peak instead of stepping, and it
 * recovers over about 80 ms. Returns the most it reduced, in dB.
 */
export function limit(x: Float32Array, ch: number, ceilingDb: number): number {
  const c = 10 ** (ceilingDb / 20);
  const frames = x.length / ch;
  const look = Math.round(0.005 * RATE);
  const need = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    let p = 0;
    for (let k = 0; k < ch; k++) p = Math.max(p, Math.abs(x[f * ch + k]!));
    need[f] = p > c ? c / p : 1;
  }
  // h[f]: the least gain needed over [f, f + look) (a sliding minimum, by a monotonic queue), recovering toward 1 after a peak.
  const h = new Float32Array(frames);
  const rel = 1 - Math.exp(-1 / (0.08 * RATE));
  const q = new Int32Array(frames + look);
  let qh = 0;
  let qt = 0;
  let held = 1;
  for (let f = 0; f < frames + look - 1; f++) {
    if (f < frames) {
      while (qt > qh && need[q[qt - 1]!]! >= need[f]!) qt--;
      q[qt++] = f;
    }
    const start = f - look + 1;
    if (start < 0) continue;
    while (q[qh]! < start) qh++;
    held = Math.min(need[q[qh]!]!, held + (1 - held) * rel);
    h[start] = held;
  }
  // g[f], the average of h over [f - look + 1, f], is never above need[f] (each of those h covers f), and has no step.
  let sum = 0;
  let most = 1;
  for (let f = 0; f < frames; f++) {
    sum += h[f]!;
    if (f >= look) sum -= h[f - look]!;
    const g = sum / Math.min(f + 1, look);
    most = Math.min(most, g);
    for (let k = 0; k < ch; k++) x[f * ch + k]! *= g;
  }
  return most < 1 ? -20 * Math.log10(most) : 0;
}
