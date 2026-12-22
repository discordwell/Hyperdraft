// see.mjs size ram|drag
import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const [, , size, what] = process.argv
const o = await open({ size, delay: 60 }); const { page, shot, context } = o
const base = 'http://127.0.0.1:8222', phone = size === 'phone'
const cdp = phone ? await context.newCDPSession(page) : null
const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] })
const hold = { down: (p) => (phone ? touch('touchStart', p) : page.mouse.move(p.x, p.y).then(() => page.mouse.down())), move: (p) => (phone ? touch('touchMove', p) : page.mouse.move(p.x, p.y)), up: () => (phone ? touch('touchEnd') : page.mouse.up()) }
await page.goto(`${base}/draft/depths`)
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'depths', level: 'hard', seed: what === 'ram' ? 9101 : 9102, deck: 'silent', foe_deck: 'wolfpack' })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
const now = () => page.evaluate(async (i) => { const a = await (await fetch(`/api/table/${i}?since=-1`)).json(); a.board = a.steps.at(-1).board; return a }, id)
let s = await now()
for (let k = 0; k < 60 && (s.turn !== 'you' || (what === 'ram' && !s.board.shot && !s.over)); k++) { await wait(300); s = await now() }
await wait(9000)
s = await now()
console.log(s.moves.filter((m) => !m.why_not).map((m) => `${m.id} | ${m.label}`).join('\n'))
console.log(s.steps.map((x) => `${x.by} ${x.label}`).join('\n'))
await shot(`${what}-${size}-rest`)
const mid = (sel) => page.evaluate((q) => { const r = document.querySelector(q)?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } }, sel)
const boat = (name, side) => s.board[side].boats.find((i) => s.board.cards[i]?.name === name)
const at = (i) => mid(`.dp-boat[data-thing="${i}"]`)
const pull = async (from, to) => { await hold.down(from); for (let i = 1; i <= 12; i++) { await hold.move({ x: from.x + (to.x - from.x) * i / 12, y: from.y + (to.y - from.y) * i / 12 }); await wait(20) } }
const said = () => page.evaluate(() => [...document.querySelectorAll('.t-note, .t-say, [role=status]')].map((e) => e.innerText).join(' / '))
if (what === 'ram') {
  await pull(await at(boat('Listening Post', 'you')), await mid('[data-place=shot]'))
  await wait(120); await shot(`ram-${size}-at-once`)
  await wait(1200); await shot(`ram-${size}-held`)
  await hold.up()
  for (const t of [500, 500, 500, 500, 700]) { await wait(t); await shot(`ram-${size}-after-${t}-${Date.now() % 100000}`) }
  await wait(2500); await shot(`ram-${size}-end`)
  s = await now(); console.log('flagship now', s.board.you.hull, s.steps.slice(-3).map((x) => `${x.by} ${x.label}`))
} else {
  const W = phone ? 390 : 1728
  const deep = (d) => page.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return r.top + r.height / 2 }, `[data-place=depth_${d}]`)
  const depthOf = async (i) => { s = await now(); return s.board.cards[i]?.depth }
  const jam = boat('Jammer Boat', 'you')
  const dark = s.board.foe.boats.filter((i) => s.board.cards[i].depth === 2 && !s.board.cards[i].seen)
  for (const i of dark.slice(0, 1)) { // over a dark shape of a lit depth: it says why
    await pull(await at(jam), await at(i)); await wait(300); await shot(`drag-${size}-over-dark`); await hold.up(); await wait(900); console.log('over a dark shape: depth', await depthOf(jam), '|', await said())
  }
  await wait(1500)
  const lead = boat('Pack Leader', 'foe'), stalker = boat('Stalker', 'you'), spot = await at(lead)
  await pull(await at(stalker), { x: spot.x, y: spot.y + spot.h / 2 + (phone ? 20 : 9) }); await wait(400); await shot(`drag-${size}-near-foe`)
  console.log('near a boat to fire at: aimed', await page.evaluate(() => [...document.querySelectorAll('[data-aimed]')].map((e) => e.dataset.thing ?? e.dataset.place)))
  await page.keyboard.press('Escape'); await hold.up(); await wait(800)
  const y = await deep(2)
  const free = await page.evaluate(([W, y]) => { for (let x = W - 12; x > W * 0.6; x -= 6) for (const dy of [0, 14, -14, 24, -24]) { if (!document.elementFromPoint(x, y + dy)?.closest('[data-thing], button')) return { x, y: y + dy } } return null }, [W, y])
  console.log('open water on the right at Mid', free)
  await pull(await at(jam), free); await wait(300); await shot(`drag-${size}-right`)
  console.log('aimed', await page.evaluate(() => [...document.querySelectorAll('[data-aimed]')].map((e) => e.dataset.thing ?? e.dataset.place)))
  await hold.up(); await wait(1500); await shot(`drag-${size}-right-after`); console.log('let go on the right: depth', await depthOf(jam))
}
for (const p of await o.problems()) console.log('PROBLEM', p)
await o.close()
