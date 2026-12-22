// plays by the api as play.mjs does (seed 7, desk) up to move N, then drags and says what the page saw
import { open } from '~/tools/browse.mjs'
const base = 'http://127.0.0.1:8301', upto = +process.argv[2]
const { page, shot, problems, close } = await open({ size: 'desk', delay: 60 })
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const id = (await post('/api/table', { game: 'finance', level: 'regular', seed: 7 })).id
const get = async () => (await fetch(`${base}/api/table/${id}?since=999999`)).json()
const mine = async () => { let s = await get(); for (let k = 0; k < 200 && s.turn !== 'you' && !s.over; k++) { await new Promise(q => setTimeout(q, 100)); s = await get() } return s }
const best = (s, n) => { const rank = (m) => (m.kind === 'attack' ? 0 : /^toss|put_back|mulligan|swap|unblock|back/.test(m.kind) ? 10 : /end|pass|done|keep/.test(m.kind) ? 9 : 2) + ((n * 7 + m.id.length * 3) % 5) / 5; return s.moves.filter(m => !m.why_not).sort((a, b) => rank(a) - rank(b))[0] }
let s
for (let n = 0; n < upto; n++) { s = await mine(); await post(`/api/table/${id}/move`, { move: best(s, n).id, at: s.last }) }
s = await mine(); const m = best(s, upto); console.log(m.label, m.kind, m.source, m.targets, m.placement)
await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["finance"]'); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(2500)
const say = (x, y) => page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), t = e?.closest('[data-thing]'); return { el: e?.outerHTML.slice(0, 120), thing: t?.dataset.thing, held: !!document.querySelector('.t-held-card'), holding: document.querySelector('.t-play')?.outerHTML.slice(0, 300), lit: [...document.querySelectorAll('[data-aim],[data-lit]')].map(e => e.outerHTML.slice(0, 80)).slice(0, 4) } }, [x, y])
const r = await page.evaluate((t) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find(x => x.dataset.thing === t); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } }, m.source)
console.log(r, await say(r.x, r.y))
await page.mouse.move(r.x, r.y); await page.waitForTimeout(100); await page.mouse.down()
const g = { x: 518, y: 505 }
for (let i = 1; i <= 8; i++) { await page.mouse.move(r.x + (g.x - r.x) * i / 8, r.y + (g.y - r.y) * i / 8); await page.waitForTimeout(14); if (i === 3) console.log(3, await say(r.x + (g.x - r.x) * i / 8, r.y + (g.y - r.y) * i / 8)) }
await page.waitForTimeout(400); console.log('there', await say(g.x, g.y)); await shot('probe')
await page.mouse.up(); await page.waitForTimeout(600); const t = await get(); console.log('last', s.last, t.last); console.log(await problems()); await shot('probe-after')
await close()
