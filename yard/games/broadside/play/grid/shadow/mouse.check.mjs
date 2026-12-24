#!/usr/bin/env node
// Hands on the built page, with a mouse on a desk and with a finger on a phone: node mouse.check.mjs [folder for pictures]. A short fight and a match are played by real presses alone, and a match is looked back over. Exits 1 when a card
// does not lie where it was dropped or a press with one is swallowed, a ship does not go where it was sent, or a turn does not end. It says nothing of the rules: test.mjs does. Two minutes on a machine that draws without a graphics card.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url)), out = process.argv[2], cache = join(homedir(), '.cache/ms-playwright'), TURNS = 3
const { chromium } = createRequire(join(here, '../../../../../packages/shell/package.json'))('@playwright/test')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })

async function hand(phone, id) {
  const name = `${phone ? 'finger' : 'mouse'}, ${id}`, ctx = await browser.newContext(phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 768 } }), page = await ctx.newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message))
  const cdp = await ctx.newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), press = (x, y) => (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)), quiet = () => page.waitForFunction(() => !window.table.busy, null, { timeout: 30000 }), still = () => page.waitForFunction(() => { const sc = window.table.scene, at = String(sc.px(sc.flat(window.table.seen.me.at)).map(Math.round)), was = window.lay; window.lay = at; return was === at && window.table.scene.still && !document.querySelector('.tb-hand').getAnimations({ subtree: true }).some((a) => a.playState === 'running') }, null, { timeout: 30000, polling: 150 }) // a person aims at a picture that stands, and at a card that lies
  const drag = async ([a, b], [x, y]) => { const at = (i) => [a + (x - a) * i / 6, b + (y - b) * i / 6]; if (phone) await touch('touchStart', a, b); else { await page.mouse.move(a, b); await page.mouse.down() } for (let i = 1; i <= 6; i++) await (phone ? touch('touchMove', ...at(i)) : page.mouse.move(...at(i))); await (phone ? touch('touchEnd') : page.mouse.up()); await page.waitForTimeout(150) }
  page.setDefaultTimeout(150000); await page.goto(`file://${join(here, 'index.html')}#fight=${id}`); await page.waitForFunction(() => window.table?.state && !window.table.busy); await page.waitForFunction(() => !document.querySelector('.tb.enters') && ![...document.querySelectorAll('.tb-hand .card')].some((c) => c.style.visibility || c.getAnimations().length), null, { polling: 100 }) /* the first hand is dealt */; let sent = 0
  { // No press with a card in hand is swallowed: the dark crack between her halves belongs to a bay, and beside everything the card says why and is put down. (A fresh player, 2026-12-23: three presses, three times the card dropped without a word.)
    const at = await page.evaluate(() => { const t = window.table, sc = t.scene, m = t.seen.me, uid = t.keys().find((k) => /^card:.*:\d$/.test(k)).split(':')[1], r = document.querySelector(`.tb-hand .card[data-uid="${uid}"]`).getBoundingClientRect(); return { uid, card: [r.x + r.width / 2, r.y + 20], cracks: [-2, -0.5, 1, 2.5].map((n) => sc.px(sc.flat([m.at[0] + n * m.facing[0], m.at[1] + n * m.facing[1]]), sc.UP)) } }), holds = () => page.evaluate((uid) => window.table.seen.hand.some((c) => c.uid === uid), at.uid)
    for (const [i, crack] of at.cracks.entries()) { await press(...at.card); await press(...crack); assert.ok(!await holds(), `${name}: a press on the crack between her halves, place ${i}, lays nothing`); await page.evaluate(() => window.table.undo()) }
    await press(...at.card); await page.evaluate(() => { window.said = null; new MutationObserver(() => { window.said ??= document.querySelector('.tag.whynot')?.innerText ?? null }).observe(document.querySelector('.tb-tags'), { childList: true, subtree: true }) }) /* it stands for 2.6 s, and a slow machine asks later than that */; await press(...await page.evaluate(() => { const t = window.table, [a, b] = t.seen.me.at; for (let y = 60; y < innerHeight; y += 12) for (let x = 200; x < innerWidth; x += 20) { const [u, v] = t.scene.cellUnder(x, y); if (Math.abs(u - a) + Math.abs(v - b) > 7 && document.elementFromPoint(x, y)?.tagName === 'CANVAS') return [x, y] } })); assert.equal(await page.evaluate(() => window.table.held), null, `${name}: pressed where no place is, the card is still held (the lead, 2026-12-23: what missed is put down)`); assert.match(await page.evaluate(() => window.said) ?? '', /\w/, `${name}: pressed where no place is, it says nothing`); await page.keyboard.press('Escape')
  }
  for (let i = 0; i < TURNS && await page.evaluate(() => window.table.keys().length); i++) {
    for (let c = 0; c < 2; c++) { await still() /* the hand closes up after each card */
      const way = await page.evaluate(() => { const t = window.table, sc = t.scene; for (const key of t.keys().filter((k) => /^card:.*:\d$/.test(k))) { const [, uid, bay] = key.split(':'), r = document.querySelector(`.tb-hand .card[data-uid="${uid}"]`).getBoundingClientRect(); return { uid, bay, from: [r.x + r.width / 2, r.y + 20], to: sc.px(sc.flat(t.seen.me.bays[bay].at), sc.UP) } } return null }); if (!way) break
      await drag(way.from, way.to); assert.ok(await page.evaluate(({ uid }) => !window.table.seen.hand.some((q) => q.uid === uid), way), `${name}, turn ${i + 1}: a card dropped on bay ${way.bay} does not lie there`)
    }
    const ship = await page.evaluate(() => { const t = window.table, sc = t.scene; for (const q of t.seen.ships ?? []) if (q.mine !== false && !q.sent && q.cell) { const foe = t.seen.foes.find((f) => f.id !== q.on && q.foes?.includes(f.id)); if (foe) return { id: q.id, on: foe.id, from: sc.px(sc.flat(q.cell)), to: sc.px(sc.flat(foe.at)) } } return null })
    if (ship) { await drag(ship.from, ship.to); sent++; assert.ok(await page.evaluate(({ id }) => window.table.seen.ships.find((q) => q.id === id)?.sent, ship), `${name}, turn ${i + 1}: ${ship.id} was dropped on ${ship.on} and is not sent`) }
    const turn = await page.evaluate(() => window.table.state.turn), end = await page.locator('.tb-end').boundingBox(); await press(end.x + end.width / 2, end.y + end.height / 2); await page.waitForTimeout(400); await press(phone ? 500 : 800, phone ? 120 : 300); await quiet() // the second press shows the end of the turn at once
    assert.ok(await page.evaluate((n) => window.table.state.turn > n || !window.table.keys().length, turn), `${name}: turn ${turn} does not end`)
  }
  if (out) await page.screenshot({ path: join(out, `${phone ? 'phone' : 'desk'}-${id}.png`) })
  if (/^match/.test(id)) { // to its end without a hand, and then back over it
    await page.evaluate(async () => { const t = window.table, w = (ms) => new Promise((r) => setTimeout(r, ms)); for (let i = 0; i < 60 && t.keys().length; i++) { const e = t.press('end', true); t.skip(); await e; while (t.busy) await w(10) } }); const back = page.locator('[data-do=review]'); await back.waitFor({ timeout: 20000 }); await (phone ? back.tap() : back.click())
    const turns = page.locator('.turns button'), many = await turns.count(); assert.ok(many >= TURNS, `${name}: ${many} turns to look back over`); await (phone ? turns.nth(1).tap() : turns.nth(1).click()); assert.match(await page.locator('.tb-guide.back .his').innerText(), /\w+ orders\n./, `${name}: his orders are open`)
    const play = page.locator('[data-go=play]'); await (phone ? play.tap() : play.click()); await page.waitForFunction(() => document.querySelector('.turns .on')?.dataset.turn === '2', null, { timeout: 30000 }); if (out) await page.screenshot({ path: join(out, `${phone ? 'phone' : 'desk'}-back.png`) })
    const done = page.locator('[data-go=out]'); await (phone ? done.tap() : done.click()); assert.ok(await back.isVisible(), `${name}: after looking back the last page stands there again`)
  }
  assert.deepEqual(errors, [], name); console.log(`holds  ${name}: ${sent} ships sent`); await ctx.close()
}
const bad = (await Promise.all([[false, 'road.vanguard'], [true, 'road.vanguard'], [false, 'match.first'], [true, 'match.first']].filter(([phone, id]) => `${phone ? 'finger' : 'mouse'}, ${id}`.includes(process.argv[3] ?? '')).map(([phone, id]) => hand(phone, id).then(() => null, (e) => e.message)))).filter(Boolean)
await browser.close(); for (const q of bad) console.log(`FAILS  ${q}`); process.exitCode = bad.length ? 1 : 0
