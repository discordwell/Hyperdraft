// What an ear would say of a sound, for one that has none: how fast it comes, how loud it is, where its weight lies, how it
// ends, and a picture of it, every one at the same scale, so two that sound alike are seen to be (listen.ts).

import { RATE, measure } from "../../../packages/client/tools/audio/loudness.ts";

const db = (x: number): number => (x > 0 ? 20 * Math.log10(x) : -120);

function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j]!, re[i]!];
      [im[i], im[j]] = [im[j]!, im[i]!];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = i; k < i + len / 2; k++) {
        const q = k + len / 2, tr = re[q]! * cr - im[q]! * ci, ti = re[q]! * ci + im[q]! * cr;
        re[q] = re[k]! - tr;
        im[q] = im[k]! - ti;
        re[k]! += tr;
        im[k]! += ti;
        const t = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = t;
      }
    }
  }
}

const N = 2048, WIN = 1024;
const HANN = Float64Array.from({ length: WIN }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / WIN));

/** The power in each bin about sample `at`. */
function spectrum(x: Float32Array, at: number): Float64Array {
  const re = new Float64Array(N), im = new Float64Array(N), out = new Float64Array(N / 2);
  for (let i = 0; i < WIN; i++) re[i] = (x[at - WIN / 2 + i] ?? 0) * HANN[i]!;
  fft(re, im);
  for (let k = 0; k < N / 2; k++) out[k] = (re[k]! ** 2 + im[k]! ** 2) / (WIN * WIN * 0.0625);
  return out;
}

export const BANDS = [0, 80, 250, 1000, 3000, 6000, 24000] as const;

export type Heard = {
  readonly ms: number;
  readonly peak: number;
  readonly momentary: number;
  /** From a tenth of its peak to nine tenths, ms; and when it stands there. */
  readonly attack: number;
  readonly at: number;
  /** The share of its energy in each of `BANDS`, %. */
  readonly bands: readonly number[];
  /** When it is 30 dB under its peak for good, ms, and how far under its peak its last 6 ms are, dB. */
  readonly gone: number;
  readonly end: number;
  /** The largest step from one sample to the next in its last 20 ms, against its peak: a cut is heard as a click. */
  readonly step: number;
};

export function heard(x: Float32Array): Heard {
  const m = measure(x), one = RATE / 1000, env: number[] = [];
  for (let i = 0; i < x.length; i += one) {
    let p = 0;
    for (let k = i; k < Math.min(x.length, i + one); k++) p = Math.max(p, Math.abs(x[k]!));
    env.push(p);
  }
  const top = Math.max(...env), t10 = env.findIndex((v) => v >= 0.1 * top), t90 = env.findIndex((v) => v >= 0.9 * top);
  const sums = BANDS.slice(1).map(() => 0);
  for (let at = 0; at < x.length; at += WIN / 2) spectrum(x, at).forEach((p, k) => (sums[BANDS.findIndex((_, i) => (k * RATE) / N < BANDS[i + 1]!)]! += p));
  const all = sums.reduce((a, b) => a + b, 0);
  let step = 0;
  for (let i = Math.max(1, x.length - 20 * one); i < x.length; i++) step = Math.max(step, Math.abs(x[i]! - x[i - 1]!));
  return { ms: m.ms, peak: m.peak, momentary: m.momentary, attack: t90 - t10, at: t90, bands: sums.map((v) => (100 * v) / all), gone: env.findLastIndex((v) => v > top * 10 ** (-30 / 20)), end: db(Math.max(...env.slice(-10, -4)) / top), step: db(step / top) };
}

