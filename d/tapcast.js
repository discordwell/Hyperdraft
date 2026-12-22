const id = '767b7cba0e5a4a3b'; await page.goto('http://localhost:8272/play/' + id); await page.waitForSelector('.t-play'); await wait(2500)
const last = () => page.evaluate(async (i) => (await (await fetch(`/api/table/${i}?since=99999`)).json()).last, id)
const out = []
for (const [gap, second, x, y] of [[260, 0, 195, 460], [260, 0, 195, 396], [260, 0, 195, 524], [260, 0, 58, 460]]) {
  const p = await page.evaluate(() => { const e = [...document.querySelectorAll('.t-hand [data-thing]')].at(-1); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
  const l0 = await last(); await page.touchscreen.tap(p.x, p.y); await wait(gap); await shot('t1-' + size); const st = await page.evaluate(() => document.querySelector('.t-board')?.outerHTML.match(/data-held="\w+"/g))
  await page.touchscreen.tap(x, y); if (second) { await wait(420); await page.touchscreen.tap(x, y) } await wait(1500); const l1 = await last(); out.push([gap, second, x, y, l1 - l0, st]); if (l1 !== l0) { await page.locator('.t-undo').click(); await wait(1500) } else { await shot('t2-' + size); await page.keyboard.press('Escape'); await wait(300) }
}
out.push(await page.evaluate(() => { const r = document.querySelector('.t-hand').getBoundingClientRect(); return [r.top, r.bottom, r.left, r.right] })); return out
