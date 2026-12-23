import palette from '~/wt/mend2-pokemon/frontend/src/table/games/pokemon/sound';
import { drawRoom, drawVoice } from '~/wt/mend2-pokemon/frontend/src/table/audio/player';
import { loudness } from '~/wt/mend2-pokemon/frontend/src/table/audio/loud';
const third = (d: Float32Array, rate: number) => { // share of energy under 200 Hz, 200 to 2000, over 2000, by one-pole splits
  let a = 0, b = 0, lo = 0, mid = 0, hi = 0; const k = (f: number) => 1 - Math.exp(-2 * Math.PI * f / rate), ka = k(200), kb = k(2000);
  for (const x of d) { a += ka * (x - a); b += kb * (x - b); lo += a * a; mid += (b - a) ** 2; hi += (x - b) ** 2; }
  const all = lo + mid + hi || 1; return [lo, mid, hi].map((v) => Math.round(100 * v / all));
};
(window as any).measure = async () => {
  const out: any[] = [];
  for (const [name, v] of Object.entries(palette.voices as Record<string, any>)) {
    const t = performance.now(), d = await drawVoice(name, v, 0);
    if (!d) { out.push([name, 'SILENT']); continue; }
    const x = d.buffer.getChannelData(0); let last = 0; for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > 0.003) last = i;
    let max = 0, end = 0; for (const s of x) max = Math.max(max, Math.abs(s)); for (let i = x.length - 960; i < x.length - 240; i++) end = Math.max(end, Math.abs(x[i]));
    const l = await loudness([x.map((s) => s * d.gain)], d.buffer.sampleRate);
    out.push([name, `${v.ms} ms, sounds ${Math.round(last / 48)}`, `level ${v.level}`, `peak ${l.peak.toFixed(1)}`, `loud ${l.most.toFixed(1)}`, `low/mid/high ${third(x, 48000).join('/')}`, `first ${(Math.abs(x[0]) / max).toFixed(3)} end ${(end / max).toFixed(3)}`, `${Math.round(performance.now() - t)} ms to draw`]);
  }
  for (const [name, r] of Object.entries(palette.rooms as Record<string, any>)) {
    const t = performance.now(), d = await drawRoom(name, r); if (!d) { out.push([name, 'SILENT']); continue; }
    const n = Math.round(r.seconds * d.buffer.sampleRate), x = d.buffer.getChannelData(0).subarray(0, n), rms = (a: number, b: number) => { let s = 0; for (let i = a; i < b; i++) s += x[i] ** 2; return 10 * Math.log10(s / (b - a) + 1e-12); };
    const w = 3200, parts = Array.from({ length: Math.floor(n / w) }, (_, i) => rms(i * w, i * w + w)); let step = 0; for (let i = 1; i < n; i++) step = Math.max(step, Math.abs(x[i] - x[i - 1]));
    out.push([`room ${name}`, `${r.seconds} s`, `level ${r.level}`, `seam ${(Math.abs(x[0] - x[n - 1]) / step).toFixed(2)} of its largest step`, `before/after the seam ${rms(n - 16000, n).toFixed(1)}/${rms(0, 16000).toFixed(1)} dB`, `quietest/loudest tenth ${Math.min(...parts).toFixed(0)}/${Math.max(...parts).toFixed(0)}`, `low/mid/high ${third(x, d.buffer.sampleRate).join('/')}`, `${Math.round(performance.now() - t)} ms to draw`]);
  }
  return out;
};
