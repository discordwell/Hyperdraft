// drive.mjs <port> <size> <deck> <foe> <seed> <moves> <tag> [slow]   plays through the page and photographs what is new
import { open } from '~/tools/browse.mjs'
const [, , port, size, deck, foe, seed, count, tag, slow] = process.argv
const base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
const { page, shot, problems, close } = await open({ size, delay: 60 })
await page.goto(`${base}/draft`)
const id = await page.evaluate(async ([m, pace]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])); localStorage.setItem('hyperdraft:table:pace', JSON.stringify(pace))
  return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, [{ game: 'scp', level: process.env.LEVEL ?? 'regular', seed: Number(seed), deck, foe_deck: foe }, slow ? 'normal' : 'fast'])
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await wait(1800)
let n = 0; const seen = new Map(), out = []
const snap = async (name, most = 1) => { const k = seen.get(name) ?? 0; if (k >= most) return; seen.set(name, k + 1); const f = `${tag}-${String(out.length).padStart(2, '0')}-${name}`; out.push(f); await shot(f) }
const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, over: p.over, moves: p.moves.filter((m) => !m.why_not) } }, id)
const state = () => page.evaluate(() => ({ watching: document.querySelector('.t-play')?.hasAttribute('data-watching'), reveal: document.querySelector('.scp-reveal:not([data-gone])')?.dataset.outcome, scene: document.querySelector('.scp-scene:not([data-gone])')?.dataset.state, card: !!document.querySelector('.t-announce-card'), spread: !!document.querySelector('.scp-spread'), beat: !!document.querySelector('[data-breaking]') }))
const watch = async () => { for (let i = 0; i < 700; i++) { const v = await state()
  if (v.reveal) { await wait(150); await snap('tear-' + v.reveal, 1); await wait(700); if ((await state()).reveal) await snap('reveal-' + v.reveal, 2) }
  else if (v.beat) await snap('breaking', 2); else if (v.spread) await snap('spread', 2); else if (v.card) await snap('announce', 3); else if (v.scene && v.watching) await snap('scene-watch-' + v.scene, 2)
  const s = await now(); if (s.over) return s; if (s.turn === 'you' && !v.watching) return s; await wait(90) } return null }
