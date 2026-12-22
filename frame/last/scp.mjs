import { open } from '~/tools/browse.mjs'
const [, , size = 'desk', port = '8101'] = process.argv, base = `http://127.0.0.1:${port}`, touch = size === 'phone'
const { page, shot, close } = await open({ size, delay: 60 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/scp`); await wait(800)
const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', '["scp"]'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'scp', level: 'regular', seed: 7 }) })).json()).id })
const posts = []; page.on('request', (r) => { if (r.url().endsWith('/move')) posts.push(JSON.parse(r.postData()).move) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, over: p.over, moves: p.moves.filter((m) => !m.why_not) } }, id)
const mine = async () => { for (let i = 0; i < 200; i++) { const s = await now(); if (s.over || s.turn === 'you') return s; await wait(200) } }
const press = async (l) => { const b = await l.boundingBox(); if (touch) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2) }
const seen = {}
for (let n = 0; n < 40; n++) {
  const s = await mine(); if (!s || s.over) break
  const ways = s.moves.find((m) => m.kind === 'break') ?? s.moves.find((m) => /take|open|leave|back|way/.test(m.kind)); const kinds = [...new Set(s.moves.map((m) => m.kind))].join(); console.log('.', kinds.slice(0, 120)); const m = ways ?? s.moves.find((m) => !/run|end|back|undo|draw|coin|money|match/.test(m.kind)) ?? s.moves.find((m) => m.kind === 'run') ?? s.moves[0]
  if (m.kind === 'break' && (seen.break ?? 0) < 2) {
    seen[m.kind] = (seen[m.kind] ?? 0) + 1; await wait(3500); const before = posts.length; let how = ''
    if (m.kind === 'break') { const b = page.locator(`[data-move="${m.id}"]`); how = `${await b.count()} buttons`; if (await b.count()) { await press(b.first()); await wait(900); how += `, after one press ${posts.length - before} sent`; if (posts.length === before) await press(b.first()) } }
    else { const c = page.locator(`.t-board [data-place="${m.placement}"]`).first(); how = `${await c.count()} places`; if (await c.count()) { await press(c); await wait(900); how += `, after one press ${posts.length - before} sent`; if (posts.length === before) { await shot(`last-scp-${size}-run`); await press(c) } } }
    await wait(1500); console.log(m.kind, m.label, '|', how, '| sent', JSON.stringify(posts.slice(before)), '| wanted', m.id, '| step', s.last, '->', (await now()).last)
    if ((await now()).last !== s.last) continue; await shot(`last-scp-${size}-${m.kind}-no`)
  }
  await page.evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }) }, [id, m.id, s.last]); await wait(900)
}
await close()
