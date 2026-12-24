#!/usr/bin/env node
// Plays a page by mouse and leaves behind what a player saw and heard. How to use it: README.md beside this file.
import { spawn, execFileSync, execFile } from 'node:child_process'
import { createServer, request } from 'node:http'
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync, statSync, openSync, closeSync, renameSync, appendFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { homedir, loadavg } from 'node:os'
import { createRequire } from 'node:module'
import { basename, dirname, join, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import { WAIT_MS, lane } from './lay.ts'

const HERE = dirname(fileURLToPath(import.meta.url)), ME = fileURLToPath(import.meta.url), MAC = process.platform === 'darwin'
const FILMS = join(HERE, '../../loops/.cache'), folderOf = (name) => join(FILMS, name, 'film')
// The places and what is open are the machine's, not a checkout's: every lead on it takes from the same few.
const HOME = process.env.FILM_HOME || join(homedir(), '.yard/film'), SLOTS = join(HOME, 'slots'), QUEUE = join(SLOTS, 'queue'), RUN = join(HOME, 'run'), RAW = join(HOME, 'raw')
const PYTHON = process.env.FILM_PYTHON || 'python3', FFMPEG = process.env.FILM_FFMPEG || 'ffmpeg'
const YARDS = join(homedir(), '.yard'), IDLE = +(process.env.FILM_IDLE || 12 * 60_000), FOLDER_MAX = 400e6, MOST = MAC ? 3 : 2
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const json = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')) } catch { return null } }
const save = (f, o) => { writeFileSync(f + '.new', JSON.stringify(o, null, 1)); renameSync(f + '.new', f) }
for (const d of [SLOTS, QUEUE, RUN, RAW]) mkdirSync(d, { recursive: true })

// ---- a place for a browser: at most three at once on a Mac and two on a rented machine, one while the owner plays. A place belongs to a process; a dead one loses it.
const alive = (pid) => { if (!pid) return false; try { process.kill(pid, 0) } catch { return false } try { return execFileSync('ps', ['-p', String(pid), '-o', 'command='], { encoding: 'utf8' }).includes('film.mjs') } catch { return false } }
const ownerPlays = () => { // the runs of the game somebody keeps open for himself are written beside the checkouts' own: ~/.yard/<any>/runlogs
  const now = Date.now(), list = (d) => { try { return readdirSync(d) } catch { return [] } }
  return MAC && list(YARDS).map((d) => join(YARDS, d, 'runlogs')).some((d) => list(d).some((f) => { try { return now - statSync(join(d, f)).mtimeMs < 15 * 60_000 } catch { return false } }))
}
async function atTheDoor(run) {
  const door = join(SLOTS, '.door')
  for (;;) { try { const h = openSync(door, 'wx'); writeFileSync(h, String(process.pid)); closeSync(h); break } catch { try { const pid = +readFileSync(door, 'utf8'); if (Date.now() - statSync(door).mtimeMs > 10_000 || (pid && !alive(pid))) rmSync(door, { force: true }) } catch {} await sleep(40 + Math.random() * 60) } }
  try { return run() } finally { rmSync(door, { force: true }) }
}
const holders = () => readdirSync(SLOTS).filter((f) => f.endsWith('.json')).filter((f) => { const h = json(join(SLOTS, f)); if (h && alive(h.pid)) return true; rmSync(join(SLOTS, f), { force: true }); return false }).map((f) => f.slice(0, -5))
async function takePlace(name, waitMs) {
  const ticket = join(QUEUE, name + '.json'), until = Date.now() + waitMs, was = json(ticket)
  const since = was && Date.now() - was.touched < 90_000 ? was.since : Date.now()
  let told = 0
  for (;;) {
    save(ticket, { since, touched: Date.now(), name })
    const got = await atTheDoor(() => {
      const held = holders(), most = ownerPlays() ? 1 : MOST
      const before = readdirSync(QUEUE).filter((f) => f.endsWith('.json')).map((f) => json(join(QUEUE, f))).filter((t) => t && t.name !== name && Date.now() - t.touched < 90_000 && t.since < since).length
      if (held.length + before < most) { save(join(SLOTS, name + '.json'), { pid: process.pid, name, since: new Date().toISOString() }); rmSync(ticket, { force: true }); return null }
      return { held, most, before }
    })
    if (!got) return true
    if (Date.now() - told > 60_000) { told = Date.now(); console.log(`Waiting for a place. Open now: ${got.held.join(', ') || 'none'}; at most ${got.most}${got.most === 1 ? ' (the owner is playing)' : ''}; ${got.before} before you.`) }
    if (Date.now() > until) return false
    await sleep(2000)
  }
}

// ---- the command line
const VALUE = new Set(['size', 'scale', 'for', 'before', 'wait', 'from', 'to', 'every', 'crop', 'across', 'folder', 'mbit', 'seed'])
function parse(argv) { const pos = [], opt = {}; for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a.startsWith('--') && /^--[a-z-]+(=.*)?$/.test(a)) { const [k, v] = a.slice(2).split(/=(.*)/s); opt[k] = v !== undefined ? v : VALUE.has(k) ? argv[++i] : true } else pos.push(a) } return { pos, opt } }
const say = (name, body) => new Promise((ok, no) => { const r = json(join(RUN, name + '.json')); if (!r || !alive(r.pid)) return no(new Error(`No browser is open under the name ${name}. Open one: pnpm yard film start ${name}`)); const q = request({ host: '127.0.0.1', port: r.port, method: 'POST', headers: { 'x-film': r.key } }, (res) => { let s = ''; res.setEncoding('utf8'); res.on('data', (d) => (s += d)); res.on('end', () => { try { ok(JSON.parse(s)) } catch { no(new Error('the browser gave no answer')) } }) }); q.on('error', (e) => no(new Error('the browser went away while it was asked: ' + e.message))); q.end(JSON.stringify(body)) })
const folderSize = (d) => { let n = 0; try { for (const e of readdirSync(d, { withFileTypes: true })) n += e.isDirectory() ? folderSize(join(d, e.name)) : statSync(join(d, e.name)).size } catch {} return n }

