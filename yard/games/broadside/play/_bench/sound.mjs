#!/usr/bin/env node
// What nobody can hear at a desk, measured: every sound of hers played on a loudspeaker that is only a row of numbers, its levels in a table, and whether they lie in the order they should, on a good loudspeaker and on a phone.
//   node _bench/sound.mjs                            the table; it ends with an error when something is louder than what should be above it, or clips, or is lost on a phone
//   node _bench/sound.mjs --only 'one gun,the ram'    only these, and no word on the order
//   node _bench/sound.mjs --wav <folder>             and each of them as a file to hear
//   node _bench/sound.mjs --turn <state.json> <out.wav>   one End turn from that state on the built page (grid/shadow/index.html): what the page asks for, second by second, as one file. Where the clock of the page is stepped by hand, however slow the machine is
//   node _bench/sound.mjs --says <words.json> <out.wav>   what was written down elsewhere, [[second, name, ...what]] ([second, 'MARK', what] begins a part), as one file, and how loud it is as a whole and part by part. _bench/run.mjs writes down a run
// loud: the loudest 0.4 seconds in LUFS, as ears weigh it. small: the same with nothing under 200 Hz, which is a phone. lasts: until it is 35 dB under that. low, mid, high: what of it lies under 200, up to 1000, and above.
import { createRequire } from 'node:module'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { browserPath } from './hand.mjs'
const here = dirname(fileURLToPath(import.meta.url)), her = join(here, '../grid/her'), HZ = 48000, args = process.argv.slice(2), arg = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1] }

