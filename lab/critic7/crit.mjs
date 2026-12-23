// node crit.mjs desk|phone <port>  : a browser that stays and runs what is posted to it
import { open } from '~/tools/browse.mjs'
import http from 'node:http'
const [, , size, port] = process.argv, base = 'http://127.0.0.1:9660'
const dir = '~/lab/critic7/a'
const B = await open({ size, delay: 20, dir })
const { page, shot, problems } = B, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const H = { page, shot, problems, wait, id: null, size, keep: {} }
H.start = async (m, pace = 'fast') => {
  await page.goto(`${base}/draft/${m.game}`); await wait(800)
  H.id = await page.evaluate(async ([m, pace]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ [m.game]: null })); if (pace) localStorage.setItem('hyperdraft:table:pace', JSON.stringify(pace)); else localStorage.removeItem('hyperdraft:table:pace')
    return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, [{ level: 'regular', seed: 7, ...m }, pace])
  await H.go(H.id); return H.id }
H.go = async (id) => { H.id = id; await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await wait(2500) }
H.now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return p }, H.id)
H.moves = async () => { const s = await H.now(); return { last: s.last, turn: s.turn, over: s.over, moves: s.moves.map((m) => [m.id, m.kind, m.label, m.source, m.placement, m.targets.join(','), m.why_not ?? ''].join(' | ')) } }
H.steps = (since) => page.evaluate(async ([i, l]) => (await (await fetch(`/api/table/${i}?since=${l}`)).json()).steps.map((s) => [s.kind, s.label, s.by ?? s.seat ?? '', JSON.stringify((s.beats ?? []).map((b) => b.says ?? b.words ?? b.kind))].join(' | ')), [H.id, since])
H.post = async (move) => { const s = await H.now(); await page.evaluate(async ([i, move, last]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at: last }) }) }, [H.id, move, s.last]); await page.reload(); await page.waitForSelector('.t-play'); await wait(1500) }
H.mine = async (ms = 60000) => { const t = Date.now(); while (Date.now() - t < ms) { const s = await H.now(); if (s.over) return 'over'; if (s.turn === 'you' && await page.evaluate(() => !document.querySelector('.t-play')?.hasAttribute('data-watching'))) { await wait(300); return 'you' } await wait(150) } return 'late' }
H.box = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, t: r.top, w: r.width, h: r.height } }, sel)
H.at = (id) => H.box(`.t-board [data-thing="${id}"]:not([data-ghost])`)
// what is told now
H.told = () => page.evaluate(() => [...document.querySelectorAll('.t-read')].filter((e) => e.getBoundingClientRect().width).map((e) => { const r = e.querySelector('.t-read-words')?.getBoundingClientRect() ?? e.getBoundingClientRect(); return { box: [r.left, r.top, r.width, r.height].map(Math.round), text: e.innerText.replace(/\s*\n\s*/g, ' / ') } }))
// point at x, y: how long until it is told, and what
H.point = async (x, y, max = 1500) => {
  await H.away(); 
  if (size === 'phone') { const c = H.cdp ??= await page.context().newCDPSession(page); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); }
  else await page.mouse.move(x, y, { steps: 3 })
  const t = Date.now(); let told = []; while (Date.now() - t < max) { told = await H.told(); if (told.length) break; await wait(30) } const ms = Date.now() - t; if (told.length) { await wait(250); told = await H.told() }
  return { ms: told.length ? ms : null, told } }
H.lift = async () => { if (H.cdp) await H.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }).catch(() => {}) }
H.away = async () => { if (size === 'phone') { await H.lift(); await wait(60); if ((await H.told()).length) { await page.keyboard.press('Escape'); await wait(120) } if ((await H.told()).length) { await page.touchscreen.tap(3, 3); await wait(200) } } else { await page.mouse.move(2, 400); await wait(140) } }
// every sign on the board
H.signs = () => page.evaluate(() => { const out = [], seen = new Set()
  for (const e of document.querySelectorAll('.t-play [data-say], .t-play [title], .t-play [aria-label], .t-play .t-stat, .t-play button, .t-play svg, .t-play [data-place], .t-play [data-thing]')) {
    const r = e.getBoundingClientRect(); if (!r.width || r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
    if (e.matches('svg') && e.closest('[data-say], [title], [aria-label]') ) continue
    const on = e.closest('[data-thing]'), k = [Math.round(r.left / 3), Math.round(r.top / 3), Math.round(r.width / 6)].join(); if (seen.has(k) && !e.dataset.say) continue; seen.add(k)
    out.push({ tag: e.tagName.toLowerCase(), cls: String(e.className?.baseVal ?? e.className).split(' ')[0], thing: e.dataset?.thing ?? '', on: on && on !== e ? on.dataset.thing : '', label: e.getAttribute('aria-label') ?? '', say: e.dataset?.say ?? e.getAttribute('title') ?? '', text: (e.innerText ?? '').replace(/\s+/g, ' ').slice(0, 60), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height) }) }
  return out })
H.sweep = async (list) => { const out = []; for (const s of list) { const p = await H.point(s.x, s.y); out.push(`${s.cls}${s.thing ? '#' + s.thing : ''} [${s.x},${s.y} ${s.w}x${s.h}] "${s.text || s.label}" -> ${p.ms ?? 'NOTHING'} ${p.told.map((t) => t.text).join(' || ')}${p.told[0] && covers(p.told[0].box, s) ? ' [COVERS]' : ''}`) } await H.away(); return out }
const covers = (b, s) => { const w = Math.min(b[0] + b[2], s.x + s.w / 2) - Math.max(b[0], s.x - s.w / 2), h = Math.min(b[1] + b[3], s.y + s.h / 2) - Math.max(b[1], s.y - s.h / 2); return w > 4 && h > 4 && w * h > 0.25 * s.w * s.h }
H.lead = async (from, tos, name) => { // drag from thing to things/points, stop before letting go
  const p = typeof from === 'string' ? await H.at(from) : from; await page.mouse.move(p.x, p.y); await wait(60); await page.mouse.down(); const g = typeof tos === 'string' ? await H.at(tos) : tos
  for (let i = 1; i <= 8; i++) { await page.mouse.move(p.x + (g.x - p.x) * i / 8, p.y + (g.y - p.y) * i / 8); await wait(16) } await wait(900); if (name) await shot(name); return g }
const F = Object.getPrototypeOf(async function () {}).constructor
http.createServer((q, a) => { let b = ''; q.on('data', (d) => b += d); q.on('end', async () => { try { const r = await new F('H', `with (H) { return (async () => { ${b} })() }`)(H); a.end(typeof r === 'string' ? r : Array.isArray(r) && r.every((x) => typeof x === 'string') ? r.join('\n') : JSON.stringify(r, null, 1) ?? 'ok') } catch (e) { a.end('ERR ' + String(e.stack).slice(0, 600)) } if (b.trim() === 'QUIT') { await B.close(); process.exit() } }) }).listen(Number(port), '127.0.0.1')
