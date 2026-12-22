import { open } from '~/tools/browse.mjs'
export const wait = (ms) => new Promise((r) => setTimeout(r, ms))
export const GAMES = ['cats', 'clankers', 'depths', 'draft', 'finance', 'hearthstone', 'kindling', 'minecraft', 'mtg', 'pokemon', 'scp', 'yugioh']
export const base = 'http://127.0.0.1:8101'
export async function start(size, delay = 0) {
  const b = await open({ size, delay }); const { page } = b
  b.errors = []; page.on('pageerror', (e) => b.errors.push(String(e).slice(0, 200)))
  b.posts = []; page.on('request', (r) => { if (r.method() === 'POST' && /\/move$/.test(r.url())) b.posts.push(JSON.parse(r.postData()).move) })
  await page.goto(base + '/draft'); await wait(200)
  await page.evaluate((all) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(all)); localStorage.setItem('hyperdraft:table:pace', '"fast"') }, GAMES)
  b.touch = size === 'phone'
  // play by the server until `stop(page)` says so
  b.make = (game, seed, depth, want = 'src', extra = {}) => page.evaluate(async ([game, seed, depth, want, extra]) => {
    const post = async (p, x) => (await fetch('/api/table' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(x) })).json()
    let p = await post('', { game, level: 'regular', seed, ...extra }), n = 0
    for (let i = 0; i < 300 && !p.over; i++) {
      if (p.turn !== 'you') { p = await (await fetch(`/api/table/${p.id}?since=${p.last}&wait=20`)).json(); continue }
      const ok = p.moves.filter((m) => !m.why_not && !/^(toss|mark|stop|swap|hold)$/.test(m.kind)), hand = p.steps?.length ? p.steps[p.steps.length - 1].board.you.hand ?? [] : []
      const good = { src: ok.some((m) => m.source), hand: ok.some((m) => m.source && hand.includes(m.source) && !m.targets.length), any: true, pick: p.moves.some((m) => !m.source && m.targets.length) }[want]
      if (n >= depth && good) return p.id
      n++; const src = ok.filter((m) => m.source); const pool = n % 4 && src.length ? src : ok; const go = pool[(n * 7) % pool.length] ?? p.moves.find((m) => !m.why_not)
      p = await post(`/${p.id}/move`, { move: go.id, at: p.last })
    }
    return null }, [game, seed, depth, want, extra])
  b.go = async (id) => { b.id = id; await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 30000 }); for (let i = 0; i < 100 && await page.evaluate(() => document.querySelector('.t-play').hasAttribute('data-watching')); i++) await wait(150); await wait(1800); b.posts.length = 0 }
  b.now = () => page.evaluate(async (i) => (await (await fetch(`/api/table/${i}?since=-1`)).json()), b.id)
  b.spot = (id) => page.evaluate((id) => { for (const e of document.querySelectorAll('.t-play [data-thing]:not([data-ghost])')) { if (e.dataset.thing !== id) continue; const r = e.getBoundingClientRect(); if (!r.width) continue
    for (const [a, b] of [[.5, .5], [.3, .4], [.15, .5], [.7, .4], [.5, .2], [.12, .85], [.12, .2]]) { const x = r.left + r.width * a, y = r.top + r.height * b; if (document.elementFromPoint(x, y)?.closest('[data-thing]') === e) return { x, y } } } return null }, id)
  b.free = () => page.evaluate(() => { const b = document.querySelector('.t-board').getBoundingClientRect(); for (const h of [.5, .44, .56, .36, .3, .62]) for (const w of [.5, .4, .6, .3, .7, .12, .88, .04, .96]) { const x = b.left + b.width * w, y = b.top + b.height * h; if (!document.elementFromPoint(x, y)?.closest('[data-thing],button,a,[data-own-touch],[data-hand]')) return { x, y } } return null })
  b.held = () => page.evaluate(() => ({ holding: document.querySelector('.t-play').hasAttribute('data-holding'), held: document.querySelector('[data-held]')?.dataset.held ?? null, end: document.querySelector('.t-end')?.textContent ?? null, note: document.querySelector('.t-note')?.textContent ?? null, said: document.querySelector('.t-strip-said')?.textContent ?? null }))
  return b
}
export const freeHand = (p) => { const hand = p.steps.at(-1).board.you.hand ?? []; return p.moves.filter((m) => !m.why_not && m.source && hand.includes(m.source) && !m.targets.length && !/toss|mark|stop|swap/.test(m.kind)) }
