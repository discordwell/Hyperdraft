// live.mjs <port> <size> <http port>: keeps one page open and runs the JS posted to it (page, shot, drag, st, wait, base in scope)
import { open } from '~/tools/browse.mjs'
import http from 'node:http'
const [, , port, size, at] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const o = await open({ size, delay: 60 }), { page, shot, problems } = o
page.setDefaultTimeout(40000)
const ctx = { id: null }
const start = async (m, pace = 'normal') => {
  await page.goto(`${base}/draft`)
  ctx.id = await page.evaluate(async ([m, pace]) => {
    localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp']))
    localStorage.setItem('hyperdraft:table:pace', JSON.stringify(pace))
    const r = await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'scp', ...m }) })
    return (await r.json()).id
  }, [m, pace])
  await page.goto(`${base}/play/${ctx.id}`)
  await page.waitForSelector('.t-play', { timeout: 20000 })
  await wait(1500)
  return ctx.id
}
const page_ = () => page.evaluate(async (i) => (await (await fetch(`/api/table/${i}?since=999999`)).json()), ctx.id)
const steps = () => page.evaluate(async (i) => (await (await fetch(`/api/table/${i}?since=-1`)).json()).steps, ctx.id)
const st = async () => {
  const p = await page_(), s = (await steps()).pop(), b = s.board, n = (c) => b.cards[c]?.name ?? c
  const door = (d) => { const x = b.cards[d]; return `${x.name ?? '?'}${x.shut ? '!' : ''}(${x.strength ?? ''}/${x.break_for ?? 'x'}/${x.cost ?? ''})` }
  const cell = (c) => `${c.place}[${c.card ? n(c.card) : '-'} h${c.heat} lb${c.lie_burns ?? ''} n${b.cards[c.card]?.nights ?? ''}] doors:${c.doors.map(door).join(',')}`
  const side = (x) => `${x.side} ${x.score}/${x.target} $${x.money} a${x.actions} hand${x.hand_size}:${x.hand.map(n).join('; ')} table:${x.table.map(n).join(', ')}`
  return [`R${b.turn} last${p.last} turn:${p.turn} over:${JSON.stringify(p.over)}`, side(b.you), side(b.foe), [b.office, ...b.cells].map(cell).join('\n'),
    b.run ? 'RUN ' + JSON.stringify(b.run) : '', p.moves.map((m) => `${m.why_not ? 'x ' : ''}${m.id} | ${m.label}${m.why_not ? ' -- ' + m.why_not : ''}`).join('\n')].join('\n')
}
const idle = async () => {
  for (let i = 0; i < 500; i++) {
    const p = await page_(), w = await page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching'))
    if (p.over || (p.turn === 'you' && !w)) return p.over ?? 'yours'
    await wait(120)
  }
  return 'STUCK'
}
const move = async (m) => {
  const p = await page_()
  return page.evaluate(async ([i, move, at]) => (await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) })).status, [ctx.id, m, p.last])
}
const mid = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel)
const drag = async (a, b, hold = 0) => {
  a = typeof a === 'string' ? await mid(a) : a
  b = typeof b === 'string' ? await mid(b) : b
  if (!a || !b) return 'nowhere'
  await page.mouse.move(a.x, a.y); await wait(60); await page.mouse.down()
  for (let i = 1; i <= 8; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8); await wait(16) }
  if (hold) { await wait(hold); return 'held' }
  await page.mouse.up()
  return 'done'
}
const AF = Object.getPrototypeOf(async function () {}).constructor
const names = { o, page, shot, problems, wait, start, st, steps, page_, idle, move, mid, drag, base, ctx }
http.createServer((q, r) => {
  let s = ''
  q.on('data', (d) => (s += d))
  q.on('end', async () => {
    let out
    try { out = await new AF(...Object.keys(names), s)(...Object.values(names)) } catch (e) { out = 'ERR ' + String(e.stack).slice(0, 600) }
    r.end(typeof out === 'string' ? out : JSON.stringify(out, null, 1) ?? '')
  })
}).listen(Number(at), '127.0.0.1')
console.log('live', at)