/** Each: how many seconds, and what is said to her voice and when. `less`: it has to be softer than the next one of these, in this order */
const ORDER = ['the bed', 'End turn', 'a torpedo leaves', 'one gun', 'a full side', 'a torpedo goes in', 'the ram', 'his end']
const SOUNDS = {
  'the bed, going': [6, [0.1, 'is', 1, 0, 0]], 'the bed': [7, [0, 'is', 0, 0, 0]], 'the bed in the dense ring': [14, [0, 'world', 1]], 'the bed at the inner edge': [14, [0, 'world', 2]], 'a quarter gone': [6, [0, 'world', 0], [0, 'is', 0, 0, 0.3]], 'half gone': [6, [0, 'is', 0, 0, 0.55]], 'three quarters gone': [7, [0, 'is', 0, 0, 0.8]], 'the bed stops': [8, [0, 'is', 0, 0, 1]],
  'one of them goes': [1, [0, 'far', 0, 'goes']], 'one turns': [0.6, [0, 'far', 0, 'turns']], 'one shoots': [0.6, [0, 'far', 0, 'shot']], 'one is hit': [0.6, [0, 'far', 0, 'hit']], 'one breaks': [1.6, [0, 'far', 0, 'breaks']], 'a flight sweeps': [1, [0, 'far', 0, 'sweeps']], 'a flight runs dry': [3, [0, 'far', 0, 'dries']], 'his torpedo runs': [1.2, [0, 'runs', 0.2, 0.5, true]], 'his is stopped': [2, [0, 'stops', 0.2, true]], 'hers is stopped': [2, [0, 'stops', 0.2, false]], 'hers is thrown off': [1.5, [0, 'far', 0, 'blunt']], 'hers is in him': [2.5, [0, 'far', 0, 'blown']],
  'his gun': [0.8, [0, 'far', 0, 'gun']], 'his armor holds': [0.8, [0, 'far', 0, 'stopped']], 'his bay holds': [1, [0, 'far', 0, 'held']], 'he is hit': [1.5, [0, 'far', 0, 'in']], 'his bay is lost': [1.5, [0, 'far', 0, 'lost']],
  'a press': [0.8, [0, 'pressed']], 'a card taken up': [0.8, [0, 'lifted']], 'a card drawn': [0.8, [0, 'drawn', 1]], 'five cards drawn': [1.5, [0, 'drawn', 5]], 'a card spent': [0.8, [0, 'spent']], 'an order laid': [1.5, [0, 'laid']], 'taken back': [1.5, [0, 'taken']], 'refused': [1, [0, 'dead']], 'End turn': [2.5, [0, 'turn']],
  'a gun loaded': [2.5, [0, 'lies', 'gun', 0.4]], 'an empty gun loaded': [1.5, [0, 'lies', 'again', 0.4]], 'a torpedo laid in': [1.8, [0, 'lies', 'torpedo', 0.4]], 'a small ship laid in': [1.8, [0, 'lies', 'corvette', 0.4]], 'a bay shuts': [3, [0, 'lid', 1, 0.4]], 'a bay opens': [2.5, [0, 'lid', 0, 0.4]], 'a flight leaves': [2, [0, 'leaves', 'flight', 0.4]], 'a ship leaves': [2.5, [0, 'leaves', 'ship', 0.4]], 'four leave at once': [2.5, [0, 'leaves', 'flight', 0.4], [0.12, 'leaves', 'flight', 0], [0.24, 'leaves', 'ship', -0.4], [0.36, 'leaves', 'flight', 0]], 'three marks mended': [1.6, [0, 'mends', 3]], 'a torpedo leaves': [3, [0, 'leaves', 'torpedo', 0.4]], 'one comes home': [2, [0, 'home', 0.4]],
  'her guns are run out': [1.2, [0, 'aims', [0.4, 0, -0.4], 0.65]],
  'one gun': [3.5, [0, 'gun', 0.3, 0, 1, false], [0.06, 'gun', 0.3, 0, 1, true]], 'two guns': [3.5, [0, 'gun', 0.3, 0, 2, false], [0.06, 'gun', 0.3, 0, 2, true], [0.5, 'gun', 0, 1, 2, false], [0.56, 'gun', 0, 1, 2, true]],
  'a full side': [5, [0, 'gun', 0.4, 0, 3, false], [0.06, 'gun', 0.4, 0, 3, true], [0.6, 'gun', 0, 1, 3, false], [0.66, 'gun', 0, 1, 3, true], [0.72, 'gun', 0, 1, 3, true], [1, 'gun', -0.4, 2, 3, false], [1.06, 'gun', -0.4, 2, 3, true]],
  'shots, stopped': [1.5, [0, 'knock', 0.4, 'shots']], 'shots go in': [2.5, [0, 'out', 0.4, 1, 0.1, 0.21, 'shots']], 'a gun, stopped': [1.5, [0, 'knock', 0.4, 'gun']], 'a plate tears off': [1.6, [0, 'strip', 3, false]], 'her last plate': [2.5, [0, 'strip', 0, false]], 'a plate of his': [1.6, [0, 'strip', 3, true]], 'stopped, and a plate goes': [2, [0, 'knock', 0, 'gun'], [0, 'strip', 2, false]], 'a gun goes in': [3, [0, 'out', 0.4, 2, 0.1, 0.21, 'gun']], 'a torpedo, stopped': [2, [0, 'knock', 0.4, 'torpedo']], 'a torpedo goes in': [4.5, [0, 'out', 0.4, 3, 0.1, 0.21, 'torpedo']], 'a small one goes in': [3.5, [0, 'out', 0.4, 1, 0.1, 0.21, 'torpedo small']], 'a slow one goes in': [5, [0, 'out', 0.4, 5, 0.1, 0.21, 'torpedo slow']], 'into a bay': [4.5, [0, 'out', 0.4, 2, 0.1, 0.21, 'torpedo into'], [0, 'held', 0.4, null, true]], 'a bay takes it': [3.5, [0, 'held', 0.4, 'torpedo into', true]], 'a bay is lost': [3, [0, 'held', 0.4, 'gun', true]], 'she has little left': [5, [0, 'out', 0.4, 2, 0.1, 0.21, 'gun', true]],
  'she swings into ice': [3, [0, 'out', 0.4, 2, 0.1, 0.21, 'ice']], 'ice at her bow': [2.5, [0, 'ice', 0.4], [0.2, 'ice', 0.4], [0.45, 'ice', 0.4]], 'a flight crushed': [2.5, [0, 'crush', 0.3, 0.2]], 'a ship crushed': [3.5, [0, 'crush', 0.3, 0.9]], 'boarded': [3, [0, 'board', 0.4]],
  'a swing is ordered': [9, [0, 'loads', 2]], 'it comes next': [7, [0, 'loads', 1]], 'taken back again': [2.5, [0, 'loads', 0]], 'she swings': [7.5, [0, 'loads', 1], [1.5, 'groan', 3.4, -0.2, 0.3]],
  'to the next stop': [2.2, [0, 'sails', 1.5, 'on']], 'into a fight': [3, [0, 'sails', 2, 'into']], 'into the run': [3, [0, 'sails', 1.7, 'first']], 'at a foundry': [1.8, [0, 'lands', 'yard']], 'at a wreck': [2, [0, 'lands', 'wreck']], 'at a cover': [2, [0, 'lands', 'quiet']], 'at a signal': [1.5, [0, 'lands', 'signal']], 'steel is paid': [1.2, [0, 'steel', 0.6]],
  'the ram': [5, [0, 'ram', true], [0, 'out', 0.5, 1, 0.1, 0.21, 'ram']], 'he rams her': [5.5, [0, 'ram', false], [0, 'out', 0.3, 5, 0.1, 0.21, 'ram']], 'his end': [6, [0, 'won', 0.4, 0.1, 1.35]], 'her end': [6, [0, 'lost', 0.4, 0.1, 1.35]],
  'he comes for her': [6, [0, 'comes', 'Full Side', 0.4]],
  'she holds together': [6, [0, 'holds']], 'his end, and she holds': [10, [0, 'holds'], [0, 'won', 0.4, 0.1, 1.35]],
  'a turn cut short': [3, [0, 'won', 0.4, 0.1, 1.35], [2, 'cut']],
}

