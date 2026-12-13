// A take's level, as the shared renderer sets it for the audio report (packages/client/tools/audio/render-sfx.ts
// `renderPatch`; its meter, tools/audio/loudness.ts): the last few ms faded to zero, then scaled in float to its bus's
// sample peak less the sound's level, or to a momentary-loudness ceiling under that peak, whichever is lower, so a long
// whistle never towers over a short click that peaks as high. The page draws a game's sounds itself (game.ts
// `AudioSound`), so it levels each take the same way; test/audio-level.test.ts holds this meter to the shared one.

/** BS.1770 K-weighting at 48 kHz: the shelf, then the high-pass. */
const K48 = [
  { b: [1.53512485958697, -2.69169618940638, 1.19839281085285], a: [-1.69065929318241, 0.73248077421585] },
  { b: [1.0, -2.0, 1.0], a: [-1.99004745483398, 0.99007225036621] },
] as const;

/** The rate every take is drawn at. */
export const RATE = 48_000;

/** The last few ms fade to zero, so a cut tail never clicks. */
const FADE_MS = 4;

const db = (x: number): number => (x > 0 ? 20 * Math.log10(x) : Number.NEGATIVE_INFINITY);

function kWeight(x: Float32Array): Float64Array {
  let y = Float64Array.from(x);
  for (const { b, a } of K48) {
    const out = new Float64Array(y.length);
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;
    for (let i = 0; i < y.length; i++) {
      const x0 = y[i]!;
      const y0 = b[0] * x0 + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2;
      out[i] = y0;
      x2 = x1;
      x1 = x0;
      y2 = y1;
      y1 = y0;
    }
    y = out;
  }
  return y;
}

/** Sample peak (dBFS) and the most momentary loudness over a 400 ms window stepped every 10 ms (LUFS). */
export function meter(x: Float32Array, rate = RATE): { readonly peak: number; readonly momentary: number } {
  let peak = 0;
  for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]!));
  const k = kWeight(x);
  const win = Math.round(0.4 * rate);
  const hop = Math.round(0.01 * rate);
  const sq = new Float64Array(k.length + 1);
  for (let i = 0; i < k.length; i++) sq[i + 1] = sq[i]! + k[i]! * k[i]!;
  let most = 0;
  for (let start = 0; start < Math.max(1, k.length); start += hop) {
    const end = Math.min(k.length, start + win);
    most = Math.max(most, (sq[end]! - sq[start]!) / win);
  }
  return { peak: db(peak), momentary: most > 0 ? -0.691 + 10 * Math.log10(most) : Number.NEGATIVE_INFINITY };
}

/**
 * Levels a take in place, as the shared renderer does: fades its tail, then scales it to `peakDb` (the bus's peak less
 * the sound's level) or to `underPeak` dB under it in momentary loudness, whichever is lower. False for a take that drew
 * silence.
 */
export function levelTake(data: Float32Array, peakDb: number, underPeak: number, rate = RATE): boolean {
  const fade = Math.min(data.length, Math.round((rate * FADE_MS) / 1000));
  for (let i = 0; i < fade; i++) data[data.length - 1 - i]! *= i / fade;
  const m = meter(data, rate);
  if (!Number.isFinite(m.peak)) return false;
  const gainDb = Math.min(peakDb - m.peak, peakDb - underPeak - m.momentary);
  const g = 10 ** (gainDb / 20);
  for (let i = 0; i < data.length; i++) data[i]! *= g;
  return true;
}

export const dbToGain = (d: number): number => 10 ** (d / 20);
