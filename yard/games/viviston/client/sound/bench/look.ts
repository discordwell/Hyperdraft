// Ears for a hand that has none: every sound and bed drawn offline as the shell draws it, and shown as pictures and numbers.
import { levelTake, meter } from "../../../../../packages/shell/src/audio/level.ts";
import { browserWorld } from "../../../../../packages/shell/src/audio/player.ts";
import type { AudioSound } from "../../../../../packages/shell/src/game.ts";
import { SOUND } from "../index.ts";
import { SAID } from "../sounds.ts";

const RATE = 48_000, MIXED = { busPeak: SOUND.mix!.busPeak!, momentaryUnderPeak: SOUND.mix!.momentaryUnderPeak! };
const sounds = SAID as Readonly<Record<string, AudioSound>>;

function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j]!, re[i]!]; [im[i], im[j]] = [im[j]!, im[i]!]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const p = i + k, q = p + len / 2, xr = re[q]! * cr - im[q]! * ci, xi = re[q]! * ci + im[q]! * cr;
        re[q] = re[p]! - xr; im[q] = im[p]! - xi; re[p]! += xr; im[p]! += xi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}
/** Power by bin of `size` samples from `at`. */
function power(x: Float32Array, at: number, size: number): Float64Array {
  const re = new Float64Array(size), im = new Float64Array(size), out = new Float64Array(size / 2);
  for (let i = 0; i < size; i++) re[i] = (x[at + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size));
  fft(re, im);
  for (let i = 0; i < size / 2; i++) out[i] = (re[i]! ** 2 + im[i]! ** 2) / (size * size / 16);
  return out;
}
const heat = (v: number): string => { const t = Math.max(0, Math.min(1, v)); return `hsl(${280 - 235 * t} ${60 + 40 * t}% ${4 + 72 * t ** 1.2}%)`; };

/** One picture: the wave above, the spectrum by time under it (30 Hz to 16 kHz), and its numbers. */
function picture(g: CanvasRenderingContext2D, x: Float32Array, name: string, says: string, box: readonly [number, number, number, number], top = 0): void {
  const [X, Y, W, H] = box, wh = Math.min(70, H * 0.25);
  g.fillStyle = "#0b0912"; g.fillRect(X, Y, W, H);
  g.fillStyle = "#8fd"; const per = x.length / W;
  for (let i = 0; i < W; i++) { let lo = 0, hi = 0; for (let k = Math.floor(i * per); k < (i + 1) * per; k++) { lo = Math.min(lo, x[k] ?? 0); hi = Math.max(hi, x[k] ?? 0); } const s = top > 0 ? 1 / top : 1; g.fillRect(X + i, Y + 14 + wh / 2 - hi * s * wh / 2, 1, Math.max(1, (hi - lo) * s * wh / 2)); }
  const sy = Y + wh + 16, sh = H - wh - 16, size = 4096, cols = Math.ceil(W / 2);
  for (let c = 0; c < cols; c++) {
    const at = Math.floor((c / cols) * x.length) - size / 2, p = power(x, at, size);
    for (let r = 0; r < sh; r += 2) {
      const f = 30 * (16000 / 30) ** (1 - r / sh), f2 = f * (16000 / 30) ** (2 / sh);
      const a = Math.max(1, Math.floor((f * size) / RATE)), z = Math.max(a + 1, Math.ceil((f2 * size) / RATE));
      let m = 0; for (let k = a; k < z; k++) m = Math.max(m, p[k] ?? 0);
      g.fillStyle = heat((10 * Math.log10(m + 1e-14) + 95) / 75); g.fillRect(X + c * 2, sy + r, 2, 2);
    }
  }
  g.fillStyle = "#fff8"; g.font = "9px sans-serif";
  for (const f of [87, 349, 1000, 4000]) { const y = sy + sh * (1 - Math.log(f / 30) / Math.log(16000 / 30)); g.fillRect(X, y, 5, 1); g.fillText(String(f), X + 7, y + 3); }
  g.font = "bold 11px sans-serif"; g.fillStyle = "#fff"; g.fillText(name, X + 4, Y + 11); g.font = "10px sans-serif"; g.fillStyle = "#fc9"; g.fillText(says, X + 10 + name.length * 6.6, Y + 11);
}

