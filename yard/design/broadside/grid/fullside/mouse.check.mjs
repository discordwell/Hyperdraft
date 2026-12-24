#!/usr/bin/env node
// A hand on the built page, with a mouse and with a finger: node mouse.check.mjs [folder for pictures]. Exits 1 when something does not hold. About ten seconds, with the grey block in her place.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { board, where } from './lessons.mjs'

const here = dirname(fileURLToPath(import.meta.url)), out = process.argv[2], cache = join(homedir(), '.cache/ms-playwright')
const { chromium } = createRequire(join(here, '../../../../packages/shell/package.json'))('@playwright/test')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })

async function hand(name, size, touch) {
  const page = await (await browser.newContext({ viewport: size, hasTouch: touch, isMobile: touch })).newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message))
  const press = (x, y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)), said = () => page.evaluate(() => document.querySelector('.tb-guide')?.dataset.tone), picture = (n) => out && page.screenshot({ path: join(out, `${name}-${n}.png`) })
  const spot = (end) => page.evaluate((e) => { const t = window.table, c = document.querySelector('.card').getBoundingClientRect(), k = t.spots(document.querySelector('.card').dataset.uid).find((q) => q.key.endsWith(e)); return { card: [c.x + c.width / 2, c.y + 20], place: k.pts[0] } }, end)
  const loaded = () => page.evaluate(() => window.table.seen.me.loads.filter((g) => g.id).length)
  const lay = async (end) => { const s = await spot(end); await press(...s.card); await press(...s.place) }

  // The toy opens with the refresher; a wrong move is played out and runs back, a right one goes on.
  await page.goto(`file://${join(here, 'index.html')}?ship=block`); await page.waitForFunction(() => window.table?.guided)
  await lay('L3'); await page.waitForFunction(() => document.querySelector('.tb-guide').dataset.tone === 'bad'); await picture('wrong')
  await page.waitForFunction(() => !document.querySelector('.tb-guide').dataset.tone && window.table.state.turn === 1 && window.table.state.hand.length); await lay('L1')
  await page.waitForFunction(() => document.querySelector('.tb-guide').dataset.tone === 'good'); assert.equal(await said(), 'good')
  await page.getByRole('button', { name: 'Skip' }).click(); await page.waitForFunction(() => !window.table.guided)
  // After the first lessons the menu is open, and the road is the first thing in it. (22 December: they left a player in a single fight, and the voyage had to be looked for.)
  assert.equal(await page.locator('.box.menu button').first().getAttribute('data-road'), 'new'); await page.keyboard.press('Escape')

  // A press lifts a card and spends nothing; the next one lays it, or puts it back when it is nowhere near a place.
  const { card, place } = await spot('L2'); await press(...card); assert.equal(await loaded(), 0); await press(size.width - 60, size.height / 2); assert.equal(await page.locator('.card.up').count(), 0)
  await press(...card); await press(...place); assert.equal(await loaded(), 1); await picture('laid')
  await page.locator('.tb-right [data-do=undo]').click(); assert.equal(await loaded(), 0)

  // The number on a card is its key: it lifts the card and puts it down again. (22 December: for two hours the keys did nothing.)
  if (!touch) { await page.keyboard.press('2'); assert.equal(await page.locator('.card.up kbd').innerText(), '2'); await page.keyboard.press('2'); assert.equal(await page.locator('.card.up').count(), 0) }

  // A gun that has fired takes no card this turn: it says so, and the card goes nowhere else.
  await page.evaluate((s) => window.table.begin(s), board([['fireboat', 0, -4, 2]], { port: { 2: 'shell', 3: 'shell' }, hand: ['shell'] })); await page.locator('.tb-left [data-key="fire:port"]').click(); await page.waitForTimeout(100)
  const fired = await page.evaluate(() => { const t = window.table, g = t.seen.me.loads.find((q) => q.open).cell, c = document.querySelector('.card').getBoundingClientRect(); return { card: [c.x + c.width / 2, c.y + 20], gun: t.scene.px(t.scene.flat(g), t.scene.UP) } })
  await press(...fired.card); await press(...fired.gun); await page.getByText('Has fired').waitFor({ timeout: 3000 }); assert.equal(await loaded(), 0)

  // While she swings nothing is drawn of her guns, even with the pointer on an order; then they stand where she lies. (22 December: they stood there in the other direction.)
  if (!touch) {
    const guns = () => page.locator('.tag.bare,.tag.chip').count()
    await page.evaluate((s) => window.table.begin({ ...s, helm: { by: 1, in: 1 } }), board([['fireboat', 0, 4, 2]], {}))
    assert.equal(await guns(), 10); await page.locator('.tb-end').click(); await page.waitForFunction(() => window.table.swings, null, { timeout: 40000 })
    await page.locator('.tb-left [data-key="wheel:1"]').hover(); await page.waitForTimeout(300); assert.equal(await page.evaluate(() => window.table.swings), true); assert.equal(await guns(), 0); await picture('swings')
    await page.waitForFunction(() => !window.table.busy, null, { timeout: 40000 }); assert.equal(await guns(), 10)
  }

  // A press shows the end of what is happening, and the picture stands there with her: a card goes into the gun it is held over. (22 December: the picture was still coming round for seconds, and cards landed in other guns.)
  {
    const gun = () => page.evaluate(() => { const t = window.table; return t.scene.px(t.scene.flat(t.seen.me.loads[0].cell), t.scene.UP) })
    await page.evaluate((s) => window.table.begin({ ...s, helm: { by: 1, in: 1 } }), board([['fireboat', 0, 4, 2]], {}))
    await page.locator('.tb-end').click(); await page.waitForFunction(() => window.table.swings, null, { timeout: 40000 }); await press(size.width / 2, size.height / 2); assert.equal(await page.evaluate(() => window.table.busy), false)
    const a = await gun(); await page.waitForTimeout(700); const b = await gun(); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 1, `the picture went on by ${Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]))} pixels`)
  }

  // Her number is the button that fires, and a fight that an order wins says so.
  await page.evaluate((s) => window.table.begin(s), { ...where[0].scenes[0].state, late: [] })
  // (22 December: pointing at a shot that wins the fight broke the drawing: there is no turn after it.)
  if (!touch) { await page.locator('.tb-left [data-key="fire:port"]').hover(); assert.match(await page.locator('.tb-end').innerText(), /wins the fight/); await page.locator('.tag.side.good button').hover(); await page.mouse.move(...await page.locator('.tag.side.good button').boundingBox().then((q) => [q.x + q.width / 2 + 2, q.y + 12])); assert.equal(await page.locator('.tag.doom').count(), 1); await picture('wins') }
  await page.locator('.tag.side.good button').click(); await page.getByText('They are beaten').waitFor({ timeout: 40000 }); await picture('won')
  // The road: from the menu into its first fight and out of it, by presses. With a mouse each number is the key of what lies there.
  const road = (f) => page.evaluate(f), on = async (sel) => { const q = await page.locator(sel).first().boundingBox(); await press(q.x + q.width / 2, q.y + Math.min(17, q.height / 2)) }
  await page.evaluate(() => window.table.menu()); await on('[data-road=new]'); await page.waitForFunction(() => window.table.road.on && !document.querySelector('.road').matches('.coming')); assert.equal(await road(() => window.table.road.state.at), 0)
  if (!touch) for (const n of [1, 2, 3, 4]) { await page.keyboard.press(`${n}`); assert.equal(await road(() => window.table.road.state.want.card), [0, 1, 2, null][n - 1]) }
  await on('.road [data-road="card:1"]'); assert.equal(await road(() => window.table.road.state.want.card), 1); if (touch) await on('.road [data-road="side:chart"]'); await picture('chart')
  await on('.stop[data-road="next:1"]'); assert.equal(await road(() => window.table.road.state.want.next), 1); assert.ok(await page.locator('.road .tip').isVisible()); if (await page.locator('.sail:disabled').count()) await on('.stop[data-road^="after:"]')
  assert.deepEqual(await road(() => { const s = window.table.road.state; return [s.at, s.deck.length] }), [0, 12]); await on('.sail'); await page.waitForTimeout(200); await press(size.width / 2, size.height / 2)
  await page.waitForFunction(() => document.querySelector('.road').hidden, null, { timeout: 20000 }); assert.deepEqual(await road(() => { const s = window.table.road.state; return [s.place, s.at, s.deck.length, window.table.seen.hand.length > 0] }), ['fight', 1, 13, true])
  assert.deepEqual(errors, []); console.log(`${name}: holds`)
}
try { await Promise.all([hand('desk', { width: 1728, height: 934 }, false), hand('phone', { width: 844, height: 390 }, true)]) } finally { await browser.close() }
