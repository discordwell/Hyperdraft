// slow.mjs PORT desk|phone SCENE TAG [from] [ms] [step]: a film of the page in a time of its own: every picture is `step` ms after the last, however slow the machine.
import { open } from '~/tools/browse.mjs'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
const [, , port, size, what, tag, from = '0', ms = '1500', step = '33'] = process.argv
const wait = (n) => new Promise((r) => setTimeout(r, n))
const { page, problems, close } = await open({ size, delay: 0 })
const base = `http://127.0.0.1:${port}`, phone = size === 'phone'
const dir = `~/lab/mend2-depths/shots/slow-${tag}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
const SCENE = { fire: [9202, 'deep', 'wolfpack'], big: [9206, 'deep', 'wolfpack'], guarded: [9207, 'deep', 'wolfpack'], guard: [9204, 'carrier', 'wolfpack'], launch: [9201, 'carrier', 'wolfpack'], end: [9201, 'carrier', 'wolfpack'], dive: [9202, 'deep', 'wolfpack'], last: [9208, 'deep', 'wolfpack'], charges: [9209, 'carrier', 'wolfpack'], look: [9202, 'deep', 'wolfpack'], loads: [9211, 'deep', 'wolfpack'], given: [9210, 'carrier', 'wolfpack'], rest: [9201, 'carrier', 'wolfpack'], swarm: [9205, 'carrier', 'wolfpack'] }
const [seed, deck, foe_deck] = SCENE[what]
if (process.env.STILL) await page.emulateMedia({ reducedMotion: 'reduce' })
await page.addInitScript(() => { window.__heard = [] })
if (process.env.PACE) await page.addInitScript((p) => { try { localStorage.setItem('hyperdraft:table:pace', JSON.stringify(p)) } catch {} }, process.env.PACE)
if (process.env.LAG) await page.route('**/move', async (r) => { await wait(Number(process.env.LAG)); await r.continue() })
await page.clock.install()
await page.addInitScript(() => { window.__heard = [] })
await page.goto(`${base}/draft/depths`)
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'depths', level: 'regular', seed, deck, foe_deck })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
for (let i = 0; i < 60; i++) { await wait(200); if (await page.evaluate(() => !document.querySelector('.t-play')?.hasAttribute('data-watching'))) break }
await wait(2500)
const now = () => page.evaluate(async (i) => { const a = await (await fetch(`/api/table/${i}?since=-1`)).json(); a.board = a.steps.at(-1).board; return a }, id)
let s = await now()
const mid = (sel) => page.evaluate((q) => { const r = document.querySelector(q)?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel)
const boat = (name, side = 'you') => s.board[side].boats.find((i) => s.board.cards[i]?.name === name)
const at = (i) => mid(`.dp-boat[data-thing="${i}"]`)
const card = (name) => mid(`.dp-hand [data-thing="${s.board.you.hand.find((c) => s.board.cards[c].name === name)}"]`)
const drag = async (a, b, n = 10) => { await page.mouse.move(a.x, a.y); await wait(200); await page.mouse.down(); for (let i = 1; i <= n; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); await wait(20) } await wait(500) }
const foeFlag = s.board.foe.flagship
let act = async () => {}
if (what === 'fire' || what === 'big' || what === 'guarded' || what === 'last') {
  const who = what === 'fire' ? boat('Triton') : s.board.you.boats.map((i) => [i, s.board.cards[i]]).filter(([, c]) => Object.keys(c.aims ?? {}).length).sort((a, b) => b[1].power - a[1].power)[0][0]
  const c = s.board.cards[who], to = Object.keys(c.aims).sort((a, b) => (a === foeFlag) === (what === 'fire') ? 1 : -1)[0]
  console.log(c.name, 'at', s.board.cards[to].name, JSON.stringify(c.aims[to])); await drag(await at(who), await at(to)); act = () => page.mouse.up()
}
if (what === 'swarm') { const c = await card('Drone Swarm'); c.y = Math.min(c.y, page.viewportSize().height - 24); await page.mouse.move(c.x, c.y - 30); await wait(900); console.log(JSON.stringify(c), await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.outerHTML.slice(0, 200), [c.x, c.y])); await drag(c, { x: phone ? 200 : 700, y: 420 }); act = () => page.mouse.up() }
if (what === 'loads') { const c = await card('Emergency Blow'); await drag(c, await at(boat('Triton'))); act = () => page.mouse.up() }
if (what === 'charges') { const c = await card('Charge Pattern'); await drag(c, { x: 1100, y: 420 }); act = () => page.mouse.up() }
if (what === 'launch') { const c = await card('Escort Frigate'), d = await mid('[data-place=depth_0]'); await page.mouse.move(c.x, c.y); await wait(500); act = async () => {}; globalThis.path = [c, { x: phone ? 150 : 760, y: 420 }, { x: phone ? 150 : 760, y: d.y + (phone ? 14 : 30) }] }
if (what === 'dive') { const w = boat('Deep Lurker'), a = await at(w), d = await mid('[data-place=depth_3]'); await drag(a, { x: a.x, y: d.y }); act = () => page.mouse.up() }
if (what === 'look') { const w = boat('Echo Repeater', 'foe') ?? s.board.foe.boats.find((i) => !s.board.cards[i].seen); const p = await at(w); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.up(); await wait(600); act = async () => { await page.mouse.down(); await page.mouse.up() } }
if (what === 'end' || what === 'given') { const p = await mid('.t-end'); await page.mouse.move(p.x, p.y); act = async () => { await page.mouse.down(); await page.mouse.up() } }
if (what === 'guard') { s = await now(); console.log('turn', s.turn, s.ask, s.moves.map((m) => m.id).join(' ')); const w = s.moves.find((m) => m.source && !m.why_not)?.source, p = await mid('[data-place=shot]'); await drag(await at(w), p); act = () => page.mouse.up() }
await page.screenshot({ path: `${dir}/zaim.png` })
await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 600)
const n = Math.round(Number(ms) / Number(step)), told = []
const shot = async (i) => { await page.evaluate((d) => { for (const a of document.getAnimations()) { if (a.playState === 'running') a.pause(); if (a.__on) a.currentTime = Number(a.currentTime ?? 0) + d; a.__on = true } }, Number(step)); await page.screenshot({ path: `${dir}/${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 80 }) }
if (what === 'launch') { await page.mouse.down() } else await act()
for (let i = 0; i < n + Number(from) / Number(step); i++) {
  if (what === 'launch' && i < 24) { const [a, b, c] = globalThis.path, k = i < 12 ? i / 12 : (i - 12) / 11, [u, v] = i < 12 ? [a, b] : [b, c]; await page.mouse.move(u.x + (v.x - u.x) * k, u.y + (v.y - u.y) * k) }
  if (what === 'launch' && i === 27) await page.mouse.up()
  await wait(what === 'end' || what === 'given' ? 60 : i < 6 ? 120 : 25) // the server answers in its own time
  await page.clock.runFor(Number(step))
  if (i * Number(step) >= Number(from)) await shot(i)
  if (what === 'given' && i % 8 === 0 && await page.evaluate(() => /brace/i.test(document.querySelector('.t-end')?.innerText ?? ''))) { await page.mouse.down(); await page.mouse.up(); await wait(200) }
  const h = await page.evaluate(() => window.__heard?.splice(0)); if (h?.length) told.push([i * Number(step), h])
}
if (told.length) console.log(JSON.stringify(told))
for (const p of await problems()) console.log('PROBLEM', p)
writeFileSync(`${dir}/done`, ''); await close()
