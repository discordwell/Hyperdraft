// lesson.mjs <port> <size>: the first lesson from the door, followed with a mouse or a finger
import { open } from '~/tools/browse.mjs'
import { mkdirSync } from 'node:fs'
const [, , port, size] = process.argv, touch = size === 'phone'
const { page, problems, close } = await open({ size, delay: 0 }), dir = `/tmp/pk4/out/lesson-${size}`; mkdirSync(dir, { recursive: true })
let n = 0; const t0 = Date.now()
const slip = () => page.evaluate(() => document.querySelector('.t-lesson p')?.textContent ?? '-')
const shot = async (w) => { await page.screenshot({ path: `${dir}/${String(n++).padStart(2, '0')}-${w}.jpg`, type: 'jpeg', quality: 80 }); console.log(((Date.now() - t0) / 1000).toFixed(1), w, '|', await slip()) }
const box = async (q) => { const b = await page.locator(q).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height * 0.4 } }
const drag = async (from, to, snap) => { const a = await box(from), b = await box(to); await page.mouse.move(a.x, a.y); await page.waitForTimeout(250); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / 8, a.y + (b.y - a.y) * i / 8); await page.waitForTimeout(25) } await page.waitForTimeout(400); if (snap) await shot(snap); await page.mouse.up(); await page.waitForTimeout(900) }
const says = async (re, ms = 45000) => { await page.waitForFunction((r) => new RegExp(r).test(document.querySelector('.t-lesson p')?.textContent ?? ''), re, { timeout: ms }); await page.waitForTimeout(1200) }
const press = async (q) => { const b = await box(q); await (touch ? page.touchscreen.tap(b.x, b.y) : page.mouse.click(b.x, b.y)); await page.waitForTimeout(700) }
try {
  await page.goto(`http://127.0.0.1:${port}/draft/pokemon`); await page.waitForTimeout(2500); await shot('door')
  await page.locator('main .t-main, .t-door-play, button:has-text("Play")').first().click(); await page.waitForSelector('.pk-front', { timeout: 30000 }); await page.waitForTimeout(4500); await shot('opens')
  await drag('.pk-hand [data-kind="Pokémon"][data-can]', '.pk-front[data-who=you]', 'held'); await says('Whoever|Press'); await shot('bench')
  if (/Whoever/.test(await slip())) { await drag('.pk-hand [data-kind="Pokémon"][data-can]', '.pk-bench[data-who=you] .pk-spot'); await says('Press'); }
  await shot('ready'); await press('.t-end'); await says('Give it'); await shot('energy')
  await drag('.pk-hand [data-kind=Energy]', '.pk-front[data-who=you]'); await says('Touch'); await shot('band')
  await press('.pk-active[data-side=you] .pk-power'); await shot('pointed'); await press('.pk-active[data-side=you] .pk-power'); await says('Take two'); await shot('two')
  for (let i = 0; i < 4; i++) { await press('.pk-spread .pk-spread-card:not([data-picked])'); await page.waitForTimeout(600); if (await page.locator('.pk-spread .t-main, .t-end:visible').count()) {} }
  await shot('taken')
  await says('That is all').catch(() => {}); await shot('end'); await press('.t-end'); await says('first Energy'); await shot('energy2')
  await drag('.pk-hand [data-kind=Energy]', '.pk-front[data-who=you]'); await says('That is all'); await press('.t-end'); await says('One Energy'); await shot('energy3')
  await drag('.pk-hand [data-kind=Energy]', '.pk-front[data-who=you]'); await says('beads'); await shot('attack')
  await drag('.pk-active[data-side=you] .pk-strike', '.pk-active[data-side=foe]'); await page.waitForTimeout(1200); await shot('struck'); await says('Each you'); await shot('last')
  await press('.t-end'); await page.waitForTimeout(3500); await shot('over')
} catch (e) { console.log(String(e).slice(0, 300)); await shot('stuck') }
const bad = await problems(); if (bad.length) console.log(bad.slice(0, 5).join('\n')); await close()