async function main() {
  const [cmd, ...rest] = process.argv.slice(2), { pos, opt } = parse(rest), name = pos[0]
  if (cmd === '__browser') return browser(JSON.parse(rest[0]))
  if (cmd === 'who') { console.log(`Open: ${holders().join(', ') || 'none'}. The owner is ${ownerPlays() ? 'playing: one place' : `not playing: ${MOST} places`}.`); return }
  if (!cmd || !name) { console.log(readFileSync(join(HERE, 'README.md'), 'utf8')); return }
  if (!/^[\w.-]{1,40}$/.test(name)) throw new Error('A name is letters, digits, - and _')
  if (cmd === 'start') {
    const url = pos[1]; if (!/^https?:/.test(url || '')) throw new Error('start NAME URL')
    const r = json(join(RUN, name + '.json')); if (r && alive(r.pid)) { console.log(`${name} is open already (${r.url}). Stop it first if you want another page.`); return }
    if (!(await takePlace(name, 1000 * (opt.wait ?? 80)))) { console.log('No place yet. Run the same command again within a minute to keep your turn.'); process.exitCode = 3; return }
    rmSync(join(RUN, name + '.json'), { force: true })
    const log = join(RUN, name + '.log'), h = openSync(log, 'w')
    const kid = spawn(process.execPath, [ME, '__browser', JSON.stringify({ name, url, opt })], { detached: true, stdio: ['ignore', h, h] }); kid.unref()
    await atTheDoor(() => save(join(SLOTS, name + '.json'), { pid: kid.pid, name, since: new Date().toISOString() }))
    for (let i = 0; i < 900; i++) { const q = json(join(RUN, name + '.json')); if (q?.pid === kid.pid) { console.log(q.hello); return } if (!alive(kid.pid)) break; await sleep(100) }
    console.log('The browser did not open:\n' + readFileSync(log, 'utf8').slice(-2000)); process.exitCode = 1; return
  }
  if (cmd === 'stop') {
    const r = json(join(RUN, name + '.json'))
    if (!r || !alive(r.pid)) { rmSync(join(RUN, name + '.json'), { force: true }); rmSync(join(RAW, name), { recursive: true, force: true }); holders(); console.log(`${name} is not open.`); return }
  }
  const known = { see: 1, do: 1, moment: 1, again: 1, size: 1, stop: 1, sounds: 1 }
  if (!known[cmd]) throw new Error(`Unknown: ${cmd}. There are start, see, do, moment, again, size, sounds, stop, who.`)
  let args = pos.slice(1)
  args = args.map((a) => (a === '-' ? readFileSync(0, 'utf8') : a))
  const a = await say(name, { cmd, args, opt })
  console.log(a.text); if (!a.ok) process.exitCode = 1
}

