// every.mjs <port> <size> <tag> <deck,deck>   every card of these decks made once on the page: the match is played through the API until the card can be used, then the page is opened and it is dragged
import { open } from '~/tools/browse.mjs'
const [, , port, size, tag, decks] = process.argv
const base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
const { page, shot, problems, close } = await open({ size, delay: 60 })
await page.goto(`${base}/draft`)
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])); localStorage.setItem('hyperdraft:table:pace', JSON.stringify('fast')) })
const api = (path, body) => page.evaluate(async ([p, b]) => { const r = await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined); return r.json() }, [path, body])
let id; const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, over: p.over, moves: p.moves.filter((m) => !m.why_not) } }, id)
const state = () => page.evaluate(() => ({ scene: document.querySelector('.scp-scene:not([data-gone])')?.dataset.state }))
const mid = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null }, sel)
const esc = (s) => String(s).replace(/["\\]/g, '\\$&')
const thing = async (t) => { let was; for (let i = 0; i < 14; i++) { const p = await page.evaluate((id) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return null; const r = e.getBoundingClientRect(); for (const [a, b] of [[.5, .5], [.2, .5], [.8, .5], [.5, .2], [.1, .3], [.5, .85], [.1, .8]]) { const x = r.left + r.width * a, y = r.top + r.height * b; if (document.elementFromPoint(x, y)?.closest('[data-thing]') === e) return { x, y } } return { x: r.left + r.width / 2, y: r.top + r.height / 2, covered: 1 } }, t); if (!p || was && Math.hypot(p.x - was.x, p.y - was.y) < 1) return p; was = p; await wait(60) } return was }
const RANK = { lock: 0, break: 1, close: 1, open: 1, take: 2, pick: 1, drop: 1, way: 5, back: 8, leave: 6, use: 3, play: 2, run: 3.2, lay: 2.4, door: 2.8, heat: 3, gain: 4, draw: 4.2, end_turn: 9 }
const out = [], errs = new Set(), made = new Map()
const FOE = { thieves: ['nightshift', 'corridor', 'blackfiles', 'secondchance'], guards: ['graves', 'redrite', 'wreckers', 'serpent'] }
const snap = async () => {}
const press = async (m, s) => {
  const v = await state()
  const go = async (p) => { if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y) }
  const done = async () => (await now()).last !== s.last
  const button = await mid(`[data-move="${esc(m.id)}"]`) ?? (m.kind === 'end_turn' ? await mid('.t-controls .t-end') : null)
  let from = m.source && !button ? await thing(m.source) : null, to = m.placement ? await mid(`.t-board [data-place="${esc(m.placement)}"]`) : null
  if (button) { if (!touch) { await page.mouse.move(button.x, button.y); await wait(420) } else { await go(button); await wait(450) } await snap('aim-' + m.kind + (v.scene ? '-' + v.scene : ''), m.kind === 'break' ? 2 : 1); if (!(await done())) await go(button) }
  else if (from) {
    const goals = [...(to ? [to] : []), ...(await Promise.all(m.targets.map(thing)))]; if (!goals.length) goals.push(touch ? { x: 250, y: 600 } : { x: 760, y: 580 })
    if (goals.includes(null)) { await go(from); await wait(300); await snap('panel-' + m.kind); out.push(`target not on board ${m.label}`) }
    if (touch) { await go(from); await wait(300); await snap('held-' + m.kind); for (const g of goals.filter(Boolean)) { await go(g); await wait(450); await snap('aim-' + m.kind + (to ? '-place' : ''), 1); if (!(await done())) await go(g); await wait(150) } }
    else { await page.mouse.move(from.x, from.y); await wait(60); await page.mouse.down(); const g = goals[0] ?? { x: 760, y: 580 }; for (let i = 1; i <= 8; i++) { await page.mouse.move(from.x + (g.x - from.x) * i / 8, from.y + (g.y - from.y) * i / 8); await wait(16) } await wait(420); await snap('aim-' + m.kind + (to ? '-place' : ''), 1); await page.mouse.up(); await wait(200); for (const t of goals.slice(1).filter(Boolean)) { await page.mouse.move(t.x, t.y); await wait(300); await go(t) } }
    const c = page.locator('.t-choice-one').first(); if (await c.count() && !(await done())) { await snap('choice'); await c.click().catch(() => {}); await wait(150); if (!(await done())) await c.click({ timeout: 500 }).catch(() => {}) }
  } else if (to || m.targets.length) { const g = to ?? await thing(m.targets[0]); if (g && !g.covered) { if (!touch) { await page.mouse.move(g.x, g.y); await wait(420) } else { await go(g); await wait(450) } await snap('aim-' + m.kind + '-place', 2); if (!(await done())) await go(g) } else { const c = page.locator('.t-choice-one').first(); await snap('choice'); if (await c.count()) { await c.click(); await wait(200); if (!(await done())) await c.click({ timeout: 500 }).catch(() => {}) } } }
  else { const c = page.locator('.t-choice-one').first(); await snap('choice-bare'); if (await c.count()) { await c.click(); await wait(200); if (!(await done())) await c.click({ timeout: 500 }).catch(() => {}) } }
  for (let i = 0; i < 12 && !(await done()); i++) await wait(80)
  if (!(await done()) && (to || m.targets.length || button)) { const g = await mid(`[data-move="${esc(m.id)}"]`) ?? await mid('.t-controls .t-end'); if (g) await go(g) } // a click aims, the next one does it
  for (let i = 0; i < 25 && !(await done()); i++) await wait(80)
  return done()
}
for (const deck of decks.split(',')) {
  const got = new Set(), names = new Set(), t0 = Date.now()
  for (let seed = 1; seed < 26 && Date.now() - t0 < 330000 && !(process.env.ONLY && got.size >= process.env.ONLY.split(',').length); seed++) {
    const foes = FOE[FOE.guards.includes(deck) ? 'thieves' : 'guards']
    const g = await api('/api/table', { game: 'scp', level: 'regular', seed, deck, foe_deck: foes[seed % 4] }); if (!g.id) { out.push(JSON.stringify(g).slice(0, 200)); break } id = g.id
    for (let n = 0; n < 90; n++) {
      let p = await now(); for (let i = 0; i < 80 && p.turn !== 'you' && !p.over; i++) { await wait(120); p = await now() } if (p.over) break
      const b = (await api(`/api/table/${id}`)).steps.at(-1).board, who = (m) => b.cards[m.source]?.name
      for (const c of b.you.hand) names.add(b.cards[c]?.name)
      const key = (m) => `${who(m)} / ${m.kind}`, fresh = p.moves.filter((m) => who(m) && !['run'].includes(m.kind) && !got.has(key(m)) && b.cards[m.source] && (!process.env.ONLY || process.env.ONLY.split(',').includes(key(m))))
      const order = (list) => [...list].sort((x, y) => ((RANK[x.kind] ?? 5) + ((n * 7 + x.id.length * 13 + seed) % 11) / 8) - ((RANK[y.kind] ?? 5) + ((n * 7 + y.id.length * 13 + seed) % 11) / 8))
      const hit = order(fresh)[0]
      if (hit) {
        const k = key(hit); got.add(k)
        await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 25000 }).catch(() => 0); await wait(1300); for (let i = 0; i < 80 && await page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching')); i++) await wait(150)
        const ok = await press(hit, p).catch((e) => (errs.add(`${k}: ${String(e).slice(0, 160)}`), false))
        await wait(300); const slug = `${tag}-${deck}-${k.toLowerCase().replace(/[^a-z]+/g, '-')}`; await shot(slug)
        out.push(`${ok ? 'ok       ' : 'COULD NOT'} ${deck} ${k}: ${hit.label}`)
        for (const e of await problems()) if (!e.startsWith('off the side')) errs.add(`${k}: ${e}`)
        if (!ok) await api(`/api/table/${id}/move`, { move: hit.id, at: p.last })
        continue
      }
      await api(`/api/table/${id}/move`, { move: order(p.moves)[0].id, at: p.last })
    }
  }
  out.push(`${deck}: ${new Set([...got].map((k) => k.split(' / ')[0])).size} cards used, held but never used: ${[...names].filter((x) => x && ![...got].some((k) => k.startsWith(x + ' /'))).join(', ') || 'none'}`)
}
console.log(out.join('\n')); console.log([...errs].join('\n')); await close()
