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
assert.deepEqual(errors, []); await browser.close(); console.log('it holds')
