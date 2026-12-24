#!/usr/bin/env node
// A mouse on the built page: node sixsides/mouse.check.mjs. Exits 1 when something does not hold. Some seconds, with the grey block in her place.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url)), cache = join(homedir(), '.cache/ms-playwright')
const { chromium } = createRequire(join(here, '../../../../packages/shell/package.json'))('@playwright/test')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const page = await (await browser.newContext({ viewport: { width: 1728, height: 934 } })).newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message))
await page.goto(`file://${join(here, 'index.html')}?ship=block#fight`); await page.waitForFunction(() => window.table?.seen)

// An arrow of the wheel is pressed where it was pointed at, though the picture has gone to the future it shows.
for (const wheel of [-1, 0, 1]) {
  const uid = 'returnFire#1', at = await page.evaluate(([uid]) => { const t = window.table; Object.assign(t.choice, { deck: 'back', lineup: 'wide', seed: 1 }); t.begin(); const r = document.querySelector(`[data-uid="${uid}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] }, [uid])
  await page.mouse.click(...at)
  const place = await page.evaluate(([uid, w]) => window.table.spots(uid).find((t) => t.key.endsWith(`:${w}`)).pts[2], [uid, wheel])
  await page.mouse.move(...place); await page.waitForTimeout(700); await page.mouse.down(); await page.mouse.up()
  assert.deepEqual(await page.evaluate(() => [window.table.state.reply, -window.table.state.wheel || 0]), [1, wheel], `the arrow ${wheel}`)
}
// Two cards, one right after the other: the second is taken where it lay before the first was laid. (A player's second card stayed in the hand without a word, 2026-12-22.)
for (const [first, second] of [[0, 1], [1, 0], [0, 3], [2, 3]]) {
  const cards = await page.evaluate(() => { const t = window.table; Object.assign(t.choice, { deck: 'first', lineup: 'rush', hard: 'hard', seed: 1 }); t.begin(); return [...document.querySelectorAll('.tb-hand .card:not(.boat)')].map((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + 30, e.querySelector('header').textContent] }) })
  await page.waitForFunction(() => window.table.scene.still, null, { polling: 60 })
  for (const [k, to] of [[first, 1], [second, 4]]) { const at = await page.evaluate((i) => { const t = window.table; return t.scene.px(t.scene.flat(t.seen.me.sides[i].cells[1]), t.scene.UP) }, to); await page.mouse.move(...cards[k].slice(0, 2)); await page.mouse.down(); await page.mouse.move(...at, { steps: 4 }); await page.mouse.up() }
  const laid = await page.evaluate(() => [1, 4].map((i) => { const [c] = window.table.seen.me.sides[i].on.slice(-1); return c.fresh ? c.id : null })), names = await page.evaluate(() => [...document.querySelectorAll('.tb-hand .card:not(.boat) header')].map((e) => e.textContent))
  if (![first, second].some((k) => cards[k][2] === 'Safe Swing')) { assert.ok(laid.every(Boolean), `cards ${first} and ${second}: ${laid}`); assert.equal(names.length, cards.length - 2) }
}
assert.deepEqual(errors, []); await browser.close(); console.log('it holds')
