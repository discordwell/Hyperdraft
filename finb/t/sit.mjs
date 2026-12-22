// sit.mjs name size seed deck foe card[,card] port : a match by the api until the named card can be played, then plays it by hand and shoots each act
import { open } from '~/tools/browse.mjs'
const [,, name, size, seed, deck, foe, want, port = '8301'] = process.argv
const base = `http://127.0.0.1:${port}`
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
let id, s
const get = async () => (await fetch(`${base}/api/table/${id}?since=999999`)).json()
const mine = async () => { let s = await get(); for (let k = 0; k < 200 && s.turn !== 'you' && !s.over; k++) { await new Promise(q => setTimeout(q, 80)); s = await get() } return s }
let hit = null
for (let sd = +seed; sd < +seed + 12 && !hit; sd++) {
  id = (await post('/api/table', { game: 'finance', level: 'regular', seed: sd, deck, foe_deck: foe })).id
  for (let n = 0; n < 40; n++) {
    s = await mine(); if (s.over) break
    const ok = s.moves.filter(m => !m.why_not); hit = ok.find(m => m.kind === 'play' && m.label.includes(want)); if (hit) break
    const of = k => ok.filter(m => m.kind === k), pick = of('keep')[0] ?? of('pick')[0] ?? of('done')[0] ?? of('play').find(m => !m.label.includes(want)) ?? (n % 5 === 0 ? of('borrow')[0] : null) ?? of('fight')[0] ?? of('end')[0] ?? ok[0]
    await post(`/api/table/${id}/move`, { move: pick.id, at: s.last })
  }
}
if (!hit) { console.log('never came'); process.exit() }
const all = s.moves.filter(m => m.source === hit.source && !m.why_not); console.log(hit.label, hit.targets, hit.placement, 'of', all.length)
const { page, shot, problems, close } = await open({ size, delay: 60 }), touch = size === 'phone', wait = (n) => page.waitForTimeout(n)
await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["finance"]'); localStorage.setItem('hyperdraft:table:pace', '"normal"') })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(2200)
const at = (t) => page.evaluate((t) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find(x => x.dataset.thing === t); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .45 } }, t)
const a = await at(hit.source); let k = 0
if (process.env.FREE) { const c = await page.evaluate(() => { const r = document.querySelector('[data-place=home]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 20 } }); hit.targets = []; if (touch) { await page.touchscreen.tap(a.x, a.y); await wait(500); await shot(`${name}-held`); await page.touchscreen.tap(c.x, c.y); await wait(500); if ((await get()).last === s.last) await page.touchscreen.tap(c.x, c.y) } else { await page.mouse.move(a.x, a.y); await wait(80); await page.mouse.down(); await page.mouse.move(c.x, c.y, { steps: 8 }); await wait(700); await shot(`${name}-held`); await page.mouse.up() }; await wait(1800); await shot(`${name}-then`) ; console.log('made', (await get()).last > s.last, await problems()); await close(); process.exit() }
if (touch) { await page.touchscreen.tap(a.x, a.y); await wait(500); await shot(`${name}-${k++}`) }
else { await page.mouse.move(a.x, a.y); await wait(80); await page.mouse.down(); await page.mouse.move(a.x, a.y - 60, { steps: 4 }); await wait(400); await shot(`${name}-${k++}`) }
for (const [i, t] of hit.targets.entries()) { const b = await at(t); if (!b) { console.log('no', t); break }
  if (touch) { await page.touchscreen.tap(b.x, b.y); await wait(700); await shot(`${name}-${k++}`); if ((await get()).last === s.last) await page.touchscreen.tap(b.x, b.y) }
  else { await page.mouse.move(b.x, b.y, { steps: 8 }); await wait(700); await shot(`${name}-${k++}`); if (i === 0) await page.mouse.up(); else await page.mouse.click(b.x, b.y) }
  await wait(400) }
await shot(`${name}-${k++}`); await wait(1200); await shot(`${name}-${k++}`)
const e = await get(); console.log('made', e.last > s.last, await problems()); await close()
