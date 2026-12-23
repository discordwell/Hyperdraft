// mix.mjs <game|common> <film.json> <room> <out.wav>: plays what a film heard through the page's own Player, offline; tells how loud each stands over the place
import { readFileSync, writeFileSync } from 'fs'; import { createRequire } from 'module';
const [game, film, room, out] = process.argv.slice(2);
const root = '~/wt/chair/frontend/'; const near = createRequire(root + 'x.js'), far = createRequire('~/tools/x.js');
const { build } = near('esbuild'); let chromium; try { ({ chromium } = near('playwright')); } catch { ({ chromium } = far('playwright')); }
const { outputFiles: [{ text: script }] } = await build({ stdin: { contents: `
import { common } from './audio/common'; import { Player } from './audio/player'; import { loudness } from './audio/loud';
${game === 'common' ? 'const own = null;' : `import own from './games/${game}/sound';`}
globalThis.S = { own, common, Player, loudness };`, resolveDir: root + 'src/table', loader: 'ts' }, resolveExtensions: ['.ts', '.tsx', '.js', '.json'], bundle: true, write: false, format: 'iife', logLevel: 'error', jsx: 'automatic',
  loader: { '.css': 'empty', '.png': 'empty', '.jpg': 'empty', '.webp': 'empty', '.svg': 'empty', '.woff2': 'empty' } });
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }); const p = await b.newPage(); p.on('pageerror', (e) => console.log(String(e)));
await p.addScriptTag({ content: script });
const f = JSON.parse(readFileSync(film)); const t0 = f.marks[0].ms;
const got = await p.evaluate(async ({ f, room }) => {
  const { own, common, Player, loudness } = S; const rate = 48000;
  const end = Math.max(...f.sounds.map((s) => s.ms)) / 1000 + 3;
  const ctx = new OfflineAudioContext(2, Math.ceil(end * rate), rate); Object.defineProperty(ctx, 'state', { get: () => 'running' });
  const pl = new Player(ctx, common, 1); pl.enter(own, own ? [room] : []);
  for (let quiet = 0; quiet < 5;) { await new Promise((r) => setTimeout(r, 100)); quiet = pl.next() || pl.drawing ? 0 : quiet + 1; }
  for (const r of new Set(f.sounds.map((s) => s.name))) if (own?.rooms[r] && r !== room) { pl.enter(own, [room, r]); for (let q = 0; q < 5;) { await new Promise((k) => setTimeout(k, 100)); q = pl.next() || pl.drawing ? 0 : q + 1; } pl.enter(own, [room]); }
  const theirs = (ms) => f.marks.filter((m) => m.ms <= ms + 30).at(-1)?.say.startsWith('they') ?? false;
  const at = new Map(); for (const s of f.sounds) { const t = Math.max(0.01, Math.round(s.ms / 1000 * 100) / 100); at.set(t, [...(at.get(t) ?? []), s]); }
  for (const [t, all] of at) ctx.suspend(t).then(() => { for (const s of all) own?.rooms[s.name] ? pl.enter(own, [s.name]) : pl.play({ voice: s.name }, theirs(s.ms)); ctx.resume(); });
  const done = await ctx.startRendering(); const ch = [done.getChannelData(0), done.getChannelData(1)];
  const loud = (a, z) => loudness(ch.map((c) => c.slice(Math.max(0, a * rate | 0), z * rate | 0)), rate);
  const whole = await loud(0, end);
  const rows = await Promise.all(f.sounds.filter((s) => !own?.rooms[s.name]).map(async (s) => { const t = s.ms / 1000; const others = f.sounds.filter((o) => o !== s && o.ms > s.ms - 500 && o.ms < s.ms + 400); return { name: s.name, theirs: theirs(s.ms), most: (await loud(t, t + 0.6)).most, before: (await loud(t - 0.6, t - 0.02)).most, alone: !others.length, ms: s.ms }; }));
  const pcm = new Int16Array(ch[0].length * 2); for (let i = 0; i < ch[0].length; i++) { pcm[2 * i] = Math.max(-1, Math.min(1, ch[0][i])) * 32767; pcm[2 * i + 1] = Math.max(-1, Math.min(1, ch[1][i])) * 32767; }
  let s = ''; const by = new Uint8Array(pcm.buffer); for (let i = 0; i < by.length; i += 32768) s += String.fromCharCode(...by.subarray(i, i + 32768));
  return { whole, rows, pcm: btoa(s), end };
}, { f, room });
const data = Buffer.from(got.pcm, 'base64'); const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(48000, 24); h.writeUInt32LE(192000, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
writeFileSync(out, Buffer.concat([h, data]));
console.log(`${got.end.toFixed(0)} s: peak ${got.whole.peak.toFixed(1)} dBFS, loudest 0.4 s ${got.whole.most.toFixed(1)}, whole ${got.whole.whole.toFixed(1)} LUFS`);
const by = {}; for (const r of got.rows) if (r.alone) (by[r.name + (r.theirs ? ' (theirs)' : '')] ??= []).push(r);
for (const [n, rs] of Object.entries(by).sort((a, z) => z[1][0].most - a[1][0].most)) console.log(n.padEnd(20), rs.length, 'heard', (rs.reduce((a, r) => a + r.most, 0) / rs.length).toFixed(1), 'place before', (rs.reduce((a, r) => a + r.before, 0) / rs.length).toFixed(1));
await b.close();
