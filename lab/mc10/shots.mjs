// node shots.mjs <front port> <outdir> <WxH> <seed>[:name][:step,step] ...    steps: tap=<thing or hand:Name>  hold=<thing>  shot=<suffix>  eval=<js>
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const [, , port, out, size, ...runs] = process.argv, [W, H] = size.split('x').map(Number), base = `http://127.0.0.1:${port}`, finger = W < 1000
let page
const wait = (ms) => new Promise((r) => setTimeout(r, ms)); mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ args: ['--mute-audio', ...(process.env.GPU ? [] : ['--disable-gpu'])] })
const context = await browser.newContext({ reducedMotion: process.env.LIVE ? 'no-preference' : 'reduce', viewport: { width: W, height: H }, hasTouch: finger, isMobile: finger, deviceScaleFactor: +(process.env.DPR ?? (finger ? 2 : 1)) })
page = await context.newPage(); const cdp = await context.newCDPSession(page)
page.on('pageerror', (e) => console.log('PAGE ERROR', String(e).slice(0, 300)))
await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["minecraft"]') })
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, radiusX: 11, radiusY: 11 }] })
const at = (s) => page.evaluate((s) => { const e = document.querySelector(`[data-thing="${s}"]`) ?? [...document.querySelectorAll('[data-thing], button')].find((e) => (e.getAttribute('aria-label') ?? e.textContent).trim().startsWith(s)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, s)
let pics = 0
const cands = () => page.evaluate(() => { const out = [], seen = new Set(), root = document.querySelector('.t-table') ?? document.body
  for (const e of root.querySelectorAll('*')) { const cs = getComputedStyle(e); if (e.closest('.t-read,.t-log')) continue
    const r = e.getBoundingClientRect(); if (r.width < 7 || r.height < 7 || r.width * r.height > 45000) continue
    const own = [...e.childNodes].some((c) => c.nodeType === 3 && c.data.trim()), says = e.dataset?.say || e.getAttribute('title') || e.getAttribute('aria-label')
    const draws = e.tagName === 'svg' || e.tagName === 'IMG' || e.tagName === 'CANVAS' || /url\(/.test(cs.backgroundImage + cs.maskImage)
    if (!(own || says || draws) || (e.closest('svg') && e.tagName !== 'svg')) continue
    let o = 1; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); o *= +c.opacity; if (c.visibility === 'hidden') o = 0 } if (o < 0.15) continue
    const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); if (x < 2 || y < 2 || x > innerWidth - 2 || y > innerHeight - 2) continue
    const k = `${Math.round(x / 5)},${Math.round(y / 5)}`; if (seen.has(k)) continue; seen.add(k)
    out.push({ x, y, w: Math.round(r.width), h: Math.round(r.height), cls: `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ').slice(0, 2).join('.')}`, text: (e.innerText ?? e.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40), says: String(says ?? '').slice(0, 60), on: e.closest('[data-thing]')?.getAttribute('aria-label')?.slice(0, 40) ?? '' }) }
  return out })
const told = () => page.evaluate(() => [...document.querySelectorAll('.t-read')].map((e) => (e.querySelector('.t-read-words') ?? e).innerText.replace(/\s*\n\s*/g, ' / ')).join(' || '))
const ask = async (x, y) => { let r; if (finger) { await touch('touchStart', x, y); await wait(620); r = await told(); await touch('touchEnd'); await wait(60); await page.keyboard.press('Escape'); await wait(150) }
  else { await page.mouse.move(x - 1, y - 1); await page.mouse.move(x, y); for (let i = 0; i < 16 && !(r = await told()); i++) await wait(40); await page.mouse.move(3, 60); await wait(60) } return r }
