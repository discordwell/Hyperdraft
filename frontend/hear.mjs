#!/usr/bin/env node
/**
 * hear <game> [voice…]   Nobody here can listen, so this measures. It draws every voice and room of a game's `sound.ts` in Chromium,
 * just as the page does, prints a table and says in words what is wrong; it writes each as a wav, and one picture of them all
 * (waveform above, spectrum below, low to high) into a folder it names. `common` for the frame's own voices.
 *
 *   node hear.mjs kindling            node hear.mjs kindling weld drop            node hear.mjs kindling --to /tmp/mine
 *   node hear.mjs kindling --film ../shots/film-kindling-desk/film.json     a match as it was heard (FILM=1, scripts/table/lead/play.mjs):
 *                       how loud each voice was as it was played against its rung (`audio/ladder.ts`), how often, and what drowned it
 *   node hear.mjs depths --music [scene…]     its music, 160 s of every scene: how loud, how it stands beside `MUSIC` (`audio/band.ts`), what of it is
 *                       piercing or lost on a laptop, how its instruments stand to each other, how often a bar comes back in ten minutes, what it costs
 *
 * It needs playwright: installed here, or in the folder PLAYWRIGHT_AT names (default ~/tools).
 */
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const option = (name) => {
  const at = args.indexOf(name);
  return at < 0 ? undefined : args.splice(at, 2)[1];
};
const given = option('--to'), film = option('--film'), musicAt = args.indexOf('--music'), asMusic = musicAt >= 0 && !!args.splice(musicAt, 1);
const [game, ...only] = args;
if (!game) {
  console.log('hear <game|common> [voice…] [--to folder]');
  process.exit(2);
}
const table = resolve(dirname(fileURLToPath(import.meta.url)), 'src/table');
const own = join(table, 'games', game, 'sound.ts');
if (game !== 'common' && !existsSync(own)) {
  console.log(`${game} has no sound.ts yet: it sounds as the frame does (hear common).`);
  process.exit(1);
}
const to = given ? resolve(given) : join(tmpdir(), 'hear', game);
mkdirSync(to, { recursive: true });

const { outputFiles: [{ text: script }] } = await build({
  stdin: {
    contents: `
      import { common } from './audio/common';
      import { drawVoice, drawRoom, askedOf, askedOfRoom, EVEN } from './audio/player';
      import { GOES_WITH, LADDER, TELLS, levelOf } from './audio/ladder';
      import { loudness } from './audio/loud';
      import * as band from './audio/band';
      import { FRAME } from './audio/types';
      ${game === 'common' ? 'const own = common;' : `import own from './games/${game}/sound';`}
      globalThis.sound = { band, own, common, drawVoice, drawRoom, askedOf, askedOfRoom, loudness, FRAME, EVEN, GOES_WITH, LADDER, TELLS, levelOf };`,
    resolveDir: table, loader: 'ts',
  },
  resolveExtensions: ['.ts', '.tsx', '.js', '.json'], // a game may have a board.ts beside its Board.tsx
  alias: { '@kit': resolve(table, '../wiki/kit') }, // as in vite.config.ts
  bundle: true, write: false, format: 'iife', logLevel: 'error', jsx: 'automatic',
  define: { 'import.meta.glob': 'globalThis.Object', 'import.meta.env': '{}' }, // what Vite puts there; a palette may lean on its game's own files
  loader: { '.css': 'empty', '.png': 'empty', '.jpg': 'empty', '.webp': 'empty', '.svg': 'empty', '.woff2': 'empty', '.mp3': 'empty' },
});

const near = createRequire(import.meta.url), far = createRequire(join(process.env.PLAYWRIGHT_AT ?? join(homedir(), 'tools'), 'x.js'));
const { chromium } = (() => {
  try {
    return near('playwright');
  } catch {
    return far('playwright');
  }
})();
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log(`error: ${String(e).slice(0, 400)}`));
await page.addScriptTag({ content: script });

/** Draws one, and brings it back as the page would play it. */
const draw = (kind, name, take) => page.evaluate(async ([kind, name, take]) => {
  const { own, common, drawVoice, drawRoom, askedOf, askedOfRoom, loudness } = globalThis.sound;
  const it = kind === 'voice' ? own.voices[name] ?? common.voices[name] : own.rooms[name];
  // The longest it holds the page's own thread at one go: from one rest to the next, and to the start of the drawing.
  const start = OfflineAudioContext.prototype.startRendering, idle = window.requestIdleCallback;
  const before = performance.now();
  let set = 0, since = before;
  const held = () => { set = Math.max(set, performance.now() - since); };
  window.requestIdleCallback = (go, how) => { held(); return idle(() => { since = performance.now(); go(); }, how); };
  OfflineAudioContext.prototype.startRendering = function () {
    held();
    window.requestIdleCallback = idle;
    return start.call(this);
  };
  let drawn;
  try {
    drawn = await (kind === 'voice' ? drawVoice(name, it, take) : drawRoom(name, it));
  } catch (why) {
    return { broken: String(why) };
  } finally {
    window.requestIdleCallback = idle;
    OfflineAudioContext.prototype.startRendering = start;
  }
  const took = performance.now() - before;
  if (!drawn) return { silent: true };
  const { buffer, gain } = kind === 'voice' ? { buffer: drawn, gain: 2 ** 0.5 } : drawn; // a voice comes from two loudspeakers
  const length = kind === 'voice' ? buffer.length : Math.round(it.seconds * buffer.sampleRate);
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, c) => buffer.getChannelData(c).slice(0, length).map((v) => v * gain));
  const heard = await loudness(channels, buffer.sampleRate);
  // What a small speaker leaves of it: everything under 200 Hz taken off, steeply.
  const small = new OfflineAudioContext(channels.length, length, buffer.sampleRate);
  const again = small.createBuffer(channels.length, length, buffer.sampleRate);
  channels.forEach((data, c) => again.copyToChannel(data, c));
  const source = new AudioBufferSourceNode(small, { buffer: again });
  source.connect(new BiquadFilterNode(small, { type: 'highpass', frequency: 200, Q: 0.54 })).connect(new BiquadFilterNode(small, { type: 'highpass', frequency: 200, Q: 1.31 })).connect(small.destination);
  source.start();
  const thin = await small.startRendering();
  const left = await loudness(channels.map((_, c) => thin.getChannelData(c)), buffer.sampleRate);
  const base64 = (data) => {
    const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    let text = '';
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return btoa(text);
  };
  return { set, took, rate: buffer.sampleRate, level: it.level, asked: (kind === 'voice' ? askedOf : askedOfRoom)(it.level), heard, left, data: channels.map(base64) };
}, [kind, name, take]);

