// far -w 3 -s ~/lab/hs-polish node ~/lab/hs-polish/act.mjs <port> desk|phone <scene> <rate> <act>...   An act: hand.<name>:<table|fire|mine.0|foe.1|foe.hero>, mine.0:foe.1, tap.<css>, wait
// Every act from its release on in slow motion, laid out in shots/act-<scene>-<size>/sheets by sheet.py in the time a person would see.
import { open, SIZES } from '~/tools/browse.mjs'
import { listenIn } from '~/tools/film.mjs'
import { slow } from './slow.mjs'
import { writeFileSync, mkdirSync, rmSync } from 'node:fs'
const [, , port, size, scene, r, ...acts] = process.argv, rate = Number(r), base = `http://127.0.0.1:${port}`, touch = size === 'phone'
const { page, shot, problems, close } = await open({ size, delay: 20 }); await listenIn(page)
const S = await slow(page, rate), wait = (ms) => new Promise((ok) => setTimeout(ok, ms))
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 })
let id
if (scene === 'lesson') { await wait(1200); await page.locator('.t-start').first().click(); await page.waitForURL(/play/); id = page.url().split('/').pop(); await wait(Number(process.env.FIRST) || 5000) }
else {
id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'hearthstone', level: 'regular', seed: 9000 + Number(scene) })
await page.mouse.click(5, 5); await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(Number(process.env.FIRST) || 6000)
}
const state = () => page.evaluate(async (i) => await (await fetch(`/api/table/${i}?since=-1`)).json(), id)
const at = (t) => page.evaluate(([id]) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return null; const r = e.getBoundingClientRect(); const ss = [[.5,.5],[.3,.5],[.15,.4],[.12,.8]].map(([a,b])=>({x:r.left+r.width*a,y:r.top+r.height*b})); return ss.find((s)=>document.elementFromPoint(s.x,s.y)?.closest('[data-thing]')===e) ?? ss[0] }, [t])
const place = (n) => page.evaluate((n) => { const e = document.querySelector(`.t-board [data-place="${n}"]`); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, n)
const cdp = await page.context().newCDPSession(page), dir = `./shots/act-${scene}-${size}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(`${dir}/frames`, { recursive: true })
const to = async (p, type) => { if (!touch) return type === 'start' ? (await page.mouse.move(p.x, p.y), await page.mouse.down()) : type === 'move' ? page.mouse.move(p.x, p.y) : page.mouse.up(); await cdp.send('Input.dispatchTouchEvent', { type: `touch${type[0].toUpperCase()}${type.slice(1)}`, touchPoints: type === 'end' ? [] : [{ x: p.x, y: p.y }] }) }
let frames = []; const F = [], M = [], H = []; let n = 0, clock = 0
cdp.on('Page.screencastFrame', async (f) => { frames.push(f); await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
for (const act of acts) {
  const b = (await state()).steps.at(-1).board, [from, onto] = act.split(':')
  const spot = async (w) => { const [k, i] = w.split('.'); if (w === 'foe.hero') return at(b.foe.hero); if (w === 'you.hero') return at(b.you.hero); if (w === 'power') return at(b.you.power); if (k === 'mine') return at(b.you.minions[i]); if (k === 'foe') return at(b.foe.minions[i]); if (k === 'cold') return at(b.foe.hearth[i]); if (k === 'stone') return at(b.you.hearth[i]); if (k === 'hand' && i) return at(b.you.hand.find((x) => b.cards[x].name === i.replace(/_/g, ' ')) ?? b.you.hand[i]); return place(w) }
  let go
  if (from === 'tap') { const e = page.locator(onto).first(); go = () => e.click({ force: true, noWaitAfter: true }) }
  else if (from === 'at') { const z = await spot(onto); if (!z) { console.log('no', act); continue } go = () => page.mouse.click(z.x, z.y) }
  else { const a = await spot(from), z = await spot(onto); if (!a || !z) { console.log('no', act, a, z, JSON.stringify(b.you.hand.map((x) => b.cards[x].name)), Object.keys(b.you)); continue }
    await to(a, 'start'); for (let i = 1; i <= 10; i++) { await to({ x: a.x + (z.x - a.x) * i / 10, y: a.y + (z.y - a.y) * i / 10 }, 'move'); await wait(16) } await wait(700); go = () => to(z, 'end') }
  await page.evaluate(() => window.__film?.log.splice(0)); frames = []
  await S.start(); await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, everyNthFrame: 1, maxWidth: Math.min(SIZES[size].width, 1200), maxHeight: SIZES[size].height })
  const t0 = Date.now(), p0 = await page.evaluate(() => performance.timeOrigin + performance.now()); M.push({ ms: clock, say: act }); await go()
  await wait((Number(process.env.FOR) || 1500) * rate); await cdp.send('Page.stopScreencast'); await S.stop()
  for (const s of await page.evaluate(() => window.__film?.log.splice(0) ?? [])) H.push({ ...s, ms: Math.round(clock + s.ms - p0) })
  for (const f of frames) { const t = (f.metadata.timestamp * 1000 - t0) / rate, file = `frames/${String(n++).padStart(5, '0')}.jpg`; writeFileSync(`${dir}/${file}`, Buffer.from(f.data, 'base64')); F.push([Math.round(clock + t), file]) }
  console.log(act, frames.length, 'pictures'); clock += (Number(process.env.FOR) || 1500) + 200
  await page.waitForFunction(() => !document.querySelector('.t-play[data-watching]'), null, { timeout: 20000 }).catch(() => {}); await wait(1500)
}
{ const z = (await state()).steps.at(-1).board; console.log("hand", z.you.hand.map((x) => `${z.cards[x].name} ${z.cards[x].cost}`).join(", "), "| mana", z.you.mana, "| mine", z.you.minions.map((x) => z.cards[x].name).join(", "), "| foe", z.foe.minions.map((x) => z.cards[x].name).join(", ")) }
writeFileSync(`${dir}/film.json`, JSON.stringify({ frames: F, marks: M, sounds: H }))
console.log('F', JSON.stringify(await page.evaluate(() => window.__f ?? null))); console.log(JSON.stringify(await problems())); await close()
