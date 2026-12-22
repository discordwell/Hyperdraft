import { open } from '~/tools/browse.mjs'
const [, , port, id] = process.argv
const { page, shot, close } = await open({ size: 'desk' })
page.on('response', async (r) => { if (r.request().method() === 'POST') console.log('  POST', r.url().split(id)[1], r.request().postData(), '->', r.status(), r.status() === 200 ? '' : (await r.text()).slice(0, 200)) })
page.on('pageerror', (e) => console.log('ERR', e.message))
const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=0`)).json(); return p }, id)
const at = (t) => page.evaluate((t) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === t); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + Math.min(r.height * 0.4, Math.max(20, innerHeight - r.top - 30)) } }, t)
const drag = async (a, b) => { const p = await at(a), q = await at(b); console.log('drag', JSON.stringify([p, q])); await page.mouse.move(p.x, p.y); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(p.x + (q.x - p.x) * i / 12, p.y + (q.y - p.y) * i / 12); await page.waitForTimeout(30) } await page.waitForTimeout(500); await page.mouse.up(); await page.waitForTimeout(1500) }
const tell = async (w) => { const s = await now(); console.log(w, 'last', s.last, 'turn', s.turn, 'ask', s.ask?.kind ?? s.ask, 'kinds', JSON.stringify(s.moves.reduce((o, m) => (m.kind === 'stop' ? o : { ...o, [m.kind]: (o[m.kind] ?? 0) + 1 }), {})), '\n    steps', JSON.stringify(s.steps.slice(-8).map((x) => x.label ?? x.kind))); return s }
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(6000)
let s = await tell('at the blocks'); await shot('b-0')
const guard = s.moves.find((m) => m.kind === 'guard'), sear = s.moves.find((m) => m.kind === 'cast' && m.targets.length === 1 && m.targets[0] !== guard.source)
console.log(JSON.stringify(guard), JSON.stringify(sear))
if (process.argv[4] !== 'nocast') { await drag(sear.source, sear.targets[0]); s = await tell('after the spell'); await shot('b-1') }
for (let k = 0; k < 6 && !s.moves.some((m) => m.kind === 'guard') && s.turn === 'you' && !s.over; k++) { await page.locator('.t-controls .t-end').click(); await page.waitForTimeout(2500); s = await tell('pressed the big button') }
const g = s.moves.find((m) => m.kind === 'guard')
if (g) { console.log(JSON.stringify([g.source, g.targets, g.blocks, g.label])); await drag(g.source, g.targets[0]); s = await tell('after the block is placed'); await shot('b-2')
  console.log('button:', await page.locator('.t-controls .t-end').innerText()); await page.locator('.t-controls .t-end').click(); await page.waitForTimeout(3500); s = await tell('after it is declared'); await shot('b-3') }
await close()
