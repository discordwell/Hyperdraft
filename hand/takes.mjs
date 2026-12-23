// takes.mjs <port> <game> <desk|phone> [seed] [ms]: for every card held up: what, if anything, goes on from where it stood when it is gone
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const [port, game, size, seed = '7', LONG = '40000'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--mute-audio'] }), phone = size === 'phone', base = `http://127.0.0.1:${port}`
const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: phone, isMobile: phone }), p = await c.newPage()
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), post = async (u, m) => (await fetch(`${base}/api/table${u}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()
const at = async (id) => { for (let i = 0; i < 600; i++) { const s = await (await fetch(`${base}/api/table/${id}?since=999999`)).json(); if (s.over || s.turn === 'you') return s; await wait(60) } }
const esc = (v) => v.replace(/["\\]/g, '\\$&'), pick = (s) => { const m = s.moves.filter((m) => !m.why_not); return m.find((x) => /^(end|pass|done|keep)/.test(x.kind)) ?? m.find((x) => /none|block/.test(x.kind)) ?? m[0] }
const id = (await post('', { game, level: 'regular', seed: Number(seed) })).id; let s = await at(id)
await p.addInitScript((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])) }, game)
const out = []; await p.exposeFunction('saysTake', (w) => { out.push(w) })
await p.addInitScript(() => addEventListener('DOMContentLoaded', () => {
  let was = null, rect = null
  const look = () => {
    const e = document.querySelector('.t-announce-card'), f = e?.querySelector('.t-announce-face')?.getBoundingClientRect(), words = document.querySelector('.t-strip, header')?.textContent
    if (was && (!e || e !== was.e)) {
      const r = was.r, id = was.id, took = new Set(); let n = 0
      const seen = () => {
        for (const a of document.getAnimations()) {
          const t = a.effect?.target, q = t?.getBoundingClientRect?.(); if (!t || !q?.width || t.closest('.t-announce-card') || a.playState !== 'running' || a.effect.getTiming().iterations === Infinity) continue
          const x = q.left + q.width / 2, y = q.top + q.height / 2
          if (x > r.left - 20 && x < r.right + 20 && y > r.top - 20 && y < r.bottom + 20 && q.width < r.width * 1.6) took.add((t.dataset?.thing ? 'thing ' + t.dataset.thing : t.className?.baseVal ?? t.className) + '')
        }
        if (++n < 8) requestAnimationFrame(seen); else window.saysTake(JSON.stringify({ id, says: was0, shown: r.width > 0 && was1, took: [...took].slice(0, 4) }))
      }
      const was0 = was.says, was1 = was.vis; seen(); was = null
    }
    if (e && f?.width) was = { e, r: f, id: e.dataset.card, says: document.querySelector('.t-strip-step, .t-strip')?.textContent?.slice(0, 90) ?? '', vis: getComputedStyle(e).opacity !== '0' }
    requestAnimationFrame(look)
  }
  look()
}))
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(2500)
const until = Date.now() + Number(LONG)
while (Date.now() < until) {
  const q = await (await fetch(`${base}/api/table/${id}?since=999999`)).json(); if (q.over) break
  const told = await p.evaluate(() => /Next|Thinking/i.test(document.querySelector('.t-controls')?.textContent ?? ''))
  if (q.turn === 'you' && !told) { const m = pick(q), l = p.locator(`.t-controls [data-move="${esc(m.id)}"], .t-controls .t-end`).first(); if (await l.count()) await l.click({ timeout: 700 }).catch(() => 0); else { await post(`/${id}/move`, { move: m.id, at: q.last }); await p.reload(); await p.waitForSelector('.t-play'); await wait(1200) } }
  await wait(150)
}
console.log(`== ${game} ${size}\n` + out.join('\n')); await b.close()
