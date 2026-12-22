import { open } from '~/tools/browse.mjs'
const size = process.argv[2], base = 'http://127.0.0.1:8281', W = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
const j = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json()
const now = async (id) => { const p = await j(`/api/table/${id}`), b = p.steps.at(-1).board; return { p, last: p.last, turn: p.turn, over: p.over, board: b, moves: p.moves.filter((m) => !m.why_not) } }
const ready = (s) => s.board.cards[s.board.you.active]?.name === 'Miraidon ex' && s.moves.some((m) => m.kind === 'ability' && m.source.endsWith(':ability')) && s.moves.some((m) => m.kind === 'attack') && s.moves.some((m) => m.kind === 'retreat')
const rank = (m, s) => m.kind === 'pick' || m.kind === 'part' ? (/Start with Miraidon/.test(m.label) ? -1 : 0) : m.kind === 'ability' ? (m.source.endsWith(':ability') ? 9.7 : 9.5) : m.kind === 'energy' ? (m.targets[0] === s.board.you.active ? .1 : 1) : m.kind === 'attack' ? 9.6 : m.kind === 'retreat' ? 10 : m.kind === 'end' ? 9 : m.kind === 'stop' ? 7 : m.kind === 'play' ? (/Generator|Nest/.test(m.label) ? 2 : 9.8) : 3
async function seek(from) { for (let seed = from; seed < from + 30; seed++) { const { id } = await j('/api/table', { game: 'pokemon', level: 'regular', seed, deck: 'Miraidon', foe_deck: 'Gardevoir' })
  for (let k = 0; k < 220; k++) { const s = await now(id); if (s.over) break; if (s.turn !== 'you') { await W(60); continue } if (ready(s)) { console.log(size, 'seed', seed, 'turn', s.board.turn); return { id, s } }
    await j(`/api/table/${id}/move`, { move: [...s.moves].sort((a, b) => rank(a, s) - rank(b, s))[0].id, at: s.last }) } } throw Error('no position') }
async function sit(id) { const o = await open({ size, dir: '/tmp/pkme/web/shots' }), { page } = o; await page.goto(base + '/draft'); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])))
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.pk', { timeout: 40000 }); await W(3000); const cdp = touch ? await o.context.newCDPSession(page) : null
  const mid = async (sel, fx = .5, fy = .5) => { const r = await page.locator(sel).first().boundingBox(); return { x: r.x + r.width * fx, y: r.y + r.height * fy } }
  const f = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] })
  const tap = async (p) => { if (touch) { await f('touchStart', p); await W(60); await f('touchEnd') } else await page.mouse.click(p.x, p.y) }
  const drag = async (a, b, name) => { if (touch) await f('touchStart', a); else { await page.mouse.move(a.x, a.y); await page.mouse.down() } for (let i = 1; i <= 12; i++) { const p = { x: a.x + (b.x - a.x) * i / 12, y: a.y + (b.y - a.y) * i / 12 }; if (touch) await f('touchMove', p); else await page.mouse.move(p.x, p.y); await W(20) } await W(800); await o.shot(name); if (touch) await f('touchEnd'); else await page.mouse.up(); await W(1400) }
  const big = () => page.locator('.pk-end .t-end:visible').allInnerTexts()
  return { ...o, mid, tap, drag, big } }
const mine = '.pk-front[data-who=you] .pk-power', theirs = '.pk-front[data-who=foe] .pk-mon', did = async (id, n) => (await now(id)).p.steps.filter((x) => x.n > n && x.by === 'you').map((x) => x.kind).join(',') || 'nothing'
{ const { id, s } = await seek(1), m = await sit(id), n = s.last; await m.shot(size + '-0')
  await m.tap(await m.mid(mine)); await W(900); await m.shot(size + '-1pressed'); console.log(size, 'one press did', await did(id, n), '| big button:', await m.big())
  await m.tap(await m.mid('.pk-prizes[data-who=foe]', .5, .5)); await W(500); console.log(size, 'pressed elsewhere, big button:', await m.big(), 'did', await did(id, n))
  await m.drag(await m.mid(mine), await m.mid(theirs), size + '-2theirs'); console.log(size, 'pulled at theirs did', await did(id, n), await m.problems()); await m.close() }
{ const { id, s } = await seek(1), m = await sit(id), n = s.last
  await m.tap(await m.mid(mine)); await W(600); await m.tap(await m.mid(mine)); await W(1500); console.log(size, 'a second press did', await did(id, n), (await now(id)).board.ask?.words); await m.close() }
{ const { id, s } = await seek(1), m = await sit(id), n = s.last
  await m.drag(await m.mid(mine), await m.mid(`[data-thing="${s.board.you.bench[0]}"]`), size + '-3bench'); await m.shot(size + '-3after'); console.log(size, 'pulled to the Bench did', await did(id, n), 'asks', await m.page.locator('.t-choice').allInnerTexts(), await m.problems()); await m.close() }
process.exit()