const db = (x) => (x > 0 ? 20 * Math.log10(x) : -120);
const ms = (samples, rate) => Math.round((samples / rate) * 1000);
/** Loudness in steps of `step` seconds. */
const steps = (channels, rate, step) => {
  const n = Math.max(1, Math.round(step * rate));
  return Array.from({ length: Math.ceil(channels[0].length / n) }, (_, i) => {
    let sum = 0, count = 0;
    for (const x of channels) for (let j = i * n; j < Math.min(x.length, (i + 1) * n); j++, count++) sum += x[j] * x[j];
    return db(Math.sqrt(sum / Math.max(1, count)));
  });
};
/** A jump of one sample that nothing round it is like: seconds. `round`: the end is followed by the beginning. */
function clicks(x, rate, peak) {
  const far = Math.round(rate * 0.002), found = [];
  const bend = (i) => Math.abs((x[i + 1] ?? 0) - 2 * x[i] + (x[i - 1] ?? 0));
  for (let i = far; i < x.length - far; i++) {
    const b = bend(i);
    if (b < peak * 0.05) continue;
    const round = [];
    for (let j = i - far; j <= i + far; j += 3) if (Math.abs(j - i) > 2) round.push(bend(j));
    round.sort((p, q) => p - q);
    if (b > 25 * round[Math.floor(round.length * 0.9)] && Math.abs(x[i - 2]) > peak * 0.01) {
      found.push(i / rate);
      i += far * 4;
    }
  }
  return found;
}
function wav(channels, rate) {
  const [n, c] = [channels[0].length, channels.length];
  const out = Buffer.alloc(44 + n * c * 2);
  out.write('RIFF', 0); out.writeUInt32LE(36 + n * c * 2, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(c, 22);
  out.writeUInt32LE(rate, 24); out.writeUInt32LE(rate * c * 2, 28); out.writeUInt16LE(c * 2, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(n * c * 2, 40);
  for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, channels[k][i])) * 32767), 44 + (i * c + k) * 2);
  return out;
}

