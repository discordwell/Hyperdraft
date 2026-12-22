// node see.mjs <port> <size> <name:seed[:deck[:foe[:js]]]> ...   pictures ./shots/mcl-<size>-<name>.png
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
import { mkdirSync } from 'node:fs'; mkdirSync('./shots', { recursive: true })
const [port, size, ...list] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
const S = { desk: { width: 1728, height: 934 }, laptop: { width: 1440, height: 900 }, small: { width: 1280, height: 720 }, phone: { width: 390, height: 844 } }[size]
await Promise.all(list.map(async (one) => {
  const [name, seed, deck, foe, ...more] = one.split(':').map((x, i) => x || (i === 2 ? 'compleated' : i === 3 ? 'builder' : x)), act = more.join(':')
  const c = await b.newContext({ viewport: S, hasTouch: size === 'phone', isMobile: size === 'phone', deviceScaleFactor: size === 'phone' ? 2 : 1 }), p = await c.newPage()
  p.on('pageerror', (e) => console.log(name, 'page error', String(e).slice(0, 300)))
  await p.goto(`${base}/draft/minecraft`)
  const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['minecraft'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'minecraft', level: 'regular', seed: Number(seed), deck, foe_deck: foe })
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.mc[data-ready]', { timeout: 60000 }).catch(() => console.log(name, 'not ready')); await wait(1500)
  if (act) { // hover=<css>  or hold=<thing>><thing or place:..>
    const at = (q) => p.evaluate((q) => { const e = q.startsWith('place') ? document.querySelector(`[data-place="${q.slice(6)}"]`) : [...document.querySelectorAll('[data-thing]')].find((x) => x.dataset.thing === q || x.getAttribute('aria-label')?.startsWith(q)) ?? document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, q)
    const [kind, what] = act.split('=')
    if (kind === 'hover') { const a = await at(what); if (a) { await p.mouse.move(a[0] - 5, a[1]); await p.mouse.move(a[0], a[1], { steps: 4 }); await wait(1200) } else console.log(name, 'nothing at', what) }
    if (kind === 'tap') for (const one of what.split('+')) { if (one === 'slide') { const r = await p.evaluate(() => { const b = document.querySelector('.mc-slide').getBoundingClientRect(); return [b.left, b.top + 60, b.width] }); const cdp = await c.newCDPSession(p); const t = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: r[1] }] }); await t('touchStart', r[0] + r[2] - 10); for (let i = 1; i < 12; i++) { await t('touchMove', r[0] + r[2] - 10 - i * 24); await wait(16) } await t('touchEnd', 0); await wait(600); continue } const a = await at(one); if (a) { await p.touchscreen.tap(...a); await wait(3500) } else console.log(name, 'nothing at', one) }
    if (kind === 'click') for (const one of what.split('+')) { const a = await at(one); if (a) { await p.mouse.move(...a); await p.mouse.click(...a); await wait(900) } else console.log(name, 'nothing at', one) }
    if (kind === 'poke') { const a = await at(what); if (a) { await p.touchscreen.tap(...a); await wait(700) } else console.log(name, 'nothing at', what) }
    if (kind === 'hold') { const [f, t] = what.split('>'); const a = await at(f), z = await at(t); if (a && z) { await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move(...z, { steps: 12 }); await wait(1500) } else console.log(name, 'no', f, a, t, z) }
    console.log(name, await p.evaluate(() => [...document.querySelectorAll('.t-note, .mc-says')].map((e) => e.innerText).join(' | ')))
  }
  await p.screenshot({ path: `./shots/mcl-${size}-${name}.png` }); await c.close()
}))
await b.close()
