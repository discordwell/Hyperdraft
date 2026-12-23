// far node reel.mjs <desk|phone> <port> k=v ...: a moment of a match, picture by picture, on a clock of its own (page.clock for the scripts, every animation moved by hand).
// phase= (as look.mjs) deck= foe= seed= key=/breed=/wins= n= place= do=hover|hold|play|open  from=0 to=1800 dt=50 clip=x,y,w,h w=430 cols=6 prefix=
import { open } from '~/tools/browse.mjs'
import { listenIn } from '~/tools/film.mjs'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
const [, , size = 'desk', port = '8631', ...rest] = process.argv
const o = { moves: 0, prefix: 'reel', deck: 'Couch Empire', foe: 'Snack Rush', seed: 5, do: 'play', wait: 3000, phase: '', level: 'regular', from: 0, to: 1800, dt: 50, w: 430, cols: 6, pace: 'normal', ...Object.fromEntries(rest.map((r) => r.split(/=(.*)/s).slice(0, 2))) }
const DECKS = { couch: 'Couch Empire', snack: 'Snack Rush', greg: "Greg's Diary", shadow: 'Shadow Cats', naptime: 'Naptime Tyrants', denial: 'Naptime Denial' }; o.deck = DECKS[o.deck] ?? o.deck; o.foe = DECKS[o.foe] ?? o.foe
const { page, shot, problems, close } = await open({ size, delay: 0 })
await listenIn(page)
const base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((ok) => setTimeout(ok, ms))
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json()
const deal = (k) => api('/api/table', { game: 'cats', deck: o.deck, foe_deck: o.foe, level: o.level, seed: Number(o.seed) + k })
let m = o.id ? await api(`/api/table/${o.id}?since=-1`) : await deal(0); if (!m.id) { console.log(JSON.stringify(m).slice(0, 400)); process.exit(1) }
const mine = async () => { for (let k = 0; k < 200 && !m.over && !(m.turn === 'you' && m.moves.length); k++) { await wait(60); m = await api(`/api/table/${m.id}?since=${m.last - 1}&wait=1`) } }
const board = () => m.steps?.at(-1)?.board
const clever = (pick) => { const b = board(), num = (x) => b.marks[x.source]?.number ?? b.marks[x.source]?.sunbeam ?? 0, wins = pick.filter((x) => b.marks[x.source]?.wins)
  if (b.phase === 'answer') return wins.length ? wins.sort((x, y) => num(x) - num(y))[0] : [...pick].sort((x, y) => num(x) - num(y))[0]
  if (b.phase === 'lead') { const at = b.you.counts.bowl < 4 ? 'bowl' : 'sunbeam'; return pick.filter((x) => x.placement === at).sort((x, y) => num(y) - num(x))[0] ?? pick[0] }
  return pick[0] }
