// A take's level, as the shared renderer sets it for the audio report (packages/client/tools/audio/render-sfx.ts
// `renderPatch`; its meter, tools/audio/loudness.ts): the last few ms faded to zero, then scaled in float to its bus's
// sample peak less the sound's level, or to a momentary-loudness ceiling under that peak, whichever is lower, so a long
// whistle never towers over a short click that peaks as high. The page draws a game's sounds itself (game.ts
// `AudioSound`), so it levels each take the same way; test/audio-level.test.ts holds this meter to the shared one.

/** BS.1770 K-weighting at 48 kHz: the shelf, then the high-pass, each its `b` and its `a`. */
const SHELF = [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585] as const;
const HIGH = [1.0, -2.0, 1.0, -1.99004745483398, 0.99007225036621] as const;

/** The rate every take is drawn at. */
export const RATE = 48_000;

/** The last few ms fade to zero, so a cut tail never clicks. */
const FADE_MS = 4;

const db = (x: number): number => (x > 0 ? 20 * Math.log10(x) : Number.NEGATIVE_INFINITY);
const lufs = (square: number): number => (square > 0 ? -0.691 + 10 * Math.log10(square) : Number.NEGATIVE_INFINITY);

/**
 * What a take is like: its sample peak, dBFS; the most momentary loudness over a 400 ms window stepped every 10 ms, LUFS;
 * and the same over an eighth of a second, about as long as an ear adds up a short sound, by which one blow is heard as
 * harder than another.
 */
export type Metered = { readonly peak: number; readonly momentary: number; readonly eighth: number };

/** Read in one pass over the take: it is done on the page's own thread, for hundreds of them. */
export function meter(x: Float32Array, rate = RATE): Metered {
  const n = x.length, [b0, b1, b2, a1, a2] = SHELF, [c0, c1, c2, d1, d2] = HIGH;
  const sums = new Float64Array(n + 1);
  let peak = 0, sum = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0, z1 = 0, z2 = 0;
  for (let i = 0; i < n; i++) {
    const x0 = x[i]!;
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    const z0 = c0 * y0 + c1 * y1 + c2 * y2 - d1 * z1 - d2 * z2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    z2 = z1;
    z1 = z0;
    peak = Math.max(peak, Math.abs(x0));
    sums[i + 1] = sum += z0 * z0;
  }
  const hop = Math.round(0.01 * rate);
  const most = (win: number): number => {
    let best = 0;
    for (let start = 0; start < Math.max(1, n); start += hop) best = Math.max(best, (sums[Math.min(n, start + win)]! - sums[start]!) / win);
    return best;
  };
  return { peak: db(peak), momentary: lufs(most(Math.round(0.4 * rate))), eighth: lufs(most(Math.round(rate / 8))) };
}

/**
 * Levels a take in place, as the shared renderer does: fades its tail, then scales it to `peakDb` (the bus's peak less
 * the sound's level) or to `underPeak` dB under it in momentary loudness, whichever is lower. How loud its loudest eighth
 * of a second then is, LUFS; null for a take that drew silence.
 */
export function levelled(data: Float32Array, peakDb: number, underPeak: number, rate = RATE): number | null {
  const fade = Math.min(data.length, Math.round((rate * FADE_MS) / 1000));
  for (let i = 0; i < fade; i++) data[data.length - 1 - i]! *= i / fade;
  const m = meter(data, rate);
  if (!Number.isFinite(m.peak)) return null;
  const gainDb = Math.min(peakDb - m.peak, peakDb - underPeak - m.momentary);
  const g = 10 ** (gainDb / 20);
  for (let i = 0; i < data.length; i++) data[i]! *= g;
  return m.eighth + gainDb;
}

/** `levelled`, for one who asks only whether there is anything to hear. */
export const levelTake = (data: Float32Array, peakDb: number, underPeak: number, rate = RATE): boolean => levelled(data, peakDb, underPeak, rate) !== null;

/** How far apart two takes of one sound may stand, dB: as far as two blows of one hand. */
const APART = 1.5;
/** How far a soft take is brought up at the most, dB: over its bus's peak by no more than that. */
const EVEN_UP = 3;

/**
 * How much a take so `loud` is turned up or down among `all` the takes of its sound, dB, so that none is heard as the
 * harder blow: no two stand further apart than `APART`, about the mean of them all. Regression (a game's lead,
 * 2026-12-23): levelled each by its own peak, one take in three came 5 dB softer.
 */
export function evened(loud: number, all: readonly number[]): number {
  const [low, high] = [Math.min(...all) + APART / 2, Math.max(...all) - APART / 2];
  const within = (x: number, from: number, to: number) => Math.max(from, Math.min(to, x));
  // Where they stand no further apart than that already, every one is left as it is.
  const middle = within(all.reduce((a, b) => a + b, 0) / all.length, Math.min(low, high), Math.max(low, high));
  return Math.min(EVEN_UP, within(loud, middle - APART / 2, middle + APART / 2) - loud);
}

export const dbToGain = (d: number): number => 10 ** (d / 20);
