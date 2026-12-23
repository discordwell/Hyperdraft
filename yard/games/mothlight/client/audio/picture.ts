// Draws a sound for someone who cannot hear it: its level in dB over time (the peak pale, the loudness bright) above its
// spectrum, low notes at the bottom, a line at every octave of 100 Hz and every whole second.

import { deflateSync } from "node:zlib";

/** A real signal's magnitudes over one window, by an in-place FFT; `N` a power of two. */
export function spectrum(x: Float32Array, from: number, N: number): Float64Array {
  const re = new Float64Array(N);
  const im = new Float64Array(N);
  for (let i = 0; i < N; i++) re[i] = (x[from + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) [re[i], re[j]] = [re[j]!, re[i]!];
  }
  for (let len = 2; len <= N; len <<= 1) {
    const half = len / 2;
    for (let k = 0; k < half; k++) {
      const c = Math.cos((-2 * Math.PI * k) / len);
      const s = Math.sin((-2 * Math.PI * k) / len);
      for (let i = k; i < N; i += len) {
        const v = i + half;
        const tr = re[v]! * c - im[v]! * s;
        const ti = re[v]! * s + im[v]! * c;
        re[v] = re[i]! - tr;
        im[v] = im[i]! - ti;
        re[i]! += tr;
        im[i]! += ti;
      }
    }
  }
  const out = new Float64Array(N / 2);
  for (let i = 0; i < N / 2; i++) out[i] = (Math.hypot(re[i]!, im[i]!) * 4) / N;
  return out;
}

const dB = (x: number): number => (x > 0 ? 20 * Math.log10(x) : -200);

/** Night to moonlight to lamp. */
function colour(v: number): readonly [number, number, number] {
  const stops = [[6, 9, 24], [24, 44, 98], [46, 120, 160], [150, 205, 205], [255, 240, 200]] as const;
  const t = Math.max(0, Math.min(0.999, v)) * (stops.length - 1);
  const [a, b] = [stops[Math.floor(t)]!, stops[Math.floor(t) + 1]!];
  const f = t % 1;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

function png(w: number, h: number, rgb: Uint8Array): Buffer {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(rgb.buffer, y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1);
  const crc = (b: Buffer): number => {
    let c = ~0;
    for (const x of b) {
      c ^= x;
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
    return ~c >>> 0;
  };
  const chunk = (type: string, data: Buffer): Buffer => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

const LOW = 40;
const HIGH = 12_800;

export function picture(x: Float32Array, rate: number, w = 1000, top = 110, bottom = 330): Buffer {
  const h = top + bottom;
  const rgb = new Uint8Array(w * h * 3);
  const put = (px: number, py: number, c: readonly [number, number, number], a = 1) => {
    if (px < 0 || py < 0 || px >= w || py >= h) return;
    const i = (Math.floor(py) * w + Math.floor(px)) * 3;
    for (let k = 0; k < 3; k++) rgb[i + k] = rgb[i + k]! * (1 - a) + c[k]! * a;
  };
  const seconds = x.length / rate;
  const N = seconds > 8 ? 4096 : 2048;
  const yOf = (level: number) => Math.round((-level / 66) * (top - 4)) + 2;
  for (let px = 0; px < w; px++) {
    const from = Math.floor((px / w) * x.length);
    const to = Math.max(from + 200, Math.floor(((px + 1) / w) * x.length));
    let peak = 0;
    let sum = 0;
    for (let i = from; i < to; i++) {
      peak = Math.max(peak, Math.abs(x[i] ?? 0));
      sum += (x[i] ?? 0) ** 2;
    }
    for (let y = Math.max(0, yOf(dB(peak))); y < top - 2; y++) put(px, y, [70, 100, 150]);
    for (let y = Math.max(0, yOf(dB(Math.sqrt(sum / (to - from))))); y < top - 2; y++) put(px, y, [255, 200, 120]);
    const s = spectrum(x, Math.max(0, from - N / 2), N);
    for (let y = 0; y < bottom; y++) {
      const f0 = LOW * (HIGH / LOW) ** (1 - (y + 1) / bottom);
      const f1 = LOW * (HIGH / LOW) ** (1 - y / bottom);
      const i0 = Math.max(1, Math.floor((f0 * N) / rate));
      const i1 = Math.min(N / 2 - 1, Math.max(i0, Math.floor((f1 * N) / rate)));
      let m = 0;
      for (let i = i0; i <= i1; i++) m = Math.max(m, s[i]!);
      put(px, top + y, colour((dB(m) + 96) / 76));
    }
  }
  for (const level of [-12, -24, -36, -48, -60]) for (let px = 0; px < w; px += 3) put(px, yOf(level), [255, 255, 255], level === -24 || level === -48 ? 0.35 : 0.15);
  for (let f = 100; f < HIGH; f *= 2) for (let px = 0; px < w; px += 4) put(px, top + bottom * (1 - Math.log(f / LOW) / Math.log(HIGH / LOW)), [255, 255, 255], f === 1600 || f === 100 ? 0.45 : 0.18);
  const tick = seconds > 40 ? 10 : seconds > 8 ? 5 : 1;
  for (let t = tick; t < seconds; t += tick) for (let y = top - 14; y < top + 14; y++) put((t / seconds) * w, y, [255, 255, 255], 0.7);
  return png(w, h, rgb);
}
