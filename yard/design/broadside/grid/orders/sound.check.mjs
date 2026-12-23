#!/usr/bin/env node
// Ears for hands that have none: every bell, voice and work of sound.js drawn offline, held to numbers, and painted.
//   node sound.check.mjs [folder for the pictures]      exits 1 when something does not hold
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url)), out = process.argv[2]
let up = here; while (!existsSync(join(up, 'packages/shell/package.json'))) { if (dirname(up) === up) throw new Error('no packages/shell above this folder'); up = dirname(up) }
const { chromium } = createRequire(join(up, 'packages/shell/package.json'))('@playwright/test')
const root = join(homedir(), '.cache/ms-playwright')
const shell = existsSync(root) ? readdirSync(root).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse().flatMap((d) => readdirSync(join(root, d)).map((e) => join(root, d, e, 'chrome-headless-shell'))).find(existsSync) : undefined

/** In the page: draws calls at their moments, and measures what came out. */
function lab() {
  const RATE = 48000, db = (v) => 20 * Math.log10(v + 1e-9), round = (v, n = 1) => Math.round(v * 10 ** n) / 10 ** n
  // calls: [seconds, name, ...arguments]; hush and set take them too.
  const render = async (calls, secs) => {
    const ctx = new OfflineAudioContext(2, Math.ceil(secs * RATE), RATE), snd = window.makeSound({ ctx }), said = []; snd.unlock()
    for (const [t, name, ...args] of calls) { if (t === 0) said.push(snd[name](...args)); else void ctx.suspend(t).then(() => { said.push(snd[name](...args)); return ctx.resume() }) }
    const b = await ctx.startRendering(); return { l: b.getChannelData(0), r: b.getChannelData(1), ms: said }
  }
  const biquad = (x, [b0, b1, b2, a1, a2]) => { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v } return y }
  // BS.1770's ear at 48 kHz.
  const ear = (x) => biquad(biquad(x, [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585]), [1, -2, 1, -1.99004745483398, 0.99007225036621])
  // What a laptop says of it: nothing much under 250 Hz.
  const small = (x) => { const w = Math.tan((Math.PI * 250) / RATE), k = 1 / (1 + Math.SQRT2 * w + w * w), c = [k, -2 * k, k, 2 * (w * w - 1) * k, (1 - Math.SQRT2 * w + w * w) * k]; return biquad(biquad(x, c), c) }
  /** The loudest stretch of `win` seconds, as mean power of both sides. */
  const loudest = (l, r, win, from = 0) => { const w = Math.round(win * RATE), hop = Math.round(w / 8); let best = 0; for (let at = Math.round(from * RATE); at < l.length; at += hop) { let s = 0; for (let i = at; i < Math.min(l.length, at + w); i++) s += l[i] * l[i] + r[i] * r[i]; best = Math.max(best, s / w) } return best }
  const lufs = (l, r) => -0.691 + 10 * Math.log10(loudest(ear(l), ear(r), 0.4) + 1e-12)
  const fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]] } } for (let len = 2; len <= n; len <<= 1) { const a = (-2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const p = i + k, q = p + len / 2, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t } } } }
  const power = (x, at, size) => { const re = new Float64Array(size), im = new Float64Array(size), o = new Float64Array(size / 2); for (let i = 0; i < size; i++) re[i] = (x[at + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size)); fft(re, im); for (let i = 0; i < size / 2; i++) o[i] = (re[i] ** 2 + im[i] ** 2) / ((size * size) / 16); return o }
  const mono = (l, r) => l.map((v, i) => (v + r[i]) / 2)
  function measure({ l, r, ms }) {
    const m = mono(l, r), len = ms[0] / 1000; let peak = 0, sl = 0, sr = 0, all = 0, mid = 0, low = 0, sum = 0
    for (let i = 0; i < l.length; i++) { peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i])); sl += l[i] ** 2; sr += r[i] ** 2 }
    for (let at = 0; at < m.length; at += 4096) power(m, at, 8192).forEach((v, i) => { const f = (i * RATE) / 8192; all += v; sum += v * f; if (f >= 200 && f <= 900) mid += v; if (f < 200) low += v })
    let head = 0; for (let i = 0; i < 0.06 * RATE; i++) head = Math.max(head, Math.abs(m[i])); let on = 0; while (Math.abs(m[on]) < head * 0.25) on++
    // A click: a bend in the wave far sharper than those round it.
    let click = 0, clickAt = 0, run = 0; const bend = (i) => Math.abs(m[i] - 2 * m[i - 1] + m[i - 2]); for (let i = 2; i < m.length; i++) { const v = bend(i), mean = run / 256 + 2e-4; if (i > 258 && v / mean > click) { click = v / mean; clickAt = i / RATE } run += v - (i > 257 ? bend(i - 256) : 0) }
    const top = loudest(l, r, 0.05)
    return { ms: ms[0], peak: round(db(peak)), lufs: round(lufs(l, r)), rms: round(10 * Math.log10(loudest(l, r, 0.1) + 1e-12)), small: round(lufs(small(l), small(r))), mid: Math.round((100 * mid) / all), low: Math.round((100 * low) / all), centre: Math.round(sum / all), pan: round((sr - sl) / (sr + sl), 2), onset: round((on / RATE) * 1000), after: round(10 * Math.log10(loudest(l, r, 0.05, len) / top + 1e-12)), late: round(10 * Math.log10(loudest(l.subarray(0, len * RATE), r.subarray(0, len * RATE), 0.05, len * 0.85) / top + 1e-12)), click: `${round(click)}@${clickAt.toFixed(2)}` }
  }
  /** The strongest notes of a stretch, as keyboard numbers. */
  const notes = (m, from, secs, many = 6, floor = 0.03) => { const size = 32768, x = new Float32Array(size); x.set(m.subarray(Math.round(from * RATE), Math.round((from + secs) * RATE))); const p = power(x, 0, size), found = []; for (let i = 20; i < 2800; i++) if (p[i] > p[i - 1] && p[i] >= p[i + 1]) found.push([p[i], 69 + 12 * Math.log2((i * RATE) / size / 440)]); found.sort((a, b) => b[0] - a[0]); return found.filter((f) => f[0] > found[0][0] * floor).slice(0, many).map((f) => round(f[1])) }
  const heat = (v) => { const t = Math.max(0, Math.min(1, v)); return [255 * Math.min(1, t * 1.7), 255 * t ** 1.8, 255 * (0.12 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 1.3)))] }
  function picture(g, x, title, X, Y, W, H, secs) {
    g.fillStyle = '#0b0912'; g.fillRect(X, Y, W, H); const shown = secs * RATE, per = shown / W, wh = 46
    g.fillStyle = '#8fd'; for (let i = 0; i < W; i++) { let lo = 0, hi = 0; for (let k = Math.floor(i * per); k < (i + 1) * per; k++) { lo = Math.min(lo, x[k] ?? 0); hi = Math.max(hi, x[k] ?? 0) } g.fillRect(X + i, Y + 14 + wh / 2 - (hi * wh) / 2, 1, Math.max(1, ((hi - lo) * wh) / 2)) }
    const sy = Y + wh + 16, sh = H - wh - 16, size = 4096, img = g.createImageData(W, sh)
    for (let c = 0; c < W; c += 2) { const p = power(x, Math.floor(c * per) - size / 2, size); for (let y = 0; y < sh; y++) { const f = 28 * (9000 / 28) ** (1 - y / sh), f2 = f * (9000 / 28) ** (1.5 / sh), a = Math.max(1, Math.floor((f * size) / RATE)), z = Math.max(a + 1, Math.ceil((f2 * size) / RATE)); let m = 0; for (let k = a; k < z; k++) m = Math.max(m, p[k] ?? 0); const [cr, cg, cb] = heat((10 * Math.log10(m + 1e-14) + 92) / 72); for (const d of [0, 1]) { const o = (y * W + c + d) * 4; img.data[o] = cr; img.data[o + 1] = cg; img.data[o + 2] = cb; img.data[o + 3] = 255 } } }
    g.putImageData(img, X, sy); g.fillStyle = '#fff9'; g.font = '9px sans-serif'; for (const f of [43.65, 87.3, 200, 349, 900, 3000]) { const y = sy + sh * (1 - Math.log(f / 28) / Math.log(9000 / 28)); g.fillRect(X, y, 5, 1); g.fillText(String(Math.round(f)), X + 7, y + 3) }
    g.fillStyle = '#fff4'; for (let s = 1; s < secs; s++) g.fillRect(X + (s * RATE) / per, sy, 1, 5); g.font = '11px sans-serif'; g.fillStyle = '#fff'; g.fillText(title, X + 4, Y + 11)
  }
  function sheet(items, cols) { document.body.style.margin = '0'; document.querySelector('canvas')?.remove(); const c = document.createElement('canvas'), rows = Math.ceil(items.length / cols), W = Math.floor(1720 / cols), H = 214; c.width = 1720; c.height = rows * H; document.body.prepend(c); const g = c.getContext('2d'); items.forEach(({ title, x, secs }, i) => picture(g, x, title, (i % cols) * W, Math.floor(i / cols) * H, W - 6, H - 6, secs)) }
  const store = new Map()
  window.lab = {
    RATE, render, mono, notes, sheet, store, db, loudest, lufs,
    async take(id, calls, tail = 1.5) { const quiet = window.makeSound({}), ms = quiet[calls[0][1]](...calls[0].slice(2)); const t = await render(calls, ms / 1000 + tail); store.set(id, t); return { silent: ms, ...measure(t) } },
    paint: (ids, cols, secs) => sheet(ids.map((id) => { const t = store.get(id), x = mono(t.l, t.r); return { title: id, x, secs: secs ?? x.length / RATE } }), cols),
  }
}

