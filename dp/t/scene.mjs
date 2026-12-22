// scene.mjs size seed deck foe  pulls...   a pull: fire:<name>><name>[+screenshot] , go:<name>@<depth> , let it lie
import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const [, , size, seed, deck, foe, ...pulls] = process.argv
const o = await open({ size, delay: 60 }); const { page, shot } = o
const base = 'http://127.0.0.1:8222'
await page.goto(`${base}/draft/depths`)
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'depths', level: 'hard', seed: Number(seed), deck, foe_deck: foe })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(4000)
const now = () => page.evaluate(async (i) => { const a = await (await fetch(`/api/table/${i}?since=-1`)).json(); a.board = a.steps.at(-1).board; return a }, id)
let s = await now()
for (let k = 0; k < 60 && s.turn !== 'you'; k++) { await wait(300); s = await now() }
for (let k = 0; k < 40; k++) { const b = page.locator('.t-controls button', { hasText: /^next$/i }); if (await b.count()) await b.first().click().catch(() => {}); await wait(250); if (k > 8 && !(await b.count())) break }
await wait(1500); s = await now()
console.log(s.moves.filter((m) => !m.why_not).map((m) => m.label).slice(0, 60).join('\n')); console.log('--', s.moves.filter((m) => m.why_not).map((m) => `${m.label}: ${m.why_not}`).join('\n'))
await shot(`s${seed}-${size}-rest`)
const box = (t) => page.evaluate((t) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === t); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, t)
const by = (name, side) => s.board[side].boats.concat(s.board.you.hand).find((i) => s.board.cards[i]?.name === name)
let n = 0
for (const p of pulls) {
  const [what, rest] = p.split(':'); const [a, b] = rest.split(what === 'fire' ? '>' : '@')
  const from = await box(by(a, 'you'))
  let to
  if (what === 'fire') to = await box(by(b, 'foe'))
  else if (what === 'guard') to = await page.evaluate(() => { const r = document.querySelector('[data-place=shot]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
  else { const r = await page.evaluate((k) => { const r = document.querySelector(`[data-place="depth_${k}"]`).getBoundingClientRect(); return { x: r.left + r.width / 3, y: r.top + r.height / 2 } }, b); to = { x: what === 'launch' ? r.x : from.x, y: r.y } }
  await page.mouse.move(from.x, from.y); await page.mouse.down()
  for (let i = 1; i <= 14; i++) { await page.mouse.move(from.x + (to.x - from.x) * i / 14, from.y + (to.y - from.y) * i / 14); await wait(16) }
  await wait(1000); await shot(`s${seed}-${size}-${n++}`)
  if (process.env.DO) { await page.mouse.up(); for (const t of [250, 500, 800, 1200]) { await wait(t); await shot(`s${seed}-${size}-${n - 1}-after${t}`) } break }
  await page.keyboard.press('Escape'); await page.mouse.up(); await wait(400)
}
for (const p of await o.problems()) console.log('PROBLEM', p)
await o.close()