// ---- the browser, in a process of its own
async function browser({ name, url, opt }) {
  const { chromium } = createRequire(join(HERE, '../../packages/shell/package.json'))('@playwright/test')
  const OUT = folderOf(opt.folder || name), raw = join(RAW, name)
  mkdirSync(OUT, { recursive: true }); rmSync(raw, { recursive: true, force: true }); mkdirSync(raw, { recursive: true })
  let sessionNo = 1; while (existsSync(join(OUT, `session-${sessionNo}`))) sessionNo++
  const SES = join(OUT, `session-${sessionNo}`); mkdirSync(SES)
  const [width, height] = String(opt.size || '1728x934').split('x').map(Number), scale = +(opt.scale || 1)
  let size = { width, height }
  const statePath = join(RUN, name + '.state.json'), goOn = !opt.fresh && existsSync(statePath)
  const b = await chromium.launch({ headless: true, executablePath: process.env.FILM_BROWSER, handleSIGINT: false, handleSIGTERM: false, handleSIGHUP: false, args: [...(MAC ? ['--use-gl=angle', '--use-angle=metal'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']), '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--force-color-profile=srgb'] })
  const card = await (await b.newBrowserCDPSession()).send('SystemInfo.getInfo').then((i) => String(i.gpu.auxAttributes?.glRenderer ?? '')).catch(() => ''), noCard = /swiftshader|llvmpipe/i.test(card)
  const ctx = await b.newContext({ viewport: size, deviceScaleFactor: scale, serviceWorkers: 'block', hasTouch: !!opt.touch, isMobile: !!opt.touch, ...(goOn ? { storageState: statePath } : {}) })
  let closing = null
  const log = { inputs: [], sounds: [], longs: [], paints: [], pressable: null, contexts: [], unheard: [], refused: [], errors: [], moments: [] }
  let fresh = [], pointer = [size.width / 2, size.height / 2]
  // -- the page's own clock: the real one, `lag` ms behind; but while a film is taken picture by picture it stands (slow.js)
  let lag = 0, stands = null
  const now = () => stands ?? Date.now() - lag
  const rest = async (ms) => { if (stands === null) return sleep(ms); const until = stands + ms; while (stands !== null && stands < until) await sleep(4) }
  const fault = (text) => { log.errors.push({ t: now(), text }); fresh.push(text) }

  // -- the recording: everything is laid on one line of time, 48000 samples a second, two channels
  const T0 = Date.now(), RATE = 48000, KEEP = 100 * RATE, ring = new Float32Array(KEEP * 2); let hi = 0, written = 0, overs = 0
  const reach = (to) => { while (hi < to) { const i = hi % KEEP, n = Math.min(to - hi, KEEP - i); ring.fill(0, i * 2, (i + n) * 2); hi += n } }
  const lanes = new Map(), sessionFile = join(SES, 'mix.ogg')
  const enc = spawn(FFMPEG, ['-v', 'error', '-y', '-f', 's16le', '-ar', String(RATE), '-ac', '2', '-i', 'pipe:0', '-c:a', 'libopus', '-b:a', '128k', sessionFile], { stdio: ['pipe', 'ignore', 'inherit'] })
  enc.stdin.on('error', () => {}); const encDone = new Promise((r) => enc.on('close', r))
  const cut = (from, to) => { const n = Math.max(0, to - from), a = new Float32Array(n * 2); for (let k = 0; k < n; k++) { const s = from + k; if (s >= 0 && s < hi && s >= hi - KEEP) { a[k * 2] = ring[(s % KEEP) * 2]; a[k * 2 + 1] = ring[(s % KEEP) * 2 + 1] } } return a }
  const s16 = (a) => { const o = Buffer.alloc(a.length * 2); for (let i = 0; i < a.length; i++) { const v = a[i]; if (v > 1 || v < -1) overs++; o.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), i * 2) } return o }
  const pour = (to) => { if (to <= written) return; reach(to); enc.stdin.write(s16(cut(written, to))); written = to }
  const pouring = setInterval(() => { lay(Date.now()); pour(Math.floor((Date.now() - T0 - 3000) * RATE / 1000)) }, 1000)
  function pcm(m) {
    const step = m.rate / RATE, n = Math.round(m.n / step)
    if (!lanes.has(m.id)) lanes.set(m.id, lane(RATE))
    lanes.get(m.id).block({ m, step, n, t: m.t, heard: !!m.b, frame: Math.round(m.f / step), at: Math.round((m.t - T0) * RATE / 1000) - n })
  }
  const lay = (now) => { for (const l of lanes.values()) for (const b of l.due(now)) mix(b) }
  function mix({ m, step, n, pos }) {
    if (!m.b || pos < 0) return
    reach(pos + n); const v = new Int16Array(Uint8Array.from(Buffer.from(m.b, 'base64')).buffer)
    for (let k = 0; k < n; k++) { const s = pos + k; if (s < written && s < hi - KEEP) continue; const x = k * step, i = Math.min(m.n - 1, Math.floor(x)), j = Math.min(m.n - 1, i + 1), u = x - i, o = (s % KEEP) * 2; ring[o] += (v[i * 2] * (1 - u) + v[j * 2] * u) / 8191; ring[o + 1] += (v[i * 2 + 1] * (1 - u) + v[j * 2 + 1] * u) / 8191 }
  }
  const byId = new Map()
  await ctx.exposeBinding('__filmTell', (_s, text) => {
    for (const m of JSON.parse(text)) {
      if (m.k === 'pcm') pcm(m)
      else if (m.k === 'input') { log.inputs.push(m); if (m.x !== undefined) pointer = [m.x, m.y] }
      else if (m.k === 'sound') { if (m.id) byId.set(m.id, m); log.sounds.push(m) }
      else if (m.k === 'stopped') { const s = byId.get(m.id); if (s) s.ms = m.ms }
      else if (m.k === 'level') Object.assign(byId.get(m.id) || {}, { rmsDb: m.rmsDb, peakDb: m.peakDb })
      else if (m.k === 'unheard') log.unheard.push(m)
      else if (m.k === 'long') log.longs.push(m)
      else if (m.k === 'paint') log.paints.push(m)
      else if (m.k === 'pressable') log.pressable ??= m
      else if (m.k === 'context') log.contexts.push(m)
      else if (m.k === 'refused') log.refused.push({ t: m.t, what: m.text })
      else if (m.k === 'fault') fault(m.text)
    }
  })
  if (noCard) await ctx.addInitScript({ path: join(HERE, 'slow.js') })
  await ctx.addInitScript({ path: join(HERE, 'inpage.js') })

  // -- nothing but GET leaves this browser; and what is loaded is counted
  const net = new Map(); let netLast = Date.now(), pending = 0
  async function guard(target, main) {
    let s; try { s = await ctx.newCDPSession(target) } catch { return null }
    s.on('Fetch.requestPaused', (e) => { const m = e.request.method; if (m === 'GET') s.send('Fetch.continueRequest', { requestId: e.requestId }).catch(() => {}); else { log.refused.push({ t: Date.now(), what: `${m} ${e.request.url}` }); s.send('Fetch.failRequest', { requestId: e.requestId, errorReason: 'BlockedByClient' }).catch(() => {}) } })
    await s.send('Fetch.enable', { patterns: ['Document', 'XHR', 'Fetch', 'Ping', 'CSPViolationReport', 'Other'].map((resourceType) => ({ urlPattern: '*', resourceType })) }).catch((e) => fault('the guard against anything but GET did not start: ' + e.message))
    s.on('Network.requestWillBeSent', (e) => { if (e.request.url.startsWith('data:') || e.request.url.startsWith('blob:')) return; if (!net.has(e.requestId)) pending++; net.set(e.requestId, { url: e.request.url, type: e.type, from: e.wallTime * 1000, bytes: 0 }); netLast = Date.now() })
    s.on('Network.responseReceived', (e) => { const n = net.get(e.requestId); if (n) { n.status = e.response.status; n.mime = e.response.mimeType } })
    s.on('Network.loadingFinished', (e) => { const n = net.get(e.requestId); if (n) { if (!n.to) pending--; n.bytes = e.encodedDataLength; n.to = Date.now(); netLast = n.to } })
    s.on('Network.loadingFailed', (e) => { const n = net.get(e.requestId); if (n) { if (!n.to) pending--; n.to = Date.now(); n.failed = e.errorText; netLast = n.to } })
    await s.send('Network.enable').catch(() => {})
    if (main && opt.mbit) await s.send('Network.emulateNetworkConditions', { offline: false, latency: 30, downloadThroughput: opt.mbit * 125000, uploadThroughput: opt.mbit * 125000 }).catch(() => {})
    return s
  }
  const page = await ctx.newPage(), cdp = await guard(page, true)
  page.on('frameattached', (f) => void guard(f)); ctx.on('page', (p) => { if (p !== page) { fault(`the page opened another window: ${p.url()}`); void guard(p) } })
  page.on('framenavigated', (f) => { if (f !== page.mainFrame()) return; lag = 0; if (stands === null) return; stands = null; if (cast) cast.over = true; fault('the page was loaded anew, which a film taken picture by picture does not outlast: film it with --live') })
  await cdp.send('Animation.enable').catch(() => {})
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_BLOCKED_BY_CLIENT/.test(m.text())) fault('console: ' + m.text().slice(0, 400)) })
  page.on('pageerror', (e) => fault('error in the page: ' + String(e.stack || e).slice(0, 500)))
  page.on('response', (r) => { if (r.status() >= 400) fault(`${r.status()} for ${r.url()}`) })
  page.on('dialog', (d) => { fault(`the page asked "${d.message()}" in a box of the browser; it was closed`); d.dismiss().catch(() => {}) })

  // -- the film
  let cast = null, castNo = 0
  cdp.on('Page.screencastFrame', (e) => {
    cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {})
    if (!cast) return
    const f = join(cast.dir, `${String(cast.frames.length).padStart(5, '0')}.jpg`), t = (e.metadata.timestamp ? e.metadata.timestamp * 1000 : Date.now()) - lag
    cast.frames.push({ f, t }); cast.jobs.push(writeFile(f, Buffer.from(e.data, 'base64')).catch(() => {}))
  })
  // Picture by picture: the page's clock goes on by a thirtieth of a second (slow.js), the page draws one frame, and it is taken.
  const inAll = (f, a) => Promise.all(page.frames().map((x) => x.evaluate(f, a).catch(() => null)))
  const stand = async () => { stands = now(); await inAll((t) => window.__filmClock?.hold(t), stands) }
  const onward = async () => { const t = stands + 1000 / 30, at = await inAll((t) => window.__filmClock?.to(t), t); if (stands !== null) stands = Math.max(t, ...at.filter((x) => x > 0)) }
  const wake = async () => { if (stands === null) return; const at = Math.max(stands, ...(await inAll(() => window.__filmClock?.state().stood)).filter((t) => t > 0)); lag = Date.now() - at; stands = null; await inAll((l) => window.__filmClock?.wake(l), lag) }
  const oneByOne = async () => { const c = cast; while (!c.over) { await onward(); const t = stands, { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 88, optimizeForSpeed: true }), f = join(c.dir, `${String(c.frames.length).padStart(5, '0')}.jpg`); if (t === null) return; c.frames.push({ f, t }); c.jobs.push(writeFile(f, Buffer.from(data, 'base64')).catch(() => {})) } }
  const roll = async (slowly = false) => { rmSync(raw, { recursive: true, force: true }); const dir = join(raw, String(++castNo)); mkdirSync(dir, { recursive: true }); cast = { dir, frames: [], jobs: [] }; if (slowly) { cast.shots = oneByOne().catch((e) => { if (stands !== null) fault('the film broke off: ' + e.message) }); return } await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: Math.round(size.width * scale), maxHeight: Math.round(size.height * scale), everyNthFrame: 1 }) }
  const halt = async () => { const c = cast; if (c.shots) { c.over = true; await c.shots } else await cdp.send('Page.stopScreencast').catch(() => {}); cast = null; await Promise.all(c.jobs); c.frames.sort((a, b) => a.t - b.t); return c } // they do not always arrive in the order they were taken
  const flush = () => Promise.all(page.frames().map((f) => f.evaluate(() => window.__film?.flush()).catch(() => {})))
  const look = (args) => new Promise((ok, no) => execFile('nice', ['-n', '5', PYTHON, '-I', join(HERE, 'look.py'), ...args], { maxBuffer: 1 << 26 }, (e, out, err) => (e ? no(new Error('look.py: ' + (err || e.message).slice(-1500))) : ok(JSON.parse(out)))))

  // -- where a sound was started, in the page's own code, so that somebody can find it there
  const sources = new Map()
  const source = async (u) => { if (!sources.has(u)) sources.set(u, (async () => { try { return (await (await fetch(u)).text()).split('\n') } catch { return null } })()); return sources.get(u) }
  async function named(s) {
    const out = { ...s }; delete out.k; delete out.stack; delete out.id
    const at = []; for (const f of (s.stack || []).slice(0, 4)) { const file = f.url.split('/').pop().split('?')[0]; at.push(`${f.fn || '(no name)'} ${file}:${f.line}:${f.col}`) }
    out.by = at; const f = s.stack?.[0]
    const said = (s.stack || []).map((x) => x.fn.split('.')).filter((w) => w.length > 1 && w[0] === 'Object' && w[1].length > 2).map((w) => w[1]); if (said.length) out.called = said.slice(0, 2).join(' in ')
    if (f && /^https?:/.test(f.url)) { const L = (await source(f.url))?.[f.line - 1]; if (L) out.code = L.slice(Math.max(0, f.col - 90), f.col + 50) }
    return out
  }

  async function finish(label, { begin, t0, end, how, noted, first, intervals, c, slowly = false, realT0 = t0 + lag }) {
    c ??= await halt()
    await sleep(slowly ? 500 : WAIT_MS + 200); await flush(); await sleep(60); lay(Date.now())
    const lead = Math.max(300, +(moreOpt.before ?? 0)), A = Math.floor((realT0 - lead - T0) * RATE / 1000), Z = A + Math.floor((end - t0 + lead) * RATE / 1000)
    const a = slowly ? new Float32Array((Z - A) * 2) : cut(A, Z), wav = join(OUT, label + '.wav'), d = s16(a), h = Buffer.alloc(44); let peak = 0; for (const v of a) if (Math.abs(v) > peak) peak = Math.abs(v)
    h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); writeFileSync(wav, Buffer.concat([h, d]))
    const inside = (x) => x.t >= Math.min(begin, t0 - 150) && x.t <= end
    const meta = { label, out: join(OUT, label), wav, wavFrom: t0 - lead, slowly, floatPeak: peak, begin, t0, end, jsAt: noted ?? begin, how, before: +(opt2(label).before ?? 150), size, scale, frames: c.frames, noCard, inputs: log.inputs.filter(inside), longs: slowly ? [] : log.longs.filter((l) => l.t + l.ms >= t0 - 150 && l.t <= end), intervals: slowly ? [] : intervals || [], load: loadavg()[0], slow, first: first || null, unheard: log.unheard.filter(inside).map((u) => ({ ms: Math.round(u.t - t0), sound: u.sound, why: u.why })), sounds: await Promise.all(log.sounds.filter(inside).sort((p, q) => p.t - q.t).map(named)), playing: log.sounds.filter((s) => s.t < Math.min(begin, t0 - 150) && (s.loop || s.kind === 'media' || (s.ms && s.t + s.ms > t0))).filter((s) => s.loop && s.ms == null || s.kind !== 'buffer' || s.t + (s.ms || 0) > t0).slice(-6).map((s) => s.name || s.kind), errors: log.errors.filter(inside).map((e) => ({ ms: Math.round(e.t - t0), text: e.text })) }
    last = { label, meta: join(raw, 'last.json') }; writeFileSync(last.meta, JSON.stringify(meta))
    const r = await look(['moment', last.meta]); log.moments.push({ label, t: realT0, end: realT0 + end - t0 }); return r
  }
  let last = null, moreOpt = {}; const opt2 = () => moreOpt

  const words = (r) => {
    const L = [`${r.label}: ${r.sheet ?? 'no sheet, for this machine took no picture in that time'}${r.close ? '\n  cut to what moves: ' + r.close : ''}\n  ${r.json}`]
    L.push(`  time 0 is ${r.zero}. ${!r.sheet ? '' : r.firstChangeMs == null ? 'Nothing to be seen changed.' : `First change to be seen after ${r.firstChangeMs} ms${r.movedBefore ? ' (something was moving already before the press)' : ''}.`}`)
    for (const s of (r.movements || []).filter((s) => s.mostPercent >= 0.05).slice(0, 7)) L.push(`  ${s.from} to ${s.to} ms: ${s.word}, ${s.where}, up to ${s.mostPercent}% of the page in one frame${s.to - s.from > 700 && s.mostDoneBy < s.to - 250 ? `, nearly all of it done by ${s.mostDoneBy} ms` : ''}`)
    const less = (r.movements || []).length - (r.movements || []).filter((s) => s.mostPercent >= 0.05).slice(0, 7).length; if (less > 0) L.push(`  … ${less} smaller or later ones in the json`)
    for (const j of (r.jumps || []).slice(0, 8)) L.push(`  JUMP at ${j.ms} ms: ${j.percent}% of the page changes in one frame, ${j.where}`)
    L.push(`  frames: ${r.frames.text}`)
    L.push(`  heard: ${r.sound.text}`); for (const g of r.sound.groups.slice(0, 14)) L.push(`    ${g}`); if (r.sound.groups.length > 14) L.push(`    … ${r.sound.groups.length - 14} more in the json`)
    return L.join('\n')
  }

  // the same small sum, timed: how fast is the machine at this moment, against the fastest it was ever seen
  const pace = async () => { const f = join(RUN, 'speed.json'), t = await page.evaluate(() => { let best = 1e9; for (let k = 0; k < 3; k++) { const a = performance.now(); let x = 1; for (let i = 0; i < 4e6; i++) x = (x * 1103515245 + 12345) % 2147483648; best = Math.min(best, performance.now() - a + (x < 0 ? 1 : 0)) } return best }).catch(() => 0), was = json(f)?.ms ?? 1e9; if (t > 0 && t < was) save(f, { ms: t }); return t > 0 ? Math.round(10 * t / Math.min(t, was)) / 10 : null }
  let slow = null
  /** Whether a moment has to be filmed picture by picture: the page asks for more than this machine can draw. */
  const tooSlow = async (o) => {
    if (!noCard) { if (o.slow) throw new Error('--slow is for a machine without a graphics card; this one draws in time'); return false }
    if (o.live || o.slow) return !o.live
    return await page.evaluate(() => new Promise((done) => { const t = []; const go = (n) => { t.push(n); if (t.length < 14 && n - t[0] < 1500) requestAnimationFrame(go); else done((n - t[0]) / Math.max(1, t.length - 1)) }; requestAnimationFrame(go) })).catch(() => 0) > 34
  }

  // -- hands
  const spots = async (text, nth = 0) => { const all = []; for (const f of page.frames()) { const r = await f.evaluate(FIND, String(text)).catch(() => []); all.push(...r) } all.sort((p, q) => p.rank - q.rank); if (!all[nth]) throw new Error(`Nothing to be seen says "${text}"`); return all[nth] }
  const point = async (p, y) => { if (typeof p === 'number') return [p, y]; if (Array.isArray(p)) return p; if (typeof p === 'string') p = await spots(p); if (p && typeof p.x === 'number') return [p.x, p.y]; throw new Error('a place is x,y or [x,y] or a text that can be seen') }
  const move = async (x, y, ms = 90) => { const [a, c] = pointer, t = now(); if (Math.hypot(x - a, y - c) > 1) for (let u = 0; u < 1; ) { u = Math.min(1, (now() - t + 12) / ms); const e = u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; await page.mouse.move(a + (x - a) * e, c + (y - c) * e); if (u < 1) await rest(6) } pointer = [x, y] }
  // A game puts a thing where its own middle is, never where it was taken: its page says where the pointer has to be for that, once the thing is in the air.
  const held = (x, y) => page.evaluate(([x, y]) => { const p = window.__yard?.holding?.({ x, y }); return p ? [Math.max(1, Math.min(innerWidth - 2, p.x)), Math.max(1, Math.min(innerHeight - 2, p.y))] : [x, y] }, [x, y]).catch(() => [x, y])
  const hands = {
    page, wait: rest, move, down: () => page.mouse.down(), up: () => page.mouse.up(),
    click: async (p, y, o) => { if (typeof p !== 'number') o = y; const [x, z] = await point(p, y); await move(x, z); await rest(o?.rest ?? 260); await page.mouse.down({ button: o?.button || 'left' }); await rest(o?.hold ?? 50); await page.mouse.up({ button: o?.button || 'left' }) },
    drag: async (from, to, o = {}) => { const [x, z] = await point(from), [u, v] = await point(to); await move(x, z); await rest(o.rest ?? 260); await page.mouse.down(); await rest(60); const ms = o.ms ?? 350; await move(x + (u - x) / 4, z + (v - z) / 4, ms / 4); await move(...await held(u, v), ms * 3 / 4); await rest(o.hold ?? 90); if (!o.keep) await page.mouse.up() },
    hover: async (p, y, ms) => { if (typeof p !== 'number') ms = y; const [x, z] = await point(p, y); await move(x, z); await rest(ms ?? 700) },
    key: async (k) => page.keyboard.press(k, { delay: stands === null ? 40 : 400 }), type: (t) => page.keyboard.type(t, { delay: stands === null ? 60 : 600 }), find: spots,
  }
  const innermost = () => { let f = page.mainFrame(); for (;;) { const kids = f.childFrames().filter((k) => !k.isDetached()); if (!kids.length) return f; f = kids[kids.length - 1] } }
  const AF = Object.getPrototypeOf(async () => {}).constructor
  async function act(js) {
    const names = [...Object.keys(hands), 'frame', 'inner', 'film'], vals = [...Object.values(hands), innermost(), innermost, { log, folder: OUT }]
    let fn; try { fn = new AF(...names, `return (${js}\n)`) } catch { fn = new AF(...names, js) }
    return fn(...vals)
  }
  const shown = (v) => { if (v === undefined) return ''; let s; try { s = typeof v === 'string' ? v : JSON.stringify(v, null, 1) } catch { s = String(v) } return (s ?? String(v)).slice(0, 12000) }
  const trouble = () => { const f = [...new Set(fresh)]; fresh = []; const L = f.length ? ['ERRORS since your last command:', ...f.slice(0, 12).map((x) => '  ' + x)] : []; if (ownerPlays() && holders().length > 1) L.push('The owner has begun to play. Finish what you are at and stop this browser soon.'); return L.length ? '\n' + L.join('\n') : '' }
  const heardSince = (t) => { const s = log.sounds.filter((x) => x.asked >= t || x.t >= t); if (!s.length) return ''; const n = new Map(); for (const x of s) { const k = (x.name && !/^(made|rendered) in/.test(x.name) && x.name) || `${x.kind} ${x.hz ? x.hz + ' Hz' : ''} ${x.stack?.[0]?.fn || ''}`.trim(); n.set(k, (n.get(k) || 0) + 1) } return `\nsounds started: ${[...n].slice(0, 12).map(([k, c]) => (c > 1 ? `${k} ×${c}` : k)).join('; ')}${n.size > 12 ? ` and ${n.size - 12} more` : ''}` }
  const labelOf = (l) => { if (!/^[\w.-]{1,60}$/.test(l || '')) throw new Error('A label is letters, digits, - and _'); return l }

  const commands = {
    async see([file], o) {
      const f = file ? (isAbsolute(file) ? file : join(OUT, /\.(jpe?g|png)$/.test(file) ? file : file + '.jpg')) : join(OUT, 'see.jpg')
      if (!f.startsWith(FILMS + '/')) throw new Error(`Write only inside ${FILMS}`)
      mkdirSync(dirname(f), { recursive: true }); await page.screenshot({ path: f, ...(f.endsWith('.png') ? {} : { type: 'jpeg', quality: 90 }) })
      if (o.grid) await look(['grid', f, String(scale)])
      const L = [f, `page ${size.width}x${size.height}, ${page.url()}`]
      for (const fr of page.frames()) { const r = await fr.evaluate(COLLECT, pointer).catch(() => null); if (!r || !r.items.length) continue; if (page.frames().length > 1) L.push(`-- ${fr === page.mainFrame() ? 'the page itself' : 'a page inside it' + (fr === innermost() ? ' (this is `frame`)' : '')}`); const lie = r.items.filter((i) => i.covered); r.items = r.items.filter((i) => !i.covered); for (const i of r.items.slice(0, 140)) L.push(`${i.press ? 'PRESS' : 'text '} (${i.x},${i.y}) ${i.w}x${i.h}${i.px ? ` ${i.px}px` : ''}${i.off ? ' OFF' : ''} ${i.text ? '"' + i.text + '"' : `<${i.tag}>`}`); if (r.items.length > 140) L.push(`… ${r.items.length - 140} more`); if (lie.length) L.push(`under something else, so not to be pressed: ${lie.length}: ${lie.slice(0, 12).map((i) => `"${i.text.slice(0, 24) || i.tag}" (${i.x},${i.y})`).join(', ')}${lie.length > 12 ? ' …' : ''}`); if (r.cursor) L.push(`pointer at ${pointer.map(Math.round)}: shape "${r.cursor}"`) }
      return L.join('\n')
    },
    async do([js]) { if (!js) throw new Error("do NAME 'JS'"); const t = now(), v = await act(js); await sleep(150); await flush(); return (shown(v) || 'done') + heardSince(t) },
    async moment([label, js], o) {
      labelOf(label); if (!js) throw new Error("moment NAME LABEL 'JS'")
      if (folderSize(OUT) > FOLDER_MAX * 0.95) throw new Error(`${OUT} is nearly 400 MB. Delete what you do not need (the .wav files are the largest).`)
      slow = await pace(); moreOpt = o; const span = +(o.for || 2500), MOST = 32000
      const slowly = await tooSlow(o); if (slowly) await stand()
      await page.evaluate(() => window.__film.frames(true)); await roll(slowly); const begin = now(), realBegin = Date.now(); await rest(slowly ? 400 : 750)
      const noted = now(); let done = false, bad = null, result
      const job = act(js).then((v) => { result = v }, (e) => { bad = e }).finally(() => { done = now() })
      const zero = () => { const now = log.inputs.filter((i) => i.t >= noted - 5); const p = now.find((i) => ['pointerdown', 'keydown', 'wheel'].includes(i.type)); if (p) return [p.t, p.type === 'keydown' ? `the key ${p.key}` : p.type === 'wheel' ? 'the first turn of the wheel' : `the first press, at ${p.x},${p.y}`]; const m = now.find((i) => i.type === 'pointermove'); return m ? [m.t, 'the moment the pointer began to move (nothing was pressed)'] : [noted, 'the start of your JS (no press, no pointer)'] }
      for (;;) { await sleep(60); const n = now(), t = zero()[0]; if (n - begin > MOST) break; if (done && n >= Math.max(t + span, done + 350)) break }
      const end = now(), [t0, how] = zero()
      const intervals = await page.evaluate(() => window.__film.frames(false)).catch(() => [])
      const taken = await halt(); if (slowly) await wake()
      const r = await finish(label, { begin, t0, end, how, noted, intervals, slowly, c: taken, ...(slowly ? { realT0: realBegin } : {}) })
      if (!done) await Promise.race([job, sleep(60_000)])
      const text = words(r); last.text = text.replaceAll(OUT + '/', ''); writeFileSync(join(OUT, label + '.txt'), last.text + '\n')
      return text + (bad ? `\nYour JS failed: ${bad.message}` : '') + (shown(result) ? `\nresult: ${shown(result)}` : '') + (end - begin > MOST ? '\nThe film was cut at 32 seconds.' : '')
    },
    async again([label], o) {
      if (!last || !existsSync(last.meta)) throw new Error('There is no last moment to look at again.')
      const a = ['again', last.meta, join(OUT, labelOf(label || last.label + '-again')), JSON.stringify(o)]; const r = await look(a); writeFileSync(r.sheet.replace(/jpg$/, 'txt'), `${basename(r.sheet)}: ${o.from ?? -150} to ${o.to ?? 'the end'} ms${o.crop ? `, the part ${o.crop}` : ''} of this film:\n${last.text ?? ''}\n`); return r.sheet
    },
    async size([s]) { const [w, h] = String(s).split('x').map(Number); if (!(w > 100 && h > 100)) throw new Error('size NAME 844x390'); await page.setViewportSize((size = { width: w, height: h })); await sleep(400); return `the page is ${w}x${h} now` },
    async sounds([n]) { await flush(); const s = await Promise.all(log.sounds.slice(-(n || 40)).map(named)); return s.map((x) => `${new Date(x.t).toISOString().slice(11, 23)} ${x.kind} ${x.name || (x.hz ? `${x.wave} ${x.hz}→${x.toHz} Hz` : '')} ${x.ms ?? '?'} ms${x.loop ? ' loop' : ''} level ${x.rmsDb ?? '?'} dB, way ${x.wayDb ?? '?'} dB, by ${x.by[0] || '?'}`).join('\n') || 'no sound yet' },
    async stop() { return finishAll('you stopped it') },
  }

  async function finishAll(why) {
    if (closing) return closing
    return (closing = (async () => {
      clearInterval(pouring); clearInterval(idling); const L = [`${name} is closed (${why}).`]
      try { await flush(); await sleep(300); await ctx.storageState({ path: statePath, indexedDB: true }); L.push('What the game had saved is kept: `start` goes on from it, `start --fresh` does not.') } catch (e) { L.push('The save of the game could not be kept: ' + e.message) }
      const end = Date.now(); lay(Infinity); pour(Math.floor((end - T0) * RATE / 1000)); enc.stdin.end(); await encDone
      await b.close().catch(() => {})
      try {
        const sounds = await Promise.all(log.sounds.map(named)); writeFileSync(join(SES, 'sounds.jsonl'), sounds.map((s) => JSON.stringify({ at: Math.round(s.t - T0), ...s })).join('\n') + '\n')
        const list = [...net.values()], meta = { name, url, why, from: new Date(T0).toISOString(), seconds: Math.round((end - T0) / 1000), overs, t0: T0, end, file: sessionFile, out: SES, moments: log.moments, sounds, refused: log.refused, errors: log.errors.map((e) => ({ at: Math.round(e.t - T0), text: e.text })), loaded: { files: list.length, bytes: list.reduce((n, x) => n + x.bytes, 0) }, longFrames: log.longs.length }
        writeFileSync(join(raw, 'session.json'), JSON.stringify(meta)); const r = await look(['session', join(raw, 'session.json')]); L.push(r.text)
      } catch (e) { L.push('The summary of the session failed: ' + e.message) }
      rmSync(raw, { recursive: true, force: true }); rmSync(join(RUN, name + '.json'), { force: true }); rmSync(join(SLOTS, name + '.json'), { force: true })
      setTimeout(() => process.exit(0), 200)
      return L.join('\n')
    })())
  }

  // -- the first picture
  const key = Math.random().toString(36).slice(2)
  await roll(); const wentAt = Date.now()
  try { await page.goto(url, { waitUntil: 'commit', timeout: 60_000 }) } catch (e) { fault('the page did not open: ' + e.message) }
  const until = Date.now() + 20_000; while (Date.now() < until) { await sleep(100); if (Date.now() - wentAt > 2500 && log.pressable && pending <= 0 && Date.now() - netLast > 900) break }
  const origin = await page.evaluate(() => performance.timeOrigin).catch(() => wentAt), loadPath = join(OUT, 'load.json')
  const list = [...net.values()], bytes = list.reduce((n, x) => n + x.bytes, 0), kinds = {}
  for (const x of list) { const k = (kinds[x.type || 'Other'] ??= { files: 0, kB: 0 }); k.files++; k.kB += x.bytes / 1000 } for (const k of Object.values(kinds)) k.kB = Math.round(k.kB)
  const paint = (n) => { const p = log.paints.filter((x) => x.name === n); return p.length ? Math.round(p[p.length - 1].t - origin) : null }
  const lateNet = Math.max(origin, ...list.map((x) => x.to || 0)), gpu = await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g?.getExtension('WEBGL_debug_renderer_info'); const r = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : null; g?.getExtension('WEBGL_lose_context')?.loseContext(); return r }).catch(() => null)
  const load = { url, size, scale, from: goOn ? 'a saved run' : 'nothing saved', firstPictureMs: paint('first-contentful-paint'), largestPictureMs: paint('largest'), canPressMs: log.pressable ? Math.max(Math.round(log.pressable.t - origin), paint('first-contentful-paint') ?? 0) : null, canPress: log.pressable?.text.replace(/\s+/g, ' ') ?? null, allLoadedMs: Math.round(lateNet - origin), files: list.length, kB: Math.round(bytes / 1000), kinds, largest: list.sort((x, y) => y.bytes - x.bytes).slice(0, 8).map((x) => ({ file: x.url.split('/').slice(-2).join('/').slice(0, 90), kB: Math.round(x.bytes / 1000) })), secondsAt20Mbit: Math.round(bytes / 250_000) / 10, throttledMbit: opt.mbit ? +opt.mbit : null, longFrames: log.longs.map((l) => ({ ms: Math.round(l.t - origin), long: l.ms, by: l.scripts[0]?.at })), gpu, sound: 'see load-film.json', loadOfTheMachine: loadavg()[0] }
  let filmText = ''
  if (!existsSync(loadPath) || opt.fresh) { try { moreOpt = { before: 0 }; const r = await finish('load-film', { begin: origin, t0: origin, end: Date.now(), how: 'the moment the browser asked for the page', noted: origin }); load.sheet = r.sheet; filmText = `\n  film of the loading: ${r.sheet}` } catch (e) { filmText = '\n  no film of the loading: ' + e.message } save(loadPath, load) } else await halt()

  // The games' own machinery names its sounds when the page is opened with ?hooks=1; it also counts and records nothing then.
  let names = 'The sounds have the names of their files or of the functions that made them.'
  if (!opt.plain && !/[?&]hooks=/.test(url) && (await page.evaluate(() => document.body?.dataset.pageKind !== undefined).catch(() => false))) {
    const u = new URL(page.url()); u.searchParams.set('hooks', '1'); if (opt.seed) u.searchParams.set('seed', opt.seed); try { await page.goto(u.href, { waitUntil: 'load', timeout: 60_000 }); const t = Date.now(); while (Date.now() - t < 15_000 && (pending > 0 || Date.now() - netLast < 700)) await sleep(100); await sleep(400); names = 'The page is open with ?hooks=1, so that its sounds have their names (--plain leaves that out).' } catch (e) { fault('the page did not open with ?hooks=1: ' + e.message) }
  }

  // -- wait to be spoken to
  let spoken = Date.now(), busy = 0, line = Promise.resolve(), nap
  // While nobody speaks to it, what moves without end stands: a page left open took a whole core of the machine with it.
  const atRest = async (on) => { for (const f of page.frames()) await f.evaluate((on) => {
    if (on) window.__idle = document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().endTime === Infinity)
    for (const a of window.__idle ?? []) on ? a.pause() : a.play()
    if (!on) window.__idle = []
  }, on).catch(() => {}) }
  const doze = () => { if (!busy && !closing) nap = setTimeout(() => { line = line.then(() => busy || closing ? undefined : atRest(true)) }, 1500) }
  const server = createServer((req, res) => {
    if (req.headers['x-film'] !== key) { res.statusCode = 403; res.end('{}'); return }
    let s = ''; req.setEncoding('utf8'); req.on('data', (d) => (s += d)); req.on('end', () => { busy++; spoken = Date.now(); clearTimeout(nap)
      line = line.then(async () => { let a; await atRest(false); try { const { cmd, args, opt: o } = JSON.parse(s); a = { ok: true, text: await commands[cmd](args, o) } } catch (e) { a = { ok: false, text: 'It did not work: ' + (e.message || e) } } if (!closing) a.text += trouble(); res.end(JSON.stringify(a)); busy--; spoken = Date.now(); doze() }) })
  }); server.requestTimeout = 0; server.timeout = 0
  const idling = setInterval(() => { if (!busy && Date.now() - spoken > IDLE) void finishAll('nobody spoke to it for twelve minutes') }, 5000)
  for (const s of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(s, () => void finishAll(`signal ${s}`))
  b.on('disconnected', () => { if (!closing) { console.log('the browser died'); rmSync(join(RUN, name + '.json'), { force: true }); rmSync(join(SLOTS, name + '.json'), { force: true }); process.exit(1) } })
  await new Promise((r) => server.listen(0, '127.0.0.1', r)); doze()
  const hello = `${name} is open: ${url}\n  ${goOn ? 'It goes on from what this name had saved (--fresh begins anew).' : 'Nothing was saved: a first visit.'}\n  first picture after ${load.firstPictureMs} ms, "${load.canPress}" can be pressed after ${load.canPressMs} ms, all loaded after ${load.allLoadedMs} ms: ${load.files} files, ${load.kB} kB (about ${load.secondsAt20Mbit} s on a line of 20 Mbit/s)${filmText}\n  ${names}\n  folder: ${OUT}` + trouble()
  save(join(RUN, name + '.json'), { pid: process.pid, port: server.address().port, key, url, hello })
}

