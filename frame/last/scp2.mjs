import { open } from '~/tools/browse.mjs'
const [, , size = 'desk', port = '8101'] = process.argv, base = `http://127.0.0.1:${port}`, touch = size === 'phone'
const { page, shot, close } = await open({ size, delay: 60 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/scp`); await wait(800)
const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', '["scp"]'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'scp', level: 'regular', seed: 7 }) })).json()).id })
const posts = []; page.on('request', (r) => { if (r.url().endsWith('/move')) { posts.push(JSON.parse(r.postData()).move); console.log('  >', r.postData()) } }); page.on('response', async (r) => { if (r.url().endsWith('/move')) console.log('  <', r.status()) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, over: p.over, moves: p.moves.filter((m) => !m.why_not) } }, id)
const mine = async () => { for (let i = 0; i < 200; i++) { const s = await now(); if (s.over || s.turn === 'you') return s; await wait(200) } }
const press = async (l) => { const b = await l.boundingBox(); if (touch) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2) }
const api = (m, at) => page.evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }) }, [id, m.id, at])
let s = await mine(); console.log(s.moves.map((m) => m.kind + ':' + m.label).join(' ; ').slice(0, 900))
if (s.moves.every((m) => !/play/.test(m.kind))) { await api(s.moves[0], s.last); await wait(1500); s = await mine() }
const sato = s.moves.find((m) => m.kind === 'play' && /Sato/.test(m.label)); console.log('sato', sato?.label); if (sato) { await api(sato, s.last); await wait(500); await page.reload(); await page.waitForSelector('.t-play'); await wait(2500); s = await mine() }
const said = () => page.evaluate(() => [...document.querySelectorAll('.t-end, .t-note, .t-hint')].map((e) => e.innerText.replace(/\n/g, ' ')).join(' | '))
const spot = async (x, y) => { if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y) }
const run = s.moves.find((m) => m.kind === 'run' && /office/.test(m.label)); console.log('run', JSON.stringify(run), await page.evaluate(() => [...document.querySelectorAll('.t-board [data-place]')].map((e) => e.dataset.place).join()))
{ const b = await page.locator(`.t-board [data-place="${run.placement}"]`).first().boundingBox(); let n = posts.length
  for (let i = 1; i <= 7 && posts.length === n; i++) { await spot(b.x + b.width / 2, b.y + b.height * 0.4); await wait(1000); console.log('office press', i, 'sent', posts.slice(n), '|', await said()); await shot(`last-scp-${size}-office${i}`) } }
for (let i = 0; i < 6; i++) { await wait(1000);  } s = await mine(); console.log(s.moves.map((m) => m.kind + ':' + m.label).join(' ; '))
const br = s.moves.find((m) => m.kind === 'break')
if (br) { const n = posts.length, l = page.locator(`[data-move="${br.id}"]`); for (let i = 1; i <= 3 && posts.length === n; i++) { await press(l.first()); await wait(900); console.log('break press', i, 'sent', posts.slice(n)) } await wait(2500); console.log('step', s.last, '->', (await now()).last); await shot(`last-scp-${size}-broken`) }
await close()