if (asMusic) {
  await hearMusic();
  await browser.close();
  process.exit(0);
}
/** The music of a game, scene by scene, played as the page plays it. */
async function hearMusic() {
  const got = await page.evaluate(async () => {
    const { own, band: { Tones, Run, MUSIC, RATE } } = globalThis.sound;
    if (!own.music) return null;
    const { default: music } = await own.music(), tones = new Tones(music), began = performance.now();
    let held = 0, seconds = 0, n = 0;
    const start = OfflineAudioContext.prototype.startRendering;
    let since = 0;
    OfflineAudioContext.prototype.startRendering = function () {
      held = Math.max(held, performance.now() - since);
      [seconds, n] = [seconds + this.length / this.sampleRate, n + 1];
      return start.call(this);
    };
    for (let draw; (draw = tones.next());) { since = performance.now(); await draw(); }
    OfflineAudioContext.prototype.startRendering = start;
    globalThis.music = { music, tones, Run };
    // The scenes a piece knows are what its form answers to: they are asked of a match by hand.
    return { MUSIC, scenes: music.scenes, bar: music.beat * music.beats, instruments: Object.keys(music.instruments), held, took: performance.now() - began, n, seconds, bytes: seconds * RATE * 4 };
  });
  if (!got) return console.log(`${game} has no music.`);
  const decode = (d) => { const b = Buffer.from(d, 'base64'), i = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); return Float32Array.from(i, (v) => v / 32768); };
  const one = (n) => (Number.isFinite(n) ? n.toFixed(1) : '-'), pictures = [], rows = [], wrong = [];
  /** `bars` bars of a scene (or of what `scene` answers for each bar), of these instruments only. */
  const play = (scene, bars, only, keep, seed = 1) => page.evaluate(async ([scene, bars, only, keep, seed]) => {
    const { music, tones, Run } = globalThis.music, { loudness } = globalThis.sound, rate = 32000, bar = music.beat * music.beats, score = music.begin(seed), CHUNK = 12, LEAD = 1 + Math.ceil(Math.max(...Object.values(music.instruments).map((i) => i.seconds)) / bar); // whatever still rings from before is in it
    const all = Array.from({ length: bars }, (_, i) => score.bar(Array.isArray(scene) ? scene[i % scene.length] : scene).filter((note) => !only || only.includes(note.on)));
    const takes = new Map(), steady = { of: (note) => takes.get(note) ?? takes.set(note, tones.of(note)).get(note) }; // laid again before the next piece, a note has the take it had
    const length = Math.round(bars * bar * rate), out = [new Float32Array(length), new Float32Array(length)];
    const began = performance.now();
    for (let from = 0; from < bars; from += CHUNK) { // a graph with ten minutes of notes in it is slow for its size alone
      const first = Math.max(0, from - LEAD), last = Math.min(bars, from + CHUNK), ctx = new OfflineAudioContext(2, Math.ceil((last - first) * bar * rate), rate), run = new Run(ctx, ctx.destination, music, steady);
      for (let i = first; i < last; i++) run.lay(all[i], (i - first) * bar);
      const buffer = await ctx.startRendering(), skip = Math.round((from - first) * bar * rate), at = Math.round(from * bar * rate);
      for (const c of [0, 1]) out[c].set(buffer.getChannelData(c).subarray(skip, skip + Math.min(length - at, buffer.length - skip)), at);
    }
    const took = performance.now() - began;
    const filtered = async (...filters) => {
      const ctx = new OfflineAudioContext(2, length, rate), b = ctx.createBuffer(2, length, rate);
      out.forEach((x, c) => b.copyToChannel(x, c));
      const source = new AudioBufferSourceNode(ctx, { buffer: b });
      filters.reduce((node, f) => node.connect(new BiquadFilterNode(ctx, f)), source).connect(ctx.destination);
      source.start();
      const done = await ctx.startRendering();
      return (await loudness([0, 1].map((c) => done.getChannelData(c)), rate)).whole;
    };
    const steep = (type, frequency) => [{ type, frequency, Q: 0.54 }, { type, frequency, Q: 1.31 }];
    const heard = await loudness(out, rate), moments = [];
    for (let i = 0; i + 0.4 * rate <= length; i += 0.4 * rate) moments.push((await loudness(out.map((x) => x.subarray(i, i + 0.4 * rate)), rate)).whole);
    moments.sort((a, b) => a - b);
    const text = (x) => { const i = Int16Array.from(x, (v) => Math.max(-1, Math.min(1, v)) * 32767), bytes = new Uint8Array(i.buffer); let t = ''; for (let k = 0; k < bytes.length; k += 32768) t += String.fromCharCode(...bytes.subarray(k, k + 32768)); return btoa(t); };
    // How alike any two bars are, at 4 kHz: 1 is the same.
    const slow = 8, part = Math.floor((bar * rate) / slow), of = all.map((_, i) => { const from = Math.round(i * bar * rate), x = Float32Array.from({ length: part }, (_, k) => { let sum = 0; for (let j = 0; j < slow; j++) sum += out[0][from + k * slow + j] + out[1][from + k * slow + j]; return sum; }), size = Math.sqrt(x.reduce((a, v) => a + v * v, 0)) || 1; return x.map((v) => v / size); });
    const alike = of.map((x, i) => { let most = 0; for (let j = 0; j < i; j++) { let sum = 0; for (let k = 0; k < part; k++) sum += x[k] * of[j][k]; most = Math.max(most, sum); } return most; });
    const words = all.map((notes) => notes.map((n) => `${n.on} ${n.pitch ?? ''} ${n.at.toFixed(1)}`).sort().join()), same = words.filter((w, i) => all[i].length > 2 && words.indexOf(w) < i).length;
    return { heard, moments: [0.05, 0.95].map((p) => moments[Math.floor(p * (moments.length - 1))]), sharp: await filtered(...steep('highpass', 2000), ...steep('lowpass', 5000)), small: await filtered(...steep('highpass', 200)), notes: all.flat().length / bars, alike, same, took, data: keep ? out.map(text) : null, rate };
  }, [scene, bars, only, keep, seed]);
  const wanted = got.scenes.filter((scene) => !only.length || only.includes(scene));
  for (const scene of wanted) {
    const it = await play(scene, Math.round(160 / got.bar), null, true), channels = it.data.map(decode);
    writeFileSync(join(to, `music-${scene}.wav`), wav(channels, it.rate));
    const thin = Float32Array.from({ length: Math.floor(channels[0].length / 3) }, (_, i) => (channels[0][3 * i] + channels[0][3 * i + 1] + channels[0][3 * i + 2]) / 3); // all six as they are would burst the page
    pictures.push({ label: scene, rate: it.rate / 3, data: Buffer.from(thin.buffer).toString('base64'), level: Math.round(it.heard.whole * 10) / 10 });
    const popped = channels.flatMap((x) => clicks(x, it.rate, 10 ** (it.heard.peak / 20)));
    rows.push([scene, one(it.heard.whole), one(it.heard.whole - got.MUSIC), one(it.moments[0]), one(it.moments[1]), one(it.heard.most), one(it.heard.peak), one(it.heard.whole - it.sharp), one(it.heard.whole - it.small), one(it.notes), popped.length || '']);
    if (Math.abs(it.heard.whole - got.MUSIC) > 4) wrong.push(`${scene} is ${one(it.heard.whole)} LUFS: music stands about ${got.MUSIC} (\`gain\` of the piece)`);
    if (it.heard.whole - it.sharp < 12) wrong.push(`${scene} is sharp: what lies between 2 and 5 kHz is only ${one(it.heard.whole - it.sharp)} dB under the whole`);
    if (it.heard.whole - it.small > 6) wrong.push(`${scene} is lost on a small speaker: ${one(it.heard.whole - it.small)} dB of it are under 200 Hz`);
    if (popped.length) wrong.push(`${scene} clicks at ${popped.slice(0, 4).map((s) => `${one(s)} s`).join(', ')}`);
  }
  const table = (head, rows) => { const wide = head.map((h, i) => Math.max(h.length, ...rows.map((r) => String(r[i]).length))); console.log([head, ...rows].map((r) => r.map((c, i) => (i ? String(c).padStart(wide[i]) : String(c).padEnd(wide[i]))).join('  ').trimEnd()).join('\n')); };
  table(['scene', 'LUFS', 'off', 'softest', 'loudest', 'one moment', 'peak', '2-5 kHz', 'laptop', 'notes a bar', 'clicks'], rows);
  console.log(`off: beside ${got.MUSIC} LUFS. softest, loudest: 5 of 100 moments of 0.4 s are under and over it. 2-5 kHz, laptop: so far under the whole is what may pierce, so much a small speaker takes off, dB.\n`);
  const parts = [];
  for (const on of got.instruments) {
    const row = [on];
    for (const scene of wanted) { const { heard } = await play(scene, 48, [on], false); row.push(one(heard.whole), one(heard.most)); }
    parts.push(row);
  }
  table(['alone: whole, loudest 0.4 s', ...wanted.flatMap((scene) => [scene, ''])], parts);
  const long = await play(wanted, Math.round(600 / got.bar), null, false), dense = await play(wanted.at(-1), Math.round(600 / got.bar), null, false, 2);
  const single = got.scenes[1] && (await play(got.scenes[1], Math.round(600 / got.bar), null, false, 3));
  for (const [what, it] of [['all scenes in turn', long], [wanted.at(-1), dense], ...(single ? [[got.scenes[1], single]] : [])]) {
    console.log(`\nTen minutes, ${what}: ${it.alike.length} bars; written the same as one before: ${it.same}; heard as good as the same (over 0.95): ${it.alike.filter((a) => a > 0.95).length}, much alike (over 0.8): ${it.alike.filter((a) => a > 0.8).length}. Mixed in ${Math.round(it.took)} ms, ${(it.took / 6000).toFixed(2)} % of the time it lasts.`);
  }
  console.log(`\nTones: ${got.n}, ${one(got.seconds)} s of them, ${one(got.bytes / 1e6)} MB; drawn in ${Math.round(got.took)} ms, of the page's own thread at one go ${Math.round(got.held)} ms.`);
  console.log(wrong.length ? `\nWrong:\n${wrong.map((w) => `  ${w}`).join('\n')}` : '\nNothing wrong that can be measured.');
  writeFileSync(join(to, 'music.png'), Buffer.from(await drawn(pictures, 1, 1500, 300), 'base64'));
  console.log(`\nwavs, and music.png: ${to}`);
}

