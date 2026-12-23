// node act.mjs <desk|phone> <seed> <name> act...   acts on a scene (or a seeded match) with a real pointer
import { open, SIZES } from '~/tools/browse.mjs'
if (process.env.PHONE) { const [width, height] = process.env.PHONE.split('x').map(Number); SIZES.phone = { width, height } }
const [, , size, seed, name, ...acts] = process.argv
const DECKS = { 920050: ["dawn", "storm"], 920051: ["dawn", "storm"], 920052: ["dawn", "storm"], 920053: ["storm", "dawn"], 920020: ["dawn", "storm"], 920018: ['storm', 'fen'], 920002: ['dawn', 'thieves'], 920004: ['dawn', 'storm'], 920006: ['storm', 'fen'], 920008: ['orchard', 'storm'], 920010: ['storm', 'fen'], 920012: ['storm', 'fen'], 920014: ['dawn', 'storm'], 920016: ['dawn', 'storm'] }[seed] ?? (process.env.DECKS?.split(',') ?? ['storm', 'fen'])
const base = `http://127.0.0.1:${process.env.PORT ?? 8291}`, touch = size === 'phone'
const { page, shot, problems, close } = await open({ size, delay: 60 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
page.setDefaultTimeout(60000)
if (process.env.DSF) await (await page.context().newCDPSession(page)).send('Emulation.setDeviceMetricsOverride', { ...SIZES[size], deviceScaleFactor: Number(process.env.DSF), mobile: size === 'phone' })
await page.addInitScript(() => { const RN = performance.now.bind(performance), DN = Date.now, ST = window.setTimeout.bind(window), raf = window.requestAnimationFrame.bind(window); let k = 1, base = RN(), at = base; const d0 = DN() - base, v = () => at + (RN() - base) / k
  performance.now = v; Date.now = () => Math.round(d0 + v()); window.__slow = (f) => { at = v(); base = RN(); k = f }; window.setTimeout = (f, ms, ...a) => ST(f, (ms || 0) * k, ...a); window.requestAnimationFrame = (cb) => raf(() => cb(v())) })
await page.addInitScript(() => { window.__heard = []; const st = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { window.__heard.push(`${Math.round(performance.now())} ${this.buffer?.__name ?? this.buffer?.duration.toFixed(2)}`); return st.apply(this, a) } })
let K = 1
await page.goto(`${base}/draft/kindling`, { waitUntil: 'commit' }); await page.waitForSelector('.t-table'); await page.evaluate((p) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['kindling'])); localStorage.setItem('hyperdraft:table:pace', JSON.stringify(p)) }, process.env.PACE ?? 'normal')
const id = process.env.MATCH ?? await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['kindling'])); localStorage.setItem('hyperdraft:table:pace', '"normal"')
  return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'kindling', level: process.env.LEVEL ?? 'regular', seed: Number(seed), deck: DECKS[0], foe_deck: DECKS[1] })
