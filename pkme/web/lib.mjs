import { open } from '~/tools/browse.mjs'
export const W = (ms) => new Promise((r) => setTimeout(r, ms))
export const base = `http://127.0.0.1:${process.env.PORT ?? 8281}`
const RANK = { attack: 8, end: 9, stop: 7, retreat: 10, energy: 1, evolve: 0, bench: 0, ability: 2, play: 3, pick: 0, part: 0, stadium: 2 }
export async function match({ size = 'desk', deck = 'Charizard', foe = 'Dragapult', seed = 7, level = 'regular', delay = 60, pace } = {}) {
  const o = await open({ size, delay, dir: '/tmp/pkme/web/shots' }), { page } = o, touch = size === 'phone'
  await page.goto(base + '/draft')
  const id = await page.evaluate(async ([m, pace]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])); if (pace) localStorage.setItem('hyperdraft:table:pace', JSON.stringify(pace)); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, [{ game: 'pokemon', level, seed, deck, foe_deck: foe }, pace])
  const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}`)).json(), b = p.steps.at(-1).board; return { last: p.last, turn: p.turn, over: p.over, board: b, moves: p.moves.filter((m) => !m.why_not), all: p.moves } }, id)
  const make = (move, at) => page.evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }) }, [id, move, at])
  const until = async (test, rank = {}, max = 3000) => { for (let k = 0; k < max; k++) { const s = await now(); if (s.over) return null; if (s.turn !== 'you') { await W(150); continue } if (test(s)) return s
    const r = (m) => { const f = rank[m.kind]; return typeof f === 'function' ? f(m, s) : f ?? RANK[m.kind] ?? 5 }; await make([...s.moves].sort((a, b) => r(a) - r(b))[0].id, s.last) } return null }
  const show = async () => { await page.goto(`${base}/play/${id}`); await page.waitForSelector('.pk', { timeout: 30000 }); await W(2400) }
  const mid = async (sel, fx = 0.5, fy = 0.5) => { const r = await page.locator(sel).first().boundingBox(); return { x: r.x + r.width * fx, y: r.y + r.height * fy } }
  const thing = (t, fx, fy) => mid(`.t-play [data-thing="${t}"]:not([data-ghost])`, fx, fy)
  const cdp = touch ? await o.context.newCDPSession(page) : null
  const finger = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] })
  const tap = async (p) => { if (touch) { await finger('touchStart', p); await W(60); await finger('touchEnd') } else await page.mouse.click(p.x, p.y) }
  const drag = async (a, b, { hold = 0, steps = 10, on, step = 18 } = {}) => {
    if (touch) await finger('touchStart', a); else { await page.mouse.move(a.x, a.y); await page.mouse.down() }
    for (let i = 1; i <= steps; i++) { const p = { x: a.x + (b.x - a.x) * i / steps, y: a.y + (b.y - a.y) * i / steps }; if (touch) await finger('touchMove', p); else await page.mouse.move(p.x, p.y); await W(step) }
    await W(hold); if (on) await on(); if (touch) await finger('touchEnd'); else await page.mouse.up() }
  return { ...o, id, now, make, until, show, mid, thing, tap, drag, touch }
}