const { voices, frame, rooms, missing, ladder } = await page.evaluate(() => {
  const { own, common, FRAME, EVEN, GOES_WITH, LADDER, TELLS, levelOf, askedOf, askedOfRoom } = globalThis.sound;
  const told = ([name, v]) => ({ name, ms: v.ms, variants: v.variants ?? 1, level: v.level, height: levelOf(v.level) });
  return {
    ladder: { even: EVEN, tells: TELLS, asks: Object.fromEntries(Object.keys(LADDER).map((rung) => [rung, askedOf(rung)])), heights: LADDER, goesWith: [...GOES_WITH], room: Object.fromEntries(Object.entries(own.rooms).map(([name, r]) => [name, askedOfRoom(r.level)])) },
    frame: Object.entries(common.voices).filter(([name]) => !(name in own.voices)).map(told),
    voices: Object.entries(own.voices).map(told),
    rooms: Object.entries(own.rooms).map(([name, r]) => ({ name, seconds: r.seconds })),
    missing: FRAME.filter((name) => !(name in own.voices)),
  };
});
const wanted = ({ name }) => !only.length || only.includes(name);
await draw('voice', voices[0].name, 0); // the first one drawn pays for the browser's own setting up
const rows = [], wrong = [], pictures = [];
const say = (name, words) => wrong.push(`${name}: ${words}`);
const one = (n) => (Number.isFinite(n) ? n.toFixed(1) : '-');
let spent = 0, longest = 0;

function common(label, got) {
  spent += got.took;
  longest = Math.max(longest, got.set);
  if (got.set > 40) say(label, `takes ${Math.round(got.set)} ms to set up on the page's own thread, and a page that moves stutters over 50: a shorter hall (it costs most), fewer strokes`);
  const channels = got.data.map((d) => {
    const bytes = Buffer.from(d, 'base64');
    return new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length));
  });
  writeFileSync(join(to, `${label.replace(/[^\w.-]/g, '_')}.wav`), wav(channels, got.rate));
  pictures.push({ label, rate: got.rate, data: got.data[0], level: got.level });
  return channels;
}