// ---- run inside the page: what can be seen and pressed
function COLLECT(pointer) {
  const W = innerWidth, H = innerHeight, items = [], taken = new Set(), SEL = 'button,a[href],[role=button],[role=link],[role=menuitem],[role=tab],[role=checkbox],[role=switch],[role=slider],input,select,textarea,summary', to = window.__film?.toTop || ((x, y) => [Math.round(x), Math.round(y)])
  const clean = (t) => (t || '').replace(/\s+/g, ' ').trim()
  const under = (el) => { for (let p = el.parentElement; p; p = p.parentElement) if (taken.has(p)) return true; return false }
  const add = (el, press) => {
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.right <= 0 || r.bottom <= 0 || r.left >= W || r.top >= H) return
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return
    const text = clean(el.innerText ?? el.textContent) || clean(el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('alt') || el.value); if (!press && !text) return
    const x0 = Math.max(0, r.left), x1 = Math.min(W, r.right), y0 = Math.max(0, r.top), y1 = Math.min(H, r.bottom); let open = false, at = [(x0 + x1) / 2, (y0 + y1) / 2]
    if (press) for (const [u, v] of [[0.5, 0.5], [0.5, 0.2], [0.2, 0.5], [0.8, 0.5], [0.5, 0.85], [0.12, 0.12]]) { const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * v, h = document.elementFromPoint(px, py); if (h && (el === h || el.contains(h))) { open = true; at = [px, py]; break } }
    const [x, y] = to(at[0], at[1]), [ax, ay] = to(r.left, r.top), [bx, by] = to(r.right, r.bottom), k = (bx - ax) / (el.offsetWidth || r.width)
    taken.add(el); items.push({ press, x, y, w: bx - ax, h: by - ay, px: text ? Math.round(parseFloat(getComputedStyle(el).fontSize) * (Number.isFinite(k) && k > 0 ? k : 1) * 10) / 10 : 0, off: !!el.disabled || el.getAttribute('aria-disabled') === 'true', covered: press && !open, text: text.slice(0, 150), tag: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.dataset?.region ? ` ${el.dataset.region}` : '') })
  }
  const all = [...document.querySelectorAll('body *')].filter((e) => !['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE'].includes(e.tagName))
  for (const el of all) if (!under(el)) { if (el.matches(SEL)) add(el, true); else { const c = getComputedStyle(el).cursor; if (/^(pointer|grab)$/.test(c) || /, ?(pointer|grab)$/.test(c)) { if (!el.parentElement || getComputedStyle(el.parentElement).cursor !== c) add(el, true) } } }
  for (const el of all) if (!taken.has(el) && !under(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) add(el, false)
  items.sort((a, b) => (a.press === b.press ? a.y - b.y || a.x - b.x : a.press ? -1 : 1))
  let cursor = null; if (window === window.top || window.frameElement) { const o = to(0, 0), h = document.elementFromPoint(pointer[0] - o[0], pointer[1] - o[1]); if (h && h.tagName !== 'IFRAME') cursor = getComputedStyle(h).cursor.slice(0, 120) }
  return { items, cursor }
}
function FIND(text) {
  const want = text.replace(/\s+/g, ' ').trim().toLowerCase(), out = [], to = window.__film?.toTop || ((x, y) => [x, y])
  for (const el of document.querySelectorAll('body *')) {
    if (['SCRIPT', 'STYLE'].includes(el.tagName)) continue
    const t = (el.innerText ?? el.textContent ?? '').replace(/\s+/g, ' ').trim().toLowerCase(), l = (el.getAttribute('aria-label') || '').toLowerCase(); if (!t.includes(want) && !l.includes(want)) continue
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) continue
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
    const cx = (Math.max(0, r.left) + Math.min(innerWidth, r.right)) / 2, cy = (Math.max(0, r.top) + Math.min(innerHeight, r.bottom)) / 2, h = document.elementFromPoint(cx, cy), press = !!el.closest('button,a[href],[role=button]')
    const [x, y] = to(cx, cy); out.push({ x, y, w: Math.round(r.width), h: Math.round(r.height), text: (t || l).slice(0, 80), rank: (t === want || l === want ? 0 : 1000) + (press ? 0 : 300) + (h && el.contains(h) ? 0 : 5000) + Math.min(900, (t || l).length - want.length) + Math.min(90, (r.width * r.height) / 20000) })
  }
  return out.sort((a, b) => a.rank - b.rank).slice(0, 12)
}

main().catch((e) => { console.error(e.message || e); if (process.argv[2] === '__browser') console.error(e.stack); process.exitCode = 1; if (process.argv[2] === '__browser') process.exit(1) })
