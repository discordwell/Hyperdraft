// crew.mjs <port> <size> <tag> <pull|press|match> [place] [deck] [seed]: the way into a cell, filmed, and back
import { open } from '~/tools/browse.mjs'
import { film, listenIn } from '~/tools/film.mjs'
const [, , port, size, tag, how, place = 'cell/1', deck = 'graves', seed = '3'] = process.argv
const base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
const { page, problems, close } = await open({ size }); await listenIn(page)
if (process.env.REDUCE) await page.emulateMedia({ reducedMotion: 'reduce' })
await page.goto(`${base}/draft`)
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'scp', level: 'regular', seed: +seed, deck, foe_deck: 'nightshift' })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
for (let i = 0, q = 0; q < 4 && i < 80; i++) { await wait(400); q = await page.evaluate(() => !document.querySelector('.t-play').hasAttribute('data-watching')) ? q + 1 : 0 }
const f = await film(page, `shots/${tag}-0`)
const mid = async (sel) => { const r = await page.locator(sel).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2] }
const cell = await mid(`[data-place="${place}"]`)
if (how === 'press') {
  f.mark('first press'); touch ? await page.touchscreen.tap(...cell) : await page.mouse.click(...cell); await wait(1300)
  f.mark('second press'); touch ? await page.touchscreen.tap(...cell) : await page.mouse.click(...cell)
} else {
  const [x, y] = await mid(how === 'pull' ? '.scp-person' : '.scp-tokens'); f.mark(how)
  await page.mouse.move(x, y); await page.mouse.down()
  for (let i = 1; i <= 24; i++) { const t = i / 24; await page.mouse.move(x + (cell[0] - x) * t, y + (cell[1] - y) * t - Math.sin(t * Math.PI) * 60); await wait(24) }
  await wait(900); f.mark('let go'); await page.mouse.up()
}
await wait(2600)
const back = page.locator('.scp-way', { hasText: 'Turn back' }).first()
if (await back.count()) { f.mark('turn back'); const b = await back.boundingBox(), at = [b.x + b.width / 2, b.y + b.height / 2]; if (touch) { await page.touchscreen.tap(...at); await wait(500); await page.touchscreen.tap(...at) } else await page.mouse.click(...at) } else console.log('no way back')
await wait(3000)
console.log(JSON.stringify(await f.end())); console.log([...new Set(await problems())].slice(0, 6).join('\n')); await close()