const unsaid = [];
for (const { name, ms: long, variants, level, height } of voices.filter(wanted)) {
  const tells = ladder.tells[name];
  if (typeof level === 'number') unsaid.push(name);
  if (tells && Math.abs(height - ladder.heights[tells]) > 1) say(name, `stands at ${typeof level === 'number' ? level : `'${level}'`}: what it tells is '${tells}', ${ladder.heights[tells]}`);
  for (let take = 0; take < variants; take++) {
    const label = variants > 1 ? `${name}.${take + 1}` : name;
    const got = await draw('voice', name, take);
    if (got.broken) { say(label, `could not be drawn: ${got.broken}`); continue; }
    if (got.silent) { say(label, 'is silent'); continue; }
    const [x] = common(label, got);
    const peak = 10 ** (got.heard.peak / 20);
    const first = Math.max(0, x.findIndex((v) => Math.abs(v) > peak * 0.03));
    let last = x.length - 1;
    while (last > 0 && Math.abs(x[last]) < peak * 0.003) last--;
    const env = steps([x], got.rate, 0.005);
    const top = env.indexOf(Math.max(...env)) * 5;
    const lost = got.heard.most - got.left.most;
    const popped = clicks(x, got.rate, peak);
    rows.push([label, long, ms(first, got.rate), top, one(got.heard.peak), one(got.heard.most), got.level, one(Math.max(0, lost)), popped.length || '', `${one(got.set)}/${Math.round(got.took)}`]);
    const swells = top - ms(first, got.rate) > 25; // it comes up slowly, and is meant to
    if (ms(first, got.rate) > (swells ? 60 : 12)) say(label, `starts ${ms(first, got.rate)} ms late`);
    if (lost > 9) say(label, `a laptop does not play this: ${one(lost)} dB of it are under 200 Hz`);
    if (popped.length) say(label, `clicks at ${popped.slice(0, 4).map((s) => `${Math.round(s * 1000)} ms`).join(', ')}`);
    const tail = Math.max(...env.slice(-5, -1));
    if (tail > Math.max(...env) - 27) say(label, `is cut off: ${one(Math.max(...env) - tail)} dB under its loudest when its ${long} ms are over; a longer \`ms\`, or a shorter ring`);
    if (long - ms(last, got.rate) > Math.max(120, long * 0.4)) say(label, `is over after ${ms(last, got.rate)} of its ${long} ms: a shorter \`ms\` is cheaper`);
    if (got.asked - got.heard.most > (height > -11 ? 2 : 6)) say(label, `is ${one(got.asked - got.heard.most)} dB softer than its level asks: too short, or one sharp point holds it down. More body (60 to 160 Hz for what is heavy, 200 to 400 for what is light), or a tail`);
  }
}
/** In place, `re.length` a power of two. */
function fft(re, im) {
  const N = re.length;
  for (let i = 1, j = 0; i < N; i++) {
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) [re[i], re[j], im[i], im[j]] = [re[j], re[i], im[j], im[i]];
  }
  for (let size = 2; size <= N; size *= 2) {
    for (let k = 0; k < size / 2; k++) {
      const c = Math.cos((-2 * Math.PI * k) / size), d = Math.sin((-2 * Math.PI * k) / size);
      for (let i = k; i < N; i += size) {
        const b = i + size / 2, x = re[b] * c - im[b] * d, y = re[b] * d + im[b] * c;
        [re[b], im[b], re[i], im[i]] = [re[i] - x, im[i] - y, re[i] + x, im[i] + y];
      }
    }
  }
}
/** How loud a sound is in each half octave from 100 Hz up, 50 times a second. */
const BANDS = Array.from({ length: 14 }, (_, i) => 100 * 2 ** (i / 2));
function bandsOf(x, rate) {
  const N = 1024, hop = Math.round(rate / 50);
  return Array.from({ length: Math.ceil(x.length / hop) }, (_, w) => {
    const re = Float64Array.from({ length: N }, (_, i) => (x[w * hop + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N))), im = new Float64Array(N), sum = new Float64Array(BANDS.length);
    fft(re, im);
    for (let k = 1; k < N / 2; k++) {
      const band = Math.round(2 * Math.log2((k * rate) / N / 100));
      if (band >= 0 && band < sum.length) sum[band] += re[k] ** 2 + im[k] ** 2;
    }
    return sum;
  });
}
/** So long an ear is still full of what was loud, ms; and what is so much softer then is not taken in, dB. */
const FULL_MS = 250, DEAF = 12;
/** A match as it was heard: each voice with the loudness it was played at, whether anything of it stood out of what sounded in the same moment, and how far it lay under the loudest that was heard with it or just before it. */
async function asPlayed(sounds) {
  const all = [...voices, ...frame], drawn = new Map();
  for (const name of new Set(sounds.map((s) => s.name))) {
    const voice = all.find((v) => v.name === name);
    if (!voice) continue; // a room
    const got = await draw('voice', name, 0);
    if (!got.data) continue;
    const bytes = Buffer.from(got.data[0], 'base64');
    drawn.set(name, { ...voice, loud: got.heard.most, bands: bandsOf(new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length)), got.rate) });
  }
  for (const name of new Set(sounds.map((s) => s.name).filter((name) => name.startsWith('music ')))) {
    const [, on, pitch] = name.split(' '), got = await page.evaluate(async ([on, pitch]) => {
      const { own, band, loudness } = globalThis.sound, music = own.music && (await own.music()).default;
      const tone = music?.instruments[on] && await band.drawTone(on, music.instruments[on], pitch === undefined ? undefined : Number(pitch), 0);
      return tone && { rate: tone.sampleRate, loud: (await loudness([tone.getChannelData(0)], tone.sampleRate)).most, data: Array.from(tone.getChannelData(0), (v) => Math.round(v * 1e5) / 1e5) };
    }, [on, pitch]);
    if (got) drawn.set(name, { name, music: true, loud: got.loud, bands: bandsOf(Float32Array.from(got.data), got.rate) });
  }
  const total = (bands) => bands.reduce((a, b) => a + b, 0);
  const cues = sounds.filter((s) => drawn.has(s.name)).map((s) => {
    const { bands, loud } = drawn.get(s.name), gain = s.gain / ladder.even / (s.pan ? Math.SQRT2 : 1); // from one side it is played 3 dB higher, for one loudspeaker
    return { ...s, gain, loud: loud + db(gain), bands, from: Math.round(s.ms / 20), music: drawn.get(s.name).music };
  });
  const heard = new Map(), played = cues.filter((cue) => cue.music);
  let lost = 0; // for the music alone: without it they would have stood out
  for (const cue of cues.filter((cue) => !cue.music)) {
    const { name, level, height } = drawn.get(cue.name);
    const it = heard.get(name) ?? heard.set(name, { name, level, height, loud: [], drowned: [], under: [], by: new Map() }).get(name);
    it.loud.push(cue.loud);
    const beside = cues.filter((o) => !o.music && o.name !== name && o.ms <= cue.ms + 60 && o.ms + Math.min(FULL_MS, o.seconds * 1000) >= cue.ms).sort((a, b) => b.loud - a.loud)[0];
    if (beside && beside.loud - cue.loud > DEAF) it.under.push([beside.loud - cue.loud, beside.name]);
    // Its moment: where it is within 10 dB of its loudest. Its bands: within 12 dB of its strongest there.
    const powers = cue.bands.map(total), top = Math.max(...powers), mine = new Float64Array(BANDS.length), others = new Float64Array(BANDS.length), rest = new Float64Array(BANDS.length), who = new Map();
    powers.forEach((power, w) => {
      if (power < top / 10) return;
      for (let b = 0; b < mine.length; b++) mine[b] += cue.bands[w][b] * cue.gain ** 2;
      for (const other of cues) {
        const there = other !== cue && other.bands[cue.from + w - other.from];
        if (!there) continue;
        let much = 0;
        for (let b = 0; b < others.length; b++) { others[b] += there[b] * other.gain ** 2; if (!other.music) rest[b] += there[b] * other.gain ** 2; much += there[b] * other.gain ** 2; }
        const by = other.music ? 'music' : other.name;
        who.set(by, (who.get(by) ?? 0) + much);
      }
    });
    const strongest = Math.max(...mine), over = (them) => Math.max(...[...mine].map((x, b) => (x > strongest / 16 ? 10 * Math.log10(x / (them[b] + 1e-12)) : -Infinity))), clear = over(others);
    if (clear >= 0) continue;
    if (over(rest) >= 0) lost++;
    it.drowned.push(clear);
    const loudest = [...who].sort((a, b) => b[1] - a[1])[0][0];
    it.by.set(loudest, (it.by.get(loudest) ?? 0) + 1);
  }
  const minutes = Math.max(...sounds.map((s) => s.ms), 1) / 60000, middle = (list) => [...list].sort((a, b) => a - b)[list.length >> 1];
  const rows = [...heard.values()].sort((a, b) => middle(b.loud) - middle(a.loud)).map((it) => {
    const { name, level, height, loud, drowned, under, by } = it, asks = ladder.asks[ladder.tells[name] ?? level], off = middle(loud) - asks;
    if (asks !== undefined && Math.abs(off) > 3) say(name, `was played ${one(Math.abs(off))} dB ${off > 0 ? 'over' : 'under'} its rung '${ladder.tells[name] ?? level}'`);
    const matters = !ladder.goesWith.includes(level) && height > -16;
    if (matters && drowned.length * 3 > loud.length) say(name, `is drowned ${drowned.length} times of ${loud.length}, by ${[...by].sort((a, b) => b[1] - a[1]).map(([who]) => who).slice(0, 3).join(', ')}`);
    if (matters && under.length * 3 > loud.length) say(name, `lies more than ${DEAF} dB under what is heard with it ${under.length} times of ${loud.length} (${[...new Set(under.map(([, who]) => who))].slice(0, 3).join(', ')})`);
    return [name, level, asks === undefined ? '' : one(asks), one(middle(loud)), one(Math.min(...loud)), one(Math.max(...loud)), loud.length, one(loud.length / minutes), drowned.length || '', drowned.length ? `${one(Math.min(...drowned))} dB, ${[...by.keys()].slice(0, 3).join(' ')}` : '', under.length || '', under.length ? `${one(Math.max(...under.map(([much]) => much)))} dB, ${[...new Set(under.map(([, who]) => who))].slice(0, 3).join(' ')}` : ''];
  });
  for (const [room, loud] of Object.entries(ladder.room)) if (sounds.some((s) => s.name === room)) rows.push([room, 'a place', '', one(loud)]);
  if (played.length) {
    const told = cues.length - played.length;
    console.log(`\nIts music: ${played.length} notes, the middle one ${one(middle(played.map((cue) => cue.loud)))} LUFS, the loudest ${one(Math.max(...played.map((cue) => cue.loud)))}. ${lost} of ${told} sounds would have stood out without it and did not with it.`);
    if (lost * 50 > told) say('music', `covers ${lost} of ${told} sounds`);
  }
  const head = ['as it was played', 'rung', 'asked', 'LUFS', 'least', 'most', 'times', 'a minute', 'drowned', '', 'far under', ''], wide = head.map((h, i) => Math.max(h.length, ...rows.map((r) => String(r[i] ?? '').length)));
  console.log(`\n${[head, ...rows].map((r) => r.map((cell, i) => ((i > 1 && i < 9) || i === 10 ? String(cell).padStart(wide[i]) : String(cell).padEnd(wide[i]))).join('  ').trimEnd()).join('\n')}`);
}
/** The tone that stands in a place longest: its pitch, and in which part of the round it is there (it rises 11 dB out of what lies round it). A place breathes, it does not hum. */
function hum(mono, rate) {
  const N = 8192, turns = Math.floor(mono.length / N), top = Math.round((4500 * N) / rate), there = new Float64Array(top);
  for (let w = 0; w < turns; w++) {
    const re = Float64Array.from({ length: N }, (_, i) => mono[w * N + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N))), im = new Float64Array(N);
    fft(re, im);
    const power = re.slice(0, top + 25).map((x, k) => x * x + im[k] * im[k]);
    for (let k = 8; k < top; k++) {
      const round = [...power.slice(Math.max(3, k - 22), k - 2), ...power.slice(k + 3, k + 23)].sort((a, b) => a - b);
      if (Math.max(power[k - 1], power[k], power[k + 1]) > 14 * round[round.length >> 1]) there[k] += 1 / turns;
    }
  }
  const most = there.reduce((best, x, k) => (x > there[best] ? k : best), 0);
  return { pitch: Math.round((most * rate) / N), part: there[most] };
}
/** After how many seconds what happens in a place happens again, 0 to 1 how much alike: its strokes against themselves, later. */
function again(mono, rate) {
  const step = Math.round(rate / 50), loud = [];
  for (let i = 0; i + step <= mono.length; i += step) loud.push(10 * Math.log10(mono.subarray(i, i + step).reduce((sum, x) => sum + x * x, 0) / step + 1e-12));
  const rises = loud.map((x, i) => Math.min(12, Math.max(0, x - loud.at(i - 1) - 1.5))), mean = rises.reduce((a, b) => a + b, 0) / rises.length;
  const off = rises.map((x) => x - mean), all = off.reduce((sum, x) => sum + x * x, 0) || 1;
  let best = { after: 0, alike: 0 };
  for (let lag = 20; lag < off.length / 2; lag++) {
    const alike = off.reduce((sum, x, i) => sum + x * off[(i + lag) % off.length], 0) / all;
    if (alike > best.alike) best = { after: lag / 50, alike };
  }
  return best;
}
for (const { name, seconds } of rooms.filter(wanted)) {
  const got = await draw('room', name, 0);
  if (got.broken) { say(name, `could not be drawn: ${got.broken}`); continue; }
  if (got.silent) { say(name, 'is silent'); continue; }
  const channels = common(name, got);
  const peak = 10 ** (got.heard.peak / 20);
  const lost = got.heard.whole - got.left.whole;
  const env = steps(channels, got.rate, 0.4);
  const sorted = [...env].sort((a, b) => a - b);
  const [low, high] = [sorted[Math.floor(sorted.length * 0.05)], sorted[Math.floor(sorted.length * 0.95)]];
  const popped = channels.flatMap((x) => clicks(x, got.rate, peak));
  // The seam: the round's end followed by its beginning, looked at as any other place in it.
  const half = Math.round(got.rate * 0.25);
  const turned = channels.map((x) => Float32Array.from({ length: half * 2 }, (_, i) => x[(x.length - half + i) % x.length]));
  const seamClick = turned.some((x) => clicks(x, got.rate, peak).some((s) => Math.abs(s - 0.25) < 0.004));
  const moves = env.map((v, i) => Math.abs(v - env[(i + 1) % env.length]));
  const seam = moves[moves.length - 1], usual = [...moves].sort((a, b) => a - b)[Math.floor(moves.length * 0.9)];
  rows.push([name, seconds * 1000, '', '', one(got.heard.peak), one(got.heard.whole), got.level, one(Math.max(0, lost)), popped.length || '', `${one(got.set)}/${Math.round(got.took)}`, `seam ${one(seam)} dB, sways ${one(high - low)} dB`]);
  if (seamClick) say(name, 'clicks where the round begins again');
  if (seam > Math.max(3, usual * 1.6)) say(name, `one hears where the round begins again: ${one(seam)} dB from one side of the seam to the other, ${one(usual)} elsewhere`);
  if (popped.length) say(name, `clicks at ${popped.slice(0, 4).map((s) => `${one(s)} s`).join(', ')}`);
  if (lost > 9) say(name, `a laptop does not play this: ${one(lost)} dB of it are under 200 Hz`);
  if (high - low > 12) say(name, `its loud moments are ${one(high - low)} dB over its quiet ones: it asks for attention`);
  if (got.heard.most - got.heard.whole > 9) say(name, `one moment in it is ${one(got.heard.most - got.heard.whole)} dB louder than the whole`);
  if (got.level > -16) say(name, `at level ${got.level} it is no longer a place but a sound; -18 to -24`);
  if (got.level < -27) say(name, `at level ${got.level} nobody hears it; -18 to -24`);
  const under = ladder.asks.press - got.heard.whole;
  if (under < 9.5) say(name, `is ${one(under)} dB under what the hand does; a place lies 10 dB and more under it`);
  const mono = channels[0].map((x, i) => (x + channels.at(-1)[i]) / 2), tone = hum(mono, got.rate), beat = again(mono, got.rate);
  if (tone.part > 0.5) say(name, `hums: ${tone.pitch} Hz stands in ${Math.round(tone.part * 100)} % of it`);
  if (beat.alike > 0.45) say(name, `the same comes again every ${one(beat.after)} s`);
  if (seconds < 16) say(name, `comes round every ${seconds} s: one learns it by heart`);
}

