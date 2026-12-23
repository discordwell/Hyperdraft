#!/usr/bin/env node
// The wall and the first look on a built page: node wall.check.mjs [toy, toy?ship=dam, or one half of it: toy#wall, toy#look ...]. Exits 1 when something does not hold. Half a minute for each half; two may run beside each other.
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

/** how many things are drawn in one picture of what has the stage, t seconds into it. The fewest of three: shadows are not painted for every picture */
const drawn = (page, which, t) => page.evaluate(async ([which, t]) => { table[which].at(t); let n = Infinity; for (let i = 0; i < 4; i++) { await new Promise(requestAnimationFrame); if (i > 0) n = Math.min(n, table.scene.info().calls) } return n }, [which, t])
const hand = async (page) => { for (const [x, y] of [[200, 200], [330, 170], [420, 240], [300, 120]]) await page.mouse.move(x, y, { steps: 3 }) }

const halves = {
  /** the wall, before the press; then a picture of every part of it, and what ends it */
  async wall(page, at) {
    await page.goto(`${at}#wall`); await page.waitForFunction(() => window.table?.dawning)
    const count = () => drawn(page, 'dawning', -1), before = await count()
    await hand(page); assert.equal(await count(), before, 'after the mouse went over the ice')
    await page.keyboard.press('Tab'); await page.keyboard.press('1'); assert.equal(await count(), before, 'after keys that choose a card')
    await page.setViewportSize({ width: 800, height: 450 }); assert.equal(await count(), before, 'after the window took another size')
    // while she waits for it her shadows stand: painted again and again they were half of every such picture, and one could feel it (2026-12-22)
    const each = await page.evaluate(async () => { const gl = document.querySelector('canvas').getContext('webgl2'), n = []; let k = 0; for (const f of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { const was = gl[f].bind(gl); gl[f] = (...a) => { k++; was(...a) } } // counted at the card: what three tells leaves the shadows out
      table.dawning.at(14); for (let i = 0; i < 12; i++) { k = 0; await new Promise(requestAnimationFrame); if (i > 2) n.push(k) } return n }); assert.equal(Math.max(...each), Math.min(...each), `her shadows are painted while nothing of her moves: ${each}`)
    for (const t of [2.5, 6, 9, 18, 22, 28, 41]) assert.ok(await drawn(page, 'dawning', t) < 40, `at ${t} seconds`) // a shader that is only asked for there is only built there
    await page.goto('about:blank'); await page.goto(`${at}#wall`); await page.waitForFunction(() => window.table?.dawning); await page.keyboard.press('Enter'); const has = (c) => page.evaluate((c) => document.getElementById('table').classList.contains(c), c)
    assert.ok(await has('sounding'), 'Enter fires'); await page.waitForTimeout(600); await page.keyboard.press('x'); await page.waitForFunction(() => document.getElementById('table').classList.contains('risen'), null, { timeout: 20000 }) // any key is the last picture
    return before
  },
  /** the first look, among her people. What ends it leaves the board whole, under the board's own eye, and does there what it always does */
  async look(page, at) {
    await page.goto(`${at}#fight`); await page.waitForFunction(() => window.table?.state)
    const begin = () => page.evaluate(() => { table.opening(true); return !!table.looking }), count = () => drawn(page, 'looking', 0.5)
    const board = () => page.evaluate(async () => { for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame); const root = document.getElementById('table'); return { over: !table.looking && !root.classList.contains('looking'), up: root.querySelectorAll('.card.up').length, eye: table.scene.px([0, 0], 0).map(Math.round) } })
    const { eye } = await board(); assert.ok(await begin()); const town = await count()
    await hand(page); assert.equal(await count(), town, 'after the mouse went over the town'); await page.evaluate(() => table.draw()); assert.equal(await count(), town, 'after the table drew its board')
    await page.keyboard.press('1'); assert.deepEqual(await board(), { over: true, up: 1, eye }, 'a key ends it and lifts its card'); await page.keyboard.press('1')
    await begin(); const card = await page.locator('.card').first().boundingBox(); await page.mouse.click(card.x + card.width / 2, card.y + 12); assert.deepEqual(await board(), { over: true, up: 1, eye }, 'a press ends it and lifts the card under it'); await page.keyboard.press('Escape')
    await begin(); await page.setViewportSize({ width: 800, height: 450 }); assert.ok((await board()).over, 'another size of the window ends it'); await page.setViewportSize({ width: 640, height: 360 }); assert.deepEqual(await board(), { over: true, up: 0, eye }, 'and the board is whole')
    await page.emulateMedia({ reducedMotion: 'reduce' }); assert.equal(await begin(), false, 'it is not there for who asked for less motion')
    return town
  },
}
let wrong = 0
for (const said of toys) for (const half of said.includes('#') ? [said.split('#')[1]] : Object.keys(halves)) {
  const [toy, ship] = said.split('#')[0].split('?'), page = await browser.newPage({ viewport: { width: 640, height: 360 } }), errors = [], name = `${said.split('#')[0]}#${half}`; page.setDefaultTimeout(50000); page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().match(/ERROR: .*/)?.[0] ?? m.text().slice(0, 200))) // a shader that does not compile throws nothing, and what it paints is only missing (the ice, 2026-12-22)
  try { const n = await halves[half](page, `${pathToFileURL(join(here, '..', toy, 'index.html'))}${ship ? `?${ship}` : ''}`); assert.deepEqual(errors, []); console.log(`${name}: holds, ${n} things drawn`) } catch (e) { wrong++; console.log(`${name}: ${e.message}`) }
  await page.close()
}
await browser.close(); process.exit(wrong ? 1 : 0)
