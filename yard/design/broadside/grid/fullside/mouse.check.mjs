#!/usr/bin/env node
// A hand on the built page, with a mouse and with a finger: node mouse.check.mjs [folder for pictures]. Exits 1 when something does not hold. About ten seconds.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { where } from './lessons.mjs'

const here = dirname(fileURLToPath(import.meta.url)), out = process.argv[2], cache = join(homedir(), '.cache/ms-playwright')
const { chromium } = createRequire(join(here, '../../../../packages/shell/package.json'))('@playwright/test')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })

async function hand(name, size, touch) {
  const page = await (await browser.newContext({ viewport: size, hasTouch: touch, isMobile: touch })).newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message))
  const press = (x, y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)), said = () => page.evaluate(() => document.querySelector('.tb-guide')?.dataset.tone), picture = (n) => out && page.screenshot({ path: join(out, `${name}-${n}.png`) })
  const spot = (end) => page.evaluate((e) => { const t = window.table, c = document.querySelector('.card').getBoundingClientRect(), k = t.spots(document.querySelector('.card').dataset.uid).find((q) => q.key.endsWith(e)); return { card: [c.x + c.width / 2, c.y + 20], place: k.pts[0] } }, end)
  const loaded = () => page.evaluate(() => window.table.seen.me.guns.filter((g) => g.id).length)
  const lay = async (end) => { const s = await spot(end); await press(...s.card); await press(...s.place) }

  // The toy opens with the refresher; a wrong move is played out and runs back, a right one goes on.
  await page.goto(`file://${join(here, 'index.html')}`); await page.waitForFunction(() => window.table?.guided)
  await lay('L3'); await page.waitForFunction(() => document.querySelector('.tb-guide').dataset.tone === 'bad'); await picture('wrong')
  await page.waitForFunction(() => !document.querySelector('.tb-guide').dataset.tone && window.table.state.turn === 1 && window.table.state.hand.length); await lay('L1')
  await page.waitForFunction(() => document.querySelector('.tb-guide').dataset.tone === 'good'); assert.equal(await said(), 'good')
  await page.getByRole('button', { name: 'Skip' }).click(); await page.waitForFunction(() => !window.table.guided)

  // A press lifts a card and spends nothing; the next one lays it, or puts it back when it is nowhere near a place.
  const { card, place } = await spot('L2'); await press(...card); assert.equal(await loaded(), 0); await press(size.width - 60, size.height / 2); assert.equal(await page.locator('.card.up').count(), 0)
  await press(...card); await press(...place); assert.equal(await loaded(), 1); await picture('laid')
  await page.locator('.tb-right [data-do=undo]').click(); assert.equal(await loaded(), 0)

  // Her number is the button that fires, and a fight that an order wins says so.
  await page.evaluate((s) => window.table.begin(s), where[0].scenes[0].state); await page.locator('.tag.side.good button').click(); await page.getByText('They are beaten').waitFor({ timeout: 9000 }); await picture('won')
  assert.deepEqual(errors, []); console.log(`${name}: holds`)
}
try { await Promise.all([hand('desk', { width: 1728, height: 934 }, false), hand('phone', { width: 844, height: 390 }, true)]) } finally { await browser.close() }
