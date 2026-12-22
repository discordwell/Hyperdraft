import { open } from '~/tools/browse.mjs'
const [, , port, id] = process.argv
const { page, shot, close } = await open({ size: 'desk' })
page.on('request', (r) => { if (r.method() === 'POST') console.log('POST', r.url().split('/api')[1], r.postData()) })
page.on('response', async (r) => { if (r.request().method() === 'POST') console.log('  ->', r.status(), (await r.text()).slice(0, 160)) })
page.on('pageerror', (e) => console.log('ERR', e.message))
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(2500)
const see = async (w) => console.log(w, await page.evaluate(() => JSON.stringify({ moves: [...document.querySelectorAll('[data-move]')].map((e) => [e.dataset.move, e.disabled, Math.round(e.getBoundingClientRect().x), e.className]), watching: document.querySelector('.t-play').hasAttribute('data-watching'), picked: document.querySelectorAll('[data-picked]').length })))
await see('before')
for (const [n, gap] of [[0, 700], [2, 250], [3, 1500]]) {
  const b = page.locator('[data-move^="pick"]').nth(n); if (!(await b.count())) break
  console.log('card', n, await b.getAttribute('data-move'))
  for (let k = 1; k <= 3; k++) { const r = await b.boundingBox(); await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(gap); console.log('  press', k, await page.evaluate(() => JSON.stringify([...document.querySelectorAll('[data-move^="pick"], [data-move^="drop"]')].map((e) => [e.dataset.move, e.dataset.aimed ?? '-', !!e.querySelector('.t-again'), !!e.querySelector('[data-picked]')])))) }
  await shot('two-' + n)
}
await close()