await page.goto(`${base}/play/${id}`, { waitUntil: 'commit' }); await page.waitForSelector('.t-play')
const get = () => page.evaluate(async (id) => (await (await fetch(`/api/table/${id}?since=-1`)).json()), id)
const settle = async () => { for (let i = 0; i < 300; i++) { if (await page.evaluate(() => !document.querySelector('.t-play')?.hasAttribute('data-watching'))) break; await wait(150) } await wait(500) }
await settle(); await wait(1500)
const cdp = touch ? await page.context().newCDPSession(page) : null
const down = (x, y) => touch ? cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }) : page.mouse.move(x, y).then(() => page.mouse.down())
const move = (x, y) => touch ? cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] }) : page.mouse.move(x, y)
const up = () => touch ? cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) : page.mouse.up()
/** "name" or "name#2" of a thing on the board; "x,y"; "place:bench"; ".css"; with "@fx,fy" a part of its box. */
const find = async (what) => {
  const [who, part] = what.split('@'); const [fx, fy] = (part ?? '.5,.5').split(',').map(Number)
  if (/^\d+,\d+$/.test(who)) { const [x, y] = who.split(',').map(Number); return { x, y } }
  const b = (await get()).steps.at(-1).board
  return page.evaluate(([who, cards, fx, fy]) => {
    let e
    if (/^[.[]/.test(who)) e = document.querySelector(who)
    else if (who.startsWith('place:')) e = [...document.querySelectorAll('[data-place]')].find((x) => x.dataset.place === who.slice(6))
    else { const [n, k = '1'] = who.split('#'); e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].filter((x) => cards[x.dataset.thing]?.name === n)[k - 1] }
    if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width * fx, y: r.top + r.height * fy }
  }, [who, Object.fromEntries(Object.entries(b.cards).map(([k, c]) => [k, { name: c.name }])), fx, fy])
}
let from = { x: 0, y: 0 }
const glide = async (to, n = 14, ms = 16) => { const a = from; for (let i = 1; i <= n; i++) { await move(a.x + (to.x - a.x) * i / n, a.y + (to.y - a.y) * i / n); await wait(ms) } from = to }
for (const a of acts) {
  const [verb, ...rest] = a.split('='), arg = rest.join('=')
  if (verb === 'shot') { console.log(await shot(`${name}-${arg}`)); continue }
  if (verb === 'wait') { await wait(+arg); continue }
  if (verb === 'rec') { // rec=on ... rec=<ms between pictures>,<n>: what was seen since, as pictures
    globalThis.rc ??= await page.context().newCDPSession(page)
    if (arg === 'on') { globalThis.fr = []; rc.removeAllListeners('Page.screencastFrame'); rc.on('Page.screencastFrame', (f) => { fr.push([f.metadata.timestamp * 1000, f.data]); rc.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) }); await rc.send('Page.startScreencast', { format: 'jpeg', quality: 80 }); continue }
    await rc.send('Page.stopScreencast'); const [ms, n] = arg.split(',').map(Number), t0 = fr[0]?.[0] ?? 0; let k = 0
    console.log('FRAMES', fr.length, 'in', Math.round((fr.at(-1)?.[0] ?? 0) - t0), 'ms')
    const fs = await import('node:fs'); for (let i = 0; i < n; i++) { while (k + 1 < fr.length && fr[k + 1][0] <= t0 + i * ms) k++; if (fr[k]) fs.writeFileSync(`./shots/${name}-r${String(i).padStart(2, '0')}.png`, Buffer.from(fr[k][1], 'base64')) } continue }
  if (verb === 'slow') { K = +arg; globalThis.an ??= await page.context().newCDPSession(page); await an.send('Animation.enable'); await an.send('Animation.setPlaybackRate', { playbackRate: 1 / K }); await page.evaluate((k) => window.__slow(k), K); continue }
  if (verb === 'go') { // go=<name>,<ms>: all pictures of so many ms of the page's own time, for sheet.py
    globalThis.rc ??= await page.context().newCDPSession(page); const [nm, ms] = arg.split(','), out = [], fs = await import('node:fs'), dir = `./shots/${name}-${nm}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true })
    rc.removeAllListeners('Page.screencastFrame'); rc.on('Page.screencastFrame', (f) => { out.push([f.metadata.timestamp * 1000, f.data]); rc.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) }); const t0 = Date.now(); await rc.send('Page.startScreencast', { format: 'jpeg', quality: 80 })
    globalThis.rolling = { ms: +ms, out, dir, t0 }; continue }
  if (verb === 'cut') { const { ms, out, dir, t0 } = globalThis.rolling; await wait(Math.max(0, ms * K - (Date.now() - t0))); await rc.send('Page.stopScreencast'); const fs = await import('node:fs'); for (const [t, d] of out) fs.writeFileSync(`${dir}/${String(Math.max(0, Math.round((t - t0) / K))).padStart(5, '0')}.jpg`, Buffer.from(d, 'base64')); console.log('PICTURES', out.length, dir); continue }
  if (verb === 'heard') { const h = await page.evaluate(() => window.__heard.splice(0)); if (arg !== 'drop') { const t = parseInt(h[0]); console.log('HEARD', h.map((x) => { const [a, n] = x.split(' '); return `${n}@${a - t}` }).join(' ')) } continue }
  if (verb === 'calm') { await page.emulateMedia({ reducedMotion: 'reduce' }); await wait(300); continue }
  if (verb === 'id') { console.log('ID', id); continue }
  if (verb === 'pace') { await page.evaluate((v) => localStorage.setItem('hyperdraft:table:pace', JSON.stringify(v)), arg); continue }
  if (verb === 'film') { const [ms, n] = arg.split(',').map(Number); for (let i = 0; i < n; i++) { await shot(`${name}-f${String(i).padStart(2, '0')}`); await wait(ms) } continue }
  if (verb === 'time') { const t = Date.now(); await wait(300); await settle(); console.log('WATCHED', Date.now() - t, 'ms'); continue }
  if (verb === 'board') { const p = await get(), b = p.steps.at(-1).board, c = (i) => { const x = b.cards[i]; return x ? `${i}:${x.name}${x.health !== undefined ? ` ${x.health}/${x.full_health ?? x.health}` : ''}${x.lights?.length ? ` [${x.lights}]` : ''}` : i }
    for (const w of ['foe', 'you']) console.log(w, 'candles', b[w].candles, '| front', c(b[w].front), '| bench', b[w].bench.map(c).join('; '), '| ghosts', (b[w].ghosts ?? []).map(c).join('; '), '| deck', b[w].deck_size ?? b[w].deck?.length); console.log('hand', b.you.hand.map(c).join('; '), '| turn', p.turn, 'over', JSON.stringify(p.over)); continue }
  if (verb === 'settle') { await settle(); continue }
  if (verb === 'moves') { console.log((await get()).moves.filter((m) => !m.why_not && (!arg || m.kind === arg)).map((m) => `${m.id}  ${m.label}`).join('\n')); continue }
  if (verb === 'offs') { console.log((await get()).moves.filter((m) => m.why_not).map((m) => `${m.label}: ${m.why_not}`).join('\n')); continue }
  if (verb === 'log') { const p = await get(); console.log(p.steps.slice(-(+arg || 5)).map((s) => `${s.n} ${s.by} ${s.kind}: ${s.label}`).join('\n')); continue }
  if (verb === 'last') { const p = await get(); console.log('LAST', p.steps.at(-1).kind, p.steps.at(-1).label, '| hand', p.steps.at(-1).board.you.hand.map((h) => p.steps.at(-1).board.cards[h].name).join(', '), '| bench', p.steps.at(-1).board.you.bench.map((h) => p.steps.at(-1).board.cards[h].name).join(', ')); continue }
  if (verb === 'note') { console.log('NOTE', await page.evaluate(() => [...document.querySelectorAll('.t-note, [class*=note]')].map((e) => e.textContent))); continue }
  if (verb === 'eval') { console.log(JSON.stringify(await page.evaluate(arg))); continue }
  if (verb === 'key') { await page.keyboard.press(arg); await wait(300); continue }
  if (verb === 'up') { await up(); await wait(arg === '0' ? 0 : 700); continue }
  if (verb === 'drag' || verb === 'pull') { const [A, B] = arg.split('>'); const p = await find(A), q = await find(B); if (!p || !q) { console.log('NOT THERE', arg); continue }
    from = p; await down(p.x, p.y); await glide(q, touch ? 9 : 14, 14); if (verb === 'drag') await wait(700); else { await up(); await wait(900) } continue }
  const p = await find(arg); if (!p) { console.log('NOT THERE', arg); continue }
  if (verb === 'hover') { from = p; await page.mouse.move(p.x - 3, p.y); await page.mouse.move(p.x, p.y); await wait(900) }
  else if (verb === 'tap') { from = p; if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); await wait(700) }
  else if (verb === 'down') { from = p; await down(p.x, p.y); await wait(40) }
  else if (verb === 'to') { await glide(p); await wait(700) }
  else if (verb === 'hold') { await down(p.x, p.y); await wait(900); await up(); await wait(400) }
}
console.log(await problems()); await close()