const dB = (v: number): number => Math.round(10 * Math.log10(v + 1e-14) * 10) / 10;
function numbers(x: Float32Array) {
  const m = meter(x), size = 8192; let all = 0, sub = 0, low = 0, high = 0, sum = 0;
  for (let at = 0; at < x.length; at += size) { const p = power(x, at, size); p.forEach((v, i) => { const f = (i * RATE) / size; all += v; if (f < 80) sub += v; if (f < 250) low += v; if (f > 4000) high += v; sum += v * f; }); }
  let end = x.length - 1; while (end > 0 && Math.abs(x[end]!) < 10 ** (-60 / 20)) end--;
  // A click: one sample's jump far above those round it.
  let click = 0, clickAt = 0; const w = 64; let run = 0; const d = (i: number) => Math.abs((x[i] ?? 0) - 2 * (x[i - 1] ?? 0) + (x[i - 2] ?? 0));
  for (let i = 2; i < x.length; i++) { const v = d(i), mean = run / w + 1e-4; if (i > w && v / mean > click) { click = v / mean; clickAt = i / RATE; } run += v - (i > w + 1 ? d(i - w) : 0); }
  return { peak: Math.round(m.peak * 10) / 10, loud: Math.round(m.momentary * 10) / 10, sub: Math.round((100 * sub) / all), low: Math.round((100 * low) / all), high: Math.round((100 * high) / all), centre: Math.round(sum / all), ends: Math.round((end / RATE) * 100) / 100, click: `${Math.round(click)}@${clickAt.toFixed(2)}` };
}