const browser = await chromium.launch({ ...(shell ? { executablePath: shell } : {}), args: ['--mute-audio'] })
let bad = 0
const hold = (ok, says) => { if (!ok) { bad++; console.log('  DOES NOT HOLD: ' + says) } }
const table = (name, rows) => { console.log('\n' + name); const keys = Object.keys(Object.values(rows)[0]); console.log(''.padEnd(26) + keys.map((k) => k.padStart(9)).join('')); for (const [id, r] of Object.entries(rows)) console.log(id.padEnd(26) + keys.map((k) => String(r[k]).padStart(9)).join('')) }
try {
  const page = await browser.newPage({ viewport: { width: 1720, height: 900 } }), complaints = []
  page.on('pageerror', (e) => complaints.push(String(e))); page.on('console', (m) => m.type() === 'error' && complaints.push(m.text()))
  await page.addScriptTag({ type: 'module', content: readFileSync(join(here, 'sound.js'), 'utf8') + '\nwindow.makeSound = makeSound; window.CALLS = CALLS' })
  await page.waitForFunction(() => window.makeSound); await page.evaluate(lab)
  const take = (id, ...calls) => page.evaluate(([i, c]) => window.lab.take(i, c), [id, calls]), paint = async (file, ids, cols, secs) => { if (!out) return; mkdirSync(out, { recursive: true }); await page.evaluate(([i, c, s]) => window.lab.paint(i, c, s), [ids, cols, secs]); await page.locator('canvas').screenshot({ path: join(out, file) }) }
  const orders = ['wheel', 'ahead', 'stop', 'load', 'open', 'fire', 'send', 'back', 'hold', 'book']

  const bells = {}
  for (const o of orders) for (const side of o === 'wheel' ? ['port', 'starboard'] : [undefined]) bells[`bell ${side ?? o}`] = await take(`bell ${side ?? o}`, [0, 'bell', o, { depth: 0.7, side }])
  bells['bell unknown'] = await take('bell unknown', [0, 'bell', 'constructor', { depth: 0.7 }]); bells['bell ahead, near'] = await take('bell ahead, near', [0, 'bell', 'ahead', { depth: 0 }]); bells['bell ahead, deep'] = await take('bell ahead, deep', [0, 'bell', 'ahead', { depth: 1 }])
  table('Bells', bells); await paint('bells.png', Object.keys(bells), 5, 2.6)

  const LINE = 'Port side answering, Captain. All pipes full.', people = {
    'tube, man': [{ pitch: 110, through: 'tube' }, LINE], 'tube, woman': [{ pitch: 205, through: 'tube' }, LINE], 'tube, old': [{ pitch: 100, age: 0.9, pace: 0.8, through: 'tube' }, 'She remembers how.'], 'tube, many': [{ pitch: 130, many: 5, through: 'tube' }, 'Ready!', { side: 'starboard' }],
    'radio, young': [{ pitch: 230, pace: 1.25, through: 'radio' }, 'I am clear of your bow. Is that really all one ship?'], hall: [{ pitch: 190, pace: 0.85, through: 'hall' }, 'All decks. We are turning.'], 'hall, long': [{ pitch: 190, pace: 0.85, through: 'hall' }, 'All decks, all decks. In a few minutes the sun will go behind us, and it will be dark for a while. Stay by your lamps.'], room: [{ pitch: 120, age: 0.4, through: 'room' }, 'Did something touch us?'], nobody: [{}, 'Aye.'],
  }, voices = {}
  for (const [k, a] of Object.entries(people)) voices[k] = await take(k, [0, 'voice', ...a])
  table('Voices', voices); await paint('voices.png', Object.keys(voices), 3, 3.2)

  const works = {}
  for (const o of [...orders, 'unknown']) for (const phase of ['begun', 'done']) works[`${o} ${phase}`] = await take(`${o} ${phase}`, [0, 'work', o, phase, {}])
  table('Work', works); await paint('work-1.png', Object.keys(works).slice(0, 12), 3, 5.5); await paint('work-2.png', Object.keys(works).slice(12), 3, 5.5); await paint('fire.png', ['fire begun'], 1, 4.5)

  if (out) writeFileSync(join(out, 'numbers.json'), JSON.stringify({ bells, voices, works }))
  // These end in a space that goes on under whatever comes next.
  const SPACE = /^(hall|fire|back|load|book)/
  console.log('\nWhat has to hold')
  const every = { ...bells, ...voices, ...works }, fire = works['fire begun'], median = (v) => v.sort((a, b) => a - b)[v.length >> 1]
  for (const [k, m] of Object.entries(every)) {
    hold(m.peak < -1, `${k} peaks at ${m.peak} dBFS`); hold(m.silent === m.ms, `${k} says ${m.silent} ms while silent and ${m.ms} aloud`); hold(m.after < (SPACE.test(k) ? -12 : -16), `${k} is still at ${m.after} dB after its ${m.ms} ms`); hold(m.late > -55, `${k} is over long before its ${m.ms} ms (${m.late} dB)`)
    if (m !== fire) { hold(m.lufs <= fire.lufs - 9, `${k} is only ${(fire.lufs - m.lufs).toFixed(1)} dB under fire to the ear`); hold(m.rms <= fire.rms - 9, `${k} is only ${(fire.rms - m.rms).toFixed(1)} dB under fire in power`) }
  }
  for (const [k, m] of Object.entries(bells)) { hold(m.onset < 15, `${k} starts after ${m.onset} ms`); hold(m.ms >= 700 && m.ms <= (k === 'bell book' ? 3000 : 1600), `${k} lasts ${m.ms} ms`) }
  for (const [k, m] of Object.entries(voices)) { hold(m.ms <= 2200, `${k} lasts ${m.ms} ms`); hold(m.lufs < median(Object.values(bells).map((b) => b.lufs)) - 2, `${k} is as loud as the bells`) }
  for (const [k, m] of Object.entries(works)) hold(m.mid >= 5, `${k} has only ${m.mid}% between 200 and 900 Hz`)

  const rows = await page.evaluate(() => Object.fromEntries(Object.entries(window.CALLS).map(([k, v]) => [k, v.join(' ')]))); hold(new Set(Object.values(rows)).size === Object.keys(rows).length, 'two calls have one row')
  // Told apart by what comes out, too: the notes just after the first stroke and just after the second.
  const heard = await page.evaluate((r) => Object.keys(r).map((o) => { const t = window.lab.store.get(`bell ${o}`), m = window.lab.mono(t.l, t.r), gap = +r[o].split(' ')[2] || 0.13; return [o, window.lab.notes(m, 0, gap, 1), window.lab.notes(m, gap + 0.005, 0.09, 1), gap] }), rows)
  const heardRows = heard.map(([o, a, z, gap]) => { console.log(`  ${o.padEnd(10)} ${String(a).padStart(6)} then ${String(z).padStart(6)}  after ${gap} s`); return `${Math.round(a)} ${Math.round(z)} ${gap}` }); hold(new Set(heardRows).size === heardRows.length, 'two calls sound the same')

  for (const [name, ...args] of [['bell', 'wheel', { depth: 0.5 }], ['voice', { pitch: 120 }, LINE], ['work', 'wheel', 'begun'], ['work', 'load', 'begun'], ['work', 'send', 'begun']]) {
    const at = async (side) => (await take('side', [0, name, ...args.slice(0, name === 'bell' ? 1 : 2), { ...(name === 'bell' ? args[1] : {}), side }])).pan
    const [p, m, s] = [await at('port'), await at(undefined), await at('starboard')]; console.log(`  ${name} ${typeof args[0] === 'string' ? args[0] : ''}: port ${p}, none ${m}, starboard ${s}`); hold(p < -0.08 && s > 0.08 && Math.abs(m) < 0.35, `${name} is not where it should be: ${p} ${m} ${s}`)
  }

  const cut = await page.evaluate(async () => {
    const { render, loudest, RATE, db } = window.lab, o = {}, less = (a, b) => ({ l: a.l.map((v, i) => v - b.l[i]), r: a.r.map((v, i) => v - b.r[i]) }), pow = (t, from, secs) => { let s = 0; const a = Math.round(from * RATE), z = Math.round((from + secs) * RATE); for (let i = a; i < z; i++) s += t.l[i] ** 2 + t.r[i] ** 2; return 10 * Math.log10(s / (z - a) + 1e-14) }
    // hush in the middle of everything at once.
    const all = [[0, 'bell', 'fire', { depth: 1 }], [0, 'voice', { pitch: 120, many: 5 }, 'All pipes are full and standing by.'], [0, 'work', 'fire', 'begun', {}]], open = await render(all, 2.2), shut = await render([...all, [1.2, 'hush']], 2.2)
    let peak = 0; for (let i = Math.round(1.262 * RATE); i < shut.l.length; i++) peak = Math.max(peak, Math.abs(shut.l[i]), Math.abs(shut.r[i])); o.left = db(peak)
    const bend = (t, a, z) => { let m = 0; for (let i = Math.round(a * RATE); i < z * RATE; i++) m = Math.max(m, Math.abs(t.l[i] - 2 * t.l[i - 1] + t.l[i - 2])); return m }; o.jump = bend(shut, 1.195, 1.27) / bend(open, 1.195, 1.27)
    const again = await render([[0, 'work', 'fire', 'begun', {}], [1, 'hush'], [1.05, 'bell', 'ahead', {}]], 2); o.again = pow(again, 1.055, 0.1)
    // A second voice: what is left of the first, against the first alone.
    const one = [0, 'voice', { pitch: 110 }, 'The wheel is over, and she knows it.'], two = [0.7, 'voice', { pitch: 220 }, 'Aye, wheel over.'], A = await render([one], 2.5), B = await render([[0, 'set', {}], two], 2.5), AB = await render([one, two], 2.5); o.voice = pow(less(AB, B), 0.8, 0.8) - pow(A, 0.8, 0.8)
    const b1 = [0, 'bell', 'ahead', { depth: 1 }], b2 = [0.5, 'bell', 'send', {}], C = await render([b1], 2.2), D = await render([b1, b2], 2.2), E = await render([[0, 'set', {}], b2], 2.2); o.bell = pow(less(D, E), 0.75, 0.5) - pow(C, 0.75, 0.5)
    // The oldest of four works fades: it no longer matters which it was.
    const four = (first) => render([[0, 'work', first, 'begun', {}], [0.4, 'work', 'wheel', 'begun', {}], [0.8, 'work', 'load', 'begun', {}], [1.2, 'work', 'open', 'begun', {}]], 4.6), alone = await render([[0, 'work', 'ahead', 'begun', {}]], 4.6); o.work = pow(less(await four('ahead'), await four('nothing')), 2.4, 1.2) - pow(alone, 2.4, 1.2)
    // Everything at once under the guns.
    const storm = await render([[0, 'work', 'fire', 'begun', {}], [0.3, 'work', 'hold', 'begun', {}], [0.6, 'work', 'book', 'begun', {}], ...[0.5, 0.7, 0.9, 1.1].map((t) => [t, 'bell', 'fire', { depth: 1 }]), [1, 'voice', { pitch: 90, many: 5 }, 'Again! Again!']], 4); let top = 0; for (const x of [storm.l, storm.r]) for (const v of x) top = Math.max(top, Math.abs(v)); o.storm = db(top)
    const off = await render([[0, 'set', { bells: false, voices: false, work: false }], [0, 'bell', 'fire', {}], [0, 'voice', {}, 'Aye.'], [0, 'work', 'fire', 'begun']], 1); o.off = db(Math.max(...off.l.map(Math.abs)))
    const s = window.makeSound(); o.before = [s.bell('fire'), s.voice(undefined, 'Aye.'), s.voice({}, ''), s.work('fire', 'begun'), s.hush(), s.set({ level: 0.5 })]
    return o
  })
  console.log('  ' + JSON.stringify(cut))
  hold(cut.left < -80, `hush leaves ${cut.left} dB`); hold(cut.jump < 1.2, `hush jumps (${cut.jump})`); hold(cut.again > -60, 'no bell after a hush'); hold(cut.voice < -18, `the first voice goes on under the second (${cut.voice} dB)`); hold(cut.bell < -12, `the bell before is not cut (${cut.bell} dB)`); hold(cut.work < -12, `the oldest work is not taken away (${cut.work} dB)`); hold(cut.storm < -1, `a storm peaks at ${cut.storm}`); hold(cut.off < -100, 'switched off and still sounding')

  const guns = await page.evaluate(() => {
    const { RATE, store } = window.lab, t = store.get('fire begun'), hop = Math.round(0.004 * RATE), e = [[], []], found = []
    for (const [k, x] of [t.l, t.r].entries()) for (let at = hop; at + hop < x.length; at += hop) { let s = 0; for (let i = at; i < at + hop; i++) s += (x[i] - 2 * x[i - 1] + x[i - 2]) ** 2; e[k].push(s) }
    const all = e[0].map((v, i) => v + e[1][i]); for (let i = 6; i < all.length - 6; i++) { const before = Math.max(...all.slice(i - 6, i - 1)); if (all[i] > before * 3 && all[i] >= all[i + 1] && all[i] > Math.max(...all) * 0.05 && (!found.length || i - found.at(-1)[2] > 12)) found.push([+((i * hop) / RATE).toFixed(2), +((e[1][i] - e[0][i]) / all[i]).toFixed(2), i]) } const rms = (at, secs) => { let v = 0; const a = Math.round(at * RATE), z = Math.round((at + secs) * RATE); for (let i = a; i < z; i++) v += t.l[i] ** 2 + t.r[i] ** 2; return Math.round(100 * Math.log10(v / (z - a) + 1e-12)) / 10 }
    return found.map((f) => [f[0], f[1], rms(f[0], 0.07), rms(f[0] - 0.035, 0.03)])
  })
  console.log(`  guns heard: ${guns.length}, at, from, dB of the blow and just before it: ${guns.map((g) => g.join(' ')).join(', ')}`); hold(guns.length >= 10 && guns.length <= 12, `${guns.length} guns are heard`); hold(guns[0][1] < -0.5 && guns.at(-1)[1] > 0.5, 'the guns do not go down her length'); hold(guns.slice(1).every((g) => g[2] > g[3] + 2), 'a gun is lost in the one before it'); hold(guns.at(-1)[2] >= Math.max(...guns.map((g) => g[2])) - 0.5, 'the last gun is not the greatest')

  // For real: a press on a live context, and how long the page is held up by each call.
  const fresh = await (await browser.newContext()).newPage(); await fresh.addScriptTag({ type: 'module', content: readFileSync(join(here, 'sound.js'), 'utf8') + '\nwindow.makeSound = makeSound' }); await fresh.waitForFunction(() => window.makeSound)
  const live = await fresh.evaluate(async () => { const t0 = performance.now(), s = window.makeSound(), made = performance.now() - t0, time = (f) => { const t = performance.now(); f(); return Math.round((performance.now() - t) * 10) / 10 }, o = { made: Math.round(made), rate: new AudioContext().sampleRate, unlock: time(() => s.unlock()) }; o.bell = time(() => s.bell('fire', { depth: 1 })); o.voice = time(() => s.voice({ many: 5 }, 'All pipes full.')); await new Promise((r) => setTimeout(r, 700)); o.fire = time(() => s.work('fire', 'begun')); o.bell2 = time(() => s.bell('ahead', { depth: 1 })); o.hush = time(() => s.hush()); return o })
  console.log('  held up, ms: ' + JSON.stringify(live)); hold(live.bell2 < 10, `a bell takes ${live.bell2} ms to give`)
  hold(complaints.length === 0, 'the page complains: ' + complaints.join(' | '))
} finally { await browser.close() }
console.log(bad ? `\n${bad} do not hold` : '\nall holds'); process.exit(bad ? 1 : 0)
