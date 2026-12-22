#!/usr/bin/env node
// The first lamp on a built page: node dawn.check.mjs [toy or toy?ship=dam ...]. Exits 1 when something does not hold. Fifteen seconds for each.
// While it plays the stage is its own. A hand on the mouse, a key or another size of the window makes the table draw its board again, and nothing of that may be seen (reported 2026-12-22: Her Shadow's marks lay on the ice).
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url)), cache = join(homedir(), '.cache/ms-playwright'), toys = process.argv.length > 2 ? process.argv.slice(2) : ['fullside', 'sixsides', 'shadow', 'sixsides?ship=dam']
const { chromium } = createRequire(join(here, '../../../../packages/shell/package.json'))('@playwright/test')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).flatMap((e) => ['chrome', 'chrome-headless-shell'].map((n) => join(cache, d, e, n)))).find(existsSync) : undefined
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
let wrong = 0
for (const said of toys) {
  const [toy, ship] = said.split('?')
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } }), errors = []; page.setDefaultTimeout(50000); page.on('pageerror', (e) => errors.push(e.message))
  try {
    await page.goto(`${pathToFileURL(join(here, '..', toy, 'index.html'))}${ship ? `?${ship}` : ''}#dawn`); await page.waitForFunction(() => window.table?.dawning)
    /** how many things are drawn in one picture of the dark before the press */
    const drawn = () => page.evaluate(async () => { table.dawning.at(-1); let n = Infinity; for (let i = 0; i < 6; i++) { await new Promise(requestAnimationFrame); if (i > 1) n = Math.min(n, table.scene.info().calls) } return n /* the fewest: her shadows are not painted for every picture */ }), before = await drawn()
    for (const [x, y] of [[200, 200], [330, 170], [420, 240], [300, 120]]) await page.mouse.move(x, y, { steps: 3 }); assert.equal(await drawn(), before, 'after the mouse went over the ice')
    await page.keyboard.press('Tab'); await page.keyboard.press('1'); assert.equal(await drawn(), before, 'after keys that choose a card')
    await page.setViewportSize({ width: 800, height: 450 }); assert.equal(await drawn(), before, 'after the window took another size')
    assert.deepEqual(errors, []); console.log(`${said}: holds, ${before} things drawn`)
  } catch (e) { wrong++; console.log(`${said}: ${e.message}`) }
  await page.close()
}
await browser.close(); process.exit(wrong ? 1 : 0)
