// node see.mjs <port> <size> <name|seed|deck|foe|act|act>...   act: hold=A>B (shown before the drop), drag=A>B (made), log. A: hand:Name, you.Name, foe.Name, foe.Name#2, me, place:x
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
import { mkdirSync } from 'node:fs'; mkdirSync('./shots', { recursive: true })
const [port, size, ...list] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), phone = size === 'phone'
const S = { desk: { width: 1728, height: 934 }, laptop: { width: 1440, height: 900 }, small: { width: 1280, height: 720 }, phone: { width: 390, height: 844 } }[size]
for (const one of list) {
  const [name, seed, deck, foe, ...acts] = one.split('|')
  const c = await b.newContext({ viewport: S, hasTouch: phone, isMobile: phone, deviceScaleFactor: phone ? 2 : 1 }), p = await c.newPage()
  p.on('pageerror', (e) => console.log(name, 'page error', String(e).slice(0, 300)))
  await p.goto(`${base}/draft/minecraft`)
  const id = seed.length > 6 ? seed : await p.evaluate(async (m) => (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id, { game: 'minecraft', level: 'regular', seed: Number(seed), deck, foe_deck: foe })
  await p.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['minecraft'])))
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.mc[data-ready]', { timeout: 60000 }).catch(() => console.log(name, 'not ready')); await wait(1200)
  const state = () => p.evaluate(async (i) => (await fetch(`/api/table/${i}`)).json(), id)
  const at = async (q) => {
    const s = await state(), B = s.steps[s.steps.length - 1].board; let e
    if (q.startsWith('place:')) e = `[data-place="${q.slice(6)}"]`
    else { let t; if (q === 'me') t = B.you.id; else if (q.startsWith('hand:')) t = B.you.hand.find((i) => B.cards[i].name === q.slice(5)); else { const [, w, n, k = 1] = /^(you|foe)\.(.+?)(?:#(\d+))?$/.exec(q); t = Object.entries(B.cards).filter(([, x]) => x.side === w && x.name === n)[k - 1]?.[0] } e = `[data-thing="${t}"]` }
    return p.evaluate((e) => { const x = document.querySelector(e); if (!x) return null; const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, e)
  }
  const cdp = await c.newCDPSession(p), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  let n = 0
  for (const act of acts) {
    const [kind, what = ''] = act.split('=')
    if (kind === 'hold' || kind === 'drag') {
      const [f, t] = what.split('>'), a = await at(f), z = await at(t); if (!a || !z) { console.log(name, 'no', f, a, t, z); continue }
      if (phone) { await touch('touchStart', ...a); for (let i = 1; i <= 14; i++) { await touch('touchMove', a[0] + (z[0] - a[0]) * i / 14, a[1] + (z[1] - a[1]) * i / 14); await wait(16) } } else { await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move(...z, { steps: 14 }) }
      await wait(1300); await p.screenshot({ path: `./shots/${size}-${name}-${++n}.png` })
      console.log(name, act, JSON.stringify(await p.evaluate(() => { const box = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round) }; const s = document.querySelector('.mc-says'); return { says: s?.innerText, hidden: s?.hidden, box: s && box(s), buttons: [...document.querySelectorAll('.t-controls .t-button')].map((e) => [e.innerText, ...box(e)]), fates: [...document.querySelectorAll('.t-fate')].map((e) => [e.dataset.kind, e.closest('[data-thing]')?.getAttribute('aria-label')?.slice(0, 30)]) } })))
      if (kind === 'hold') { phone ? (await touch('touchMove', 195, 790), await touch('touchEnd')) : (await p.keyboard.press('Escape'), await p.mouse.up()); await wait(700) } else { phone ? await touch('touchEnd') : await p.mouse.up(); for (let i = 0; i < 4; i++) { await wait(350); await p.screenshot({ path: `./shots/${size}-${name}-${n}-after${i}.png` }) } await wait(900) }
    }
    if (kind === 'end') { await p.evaluate(() => document.querySelector('.t-end').click()); for (let i = 0; i < 60; i++) { await wait(500); const s = await state(); if (s.over || s.turn === 'you' && !(await p.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching')))) break } await wait(800) }
    if (kind === 'log') { const s = await state(); console.log(name, s.steps.slice(-Number(what || 3)).map((x) => `${x.by} ${x.label} ${JSON.stringify(x.beats)}`).join('\n   ')); await p.evaluate(() => [...document.querySelectorAll('button')].find((e) => /what happened/i.test((e.getAttribute('aria-label') ?? '') + e.innerText + e.title))?.click()); await wait(700); console.log(name, 'LOG', await p.evaluate(() => document.querySelector('.t-log')?.innerText.replace(/\n+/g, ' / ').slice(-900))); await p.screenshot({ path: `./shots/${size}-${name}-log.png` }) }
    if (kind === 'shot') await p.screenshot({ path: `./shots/${size}-${name}-${what}.png` })
  }
  await c.close()
}
await b.close()
