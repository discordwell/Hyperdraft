#!/usr/bin/env node
// A hand on the built page, with a mouse and with a finger: node mouse.check.mjs [folder for pictures]. Exits 1 when something does not hold. About a minute, with the grey block in her place.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { board, lessons } from './lessons.mjs'
import * as rules from './rules.mjs'

const here = dirname(fileURLToPath(import.meta.url)), out = process.argv[2], cache = join(homedir(), '.cache/ms-playwright')
const { chromium } = createRequire(join(here, '../../../../packages/shell/package.json'))('@playwright/test')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const keyOf = (l, right) => rules.legal(l.state).map((k) => k.key).filter(l.open).find((k) => !!l.right(k) === right)

async function hand(name, size, touch) {
  const page = await (await browser.newContext({ viewport: size, hasTouch: touch, isMobile: touch })).newPage(), errors = []; page.setDefaultTimeout(70000); page.on('pageerror', (e) => errors.push(e.message))
  const press = (x, y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)), picture = (n) => out && page.screenshot({ path: join(out, `${name}-${n}.png`) })
  const tone = (t) => page.waitForFunction((q) => (document.querySelector('.tb-guide')?.dataset.tone ?? '') === q, t, { timeout: 70000 })
  /** A move by hand: a button at the left, or a card and then its place. */
  const move = async (key) => {
    if (!key.startsWith('card:')) { const r = await page.locator(`.tb-left [data-key="${key}"]`).boundingBox(); return press(r.x + r.width / 2, r.y + r.height / 2) }
    const s = await page.evaluate((k) => { const u = k.split(':')[1], c = document.querySelector(`.card[data-uid="${u}"]`).getBoundingClientRect(), q = window.table.spots(u).find((x) => x.key === k); return { card: [c.x + c.width / 2, c.y + 18], place: q.pts[q.pts.length >> 1] } }, key)
    await press(...s.card); await press(...s.place)
  }

  // The toy opens with the refresher. A wrong move is played out and runs back; the right one of each position is taken and answered.
  await page.goto(`file://${join(here, 'index.html')}?ship=block`); await page.waitForFunction(() => window.table?.guided); await picture('lesson1')
  await move(keyOf(lessons[0], false)); await tone('bad'); await picture('wrong'); await tone(''); await page.waitForFunction(() => window.table.state.turn === 1 && !window.table.busy)
  for (const [i, l] of lessons.entries()) { await page.waitForFunction((n) => document.querySelector('.tb-guide small').textContent.startsWith(n) && !window.table.busy, String(i + 1)); if (i) await picture(`lesson${i + 1}`); await move(keyOf(l, true)); const quick = i && setInterval(() => page.evaluate(() => window.table.skip()).catch(() => {}), 400); await tone('good'); clearInterval(quick); await picture(`answer${i + 1}`); await page.locator('.tb-guide button.on').click() }
  await page.waitForFunction(() => !window.table.guided)

  // A press lifts a card and spends nothing; laid, it is on the bay that was pressed, and Undo names it.
  await page.evaluate((s) => window.table.begin(s), board([['freighter', 6, 9, 3, { aims: 1, to: [7, 9, 3] }]], { hand: ['charge', 'gust'], orders: 2 }))
  const c = await page.locator('.card').first().boundingBox(), next = await page.locator('.card').nth(1).boundingBox(); await press(c.x + 40, c.y + 18); assert.equal(await page.evaluate(() => window.table.state.hand.length), 2); await press(size.width - 60, size.height / 2)
  await move('card:1.0:4'); assert.equal(await page.evaluate(() => window.table.state.bays[4]?.card), 'charge'); assert.equal((await page.locator('.card').first().boundingBox()).x, next.x, 'the other card keeps its place when one is laid') // 22 December: the hand closed up, and the next press took the wrong card
  assert.match(await page.locator('.tb-right [data-do=undo]').innerText(), /Charge, starboard middle/)
  await page.locator('.tb-right [data-do=undo]').click(); assert.equal(await page.evaluate(() => window.table.state.hand.length), 2)

  // What Fire says is what Fire does.
  await page.evaluate((s) => window.table.begin(s), rules.step(lessons[2].state, 'card:1.0:2').state); assert.match(await page.locator('[data-key="fire"]').innerText(), /Fire 2 of 3 bays\s+wrecks Freighter/)
  await move('fire'); await page.locator('.tb-end').click(); await page.getByText('They are beaten').waitFor({ timeout: 70000 }); await picture('won')
  assert.deepEqual(errors, []); console.log(`${name}: holds`)
}
try { await Promise.all([hand('desk', { width: 1728, height: 934 }, false), hand('phone', { width: 844, height: 390 }, true)]) } finally { await browser.close() }