const mid = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null }, sel)
const esc = (s) => String(s).replace(/["\\]/g, '\\$&')
const thing = async (t) => { let was; for (let i = 0; i < 14; i++) { const p = await page.evaluate((id) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return null; const r = e.getBoundingClientRect(); for (const [a, b] of [[.5, .5], [.2, .5], [.8, .5], [.5, .2], [.1, .3], [.5, .85], [.1, .8]]) { const x = r.left + r.width * a, y = r.top + r.height * b; if (document.elementFromPoint(x, y)?.closest('[data-thing]') === e) return { x, y } } return { x: r.left + r.width / 2, y: r.top + r.height / 2, covered: 1 } }, t); if (!p || was && Math.hypot(p.x - was.x, p.y - was.y) < 1) return p; was = p; await wait(60) } return was }
const RANK = { lock: 0, break: 1, close: 1, open: 1, take: 2, pick: 1, drop: 1, way: 5, back: 8, leave: 6, use: 3, play: 2, run: 3.2, lay: 2.4, door: 2.8, heat: 3, gain: 4, draw: 4.2, end_turn: 9 }
const errs = new Set()
await snap('start')
for (; n < Number(count); n++) {
  const s = await watch(); if (!s) { out.push('STUCK'); await shot(tag + '-stuck'); break } if (s.over) { await wait(2500); await snap('over'); out.push(JSON.stringify(s.over)); break }
  await wait(250)
  const m = [...s.moves].sort((a, b) => ((RANK[a.kind] ?? 5) + ((n * 7 + a.id.length * 13 + a.id.charCodeAt(a.id.length - 1) * 5) % 11) / 8) - ((RANK[b.kind] ?? 5) + ((n * 7 + b.id.length * 13 + b.id.charCodeAt(b.id.length - 1) * 5) % 11) / 8))[0]
  const v = await state(); if (v.scene) await snap('scene-' + v.scene, 3)
  const go = async (p) => { if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y) }
  const done = async () => (await now()).last !== s.last
  const button = await mid(`[data-move="${esc(m.id)}"]`) ?? (m.kind === 'end_turn' ? await mid('.t-controls .t-end') : null)
  let from = m.source && !button ? await thing(m.source) : null, to = m.placement ? await mid(`.t-board [data-place="${esc(m.placement)}"]`) : null
  if (button) { if (!touch) { await page.mouse.move(button.x, button.y); await wait(420) } else { await go(button); await wait(450) } await snap('aim-' + m.kind + (v.scene ? '-' + v.scene : ''), m.kind === 'break' ? 2 : 1); if (!(await done())) await go(button) }
  else if (from) {
    const goals = [...(to ? [to] : []), ...(await Promise.all(m.targets.map(thing)))]; if (!goals.length) goals.push(touch ? { x: 250, y: 600 } : { x: 760, y: 580 })
    if (goals.includes(null)) { await go(from); await wait(300); await snap('panel-' + m.kind); out.push(`target not on board ${m.label}`) }
    if (touch) { await go(from); await wait(300); await snap('held-' + m.kind); for (const g of goals.filter(Boolean)) { await go(g); await wait(450); await snap('aim-' + m.kind + (to ? '-place' : ''), 1); if (!(await done())) await go(g); await wait(150) } }
    else { await page.mouse.move(from.x, from.y); await wait(60); if (!seen.has('raised')) { await wait(600); await snap('raised') } await page.mouse.down(); const g = goals[0] ?? { x: 760, y: 580 }; for (let i = 1; i <= 8; i++) { await page.mouse.move(from.x + (g.x - from.x) * i / 8, from.y + (g.y - from.y) * i / 8); await wait(16) } await wait(420); await snap('aim-' + m.kind + (to ? '-place' : ''), 1); await page.mouse.up(); await wait(200); for (const t of goals.slice(1).filter(Boolean)) { await page.mouse.move(t.x, t.y); await wait(300); await go(t) } }
    const c = page.locator('.t-choice-one').first(); if (await c.count() && !(await done())) { await snap('choice'); await c.click().catch(() => {}); await wait(150); if (!(await done())) await c.click({ timeout: 500 }).catch(() => {}) }
  } else if (to || m.targets.length) { const g = to ?? await thing(m.targets[0]); if (g && !g.covered) { if (!touch) { await page.mouse.move(g.x, g.y); await wait(420) } else { await go(g); await wait(450) } await snap('aim-' + m.kind + '-place', 2); if (!(await done())) await go(g) } else { const c = page.locator('.t-choice-one').first(); await snap('choice'); if (await c.count()) { await c.click(); await wait(200); if (!(await done())) await c.click({ timeout: 500 }).catch(() => {}) } } }
  else { const c = page.locator('.t-choice-one').first(); await snap('choice-bare'); if (await c.count()) { await c.click(); await wait(200); if (!(await done())) await c.click({ timeout: 500 }).catch(() => {}) } }
  for (let i = 0; i < 12 && !(await done()); i++) await wait(80)
  if (!(await done()) && (to || m.targets.length || button)) { const g = await mid(`[data-move="${esc(m.id)}"]`) ?? await mid('.t-controls .t-end'); if (g) await go(g) } // a click aims, the next one does it
  for (let i = 0; i < 25 && !(await done()); i++) await wait(80)
  if (!(await done())) { out.push(`COULD NOT: ${m.kind} ${m.label}`); await shot(`${tag}-could-not-${n}`); await page.keyboard.press('Escape'); await page.evaluate(async ([i, move, last]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at: last }) }) }, [id, m.id, s.last]); await page.reload(); await page.waitForSelector('.t-play'); await wait(800) }
  if (n === 2 && (await now()).turn === 'you') { const was = (await now()).last, u = await mid('.t-undo, .t-controls button'); if (u) { await go(u); await wait(1200); await snap('undone'); out.push(`undo: ${was} -> ${(await now()).last}`) } }
  for (const p of await problems()) errs.add(p)
}
await snap('end')
console.log(out.join('\n')); console.log([...errs].join('\n')); await close()