/** What a laptop leaves of it: how much quieter it is, in LU, with nothing under 150 Hz. */
function laptop(x: Float32Array): number {
  let y = x; const w = (2 * Math.PI * 150) / RATE, c = Math.cos(w);
  for (const q of [0.541, 1.307]) { const a = Math.sin(w) / (2 * q), n = 1 + a, b0 = (1 + c) / 2 / n, a1 = (-2 * c) / n, a2 = (1 - a) / n, o = new Float32Array(y.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < y.length; i++) { const v = y[i]!, r = b0 * (v - 2 * x1 + x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = r; o[i] = r; } y = o; }
  return Math.round((meter(y).momentary - meter(x).momentary) * 10) / 10;
}
async function take(id: string, v: number): Promise<{ x: Float32Array; ms: number }> {
  const s = sounds[id]!; const t0 = performance.now();
  const c = new OfflineAudioContext(1, Math.ceil((RATE * s.ms) / 1000), RATE); await s.draw(c, v);
  const x = (await c.startRendering()).getChannelData(0); const ms = Math.round(performance.now() - t0);
  levelTake(x, MIXED.busPeak[s.bus] + s.level, MIXED.momentaryUnderPeak, RATE);
  return { x, ms };
}

/** Sounds side by side on one time scale, each as `name` or `name#take`. */
async function sheet(ids: readonly string[], cols: number, secs = 0): Promise<unknown> {
  const c = canvas(); const g = c.getContext("2d")!; const rows = Math.ceil(ids.length / cols), W = Math.floor(c.width / cols), H = Math.floor(c.height / rows); const out: Record<string, unknown> = {};
  for (const [i, id] of ids.entries()) {
    const [name, v = "0"] = id.split("#"); const { x, ms } = await take(name!, +v); const n = numbers(x); out[id] = { ...n, laptop: laptop(x), drew: ms };
    const y = secs > 0 ? x.slice(0, 0) : x; const shown = secs > 0 ? new Float32Array(secs * RATE) : y; if (secs > 0) shown.set(x.subarray(0, shown.length));
    picture(g, shown, id, `${n.peak} dB pk, ${n.loud} LUFS, <80 ${n.sub}%, >4k ${n.high}%, ends ${n.ends}`, [(i % cols) * W, Math.floor(i / cols) * H, W - 4, H - 4], secs > 0 ? 0.5 : 0);
  }
  return out;
}
function canvas(): HTMLCanvasElement { document.body.style.margin = "0"; document.querySelector("canvas")?.remove(); const c = document.createElement("canvas"); c.width = 1728; c.height = 934; document.body.prepend(c); return c; }

const world = browserWorld();
async function bed(id: string): Promise<{ b: AudioBuffer; ms: number; sync: number }> {
  const bd = SOUND.beds[id]!; if (!("seconds" in bd)) throw new Error("a file"); const t0 = performance.now(); let block = 0, last = t0; const beat = setInterval(() => { const n = performance.now(); block = Math.max(block, n - last); last = n; }, 4);
  const loop = await world.loop(bd, bd.rate ?? RATE); const ms = Math.round(performance.now() - t0); clearInterval(beat);
  const c = new OfflineAudioContext(2, Math.round(RATE * bd.seconds), RATE), s = c.createBufferSource(); s.buffer = loop; s.connect(c.destination); s.start();
  return { b: await c.startRendering(), ms, sync: Math.round(block) };
}
/** A bed whole, its seam (the last three seconds and the first three), a close look, and whether it repeats itself. */
async function hear(id: string, from = 20): Promise<unknown> {
  const { b, ms, sync } = await bed(id); const l = b.getChannelData(0), r = b.getChannelData(1), x = new Float32Array(l.length); for (let i = 0; i < x.length; i++) x[i] = (l[i]! + r[i]!) / 2;
  const c = canvas(), g = c.getContext("2d")!, n = numbers(x), S = 4 * RATE;
  const seam = new Float32Array(2 * S); seam.set(x.subarray(x.length - S), 0); seam.set(x.subarray(0, S), S);
  const loud = integrated(l, r); const at = (i: number) => x[(i + x.length) % x.length]!, bend = (i: number) => Math.abs(at(i) - 2 * at(i - 1) + at(i - 2)); const jump = Math.max(bend(0), bend(1), bend(2)); let usual = 1e-9; for (let i = 60; i < 1500; i++) usual = Math.max(usual, bend(i), bend(-i));
  const like = same(x);
  picture(g, x, `${id} whole, ${b.duration.toFixed(1)} s`, `${loud} LUFS, ${n.peak} dB pk`, [0, 0, 1728, 460], 0.5);
  picture(g, x.slice(from * RATE, (from + 16) * RATE), `16 s from ${from}`, "", [0, 464, 1060, 350], 0.5);
  picture(g, seam, "the seam, 4 s each way", "", [1064, 464, 664, 350], 0.5);
  g.fillStyle = "#111"; g.fillRect(0, 818, 1728, 116); g.fillStyle = "#fd8"; like.curve.forEach((v, i) => g.fillRect(i * (1728 / like.curve.length), 930 - v * 105, 1728 / like.curve.length, v * 105)); g.fillStyle = "#fff"; g.fillText(`how like itself it is, moved by 0 to ${Math.round(b.duration / 2)} s (1 = the same again)`, 6, 830);
  return { ...n, loud, side: width(l, r), jump: Math.round((jump / usual) * 10) / 10, inKey: key(x), again: like.best, ms, sync };
}
const width = (l: Float32Array, r: Float32Array): number => { let m = 0, s = 0; for (let i = 0; i < l.length; i += 3) { m += (l[i]! + r[i]!) ** 2; s += (l[i]! - r[i]!) ** 2; } return Math.round((100 * s) / (m + s)); };
/** Loudness of the whole, as BS.1770 gates it. */
function integrated(l: Float32Array, r: Float32Array): number {
  const blocks: number[] = []; const step = 0.4 * RATE; for (let at = 0; at + step < l.length; at += step) blocks.push(10 ** ((meter(l.subarray(at, at + step)).momentary + 0.691) / 10) + 10 ** ((meter(r.subarray(at, at + step)).momentary + 0.691) / 10));
  const lufs = (v: readonly number[]) => -0.691 + 10 * Math.log10(v.reduce((a, c) => a + c, 0) / Math.max(1, v.length)); const a = blocks.filter((v) => lufs([v]) > -70); const gate = lufs(a) - 10; return Math.round(lufs(a.filter((v) => lufs([v]) > gate)) * 10) / 10;
}
/** The notes of each tenth of a second, and how well the bed matches itself moved along. */
function chroma(x: Float32Array, hop: number): Float32Array[] {
  const out: Float32Array[] = []; for (let at = 0; at + 8192 < x.length; at += hop) { const p = power(x, at, 8192), v = new Float32Array(48); for (let i = 12; i < 700; i++) { const f = (i * RATE) / 8192, n = Math.round(12 * Math.log2(f / 440) + 69) - 36; if (n >= 0 && n < 48) v[n]! += Math.sqrt(p[i]!); } out.push(v); } return out;
}
function same(x: Float32Array): { curve: number[]; best: string } {
  const hop = RATE / 8, c = chroma(x, hop), n = c.length, mean = new Float32Array(48); for (const v of c) v.forEach((a, i) => (mean[i]! += a / n)); const z = c.map((v) => v.map((a, i) => a - mean[i]!)); let own = 0; for (const v of z) for (const a of v) own += a * a;
  const curve: number[] = []; for (let lag = 0; lag < n / 2; lag++) { let s = 0; for (let i = 0; i < n; i++) { const a = z[i]!, d = z[(i + lag) % n]!; for (let k = 0; k < 48; k++) s += a[k]! * d[k]!; } curve.push(Math.max(0, s / own)); }
  let best = 0, at = 0; curve.forEach((v, i) => { if (i > 24 && v > best) { best = v; at = i; } }); return { curve, best: `${best.toFixed(2)} at ${(at / 8).toFixed(1)} s` };
}
/** The share of its notes' sound that is in the scale of D, with either third. */
function key(x: Float32Array): number { let on = 0, all = 0; for (let at = 0; at + 16384 < x.length; at += RATE) { const p = power(x, at, 16384); for (let i = 20; i < 700; i++) { const f = (i * RATE) / 16384, n = 12 * Math.log2(f / 440) + 69, pc = ((Math.round(n) % 12) + 12) % 12; if (p[i]! > (p[i - 1] ?? 0) && p[i]! > (p[i + 1] ?? 0) && f > 60) { all += p[i]!; if ([2, 4, 5, 6, 7, 9, 11, 0].includes(pc)) on += p[i]!; } } } return Math.round((100 * on) / all); }

Object.assign(window, { sheet, hear, ids: () => Object.entries(sounds).map(([k, s]) => `${k} x${s.variants} ${s.ms}ms`), secs: () => Object.values(sounds).reduce((a, s) => a + (s.variants * s.ms) / 1000, 0) });
/** Every bed's numbers and nothing drawn. */
async function all(ids: readonly string[] = Object.keys(SOUND.beds)): Promise<unknown> {
  const out: Record<string, unknown> = {}; for (const id of ids) { const { b, ms } = await bed(id); const l = b.getChannelData(0), r = b.getChannelData(1), x = new Float32Array(l.length); for (let i = 0; i < x.length; i++) x[i] = (l[i]! + r[i]!) / 2; const n = numbers(x), s = same(x); out[id] = { secs: Math.round(b.duration), loud: integrated(l, r), peak: n.peak, laptop: laptop(x), sub: n.sub, low: n.low, centre: n.centre, side: width(l, r), inKey: key(x), again: s.best, click: n.click, ms }; }
  return out;
}
Object.assign(window, { all, beds: () => Object.keys(SOUND.beds) });
/** A whole turn over a bed, as the shell mixes it, without its limiter: where it would have to work, and what hides what. */
async function mixdown(id: string, from: number, secs: number, turn: readonly (readonly [number, string])[]): Promise<unknown> {
  const { b } = await bed(id), n = secs * RATE, x = new Float32Array(n), only = new Float32Array(n), l = b.getChannelData(0), r = b.getChannelData(1), db = (d: number) => 10 ** (d / 20);
  for (let i = 0; i < n; i++) x[i] = ((l[(i + from * RATE) % l.length]! + r[(i + from * RATE) % l.length]!) / 2) * db(-9);
  const music = meter(x.slice(0, 4 * RATE)).momentary;
  for (const [ms, sid] of turn) { const s = sounds[sid]!, t = await take(sid, 0), at = Math.round((ms / 1000) * RATE), g = db(s.bus === "ui" ? -3 : -3); for (let i = 0; i < t.x.length && at + i < n; i++) { x[at + i]! += t.x[i]! * g; only[at + i]! += t.x[i]! * g; } }
  const c = canvas(), g = c.getContext("2d")!, m = numbers(x); let over = 0; for (const v of x) if (Math.abs(v) > db(-1)) over++;
  picture(g, x, `a turn over ${id}`, `${m.peak} dB pk, ${over} samples over the ceiling`, [0, 0, 1728, 520], 1); picture(g, only, "the turn alone", "", [0, 524, 1728, 410], 1);
  return { ...m, over, music, honks: turn.filter(([, s]) => s.startsWith("honk")).map(([ms, s]) => `${s} ${Math.round(meter(x.slice((ms / 1000) * RATE, (ms / 1000 + 1.5) * RATE)).momentary)}`) };
}
/** A bed or a sound as a 16-bit wav, for an ear that is not here. */
async function wav(id: string, v = 0): Promise<string> {
  let ch: Float32Array[]; if (id in SOUND.beds) { const { b } = await bed(id); ch = [b.getChannelData(0), b.getChannelData(1)]; } else ch = [(await take(id, v)).x];
  const n = ch[0]!.length, k = ch.length, buf = new DataView(new ArrayBuffer(44 + n * k * 2)), str = (at: number, t: string) => { for (let i = 0; i < t.length; i++) buf.setUint8(at + i, t.charCodeAt(i)); };
  str(0, "RIFF"); buf.setUint32(4, 36 + n * k * 2, true); str(8, "WAVEfmt "); buf.setUint32(16, 16, true); buf.setUint16(20, 1, true); buf.setUint16(22, k, true); buf.setUint32(24, RATE, true); buf.setUint32(28, RATE * k * 2, true); buf.setUint16(32, k * 2, true); buf.setUint16(34, 16, true); str(36, "data"); buf.setUint32(40, n * k * 2, true);
  for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) buf.setInt16(44 + (i * k + c) * 2, Math.max(-1, Math.min(1, ch[c]![i]!)) * 32767, true);
  const bytes = new Uint8Array(buf.buffer); let s = ""; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(s);
}
/** How loud it is, second by second: a listener's hand on the volume. */
async function levels(id: string, every = 4): Promise<number[]> { const { b } = await bed(id), l = b.getChannelData(0), r = b.getChannelData(1), out: number[] = [], n = every * RATE; for (let at = 0; at + n <= l.length; at += n) out.push(integrated(l.subarray(at, at + n), r.subarray(at, at + n))); return out; }
Object.assign(window, { mixdown, wav, levels });