for (const run of runs) {
  const [seed, name = seed, steps = ''] = run.split(':')
  const { id } = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'minecraft', level: 'regular', seed: +seed, deck: process.env.DECK ?? 'builder', foe_deck: process.env.FOE ?? 'raider' }) })).json()
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.mc[data-ready]', { timeout: 60000 }).catch(() => console.log('not ready')); await wait(+(process.env.WAIT ?? 2200))
  const shot = async (n) => { await page.screenshot({ path: `${out}/${n}.png` }) }
  await shot(name)
  for (const s of steps ? steps.split(',') : []) { const [k, a] = [s.slice(0, s.indexOf('=')), s.slice(s.indexOf('=') + 1)]
    if (k === 'tap') { const p = await at(a); if (!p) { console.log('no', a); continue } await touch('touchStart', ...p); await wait(60); await touch('touchEnd'); await wait(700) }
    else if (k === 'hold') { const p = await at(a); if (!p) { console.log('no', a); continue } await touch('touchStart', ...p); await wait(900) }
    else if (k === 'read') { // <css> or x;y, with @dx;dy (px from its middle): what is told there, by a mouse at rest or a held finger
      const [css, off] = a.split('@'), [dx, dy] = (off ?? '0;0').split(';').map(Number)
      const p = /^[\d.]+;[\d.]+$/.test(css) ? css.split(';').map(Number) : await page.evaluate((c) => { const e = document.querySelector(c); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, css)
      if (!p) { console.log('  none:', css); continue }
      p[0] += dx; p[1] += dy
      if (finger) { await touch('touchStart', ...p); await wait(750) } else { await page.mouse.move(p[0] - 1, p[1] - 1); await page.mouse.move(...p); await wait(620) }
      console.log(`  ${a} [${p.map(Math.round)}]:`, JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.t-read')].map((e) => (e.querySelector('.t-read-words') ?? e).innerText).join(' || '))))
      if (process.env.PICS) await shot(`${name}-${(pics = (globalThis.pics ?? 0) + 1, globalThis.pics = pics)}`)
      if (finger) { await touch('touchEnd'); await wait(150); await page.evaluate(() => document.querySelector('.t-close')?.click()); await wait(250) } else { await page.mouse.move(5, 5); await wait(200) } }
    else if (k === 'plates') console.log(' ', name, size, await page.evaluate("(() => { const bad = []; let n = 0; for (const p of document.querySelectorAll('.mc-plate')) { if (p.closest('[data-ghost]')) continue; const own = p.closest('[data-thing]'); if (!own) continue; for (const s of p.querySelectorAll('.mc-num')) { const r = s.getBoundingClientRect(); if (!r.width) continue; n++; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('[data-thing]'); if (t !== own) bad.push([own.getAttribute('aria-label'), s.textContent, '->', t?.getAttribute('aria-label') ?? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.className].join(' ')) } } return n + ' numbers, not their own: ' + JSON.stringify(bad) })()"))
    else if (k === 'tour') { for (const c of (await cands()).filter((c) => !/^a\.|t-end/.test(c.cls) && new RegExp(a || '.').test(`${c.cls} ${c.on ?? ''}`))) console.log(`${c.x},${c.y} ${c.w}x${c.h} ${c.cls} "${c.text}" -> ${(await ask(c.x, c.y)) || 'NOTHING'}`) }
    else if (k === 'up') { await touch('touchEnd'); await wait(400) }
    else if (k === 'wait') await wait(+a)
    else if (k === 'click' || k === 'move' || k === 'drag' || k === 'drop') { // <thing, place:x, label or x;y>[@dx;dy]
      const [css, off] = a.split('@'), [dx, dy] = (off ?? '0;0').split(';').map(Number)
      const p = /^[\d.]+;[\d.]+$/.test(css) ? css.split(';').map(Number) : css.startsWith('place.') ? await page.evaluate((c) => { const e = document.querySelector(`[data-place="${c.slice(6)}"]`); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, css) : await at(css)
      if (!p) { console.log('  none:', css); continue } p[0] += dx; p[1] += dy
      if (finger) { if (k === 'click') { await touch('touchStart', ...p); await wait(60); await touch('touchEnd') } else if (k === 'drag') { await touch('touchStart', ...p); await wait(60) } else if (k === 'move') { for (let i = 0; i < 4; i++) { await touch('touchMove', p[0] + 3 - i, p[1]); await wait(40) } } else await touch('touchEnd') }
      else { await page.mouse.move(p[0] - 2, p[1]); await page.mouse.move(p[0], p[1], { steps: 3 }); if (k === 'click') { await page.mouse.down(); await wait(40); await page.mouse.up() } else if (k === 'drag') await page.mouse.down(); else if (k === 'drop') await page.mouse.up() }
      await wait(500) }
    else if (k === 'say') console.log('  ', name, a, JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.t-note')].map((e) => e.innerText))), JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('[data-held]')].map((e) => e.getAttribute('aria-label')))))
    else if (k === 'shot') await shot(`${name}-${a}`) }
  if (process.env.SAY) console.log(name, await page.evaluate(process.env.SAY))
}
await browser.close()
