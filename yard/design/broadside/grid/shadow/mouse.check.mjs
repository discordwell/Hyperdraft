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
  assert.match(await page.locator('.tb-right [data-do=undo]').innerText(), size.width < 900 ? /^Undo Charge$/ : /Charge, starboard middle/) // on a phone the card alone: with the bay it stood in four lines, over the note (23 December)
  await page.locator('.tb-right [data-do=undo]').click(); assert.equal(await page.evaluate(() => window.table.state.hand.length), 2)

  // What a fresh player met on 22 December. A number she loses is never under the mark of a bay; nobody lies under a button; a card that goes back leaves its reason standing; whom a card can go to is named when it lies outside the picture.
  const begin = async (s) => { await page.evaluate((q) => window.table.begin(q), s); await page.waitForTimeout(1200) }, boxes = (q) => page.locator(q).evaluateAll((all) => all.map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] })), meet = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]
  await begin(board([['laden', 6, 8, 3, { aims: 1, to: [6, 8, 3] }]], { hand: ['tug'], bays: { 4: 'double' }, tugs: [4], orders: 2 })); await page.waitForFunction(() => document.querySelector('.tag.hit')?.innerText.startsWith('−4'))
  const [hit] = await boxes('.tag.hit'); for (const chip of await boxes('.tag.chip')) assert.ok(!meet(hit, chip), 'the -4 stands clear of the Tug and its bay')
  await begin(rules.start(2, 'depot', 'hard', 'first')); const buttons = await boxes('.tb-right > *'); await page.waitForFunction((all) => { const t = window.table, q = t.seen.foes.find((f) => f.kind === 'depot'); return q.cells.every((c) => { const [x, y] = t.scene.px(t.scene.flat(c)); return !all.some((r) => x > r[0] && x < r[2] && y > r[1] && y < r[3]) }) }, buttons, { timeout: 20000 })
  if (!touch) {
    await begin(board([['freighter', 6, 8, 3, { to: [6, 8, 3] }]], { hand: ['torpedo', 'charge'], orders: 2 })); const k = await page.locator('.card').first().boundingBox(), at = await page.evaluate(() => { const t = window.table; return t.scene.px(t.scene.flat(t.seen.me.bays[4].at), t.scene.UP) })
    await page.mouse.move(k.x + 40, k.y + 18); await page.mouse.down(); await page.mouse.move(at[0], at[1] + 6, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(1300); assert.match(await page.locator('.tag.whynot').innerText(), /A Freighter lies there/)
  }
  await begin(board([['freighter', 18, 14, 3, { to: [18, 14, 3] }]], { hand: ['fighters', 'charge'], orders: 2, torps: [[21, 4, 2]] })); const f = await page.locator('.card').first().boundingBox(); await press(f.x + 40, f.y + 18); const rim = await page.locator('.tag.aim', { hasText: 'Torpedo' }).boundingBox(); await press(rim.x + rim.width / 2, rim.y + rim.height / 2); await page.waitForFunction(() => !window.table.state.torps.length)

  // What the next turn costs stands there before: "The turn after: nothing" it said, and that turn sank her. And a foe a lifted card cannot go to says why.
  await begin({ ...board([['laden', 6, 9, 3, { count: 0 }], ['laden', 6, 2, 1, { count: 0 }]], { orders: 2 }), lights: 7 }); assert.match(await page.locator('.tb-end').innerText(), /next turn −8, and she is lost/); if (!touch) assert.match(await page.locator('.tb-way').innerText(), /Next turn[\s\S]*Starboard −4: Laden Freighter[\s\S]*She is lost[\s\S]*The turn after/)
  const winched = async (foe) => { await begin(board([foe], { hand: ['winch'], orders: 2 })); const w = await page.locator('.card').first().boundingBox(), at = await page.evaluate(() => { const t = window.table; return t.scene.px(t.scene.flat(t.seen.foes[0].cells[0])) }); await press(w.x + 40, w.y + 18); await press(...at); await page.waitForTimeout(300) }
  await winched(['depot', 6, 9, 0]); assert.match(await page.locator('.tag.whynot').innerText(), /moored/)
  await winched(['ferry', 6, 8, 2, { to: [6, 8, 2] }]); assert.equal(await page.evaluate(() => window.table.state.foes[0].held), 2, 'the Winch holds who lies at her side already')

  // What Fire says is what Fire does.
  await page.evaluate((s) => window.table.begin(s), rules.step(lessons[2].state, 'card:1.0:2').state); assert.match(await page.locator('[data-key="fire"]').innerText(), /Fire 2 of 3 bays\s+wrecks Freighter/)
  await move('fire'); await page.locator('.tb-end').click(); await page.getByText('They are beaten').waitFor({ timeout: 70000 }); await picture('won')
  // (23 December: a label that stepped aside for another took a style of the road's pages and lay over a third of the board, End turn too)
  await begin(rules.step(rules.start(7, 'road.wall', 'hard', { deck: rules.DECKS.first }), 'end').state); assert.ok(await page.locator('.tag.needs.over').count(), 'one label has stepped aside'); for (const [a, b, c, d] of await boxes('.tag')) assert.ok(c - a < size.width / 3 && d - b < size.height / 3, `a label is ${Math.round(c - a)} by ${Math.round(d - b)}`)
  assert.deepEqual(errors, []); console.log(`${name}: holds`)
}
try { await Promise.all([hand('desk', { width: 1728, height: 934 }, false), hand('phone', { width: 844, height: 390 }, true)]) } finally { await browser.close() }
