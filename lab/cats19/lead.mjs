// lead.mjs "<sizes>" <round>: the server plays to where I lead in that round; the cat with the widest bet is held over its place, and a picture of that
import { createRequire } from 'module'
const { chromium } = createRequire('~/tools/')('playwright')
const SIZES = { desk: [1728, 934], phone: [390, 844, 1], side: [844, 390, 1], small: [360, 640, 1] }, round = +(process.argv[3] ?? 6), base = process.env.BASE ?? 'http://127.0.0.1:8798'
const call = async (path, body) => { const r = await fetch(`${base}/api/table${path}`, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}); return r.json() }
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let found = null
for (let seed = +(process.env.SEED ?? 1); !found && seed < 40; seed++) {
  let p = await call('', { game: 'cats', level: 'regular', seed, ...(process.env.DECK ? { deck: process.env.DECK } : {}) })
  for (let n = 0; n < 200 && !p.over && !found; n++) {
    if (p.turn !== 'you') { await wait(60); p = await call(`/${p.id}?since=-1`); continue }
    const b = p.steps.at(-1)?.board ?? (await call(`/${p.id}?since=-1`)).steps.at(-1).board; if (b.phase === 'lead' && b.leader === 'you' && b.turn >= round) {
      const all = Object.entries(b.bets).flatMap(([cat, by]) => Object.entries(by).filter(([, x]) => x.answered).map(([place, x]) => ({ cat, place, sure: x.answered.you.points, best: Math.max(...[x.won, x.lost].filter(Boolean).map((e) => e.you.points[2])), foe: x.answered.foe.points, low: Math.min(...[x.won, x.lost].filter(Boolean).map((e) => e.foe.points[0])) })))
      all.sort((m, o) => o.best - o.sure - (m.best - m.sure)); found = { id: p.id, seed, turn: b.turn, all: all.slice(0, 3), low: all.sort((m, o) => m.low - o.low)[0] }; break }
    const m = p.moves.filter((x) => !x.why_not && x.kind !== 'concede'); p = await call(`/${p.id}/move`, { move: m[Math.floor(Math.random() * m.length)].id, at: p.last })
  }
}
console.log(JSON.stringify(found)); if (!found) process.exit(1)
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
for (const name of process.argv[2].split(';')) {
  const [w, h, touch] = SIZES[name], c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch }), p = await c.newPage(), l = await c.newCDPSession(p)
  await p.addInitScript(() => { localStorage.setItem('hyperdraft:table:intro', '["cats"]'); localStorage.setItem('hyperdraft:table:lesson', '{"cats":null}') })
  await p.goto(`${base}/play/${found.id}`); await p.waitForSelector('.t-play'); await wait(4500); let n = 0
  for (const one of [found.all[0], found.low]) {
    const at = (sel) => p.evaluate((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel)
    const from = await at(`.t-board [data-thing="${one.cat}"]`), to = await at(`.cats-sign[data-who=you][data-place-sign=${one.place}]`); if (!from || !to) { console.log(name, 'not found', one, from, to); continue }
    const y = to.y - (process.env.UP ? +process.env.UP : 0), path = Array.from({ length: 9 }, (_, i) => ({ x: from.x + (to.x - from.x) * i / 8, y: from.y + (y - from.y) * i / 8 }))
    const touchTo = (type, q) => l.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [q] : [] })
    if (touch) { await touchTo('touchStart', path[0]); for (const q of path.slice(1)) { await touchTo('touchMove', q); await wait(25) } } else { await p.mouse.move(path[0].x, path[0].y); await p.mouse.down(); for (const q of path.slice(1)) { await p.mouse.move(q.x, q.y); await wait(25) } }
    await wait(900); await p.screenshot({ path: `~/lab/cats19/shots/lead-${name}-${n++}.jpg`, type: 'jpeg', quality: 88 })
    console.log(name, one.place, JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.cats-sign .cats-ticket')].map((t) => [t.getAttribute('aria-label'), t.dataset.say, Object.values(t.getBoundingClientRect().toJSON()).slice(0, 4).map(Math.round)]))))
    if (touch) { await touchTo('touchMove', path[0]); await wait(100); await touchTo('touchEnd') } else { await p.mouse.move(path[0].x, path[0].y, { steps: 5 }); await p.mouse.up() }
    await wait(700)
  }
  await c.close()
}
await b.close()
