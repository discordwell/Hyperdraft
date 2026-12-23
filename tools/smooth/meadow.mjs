// meadow.mjs <turn> name=port ... : the kept match of that turn on each server, desk and phone. LATE=0,1 sets the hour; GUST=ms shoots that long after a blow is felt
import { createRequire } from 'module'
import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'fs'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const T = process.env.TABLES, wait = (ms) => new Promise((r) => setTimeout(r, ms)), [turn, ...sides] = process.argv.slice(2), b = await chromium.launch()
for (const s of sides) for (const size of (process.env.SIZES ?? 'desk,phone').split(',')) { const [name, port] = s.split('='), phone = size === 'phone', keep = readFileSync(`${T}/kept-pokemon-7-${turn}.txt`, 'utf8'), id = [...Array(16)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')
  writeFileSync(`${T}/${id}.json`, readFileSync(`${T}/${keep}.json`, 'utf8').replaceAll(keep, id)); if (existsSync(`${T}/${keep}.steps`)) copyFileSync(`${T}/${keep}.steps`, `${T}/${id}.steps`)
  const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage(); p.on('pageerror', (e) => console.log('ERROR', String(e).slice(0, 300)))
  await p.addInitScript((g) => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])) } catch { } }, 'pokemon')
  if (process.env.DOOR) { await p.goto(`http://127.0.0.1:${port}/draft/pokemon`); await wait(4000); await p.screenshot({ path: `${process.env.HOME}/lab/smooth/door-${size}-${name}.png` }) }
  await p.goto(`http://127.0.0.1:${port}/play/${id}`); await p.waitForSelector('.t-play'); await wait(5000); await p.mouse.move(4, 400); await wait(500)
  for (const late of (process.env.LATE ?? '').split(',')) { if (late) { await p.evaluate((l) => document.querySelector('.pk-place').style.setProperty('--late', l), late); await wait(3400) }
    if (process.env.BARE) await p.addStyleTag({ content: '.pk-field, .pk-hand, .pk-end, .t-bar { visibility: hidden !important }' })
    await p.screenshot({ path: `${process.env.HOME}/lab/smooth/meadow-${turn}-${size}-${name}${late && `-${late}`}.png` }) }
  console.log(name, size, 'layers', await p.evaluate(() => document.querySelectorAll('.pk-place *').length)); await c.close() }
await b.close()
