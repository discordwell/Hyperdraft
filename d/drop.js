const id = '8dfa9b84f16a454d'; await page.goto('http://localhost:8272/play/' + id); await page.waitForSelector('.t-play'); await wait(3000)
const last = () => page.evaluate(async (i) => (await (await fetch(`/api/table/${i}?since=99999`)).json()).last, id)
const out = []
for (const [x, y] of [[207, 505], [864, 505], [1520, 430], [69, 505], [207, 505], [400, 300], [207, 505]]) {
  const c = await page.evaluate(() => { const e = [...document.querySelectorAll('.t-hand [data-thing]')].at(-1); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, n: e.dataset.thing } })
  const l0 = await last()
  await page.mouse.move(c.x, c.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(c.x + (x - c.x) * i / 8, c.y + (y - c.y) * i / 8); await wait(14) }
  await wait(380); const top = await page.evaluate(([x, y]) => document.elementsFromPoint(x, y).slice(0, 4).map((e) => e.className?.baseVal ?? e.className), [x, y]); await page.mouse.up(); await wait(900)
  const l1 = await last(); out.push([x, y, c.n, l1 - l0, top]); if (l1 !== l0) { await page.locator('.t-undo').click(); await wait(1500) } else await shot('dr')
}
return out
