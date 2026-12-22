// A page that stays open and does what it is told: POST a body of JavaScript, get what it returns.
import http from 'node:http'
import { open } from '~/tools/browse.mjs'
const [, , size = 'desk', port = '8223', at = 'http://127.0.0.1:8221'] = process.argv
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const o = await open({ size, delay: 60, dir: '~/wt/depths/shots' }); const { page, shot } = o
const g = { id: null }
g.start = async (m) => { await page.goto(`${at}/draft/depths`); g.id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'depths', level: 'hard', ...m }); await page.goto(`${at}/play/${g.id}`); await page.waitForSelector('.t-play'); await wait(3500); return g.look() }
g.now = () => page.evaluate(async (i) => { const a = await (await fetch(`/api/table/${i}?since=-1`)).json(); a.board = a.steps.at(-1).board; return a }, g.id)
g.settle = async () => { for (let i = 0; i < 240; i++) { const s = await g.now(); const w = await page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching')); if (s.over || (s.turn === 'you' && !w)) return s; await wait(250) } return g.now() }
g.look = async (name = 'now') => { const s = await g.settle(); await wait(700); await shot(name); const b = s.board; const c = b.cards
  const line = (who) => b[who].boats.map((i) => { const x = c[i]; return `${i}:${x.name}${x.contact ? '#' + x.contact : ''}@${x.depth} ${x.power ?? '?'}/${x.left ?? '?'}${x.loaded ? 'L' : ''}${x.seen ? ' seen' : ' dark'}${x.fresh ? ' fresh' : ''}${x.look ? ' look' + x.look : ''}` }).join('\n   ')
  return `R${b.round} light ${b.light} in ${b.light_sinks_in} | you ${b.you.torpedoes}T ${b.you.sonar}S | foe ${b.foe.torpedoes}T ${b.foe.sonar}S hand ${b.foe.hand_size}\nYOU ${line('you')}\nFOE ${line('foe')}\nHAND ${b.you.hand.map((i) => `${i}:${c[i].name}(${c[i].price}) ${c[i].power ?? ''}/${c[i].hull ?? ''}`).join(', ')}\nSTANDING ${b.you.standing.map((i) => c[i].name)} | ${b.foe.standing.map((i) => c[i].name)}\n${b.shot ? 'SHOT ' + JSON.stringify(b.shot) : ''}${s.over ? 'OVER ' + JSON.stringify(s.over) : ''}\nlast: ${s.steps.slice(-14).map((x) => x.by + ': ' + x.label).join('\n      ')}` }
const box = (t) => page.evaluate((t) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === t); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, t)
const place = (k) => page.evaluate((k) => { const r = document.querySelector(`[data-place="${k}"]`).getBoundingClientRect(); return { x: r.left + r.width * 0.33, y: r.top + r.height / 2 } }, k)
g.pull = async (id, to, { x, up = true, name } = {}) => { const a = await box(id); let b = /^(depth_|shot)/.test(to) ? await place(to) : await box(to); if (/^depth_/.test(to)) b.x = x ?? (g.hand ? b.x : a.x)
  await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / 12, a.y + (b.y - a.y) * i / 12); await wait(16) } await wait(name ? 900 : 200); if (name) await shot(name); if (up) { await page.mouse.up(); await wait(900) } }
g.launch = async (id, d, x) => { g.hand = true; await g.pull(id, `depth_${d}`, { x }); g.hand = false }
g.scan = async (id) => { const b = await box(id); await page.mouse.click(b.x, b.y); await wait(500); await page.mouse.click(b.x, b.y); await wait(900) }
g.end = async () => { await page.locator('.t-end').first().click(); await wait(600) }
g.do = async (id) => { const s = await g.now(); return page.evaluate(async ([i, move, at]) => (await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) })).status, [g.id, id, s.last]) }
http.createServer((q, r) => { let b = ''; q.on('data', (d) => b += d); q.on('end', async () => { try { const f = new (Object.getPrototypeOf(async function () {}).constructor)('page', 'g', 'shot', 'wait', 'box', 'place', 'o', b); const v = await f(page, g, shot, wait, box, place, o); r.end(typeof v === 'string' ? v : JSON.stringify(v ?? null)) } catch (e) { r.end('ERR ' + e.message.slice(0, 600)) } }) }).listen(Number(port), '127.0.0.1')
console.log('ready')
