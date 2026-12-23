// one.mjs <port> <desk|phone> <name> <seed:deck:foe> <seconds> <step>...   steps: drag:<label part> | hold:<label part> (not let go) | end | press:<label part> (the button) | wait:<ms> | shot:<name>
// Films the moment at WIDTH and closes. Pictures: ./shots/<name>/, laid out with look.py.
import { open } from '~/tools/browse.mjs'
import { film, listenIn } from '~/tools/film.mjs'
const [, , port, size, name, scene, secs, ...steps] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
const [seed, deck, foe_deck] = scene.split(':')
const { page, shot, problems, close } = await open({ size, delay: 20 }); let reel = null
try {
  await listenIn(page); if (process.env.STILL) await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(`${base}/draft/depths`)
  const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'depths', level: process.env.LEVEL ?? 'regular', seed: +seed, deck, foe_deck })
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(5200)
  const now = () => page.evaluate(async (i) => (await (await fetch(`/api/table/${i}?since=999999`)).json()), id)
  const spot = (t) => page.evaluate((t) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === t), r = e?.getBoundingClientRect(); for (let i = 1; r?.width && i < 40; i++) { const x = r.left + r.width * (i % 20) / 20, y = Math.min(innerHeight - 4, r.top + r.height * (i < 20 ? 0.5 : 0.3)); if (Math.abs(i % 20 - 10) > 0 && document.elementFromPoint(x, y)?.closest('[data-thing]') === e && document.elementFromPoint(x + 4, y)?.closest('[data-thing]') === e) return { x: x + 2, y } } return r?.width ? { x: r.left + r.width / 2, y: Math.min(innerHeight - 4, r.top + r.height / 2) } : null }, t)
  const place = (n) => page.evaluate((n) => { const r = [...document.querySelectorAll('.t-board [data-place]')].find((x) => x.dataset.place === n)?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, n)
  const p0 = await now(); if (process.env.MOVES) console.log(p0.moves.filter((m) => !m.why_not).map((m) => m.label).join('\n'))
  if (!process.env.NOFILM && !steps.every((s) => s.startsWith('shot'))) reel = await film(page, `./shots/${name}`, { width: +(process.env.WIDTH ?? (touch ? 390 : 1150)) })
  for (const st of steps) {
    const [k, ...r] = st.split(':'), v = r.join(':')
    if (k === 'wait') { await wait(+v); continue }
    if (k === 'over') { const h = await page.evaluate((v) => { const r = [...document.querySelectorAll('.t-hand-card')].find((e) => (e.getAttribute('aria-label') ?? e.textContent).includes(v)).getBoundingClientRect(); return [r.left + 40, r.top + 60] }, v); await page.mouse.move(...h, { steps: 5 }); await wait(700); continue }
    if (k === 'shot') { console.log(await shot(v)); continue }
    if (k === 'end' || k === 'press') { await page.mouse.move(700, 200); reel?.mark(st); await page.locator('.t-controls .t-end').first().click({ force: true }); continue }
    const m = (await now()).moves.filter((x) => !x.why_not).find((x) => x.label.includes(v)); if (!m) { console.log('no move', v); continue }
    const a = await spot(m.source), two = m.targets.length > 1 ? m.targets[1] : null, b = m.targets[0] ? await spot(m.targets[0]) : m.placement ? await place(m.placement) : touch ? { x: 300, y: 600 } : { x: 860, y: 430 }
    if (touch) { await page.touchscreen.tap(a.x, a.y); await wait(500); await page.touchscreen.tap(b.x, b.y); await wait(500); if (two) { await page.touchscreen.tap(b.x, b.y); await wait(500); const c = await spot(two); await page.touchscreen.tap(c.x, c.y); await wait(500); reel.mark(m.label); await page.touchscreen.tap(c.x, c.y); continue } if (k === 'drag') { reel.mark(m.label); await page.touchscreen.tap(b.x, b.y) } continue }
    await page.mouse.move(a.x, a.y, { steps: 4 }); await wait(200); await page.mouse.down(); await page.mouse.move(a.x + 10, a.y - 10, { steps: 3 }); await page.mouse.move(b.x, b.y, { steps: 12 }); await wait(500)
    if (k === 'drag') { if (two) { await page.mouse.up(); const c = await spot(two); await page.mouse.move(c.x, c.y, { steps: 10 }); await wait(400); reel?.mark(m.label); await page.mouse.down(); await page.mouse.up(); continue } reel?.mark(m.label); await page.mouse.up() }
  }
  await wait(1000 * secs); if (reel) { const e = await reel.end(); console.log(name, JSON.stringify(e)) }
  const w = await problems(); if (w.length) console.log(JSON.stringify(w))
} finally { await close() }
