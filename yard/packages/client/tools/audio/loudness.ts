// Loudness by measurement (audio.md section 3): sample peak, and the maximum
// momentary loudness of ITU-R BS.1770 (K-weighted, 400 ms window, here
// stepped every 10 ms). Integrated loudness cannot rate a 0.15 s effect (it
// reads -70 LUFS), so effects are rated by peak and momentary maximum; music
// is rated by ffmpeg's ebur128 (music.ts). Also reads and writes the 16-bit
// mono WAV files render-sfx.ts ships.

/** BS.1770 K-weighting at 48 kHz: the shelf, then the high-pass. */
const K48 = [
  { b: [1.53512485958697, -2.69169618940638, 1.19839281085285], a: [-1.69065929318241, 0.73248077421585] },
  { b: [1.0, -2.0, 1.0], a: [-1.99004745483398, 0.99007225036621] },
] as const;

export const RATE = 48_000;

const db = (x: number): number => (x > 0 ? 20 * Math.log10(x) : Number.NEGATIVE_INFINITY);

export function kWeight(x: Float32Array): Float64Array {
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

export type Measure = {
  /** Sample peak, dBFS. */
  readonly peak: number;
  /** Maximum momentary loudness (400 ms window), LUFS. A sound shorter than the window is measured padded with silence. */
  readonly momentary: number;
  readonly ms: number;
  /** Time to the first sample above -60 dBFS. */
  readonly leadMs: number;
};

export function measure(x: Float32Array, rate = RATE): Measure {
  let peak = 0;
  let first = -1;
  const floor = 10 ** (-60 / 20);
  for (let i = 0; i < x.length; i++) {
    const v = Math.abs(x[i]!);
    if (v > peak) peak = v;
    if (first < 0 && v > floor) first = i;
  }
  const k = kWeight(x);
  const win = Math.round(0.4 * rate);
  const hop = Math.round(0.01 * rate);
  // Prefix sums of the squared signal; samples past the end count as silence.
  const sq = new Float64Array(k.length + 1);
  for (let i = 0; i < k.length; i++) sq[i + 1] = sq[i]! + k[i]! * k[i]!;
  let maxMs = 0;
  for (let start = 0; start < Math.max(1, k.length); start += hop) {
    const end = Math.min(k.length, start + win);
    maxMs = Math.max(maxMs, (sq[end]! - sq[start]!) / win);
  }
  return {
    peak: db(peak),
    momentary: maxMs > 0 ? -0.691 + 10 * Math.log10(maxMs) : Number.NEGATIVE_INFINITY,
    ms: (x.length / rate) * 1000,
    leadMs: first < 0 ? (x.length / rate) * 1000 : (first / rate) * 1000,
  };
}

export function encodeWav(samples: Float32Array, rate = RATE): Buffer {
  const out = Buffer.alloc(44 + samples.length * 2);
  out.write("RIFF", 0);
  out.writeUInt32LE(36 + samples.length * 2, 4);
  out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(1, 22);
  out.writeUInt32LE(rate, 24);
  out.writeUInt32LE(rate * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36);
  out.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i]!)) * 32767), 44 + i * 2);
  return out;
}

/** Reads a 16-bit PCM mono WAV that encodeWav wrote. */
export function decodeWav(buf: Buffer): { readonly rate: number; readonly samples: Float32Array } {
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") throw new Error("not a WAV file");
  const channels = buf.readUInt16LE(22);
  const rate = buf.readUInt32LE(24);
  const bits = buf.readUInt16LE(34);
  if (channels !== 1 || bits !== 16) throw new Error(`expected 16-bit mono, got ${bits}-bit ${channels}-channel`);
  let p = 12;
  while (p + 8 <= buf.length) {
    const id = buf.toString("ascii", p, p + 4);
    const size = buf.readUInt32LE(p + 4);
    if (id === "data") {
      const n = Math.floor(size / 2);
      const samples = new Float32Array(n);
      for (let i = 0; i < n; i++) samples[i] = buf.readInt16LE(p + 8 + i * 2) / 32767;
      return { rate, samples };
    }
    p += 8 + size + (size % 2);
  }
  throw new Error("no data chunk");
}
