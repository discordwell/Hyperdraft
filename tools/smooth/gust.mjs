// what a blow and a landing do in the meadow: four moments of each, held
import { createRequire } from 'module'
import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'fs'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const T = process.env.TABLES, port = process.argv[2], wait = (ms) => new Promise((r) => setTimeout(r, ms)), b = await chromium.launch()
for (const size of ['desk', 'phone']) { const phone = size === 'phone'
  const keep = readFileSync(`${T}/kept-pokemon-7-m1.txt`, 'utf8'), id = [...Array(16)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')
  writeFileSync(`${T}/${id}.json`, readFileSync(`${T}/${keep}.json`, 'utf8').replaceAll(keep, id)); if (existsSync(`${T}/${keep}.steps`)) copyFileSync(`${T}/${keep}.steps`, `${T}/${id}.steps`)
  const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage(); p.on('pageerror', (e) => console.log('ERROR', String(e).slice(0, 300)))
  await p.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', '["pokemon"]') } catch { } })
  // whatever is started in the meadow is written down, with the moment and what the blow was
  await p.addInitScript(() => { window.__said = []; const was = Element.prototype.animate; Element.prototype.animate = function (f, o) { const a = was.call(this, f, o); const k = this.closest?.('.pk-m'); if (k) { window.__said.push([Math.round(performance.now()), this.parentElement.className || this.className.baseVal, o.duration | 0, o.delay | 0]); window.__last = performance.now() } return a } })
  await p.goto(`http://127.0.0.1:${port}/play/${id}`); await p.waitForSelector('.t-play'); await wait(5000)
  const e = p.locator('.t-controls .t-end').first(); await e.click({ force: true }); await wait(400); if (await e.count()) await e.click({ force: true, timeout: 800 }).catch(() => {})
  let shot = 0, seen = 0; const t0 = Date.now()
  while (Date.now() - t0 < 25000 && shot < 3) { const n = await p.evaluate(() => window.__said.length); if (n > seen) { seen = n; await wait(140); // hold everything where it is
      await p.evaluate(() => { window.__held = document.getAnimations().filter((a) => a.playState === 'running'); for (const a of window.__held) { a.pause(); if (a.effect?.target?.closest?.('.pk-m') && !a.animationName) a.currentTime = (a.effect.getTiming().delay ?? 0) + 190 } })
      await p.screenshot({ path: `${process.env.HOME}/lab/smooth/gust-${size}-${shot++}.png` }); await p.evaluate(() => window.__held.forEach((a) => a.play())); await wait(900); seen = await p.evaluate(() => window.__said.length) } await wait(20) }
  const said = await p.evaluate(() => window.__said); const by = {}; for (const [t, k, d, w] of said) (by[`${Math.round(t / 50) * 50} ${k.slice(0, 40)} ${d}ms`] ??= []).push(w); console.log(size, JSON.stringify(by, null, 0).slice(0, 1500)); await c.close() }
await b.close()
