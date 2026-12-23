// slow.mjs <port> <game> <desk|phone> <out> [seed] [deck] [foe] [acts=hand|blow|...]: a live match by a clock that stands still between pictures; one picture each DT ms of the page's own time
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
const [port, game, size, out, seed = '7', deck = '-', foe = '-', acts = 'hand', DTs = '33'] = process.argv.slice(2), DT = Number(DTs)
const SIZES = { desk: { width: 1728, height: 934 }, phone: { width: 390, height: 844 } }, touch = size === 'phone', dir = `/tmp/hand/slow/${out}`; mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), c = await b.newContext({ viewport: SIZES[size], hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 }), page = await c.newPage(), base = `http://127.0.0.1:${port}`
const wrong = []; page.on('pageerror', (e) => wrong.push(String(e).slice(0, 300)))
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/${game}`)
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game, level: 'regular', seed: Number(seed), ...(deck !== '-' && { deck }), ...(foe !== '-' && { foe_deck: foe }) })
const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, over: p.over, moves: p.moves.filter((m) => !m.why_not), off: p.moves.filter((m) => m.why_not) } }, id)
const send = (move, at) => page.evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }) }, [id, move, at])
const mine = async () => { for (let i = 0; i < 300; i++) { const s = await now(); if (s.over || s.turn === 'you') return s; await wait(100) } }
// on to a turn with something to do: `skip` moves of the first kind that is there
const skip = Number(process.env.SKIP ?? 0), want = process.env.WANT ? new RegExp(process.env.WANT) : null
let s = await mine()
for (let i = 0; i < 80 && !s.over; i++) {
  if (want ? s.moves.some((m) => want.test(m.kind) && m.source && (process.env.TARGETS === undefined || m.targets.length == process.env.TARGETS)) : i >= skip && s.moves.some((m) => m.source && !/toss|swap/.test(m.kind))) break
  const plays = s.moves.filter((m) => m.source && !/toss|swap|back under/.test(m.kind) && !(want && /attack/.test(m.kind))), m = plays[0] ?? s.moves.find((m) => /end|pass|done|keep/.test(m.kind)) ?? s.moves[0]
  await send(m.id, s.last); s = await mine()
}
await page.clock.install(); await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(3500)
for (let i = 0; i < 25; i++) { await page.clock.runFor(200); await wait(30) }
await page.clock.pauseAt(new Date(Date.now() + 3600e3)); for (let i = 0; i < 12; i++) { await page.clock.runFor(100); await wait(40) }
await page.evaluate(() => { const at = new WeakMap(); window.__step = (ms) => { for (const a of document.getAnimations()) { try {
  if (!at.has(a)) { at.set(a, Number(a.currentTime ?? 0)); a.pause(); at.set(a, 0); a.currentTime = 0; continue }
  const end = a.effect?.getComputedTiming().endTime ?? Infinity, t = at.get(a) + ms; at.set(a, t); if (t >= end) a.finish(); else a.currentTime = t } catch { } } } })
let n = 0; const said = []
const step = async (say, times = 1, real = 0) => { for (let i = 0; i < times; i++) { await page.clock.runFor(DT); await page.evaluate((ms) => window.__step(ms), DT); if (real) await wait(real); await page.screenshot({ path: `${dir}/${String(n).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 72 }); said.push(say); n++ } }
const box = (i) => page.evaluate((i) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === i), r = e?.getBoundingClientRect(); return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : null }, i)
const spot = async (m) => (m.targets[0] ? box(m.targets[0]) : m.placement !== null ? page.evaluate((p) => { const e = [...document.querySelectorAll('.t-board [data-place]')].find((x) => x.dataset.place === p) ?? [...document.querySelectorAll('.t-board [data-row]')].find((x) => p.startsWith(x.dataset.row)), r = e?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null }, m.placement) : null) ?? { x: SIZES[size].width / 2, y: SIZES[size].height * 0.45 }
const cdp = touch ? await c.newCDPSession(page) : null
const down = (p) => (touch ? cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] }) : page.mouse.down()), move = (p) => (touch ? cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: p.x, y: p.y }] }) : page.mouse.move(p.x, p.y)), up = () => (touch ? cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) : page.mouse.up())
const glide = async (a, z, k, say) => { for (let i = 1; i <= k; i++) { const t = i / k, e = t * t * (3 - 2 * t); await move({ x: a.x + (z.x - a.x) * e, y: a.y + (z.y - a.y) * e }); await step(say) } }
s = await now(); const hand = async () => { const out = []; for (const m of s.moves) { const e = m.source && await page.evaluate((i) => !!document.querySelector(`[data-hand] [data-thing="${CSS.escape(i)}"], .t-hand-card[data-thing="${CSS.escape(i)}"]`), m.source); if (e) out.push(m) } return out }
const inHand = await hand(), play = inHand.find((m) => !m.targets.length) ?? inHand[0]
if (acts.includes('hand') && play) {
  const a = await box(play.source), z = await spot(play); if (!touch) await page.mouse.move(a.x - 160, a.y - 220); await step('before')
  if (!touch) { await glide({ x: a.x - 160, y: a.y - 220 }, a, 4, 'comes over the hand'); await step('over it', 5) }
  await down(a); await glide(a, { x: a.x + 30, y: a.y - 170 }, 5, 'lifts it'); await step('holds', 2)
  await glide({ x: a.x + 30, y: a.y - 170 }, { x: a.x - 20, y: a.y - 6 }, 5, 'back to the hand'); await step('there', 2); await up(); await step('let go over the hand', 9)
  const a2 = await box(play.source); if (!touch) await move(a2); await step('over it again', 2); await down(a2); await glide(a2, z, 9, 'to its place'); await step('over its place', 6, 40); await up(); await step('let go: goes down', 14, 60)
}
if (acts.includes('blow')) {
  const m = s.moves.find((x) => /attack|strike/.test(x.kind) && x.source && x.targets.length) ; if (m) { const a = await box(m.source), z = await box(m.targets[0]); if (!touch) await page.mouse.move(a.x, a.y); await step('before', 2); await down(a); await glide(a, z, 6, 'aims'); await step('over', 4, 40); await up(); await step(`let go: ${m.label}`, 26, 50) } else said.push('no blow')
}
if (acts.includes('end')) { const e = page.locator('.t-controls .t-end').first(), r = await e.boundingBox(); await move({ x: r.x + r.width / 2, y: r.y + r.height / 2 }); await step('before', 1); await down({ x: r.x + r.width / 2, y: r.y + r.height / 2 }); await up(); await step('ends the turn', Number(process.env.LONG ?? 60), 40) }
if (acts.includes('draw')) { const e = page.locator('.t-controls .t-end').first(); const count = () => page.evaluate(() => document.querySelectorAll('[data-hand] .t-hand-card, .pk-hand .t-hand-card').length), k = await count(); await page.evaluate(() => document.querySelector('.t-controls .t-end')?.click()); let r = 0
  for (; r < 900 && (await count()) <= k; r++) { await page.clock.runFor(DT); await page.evaluate((ms) => window.__step(ms), DT); await wait(12); if (r % 12 === 11) await page.evaluate(() => document.querySelector('.t-next')?.click()) }
  await step(`drawn after ${r * DT} ms`, 34, 30) }
writeFileSync(`${dir}/said.json`, JSON.stringify({ DT, said, wrong, game, label: play?.label }))
console.log(out, game, 'pictures', n, 'errors', wrong.length, wrong[0] ?? '', play?.label ?? ''); await b.close()