const step = async (i) => { const pick = m.moves.filter((x) => !x.why_not), mv = o.ahead ? clever(pick) : pick[(i * 7 + 3) % pick.length]; m = await api(`/api/table/${m.id}/move`, { move: mv.id, at: m.last }) }
await mine(); let i = 0
const fit = (h) => { const b = board(); return (!o.breed || b.cards[h].breed === o.breed) && (!o.key || b.cards[h].key === o.key) && (b.phase !== 'answer' || o.wins === undefined || b.marks[h]?.wins === (o.wins !== '0')) && (o.by === undefined || Math.abs((b.marks[h]?.number ?? 0) - (b.marks[h]?.against ?? 0)) >= Number(o.by)) }
const picky = o.breed || o.key || o.wins !== undefined || o.by !== undefined
const want = () => (!o.ahead || (board()?.you.score ?? 0) >= (board()?.foe.score ?? 0) + Number(o.ahead)) && (!picky || board()?.you.hand.some(fit)) && new RegExp(o.phase).test(`${board()?.phase} ${board()?.trick?.place ?? ''} ${board()?.trick?.covered ? 'covered' : ''} ${board()?.you.sick || board()?.foe.sick ? 'sick' : ''} n${board()?.you.hand.length} b${board()?.you.counts.bowl} r${board()?.turn}.`)
for (let k = 1; k < 60 && !o.id; k++) {
  for (i = 0; i < 60 && !m.over && (i < Number(o.moves) || ((o.phase || picky) && !want())); i++) { await step(i + k); await mine() }
  if (!(o.phase || picky) || !m.over) break
  m = await deal(k); await mine()
}
const phone = size === 'phone'
if (o.still) await page.emulateMedia({ reducedMotion: 'reduce' })
await page.addInitScript(([intro, pace]) => { try { if (!intro) localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); localStorage.setItem('hyperdraft:table:pace', JSON.stringify(pace)) } catch {} }, [!!o.intro, o.pace])
await page.clock.install()
await page.goto(`${base}/play/${m.id}`)
if (o.do !== 'open') { await page.waitForSelector('.cats-thing', { timeout: 20000 }); await wait(Number(o.wait)) }
const dir = `./shots/${o.prefix}`; mkdirSync(dir, { recursive: true })
const box = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } }, sel)
const b = board(), hand = b?.you.hand ?? [], id = (picky ? hand.find(fit) : hand[Number(o.n ?? 1)]) ?? hand[0]
// ---- the clock
let t = 0; const frames = []
const hush = () => page.evaluate(() => { for (const a of document.getAnimations()) if (a.playState === 'running') a.pause() })
const tick = async (dt) => {
  await page.clock.runFor(dt)
  await page.evaluate((dt) => { for (const a of document.getAnimations()) { if (a.playState === 'finished') continue; const old = a.__mine; if (!old) { a.__mine = true; a.pause(); a.currentTime = a.startTime === null && a.currentTime ? a.currentTime : 0; continue } const end = a.effect?.getComputedTiming().endTime ?? Infinity, to = (a.currentTime ?? 0) + dt; if (to >= end) a.finish(); else a.currentTime = to } }, dt)
  t += dt
}
const clip = o.clip ? Object.fromEntries(o.clip.split(',').map(Number).map((v, k) => ['xywh'[k] === 'w' ? 'width' : 'xywh'[k] === 'h' ? 'height' : 'xywh'[k], v])) : undefined
const snap = async (at) => { const path = `${dir}/${String(frames.length).padStart(3, '0')}.png`; await page.screenshot({ path, ...(clip ? { clip } : {}) }); frames.push([at, path]) }
await page.clock.pauseAt(Date.now() + 5000); await hush()
await page.evaluate(() => { window.__film?.log.splice(0) })
const p = id ? await box(`[data-thing="${id}"]`) : null
const to = o.place ? await box(`[data-place="${o.place}"]`) : phone ? { x: 190, y: 430 } : { x: 760, y: 640 }
let mark = 0
const run = async () => { mark = t; const t0 = await page.evaluate(() => performance.now()); while (t - mark < Number(o.to)) { await tick(Number(o.dt)); if (t - mark >= Number(o.from)) await snap(t - mark) } return t0 }
let t0
const heard = async () => (await page.evaluate(() => (window.__film?.log ?? []).map((s) => ({ ...s, ms: s.ms - performance.timeOrigin }))))
if (o.do === 'open') { t0 = await run() }
else if (o.do === 'watch') { t0 = await run() }
else if (o.do === 'hover') { await page.mouse.move(p.x - 5, p.y - 4); await page.mouse.move(p.x, p.y); t0 = await run() }
else { // take it up, carry it, and let go when `do=play`
  if (phone && o.tap) { await page.touchscreen.tap(p.x, p.y); await tick(400) }
  await page.mouse.move(p.x, p.y); await tick(100); await page.mouse.down()
  const steps = 10
  if (o.do === 'hold') { mark = t; t0 = await page.evaluate(() => performance.now()) }
  for (let k = 1; k <= steps; k++) { await page.mouse.move(p.x + (to.x - p.x) * k / steps, p.y + (to.y - p.y) * k / steps); await tick(Number(o.dt)); if (o.do === 'hold') await snap(t - mark) }
  if (o.do === 'hold') { while (t - mark < Number(o.to)) { await tick(Number(o.dt)); await snap(t - mark) } }
  else {
    for (let k = 0; k < 8; k++) { await tick(100); await wait(60) }
    await page.mouse.up(); for (let k = 0; k < 40; k++) { if (await page.evaluate(() => !document.querySelector('.t-held'))) break; await wait(50); await tick(10) }
    if (o.till) { for (let k = 0; k < 400; k++) { if (await page.evaluate((s) => !!document.querySelector(s), o.till)) break; await tick(25); await wait(10) } }
    t0 = await run()
  }
}
const sounds = (await heard()).filter((s) => s.ms >= t0 - 700).map((s) => `${Math.round(s.ms - t0)} ${s.name} x${s.gain}`)
console.log(m.id, 'takes', b?.cards[id]?.key, b?.cards[id]?.breed, 'phase', b?.phase, JSON.stringify(b?.trick)?.slice(0, 200)); console.log('heard:', sounds.join(' | '))
writeFileSync(`${dir}/list.json`, JSON.stringify({ frames, w: Number(o.w), cols: Number(o.cols), sounds }))
execFileSync(`${process.env.HOME}/venv/bin/python`, ['~/lab/cats-polish/sheet.py', dir])
console.log((await problems()).filter((x) => !x.startsWith('off')).join('\n'))
await close()
