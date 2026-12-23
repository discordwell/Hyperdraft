// see.mjs PORT size what tag: opens a scene and pictures it
import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const [, , port, size, what, tag] = process.argv
const { page, shot, context, problems, close } = await open({ size, delay: 60 })
const base = `http://127.0.0.1:${port}`, phone = size === 'phone'
const SCENE = { surface: [9201, 'carrier', 'wolfpack'], deep: [9202, 'deep', 'wolfpack'], nobody: [9203, 'deep', 'wolfpack'], guard: [9204, 'carrier', 'wolfpack'], swarm: [9205, 'carrier', 'wolfpack'] }
const [seed, deck, foe_deck] = SCENE[what]
await page.goto(`${base}/draft/depths`)
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'depths', level: 'hard', seed, deck, foe_deck })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
const now = () => page.evaluate(async (i) => { const a = await (await fetch(`/api/table/${i}?since=-1`)).json(); a.board = a.steps.at(-1).board; return a }, id)
await wait(4500)
let s = await now()
const pic = (n) => shot(`${tag}-${what}-${size}-${n}`)
const mid = (sel, k = 0) => page.evaluate(([q, i]) => { const r = document.querySelectorAll(q)[i]?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } }, [sel, k])
const boats = (name, side = 'you') => s.board[side].boats.filter((i) => s.board.cards[i]?.name === name)
const at = (i) => mid(`.dp-boat[data-thing="${i}"]`)
const card = (name) => { const i = s.board.you.hand.find((c) => s.board.cards[c].name === name); return mid(`.dp-hand [data-thing="${i}"]`) }
const press = async (p) => { phone ? await page.touchscreen.tap(p.x, p.y) : (await page.mouse.move(p.x, p.y, { steps: 4 }), await page.mouse.down(), await page.mouse.up()); await wait(700) }
const said = async (n) => console.log(n, '|', await page.evaluate(() => [['strip', '.t-strip-said'], ['hint', '.dp-hint'], ['note', '.t-note'], ['end', '.t-end']].map(([k, q]) => `${k}: ${document.querySelector(q)?.innerText.replace(/\n/g, ' / ') ?? ''}`).join(' | ')))
const deep = (d) => mid(`[data-place=depth_${d}]`)
console.log(s.moves.filter((m) => m.why_not === null).map((m) => m.id).join(' '))
await pic('rest'); await said('rest')
if (what === 'surface' && !phone) { const c = await card('Escort Frigate'); await page.mouse.move(c.x, c.y - 20, { steps: 5 }); await wait(1600); await pic('hover'); await page.mouse.move(700, 600, { steps: 5 }); await wait(500) }
if (what === 'surface') {
  await press(await card('Escort Frigate')); await pic('card'); await said('card up')
  const d0 = await deep(0)
  await press({ x: phone ? 140 : 900, y: d0.y + 40 }); await pic('launch1'); await said('launch, first tap')
}
if (what === 'swarm') {
  await press(await card('Recon Drone')); await wait(400); await pic('recon'); await said('recon up'); await page.keyboard.press('Escape'); await wait(400)
  await press(await card('Drone Swarm')); await said('swarm up'); await pic('swarm1')
  if (phone) { await press({ x: 200, y: 520 }) } else await press({ x: 1000, y: 600 })
  await wait(3500); s = await now(); await pic('swarm2'); await said('swarm played'); console.log(s.board.you.boats.map((i) => s.board.cards[i].name).join())
}
if (what === 'swarm') {
  await press(await card('Ditching Run')); await said('ditching up'); await press(await at(boats('Drone')[0])); await pic('ditch1'); await said('ditch own'); await press(await at(boats('Drone')[0])); await press(await at(boats('Pack Leader', 'foe')[0])); await pic('ditch2'); await said('ditch foe')
}
if (what === 'deep') {
  const lurker = boats('Deep Lurker')[0]
  await press(await at(lurker)); await pic('held'); await said('lurker held')
  const own = await at(lurker), d3 = await deep(3)
  await press({ x: own.x, y: d3.y }); await pic('dive1'); await said('dive, first tap')
  await page.keyboard.press('Escape'); await wait(400)
  s = await now(); console.log('depth now', s.board.cards[lurker].depth)
  await press(await at(boats('Triton')[0])); await press(await at(boats('Pack Leader', 'foe')[0])); await pic('fire1'); await said('fire, first tap')
  await page.keyboard.press('Escape')
}
if (what === 'nobody') {
  const t = boats('Triton')[0]
  await press(await at(t)); await pic('held'); await said('held')
  const own = await at(t), d4 = await deep(4)
  await press({ x: own.x, y: d4.y }); await pic('dive1'); await said('dive, first tap')
  await press({ x: own.x, y: d4.y }); await wait(800); await pic('dive2'); await said('second tap')
  s = await now(); console.log('depth now', s.board.cards[t].depth)
}
if (what === 'guard') {
  await wait(3500); s = await now(); await pic('asked'); await said('asked')
  await press(await at(boats('Escort Frigate')[0])); await pic('up'); await said('frigate up')
}
for (const p of await problems()) console.log('PROBLEM', p)
await close()