// ---------------------------------------------------------------- the browser: one, with the two files of her voice in it
const { chromium } = createRequire(join(here, '../../../../packages/shell/package.json'))('@playwright/test'), browser = await chromium.launch({ executablePath: browserPath(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
/** says: [[second, name, ...what]], in order. Gives the whole of it as 16-bit pairs, `from` to `to` in seconds */
const SETUP = async ({ says, sec, HZ, set }) => {
  let s = 20261223; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  const { build, loud, tell, voice } = await import('http://her/voice.js'), ctx = new OfflineAudioContext(2, Math.ceil(sec * HZ), HZ); let t0 = performance.now(); build(ctx, { at: 0, work: (jobs) => { while (jobs.length) jobs.shift()() } }); const made = performance.now() - t0; t0 = performance.now(); if (set) loud(...set)
  for (const [t, name, ...what] of says) { tell(t); voice[name](...what) } const said = performance.now() - t0; t0 = performance.now(); window.heard = await ctx.startRendering(); return { made, said, drawn: performance.now() - t0, words: Object.keys(voice) }
}
/** A long one is played in pieces, which is many times quicker. What stands where one ends (which act it is, how she lies, what loads) is said again where the next begins */
async function whole(says, sec, piece = 90, before = 4) {
  const stands = ['world', 'plays', 'is', 'loads'], out = []
  for (let a = 0; a < sec; a += piece) { const b = Math.min(sec, a + piece), had = stands.map((w) => says.findLast((q) => q[0] < a && q[1] === w)).filter(Boolean).map((q) => [0, ...q.slice(1)]), h = await hear([...had, ...says.filter((q) => q[0] < b && (q[0] >= a || q[0] >= a - before && !stands.includes(q[1]))).map((q) => [q[0] - a + before, ...q.slice(1)])], b - a + before); out.push(await h.cut(before, b - a + before)); await h.close() }
  const x = new Int16Array(out.reduce((n, q) => n + q.length, 0)); let i = 0; for (const q of out) { x.set(q, i); i += q.length } return x
}
const CUT = ({ from, to, HZ }) => { const [a, b] = [0, 1].map((c) => window.heard.getChannelData(c)), n = Math.round((to - from) * HZ), i0 = Math.round(from * HZ), x = new Int16Array(n * 2); for (let i = 0; i < n; i++) { x[2 * i] = Math.max(-1, Math.min(1, a[i0 + i] ?? 0)) * 32767; x[2 * i + 1] = Math.max(-1, Math.min(1, b[i0 + i] ?? 0)) * 32767 } const u = new Uint8Array(x.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s) }
async function hear(says, sec, set = null) { const page = await browser.newPage(); await page.route('http://her/**', (q) => { const f = new URL(q.request().url()).pathname.slice(1); return f ? q.fulfill({ contentType: 'text/javascript', body: readFileSync(join(her, f)) }) : q.fulfill({ contentType: 'text/html', body: '<!doctype html>' }) }); await page.goto('http://her/'); const took = await page.evaluate(SETUP, { says, sec, HZ, set }); return { took, cut: async (from, to) => { const b = Buffer.from(await page.evaluate(CUT, { from, to, HZ }), 'base64'); return new Int16Array(b.buffer, b.byteOffset, b.length / 2) }, close: () => page.close() } }
const wav = (file, x) => { const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + x.byteLength, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(HZ, 24); h.writeUInt32LE(HZ * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(x.byteLength, 40); writeFileSync(file, Buffer.concat([h, Buffer.from(x.buffer, x.byteOffset, x.byteLength)])) }

// ---------------------------------------------------------------- the numbers
const biquad = (x, [b0, b1, b2, a1, a2]) => { const y = new Float64Array(x.length); let p = 0, q = 0, u = 0, v = 0; for (let i = 0; i < x.length; i++) { const w = b0 * x[i] + b1 * p + b2 * q - a1 * u - a2 * v; q = p; p = x[i]; v = u; u = y[i] = w } return y }
const pass = (f, high) => { const w = 2 * Math.PI * f / HZ, c = Math.cos(w), a = Math.sin(w) * Math.SQRT1_2, n = 1 + a, k = high ? 1 + c : 1 - c; return [k / 2 / n, (high ? -k : k) / n, k / 2 / n, -2 * c / n, (1 - a) / n] }
const EAR = [[1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585], [1, -2, 1, -1.99004745483398, 0.99007225036621]], dB = (v) => 10 * Math.log10(v + 1e-12)
/** the loudest `sec` seconds of both ears together, and when */
const loudest = (ears, sec = 0.4) => { const n = Math.round(sec * HZ); let e = 0, best = 0, at = 0; for (let i = 0; i < ears[0].length; i++) { for (const x of ears) e += x[i] ** 2 - (i >= n ? x[i - n] ** 2 : 0); if (e > best) { best = e; at = i } } return [best / n, at / HZ] }
function levels(x) {
  const two = [0, 1].map((c) => Float64Array.from({ length: x.length / 2 }, (_, i) => x[2 * i + c] / 32768)), ear = (l) => l.map((q) => EAR.reduce(biquad, q)), thin = (l, f, high) => l.map((q) => biquad(biquad(q, pass(f, high)), pass(f, high)))
  const all = ear(two), [e] = loudest(all), peak = Math.max(...two.map((q) => q.reduce((a, v) => Math.max(a, Math.abs(v)), 0))), [now] = loudest(all, 0.05), n = HZ / 20; let end = 0; for (let i = 0; i + n < all[0].length; i += n) { let s = 0; for (const q of all) for (let j = i; j < i + n; j++) s += q[j] ** 2; if (s / n > now * 10 ** -3.5) end = i + n }
  const band = (l) => dB(loudest(l)[0]) - 3; return { loud: dB(e) - 0.7, small: dB(loudest(ear(thin(two, 200, true)))[0]) - 0.7, peak: 2 * dB(peak), lasts: end / HZ, low: band(thin(two, 200, false)), mid: band(thin(thin(two, 200, true), 1000, false)), high: band(thin(two, 1000, true)) }
}
/** How loud a long piece is as a whole, as a player hears it (ITU-R BS.1770: blocks of 0.4 s, and what is far softer than the rest does not count), and its highest peak, between two samples too */
function session(x) {
  const n = x.length / 2, two = [0, 1].map((c) => Float64Array.from({ length: n }, (_, i) => x[2 * i + c] / 32768)), ear = two.map((q) => EAR.reduce(biquad, q)), blocks = [], step = HZ / 10; let peak = 0
  for (let i = 0; i + 4 * step <= n; i += step) { let e = 0; for (const q of ear) for (let j = i; j < i + 4 * step; j++) e += q[j] ** 2; blocks.push(e / (4 * step)) }
  const mean = (l) => l.reduce((a, v) => a + v, 0) / (l.length || 1), lufs = (v) => dB(v) - 0.691, heard = blocks.filter((v) => lufs(v) > -70), over = lufs(mean(heard)) - 10, sinc = [0.25, 0.5, 0.75].map((d) => Array.from({ length: 24 }, (_, k) => { const t = k - 11 - d; return Math.sin(Math.PI * t) / (Math.PI * t) * Math.cos(Math.PI * t / 25) ** 2 }))
  for (const q of two) for (let i = 0; i < n; i++) { const v = Math.abs(q[i]); if (v > peak) peak = v; if (v > 0.6 && i > 12 && i < n - 13) for (const w of sinc) { let y = 0; for (let k = 0; k < 24; k++) y += w[k] * q[i - 11 + k]; if (Math.abs(y) > peak) peak = Math.abs(y) } }
  return { loud: lufs(mean(heard.filter((v) => lufs(v) > over))), peak: 2 * dB(peak) }
}
const row = (name, l) => `${name.padEnd(22)}${['loud', 'small', 'peak', 'low', 'mid', 'high'].map((k) => l[k].toFixed(1).padStart(8)).join('')}${l.lasts.toFixed(2).padStart(8)}`, HEAD = `${''.padEnd(22)}${['loud', 'small', 'peak', 'low', 'mid', 'high', 'lasts'].map((s) => s.padStart(8)).join('')}`

let wrong = []
try {
  if (args.includes('--turn')) {
    const [state, out] = args.slice(args.indexOf('--turn') + 1), page = await browser.newPage({ viewport: { width: 640, height: 360 } }), errors = []; page.on('pageerror', (e) => errors.push(String(e.stack).slice(0, 400)))
    await page.goto(`${pathToFileURL(join(here, '../grid/shadow/index.html')).href}#fight`); await page.waitForFunction(() => window.table?.scene)
    const says = await page.evaluate(async (state) => {
      const t = window.table, sc = t.scene, own = sc.tick, says = []; let clock = 0; sc.tick = () => false; const step = async (s) => { for (let i = 0; i < Math.round(s / 0.05); i++) { clock += 0.05; own(0.05, false); for (let j = 0; j < 12; j++) await null } await new Promise((r) => setTimeout(r, 0)) }
      let deep = 0 // what a word says of its own accord is not written down: it says it again when it is played
      for (const [name, f] of Object.entries(sc.voice)) sc.voice[name] = (...what) => { if (deep) return f(...what); const [a, b, c] = what, q = says.last; if (name === 'is' && q && Math.abs(q[0] - a) < 0.04 && Math.abs(q[1] - b) < 0.04 && q[2] === c) return; if (name === 'is') says.last = what; says.push([clock + sc.voice.later, name, ...what]); deep++; f(...what); deep-- }
      t.begin(state); await step(3); for (let i = 0; i < 200 && t.busy; i++) { await new Promise((r) => setTimeout(r, 50)); await step(0.05) } const from = clock; t.press('end'); let quiet = 0; while (quiet < 60 && clock < from + 60) { await step(0.05); quiet = t.busy ? 0 : quiet + 1; if (clock > from + 20) await new Promise((r) => setTimeout(r, 20)) } says.sort((a, b) => a[0] - b[0]); return says.filter((q) => q[0] <= from && ['is', 'loads'].includes(q[1])).map((q) => [0, ...q.slice(1)]).concat(says.filter((q) => q[0] > from || q[0] === from && !['is', 'loads'].includes(q[1])).map((q) => [q[0] - from + 1.5, ...q.slice(1)]))
    }, JSON.parse(readFileSync(state, 'utf8'))); await page.close()
    const sec = says.at(-1)[0] + 5, h = await hear(says, sec), x = await h.cut(0, sec); wav(out, x); for (const [t, name, ...what] of says) if (name !== 'is') console.log(t.toFixed(2).padStart(6), name, ...what.map((q) => (typeof q === 'number' ? +q.toFixed(2) : q))); console.log(`${HEAD}\n${row('the whole turn', levels(x))}`, errors.join('\n'))
  } else if (args.includes('--says')) {
    const [from, out] = args.slice(args.indexOf('--says') + 1), all = JSON.parse(readFileSync(from, 'utf8')).sort((a, b) => a[0] - b[0]), marks = all.filter((q) => q[1] === 'MARK'), says = all.filter((q) => q[1] !== 'MARK'), sec = Math.max(all.at(-1)[0], says.at(-1)[0] + 5), x = await whole(says, sec); wav(out, x); const l = session(x); console.log(`${sec.toFixed(0)} s: ${l.loud.toFixed(1)} LUFS, peak ${l.peak.toFixed(1)}\n${'from'.padStart(7)}${'long'.padStart(7)}${'LUFS'.padStart(8)}${'loudest'.padStart(9)}${'phone'.padStart(8)}${'peak'.padStart(7)}`)
    for (const [i, [t, , what]] of marks.entries()) { const to = marks[i + 1]?.[0] ?? sec, y = x.subarray(2 * Math.round(t * HZ), 2 * Math.round(to * HZ)); if (y.length < HZ) continue; const s = session(y), l = levels(y); console.log(`${t.toFixed(1).padStart(7)}${(to - t).toFixed(1).padStart(7)}${s.loud.toFixed(1).padStart(8)}${l.loud.toFixed(1).padStart(9)}${l.small.toFixed(1).padStart(8)}${s.peak.toFixed(1).padStart(7)}  ${what}`) }
    if (l.loud < -20 || l.loud > -18) wrong.push(`a session has to lie between -20 and -18 LUFS: ${l.loud.toFixed(1)}`); if (l.peak > -1) wrong.push(`its peak has to stay under -1: ${l.peak.toFixed(1)}`); if (wrong.length) console.log(wrong.join('\n'))
  } else {
    const only = arg('--only')?.split(','), says = [], at = {}; let t = 0; for (const [name, [sec, ...what]] of Object.entries(SOUNDS)) { if (only && !only.includes(name)) continue; at[name] = [t, t + sec]; for (const [s, ...q] of what) says.push([t + s, ...q]); t += sec + 0.05; if (name !== 'a swing is ordered' && name !== 'it comes next' && !name.includes('gone') && !name.startsWith('the bed')) says.push([t - 0.05, 'cut']) }
    const h = await hear(says, t), all = {}, dir = arg('--wav')
    if (!only) { const q = await hear([[0, 'is', 1, 1, 0], [0.5, 'nears', 0.5], [1, 'ram', true], [2, 'cut'], [8, 'is', 0, 0, 0]], 11, [1, 0]), l = levels(await q.cut(7, 11)); await q.close(); if (l.loud > -70) wrong.push(`her engines are switched off and come back after a ram (${l.loud.toFixed(1)})`) } // found 2026-12-23
    // a ship or a page that asks for something her voice does not have would stop in the middle of a turn, and what nobody asks for any more was lost on the way (a merge took a plate's sound out, 2026-12-23)
    const asked = new Set()
    for (const at of ['her', 'board', 'pieces', 'shadow']) for (const f of readdirSync(join(here, '../grid', at)).filter((f) => f.endsWith('.js'))) for (const [, word] of readFileSync(join(here, '../grid', at, f), 'utf8').matchAll(/\bvoice\.([a-z]+)\(/g)) if (asked.add(word) && !h.took.words.includes(word)) wrong.push(`${at}/${f} asks for voice.${word}, and there is none`)
    for (const [, which] of readFileSync(join(here, '../grid/her/ship.js'), 'utf8').matchAll(/\bvoice\[([^\]]*)\]/g)) for (const [, word] of which.matchAll(/'([a-z]+)'/g)) asked.add(word)
    for (const word of h.took.words) if (!asked.has(word)) wrong.push(`nobody asks for voice.${word}`)
     if (dir) mkdirSync(dir, { recursive: true }); console.log(HEAD)
    for (const [name, [from, to]] of Object.entries(at)) { const x = await h.cut(from, to), l = all[name] = levels(x); if (dir) wav(join(dir, `${name.replace(/[^a-z]+/gi, '-').toLowerCase()}.wav`), x); console.log(row(name, l)); if (l.peak > -0.3) wrong.push(`${name} clips: ${l.peak.toFixed(1)}`) }
    if (!only) ORDER.forEach((name, i) => { const next = ORDER[i + 1]; for (const [on, gap] of [['loud', 0.7], ['small', 0.3]] /* a session at -20 leaves less between them than one at -33 did (the lead, 2026-12-23) */) if (next && all[name][on] > all[next][on] - gap) wrong.push(`${name} (${on} ${all[name][on].toFixed(1)}) is not under ${next} (${all[next][on].toFixed(1)})`); if (all[name].small < all[name].loud - 14) wrong.push(`${name} is lost on a phone: ${all[name].small.toFixed(1)} of ${all[name].loud.toFixed(1)}`) })
    if (!only && all['four leave at once'].loud > all['one gun'].loud - 2) wrong.push(`four that leave at once are one loud blow: ${all['four leave at once'].loud.toFixed(1)}`)
    console.log(`\nmade in ${h.took.made.toFixed(0)} ms, all of it said in ${h.took.said.toFixed(0)} ms, ${t.toFixed(0)} s played in ${(h.took.drawn / 1000).toFixed(1)} s\n${wrong.length ? wrong.join('\n') : `in order: ${ORDER.join(' < ')}`}`)
  }
} finally { await browser.close() }
process.exitCode = wrong.length ? 1 : 0