if (unsaid.length && !only.length) say(`${unsaid.length} of ${voices.length} voices`, `name no rung, so nobody knows what they tell (audio/ladder.ts): ${unsaid.join(', ')}`);

const head = ['', 'ms', 'late', 'top at', 'peak', 'loud', 'level', 'laptop', 'clicks', 'set/drawn'];
const wide = head.map((h, i) => Math.max(h.length, ...rows.map((r) => String(r[i]).length)));
const line = (r) => r.map((cell, i) => (i ? String(cell).padStart(wide[i] ?? 0) : String(cell).padEnd(wide[0]))).join('  ');
console.log([head, ...rows].map(line).join('\n'));
console.log(`\nlate, top at: ms until it is heard and until it is loudest (that is what falls on a contact). peak dBFS, loud LUFS. laptop: what a small speaker takes off, dB.\nset/drawn: ms on the page's own thread at one go / altogether; all of it ${Math.round(spent)} ms, the longest at one go ${Math.round(longest)}.`);
if (film) await asPlayed(JSON.parse(readFileSync(film, 'utf8')).sounds);
console.log(wrong.length ? `\nWrong:\n${wrong.map((w) => `  ${w}`).join('\n')}` : '\nNothing wrong that can be measured.');
if (game !== 'common' && !only.length && missing.length) console.log(`\nNot its own, heard as the frame's: ${missing.join(', ')}.`);

