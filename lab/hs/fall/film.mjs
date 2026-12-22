// far -s ~/lab/hs node ~/lab/hs/fall/film.mjs <port> desk|phone <scene> [still]   the end, picture after picture; the page's clock is stopped for each
import { open, SIZES } from '~/tools/browse.mjs'
const [, , port, size, scene, mode] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, problems, close } = await open({ size, delay: 30 })
if (mode === 'still') await page.emulateMedia({ reducedMotion: 'reduce' })
if (mode === 'slow') await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 3 })
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 })
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'hearthstone', level: 'regular', seed: 9000 + Number(scene) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(6000)
const state = () => page.evaluate(async (i) => await (await fetch(`/api/table/${i}?since=-1`)).json(), id)
const at = (t) => page.evaluate(([id]) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return null; const r = e.getBoundingClientRect(); const ss = [[.5,.5],[.3,.5],[.15,.4],[.12,.8]].map(([a,b])=>({x:r.left+r.width*a,y:r.top+r.height*b})); return ss.find((s)=>document.elementFromPoint(s.x,s.y)?.closest('[data-thing]')===e) ?? ss[0] }, [t])
const place = (n) => page.evaluate((n) => { const r = document.querySelector(`.t-board [data-place="${n}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, n)
const cdp = await page.context().newCDPSession(page)
const to = async (p, type) => { if (!touch) return type === 'start' ? (await page.mouse.move(p.x, p.y), await page.mouse.down()) : type === 'move' ? page.mouse.move(p.x, p.y) : page.mouse.up(); await cdp.send('Input.dispatchTouchEvent', { type: `touch${type[0].toUpperCase()}${type.slice(1)}`, touchPoints: type === 'end' ? [] : [{ x: p.x, y: p.y }] }) }
const drag = async (a, b, name, n = 12) => { await to(a, 'start'); for (let i = 1; i <= n; i++) { await to({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }, 'move'); await wait(16) } await wait(1200); if (name) await shot(name); return async () => { await page.evaluate(() => { window.__go = performance.now() }); await to(b, 'end') } }
const s = await state(), b = s.steps.at(-1).board, name = `fall${scene}-${size}${mode ? `-${mode}` : ''}`
await page.evaluate(() => { window.__t = null; new MutationObserver(() => { const now = performance.now(); if (window.__go && window.__t === null && document.querySelector('.hs-hero[data-falls]')) window.__t = now; if (!window.__sheet && document.querySelector('.t-over')) window.__sheet = now }).observe(document.body, { childList: true, subtree: true })
  window.__f = []; let was = performance.now(); const f = (n) => { window.__f.push([Math.round(n), Math.round(n - was)]); was = n; requestAnimationFrame(f) }; requestAnimationFrame(f) })
if (scene === '10' || scene === '15') { const hand = b.you.hand.find((i) => b.cards[i].name === 'The Last Fire'); const drop = await drag(await at(hand), await place('table'), `${name}-held`); await drop() }
if (scene === '11') { const drop = await drag(await at(b.you.minions[0]), await at(b.foe.hero), `${name}-held`); await drop() }
if (scene === '12' || scene === '16') { await page.evaluate(() => { window.__go = performance.now(); document.querySelector('.t-end').click() }) }
// The page's own clock stands still while a picture is taken, so that the pictures are 1/rate apart as a person would see them.
const rows = []
if (mode === 'live' || mode === 'still') for (let i = 0; i < 14; i++) { await shot(`${name}-${String(i).padStart(2, '0')}`); await wait(120) }
else {
  await page.screencast?.start?.()
  const frames = []; cdp.on('Page.screencastFrame', async (f) => { frames.push(f); await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, everyNthFrame: 1, maxWidth: SIZES[size].width, maxHeight: SIZES[size].height })
  const until = Date.now() + (scene === '12' || scene === '16' || mode === 'slow' ? 60000 : 7500); while (Date.now() < until && !(await page.evaluate(() => window.__sheet && performance.now() - window.__sheet > 500))) await wait(100)
  await cdp.send('Page.stopScreencast')
  const origin = await page.evaluate(() => performance.timeOrigin + (window.__t ?? 0)), { writeFileSync } = await import('node:fs')
  let last = -1e9; for (const f of frames) { const t = Math.round(f.metadata.timestamp * 1000 - origin); if (t < -2500 || t - last < 60) continue; last = t; const file = `${name}-${t < 0 ? 'm' : 'p'}${String(Math.abs(t)).padStart(4, '0')}.jpg`; writeFileSync(`./shots/${file}`, Buffer.from(f.data, 'base64')); rows.push(file) }
}
console.log(rows.join(' ')); const [t, sheet, f] = await page.evaluate(() => [window.__t, window.__sheet, window.__f])
console.log('pictures since let go', f.filter(([n]) => n > 0).slice(-60).map(([, d]) => d).join(' ')); console.log('let go to his fall', await page.evaluate(() => Math.round(window.__t - window.__go)), 'ms'); console.log('his fall to the last page', Math.round(sheet - t), 'ms; pictures between', f.filter(([n]) => n > t && n < sheet).length)
const end = (await state()).steps.at(-1); console.log(end.kind, end.label, JSON.stringify((await state()).steps.filter((x) => x.beats.length).at(-1)?.beats.map((x) => [x.kind, x.set['foe.life'] ?? x.set['you.life'], x.of])))
if (mode === 'back') {
  await wait(600); await page.getByText('Look back', { exact: true }).click(); await wait(700); await shot(`${name}-aside`)
  await page.evaluate(() => [...document.querySelectorAll('.t-log button, .t-log [role=button]')].at(-2)?.click()); await wait(900); await shot(`${name}-earlier`)
  await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => /Back to now/.test(b.textContent))?.click()); await wait(1300); await shot(`${name}-again`); await wait(1800); await shot(`${name}-after`)
}
console.log(await problems()); await close()
