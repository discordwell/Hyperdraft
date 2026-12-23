#!/usr/bin/env node
// What the picture of Six Sides promises, on the built page, with a mouse and with a finger: node board/view.check.mjs. Exits 1 when something does not hold. Some minutes, with the grey block in her place.
// The camera comes as near to her as the foes let it (table.js frame, scene.js hold). So at the beginning of every turn: every foe's number stands on the free part of the page, and so does the whole of her; no label lies on another; and each of
// her sides, and a foe, takes the card that is put there.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url)), cache = join(homedir(), '.cache/ms-playwright')
const { chromium } = createRequire(join(here, '../../../../../packages/shell/package.json'))('@playwright/test')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const wide = []
for (const [width, height, touch] of [[1728, 934, false], [844, 390, true]]) {
  const page = await (await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch })).newPage(), errors = [], tap = (x, y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)); page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(`file://${join(here, '../shadow/index.html')}?ship=block#fight`); await page.waitForFunction(() => window.table?.seen)
  const stands = () => page.waitForFunction(() => window.table.scene.still, null, { polling: 60 })
  for (const lineup of ['first', 'rush', 'wide', 'close']) for (const hard of ['hard', 'regular']) {
    await page.evaluate(([lineup, hard]) => { const t = window.table; Object.assign(t.choice, { lineup, hard, seed: 2 }); t.begin() }, [lineup, hard])
    for (let turn = 1; turn < 8; turn++) {
      await stands()
      const seen = await page.evaluate(() => {
        const t = window.table, sc = t.scene, cover = [...document.querySelectorAll('.tb-hand .card, .tb-right button, .tb-top > *, .tb-left > *')].map((e) => e.getBoundingClientRect()).filter((q) => q.width && q.height), free = (l, u, r, b) => l >= 0 && u >= 0 && r <= innerWidth && b <= innerHeight && !cover.some((c) => l < c.right && r > c.left && u < c.bottom && b > c.top)
        const at = t.seen.me.cells.map((c) => sc.px(sc.flat(c), sc.UP)), xs = at.map((p) => p[0])
        // no words lie on other words (a player, 2026-12-22: "3 on starboard st...")
        const said = [...document.querySelectorAll('.tag:not(.fly):not(.whole)')].map((e) => [e.textContent, e.getBoundingClientRect()]).filter(([w, q]) => w && q.width), under = said.flatMap(([w, a], i) => said.slice(i + 1).filter(([, b]) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 6 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 5).map(([v]) => `"${w}" and "${v}" on each other`))
        return { bad: [...under, ...[...document.querySelectorAll('.tag.size b')].filter((e) => { const q = e.getBoundingClientRect(); return !free(q.left, q.top, q.right, q.bottom) }).map((e) => `foe ${e.parentElement.textContent} at ${[e.getBoundingClientRect().left, e.getBoundingClientRect().top].map(Math.round)}`), ...at.filter(([x, y]) => !free(x - 8, y - 8, x + 8, y + 8)).map((p) => `her cell at ${p.map(Math.round)}`)], foes: t.seen.foes.length, tags: document.querySelectorAll('.tag.size b').length, wide: (Math.max(...xs) - Math.min(...xs)) * 7.2 / 6 / innerWidth }
      })
      if (seen.bad.length && process.env.SHOT) await page.screenshot({ path: process.env.SHOT })
      assert.deepEqual(seen.bad, [], `${width}×${height}, ${lineup} ${hard}, turn ${turn}`); assert.ok(seen.tags >= seen.foes); if (!touch) wide.push(seen.wide)
      // a row that is looked at: the line that says which turn it is lies on no ship and on no label (a player, 2026-12-22)
      if (turn % 3 === 1) for (let i = 0; i < await page.locator('.deal').count(); i++) {
        const [x, y] = await page.evaluate((i) => { const q = document.querySelectorAll('.deal')[i].getBoundingClientRect(); return [q.x + q.width / 2, q.y + 12] }, i); await (touch ? tap(x, y) : page.mouse.move(x, y)); await stands()
        const on = await page.evaluate(() => { const s = document.querySelector('.tb-say.future')?.getBoundingClientRect(); return s ? [...document.querySelectorAll('.tag:not(.fly):not(.whole)')].filter((e) => { const q = e.getBoundingClientRect(); return q.width && Math.min(q.right, s.right) - Math.max(q.left, s.left) > 6 && Math.min(q.bottom, s.bottom) - Math.max(q.top, s.top) > 5 }).map((e) => e.textContent) : ['no line'] })
        if (on.length && process.env.SHOT) await page.screenshot({ path: process.env.SHOT }); assert.deepEqual(on, [], `${width}×${height}, ${lineup} ${hard}, turn ${turn}, row ${i}`); await (touch ? tap(x, y) : page.mouse.move(width / 2, 4)); await stands()
      }
      if (await page.evaluate((turn) => { const t = window.table, l = t.keys().filter((k) => /^(lay|wheel)/.test(k)); if (l.length) t.press(l[turn * 5 % l.length]); t.press('end'); t.skip(); return t.busy || !document.querySelector('.tb-panel').hidden }, turn)) break
    }
  }
  // each of her sides takes a card that is put there
  for (let i = 0; i < 6; i++) {
    const card = await page.evaluate(() => { const t = window.table; Object.assign(t.choice, { lineup: 'first', hard: 'hard', seed: 1 }); t.begin(); const r = document.querySelector('[data-uid^="charge"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })
    await stands(); await tap(...card); const [at, n] = await page.evaluate((i) => { const t = window.table, q = t.seen.me.sides[i]; return [t.scene.px(t.scene.flat(q.cells[1]), t.scene.UP), q.on.length] }, i); await tap(...at)
    assert.equal(await page.evaluate((i) => window.table.seen.me.sides[i].on.length, i), n + 1, `${touch ? 'a finger' : 'the mouse'} on side ${i}`)
  }
  assert.deepEqual(errors, []); await page.context().close()
}
wide.sort((a, b) => a - b); await browser.close(); console.log(`it holds; on the desk she takes ${wide.map((w) => Math.round(w * 100)).filter((_, i) => i % Math.ceil(wide.length / 9) === 0).join(' ')} % of the page's width`)