/** One picture of them all: waveform above, spectrum below. */
function drawn(pictures, across, W, H) { return page.evaluate(({ pictures, game, across, W, H, asMusic }) => {
  const gap = 8;
  const canvas = document.createElement('canvas');
  canvas.width = across * (W + gap) + gap;
  canvas.height = Math.ceil(pictures.length / across) * (H + gap) + gap;
  const g = canvas.getContext('2d');
  g.fillStyle = '#14141a';
  g.fillRect(0, 0, canvas.width, canvas.height);
  const N = 1024, window = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
  const cos = Float32Array.from({ length: N }, (_, i) => Math.cos((2 * Math.PI * i) / N)), sin = Float32Array.from({ length: N }, (_, i) => -Math.sin((2 * Math.PI * i) / N));
  const fft = (re, im) => {
    for (let i = 1, j = 0; i < N; i++) {
      let bit = N >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let size = 2; size <= N; size *= 2) for (let i = 0; i < N; i += size) for (let k = 0; k < size / 2; k++) {
      const [c, s, a, b] = [cos[(k * N) / size], sin[(k * N) / size], i + k, i + k + size / 2];
      const [x, y] = [re[b] * c - im[b] * s, re[b] * s + im[b] * c];
      re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
    }
  };
  pictures.forEach(({ label, rate, data, level }, n) => {
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    const x = new Float32Array(bytes.buffer);
    const [left, up] = [gap + (n % across) * (W + gap), gap + Math.floor(n / across) * (H + gap)];
    let most = 0;
    for (const v of x) most = Math.max(most, Math.abs(v));
    g.fillStyle = '#20202a';
    g.fillRect(left, up, W, H);
    g.fillStyle = '#e8c27a';
    for (let c = 0; c < W; c++) {
      let high = 0;
      for (let i = Math.floor((c * x.length) / W); i < ((c + 1) * x.length) / W; i++) high = Math.max(high, Math.abs(x[i]));
      const h = Math.max(1, (high / most) * 44);
      g.fillRect(left + c, up + 40 - h / 2 + 4, 1, h);
    }
    const tall = H - 74, floor = up + H - 4, image = g.createImageData(W, tall);
    for (let c = 0; c < W; c++) {
      const re = new Float32Array(N), im = new Float32Array(N), from = Math.floor((c * x.length) / W) - N / 2;
      for (let i = 0; i < N; i++) re[i] = (x[from + i] ?? 0) * window[i];
      fft(re, im);
      for (let y = 0; y < tall; y++) {
        const freq = 40 * (16000 / 40) ** (1 - y / tall), bin = Math.min(N / 2 - 1, Math.max(1, Math.round((freq * N) / rate)));
        const lit = Math.max(0, 1 + (20 * Math.log10(Math.hypot(re[bin], im[bin]) / most / N + 1e-9) + 20) / 70);
        image.data.set([Math.min(255, 380 * lit), 255 * lit ** 1.6, 60 + 120 * lit * (1 - lit), 255], (y * W + c) * 4);
      }
    }
    g.putImageData(image, left, floor - tall);
    g.fillStyle = '#ffffff55';
    for (const f of [200, 1000, 5000]) g.fillRect(left, floor - Math.round((tall * Math.log(f / 40)) / Math.log(400)), 6, 1);
    g.fillStyle = '#fff';
    g.font = '13px sans-serif';
    g.fillText(`${label}   ${x.length / rate >= 5 ? `${Math.round(x.length / rate)} s` : `${Math.round((1000 * x.length) / rate)} ms`}   ${level}${asMusic ? ' LUFS' : ' dB'}`, left + 5, up + 15);
  });
  g.fillStyle = '#fff8';
  g.fillText(game, 10, canvas.height - 2);
  return canvas.toDataURL('image/png').split(',')[1];
}, { pictures, game, across, W, H, asMusic }); }
writeFileSync(join(to, 'all.png'), Buffer.from(await drawn(pictures, 5, 300, 170), 'base64'));
console.log(`\nwavs, and all.png with every waveform and spectrum: ${to}`);
await browser.close();
