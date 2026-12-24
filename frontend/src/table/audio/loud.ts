/**
 * How loud a sound is to an ear: BS.1770's weighting at any rate, over windows of 0.4 s. In slices, for a page that moves:
 * `rest` is awaited between them.
 */
export interface Loudness {
  /** The highest sample, dBFS. */
  peak: number;
  /** The loudest 0.4 s, and the whole of it, LUFS. */
  most: number;
  whole: number;
}

/** The ear's two filters, the shelf and the high-pass, as libebur128 works them out for a rate. */
function weighting(rate: number): readonly (readonly number[])[] {
  const [shelfK, passK] = [Math.tan((Math.PI * 1681.974450955533) / rate), Math.tan((Math.PI * 38.13547087602444) / rate)];
  const [Vh, shelfQ, passQ] = [10 ** (3.999843853973347 / 20), 0.7071752369554196, 0.5003270373238773];
  const Vb = Vh ** 0.4996667741545416;
  const [s, p] = [1 + shelfK / shelfQ + shelfK ** 2, 1 + passK / passQ + passK ** 2];
  return [
    [(Vh + (Vb * shelfK) / shelfQ + shelfK ** 2) / s, (2 * (shelfK ** 2 - Vh)) / s, (Vh - (Vb * shelfK) / shelfQ + shelfK ** 2) / s, (2 * (shelfK ** 2 - 1)) / s, (1 - shelfK / shelfQ + shelfK ** 2) / s],
    [1, -2, 1, (2 * (passK ** 2 - 1)) / p, (1 - passK / passQ + passK ** 2) / p],
  ];
}

const db = (x: number): number => (x > 0 ? 20 * Math.log10(x) : -Infinity);
const lufs = (power: number): number => (power > 0 ? -0.691 + 10 * Math.log10(power) : -Infinity);

const HOPS = 40; // a window is so many hops of 10 ms
const SLICE = 8; // hops between two looks at the clock

export async function loudness(channels: readonly Float32Array[], rate: number, rest: () => Promise<void> | null = () => null): Promise<Loudness> {
  const hop = Math.round(rate / 100);
  const length = channels[0].length;
  const [[b0, b1, b2, a1, a2], [, , , c1, c2]] = weighting(rate);
  const power = new Float64Array(Math.ceil(length / hop));
  let peak = 0;
  for (const x of channels) {
    let s1 = 0, s2 = 0, p1 = 0, p2 = 0;
    for (let n = 0; n < power.length; n++) {
      const to = Math.min(length, (n + 1) * hop);
      let sum = 0;
      for (let i = n * hop; i < to; i++) {
        const v = x[i];
        if (v > peak) peak = v;
        else if (-v > peak) peak = -v;
        const w = v - a1 * s1 - a2 * s2;
        const y = b0 * w + b1 * s1 + b2 * s2;
        s2 = s1;
        s1 = w;
        const q = y - c1 * p1 - c2 * p2;
        const z = q - 2 * p1 + p2;
        p2 = p1;
        p1 = q;
        sum += z * z;
      }
      power[n] += sum;
      if (n % SLICE === 0) {
        const wait = rest();
        if (wait) await wait;
      }
    }
  }
  let run = 0, most = 0, all = 0;
  for (let n = 0; n < power.length; n++) {
    run += power[n] - (n >= HOPS ? power[n - HOPS] : 0);
    all += power[n];
    most = Math.max(most, run);
  }
  return { peak: db(peak), most: lufs(most / (HOPS * hop)), whole: lufs(all / length) };
}
