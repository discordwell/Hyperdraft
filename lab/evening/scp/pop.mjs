// does a sheet open after a finger drops a card into a cell? new throwaway match as guards; records pointer events
import { open } from '~/tools/browse.mjs'
const { page, shot, close } = await open({ size: 'phone' })
await page.goto('http://127.0.0.1:8141/draft/scp'); await page.waitForTimeout(2000)
await page.locator('.t-seat-deck', { hasText: 'The Long Corridor' }).first().click(); await page.locator('.t-button', { hasText: 'Regular' }).first().click(); await page.click('.t-start'); await page.waitForTimeout(4000)
await page.locator('.t-intro .t-close').click(); await page.waitForTimeout(1500); console.log(page.url())
await page.evaluate(() => { window.L = []; for (const t of ['pointerover','pointerdown','pointerup','pointercancel','pointermove','mousemove','click','contextmenu']) window.addEventListener(t, (e) => { const l = `${t}:${e.pointerType || ''}`; if (L[L.length - 1] !== l) L.push(l) }, true) })
const cdp = await page.context().newCDPSession(page)
const t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
for (const [n, cell] of [[0, 2], [0, 3]]) {
  const a = await page.locator('.scp-hand .t-thing').nth(n).boundingBox(), b = await page.locator(`[data-place='cell/${cell}']`).boundingBox()
  const p = [a.x + 25, a.y + 60], q = [b.x + b.width / 2, b.y + b.height / 2]
  await t('touchStart', ...p); for (let j = 1; j <= 12; j++) { await t('touchMove', p[0] + (q[0] - p[0]) * j / 12, p[1] + (q[1] - p[1]) * j / 12); await page.waitForTimeout(25) } await page.waitForTimeout(300); await t('touchEnd')
  for (const ms of [600, 1500]) { await page.waitForTimeout(ms); console.log('cell', cell, ms, await page.evaluate(() => { const i = document.querySelector('.t-inspect'); return (i ? 'SHEET pinned=' + i.hasAttribute('data-pinned') + ' ' + i.getAttribute('aria-label') : 'none') + ' | lamps ' + document.querySelectorAll('.scp-tokens .scp-token').length + ' | hand ' + document.querySelectorAll('.scp-hand .t-thing').length + ' | ' + L.splice(0).join(' ') })) }
  await shot('pop-' + cell)
}
await close()