/** Black through ember to white. */
function ember(v: number): readonly [number, number, number] {
  const stops = [[0, 6, 6, 14], [0.25, 50, 12, 74], [0.5, 170, 42, 60], [0.75, 247, 140, 30], [1, 255, 250, 200]] as const;
  const i = Math.min(3, stops.findLastIndex((s) => v >= s[0])), a = stops[Math.max(0, i)]!, b = stops[Math.max(0, i) + 1]!, u = Math.min(1, Math.max(0, (v - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map((k) => Math.round(a[k as 1]! + (b[k as 1]! - a[k as 1]!) * u)) as unknown as readonly [number, number, number];
}

const HIGH = 150, WAVE = 34, LOW_HZ = 40, TOP_HZ = 16_000;

/** A sound as a picture (a PPM): 40 Hz at the foot to 16 kHz at the top, `pxMs` pixels a ms, a line at each 100 ms and at 100 Hz, 1 and 6 kHz; its loudness under it. `ref`: the level drawn white, dBFS. */
export function picture(x: Float32Array, pxMs = 0.4, ref = -16, range = 66): Buffer {
  const w = Math.max(40, Math.ceil(((x.length / RATE) * 1000) * pxMs)), h = HIGH + WAVE, px = Buffer.alloc(w * h * 3), hop = RATE / 1000 / pxMs;
  const put = (cx: number, cy: number, c: readonly [number, number, number]): void => c.forEach((v, i) => (px[(cy * w + cx) * 3 + i] = v)) as unknown as void;
  const marks = [100, 1000, 6000].map((f) => Math.round(HIGH - 1 - (HIGH - 1) * (Math.log(f / LOW_HZ) / Math.log(TOP_HZ / LOW_HZ))));
  for (let i = 0; i < w; i++) {
    const p = spectrum(x, Math.round((i + 0.5) * hop)), tick = Math.floor(i / pxMs / 100) !== Math.floor((i - 1) / pxMs / 100);
    for (let y = 0; y < HIGH; y++) {
      const lo = LOW_HZ * (TOP_HZ / LOW_HZ) ** ((HIGH - 1 - y - 0.5) / (HIGH - 1)), hi = LOW_HZ * (TOP_HZ / LOW_HZ) ** ((HIGH - 1 - y + 0.5) / (HIGH - 1));
      const a = (lo * N) / RATE, b = (hi * N) / RATE;
      let v = 0;
      if (b - a < 1) v = p[Math.round((a + b) / 2)] ?? 0;
      else for (let k = Math.floor(a); k <= b; k++) v = Math.max(v, p[k] ?? 0);
      const c = ember(Math.min(1, Math.max(0, (10 * Math.log10(v + 1e-15) - ref + range) / range)));
      put(i, y, marks.includes(y) || tick ? (c.map((q) => Math.min(255, q + 26)) as unknown as readonly [number, number, number]) : c);
    }
    let top = 0;
    for (let k = Math.floor(i * hop); k < (i + 1) * hop; k++) top = Math.max(top, Math.abs(x[k] ?? 0));
    const tall = Math.round((WAVE - 2) * Math.min(1, Math.max(0, (db(top) + 60) / 60)));
    for (let y = 0; y < WAVE; y++) put(i, HIGH + y, WAVE - y <= tall ? [150, 190, 210] : [16, 18, 26]);
  }
  return Buffer.concat([Buffer.from(`P6 ${w} ${h} 255\n`), px]);
}

/** How alike two sounds are, 0 to 1: their pictures laid over each other, the first at every small shift. */
export function alike(a: Float32Array, b: Float32Array): number {
  const bins = 24, hop = 480, of = (x: Float32Array): number[][] => {
    const rows: number[][] = [];
    for (let at = 0; at < x.length; at += hop) {
      const p = spectrum(x, at), row: number[] = [];
      for (let i = 0; i < bins; i++) {
        const lo = 60 * 200 ** (i / bins), hi = 60 * 200 ** ((i + 1) / bins);
        let v = 0;
        for (let k = Math.floor((lo * N) / RATE); k <= (hi * N) / RATE; k++) v = Math.max(v, p[k] ?? 0);
        row.push(Math.max(0, 10 * Math.log10(v + 1e-12) + 85));
      }
      rows.push(row);
    }
    return rows;
  };
  const x = of(a), y = of(b), none = Array.from({ length: bins }, () => 0);
  let best = -1;
  for (let shift = -3; shift <= 3; shift++) {
    const n = Math.max(x.length, y.length), p: number[] = [], q: number[] = [];
    for (let i = 0; i < n; i++) {
      p.push(...(x[i + shift] ?? none));
      q.push(...(y[i] ?? none));
    }
    const mp = p.reduce((s, v) => s + v, 0) / p.length, mq = q.reduce((s, v) => s + v, 0) / q.length;
    let pq = 0, pp = 0, qq = 0;
    for (let i = 0; i < p.length; i++) {
      pq += (p[i]! - mp) * (q[i]! - mq);
      pp += (p[i]! - mp) ** 2;
      qq += (q[i]! - mq) ** 2;
    }
    best = Math.max(best, pq / Math.sqrt(pp * qq));
  }
  return best;
}

/** Where the ear tells one thing from another, Hz: about a third of an octave to four, from what a phone plays up. */
const EARS = [200, 315, 500, 800, 1250, 2000, 3150, 5000, 8000] as const;

/** How far `x` stands over `y` from second `at`, for `ms` of it, in the band where it stands furthest: over 6 dB it is plainly heard, under 0 it is not. */
export function over(x: Float32Array, y: Float32Array, at: number, ms: number): { readonly db: number; readonly hz: number } {
  const from = Math.round(at * RATE), n = Math.max(1, Math.round((ms * RATE) / 1000 / (WIN / 2))), a = new Float64Array(EARS.length), b = new Float64Array(EARS.length);
  for (let i = 0; i < n; i++)
    for (const [to, sig] of [[a, x], [b, y]] as const) {
      const p = spectrum(sig, from + WIN / 4 + (i * WIN) / 2);
      for (let k = 1; k < p.length; k++) {
        const band = EARS.findLastIndex((hz) => (k * RATE) / N >= hz);
        if (band >= 0 && band < EARS.length - 1) to[band]! += p[k]!;
      }
    }
  let best = { db: -99, hz: 0 };
  for (let i = 0; i < EARS.length - 1; i++) {
    // What is under the threshold of a quiet room is not heard, whatever is beside it.
    const d = 10 * Math.log10((a[i]! + 1e-12) / (b[i]! + 1e-9 * n));
    if (d > best.db) best = { db: d, hz: EARS[i]! };
  }
  return best;
}
