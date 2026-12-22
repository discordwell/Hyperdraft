import { open } from '~/tools/browse.mjs'
const [, , port, size, ...views] = process.argv, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size, delay: 0 })
for (const v of views) { // name:hash:ask
  const [name, hash, ask] = v.split(':')
  await page.goto('about:blank'); await page.goto(`http://127.0.0.1:${port}/draft/hearthstone/wiki${hash ? '#' + hash : ''}`)
  await page.waitForSelector('.wiki-body', { timeout: 20000 }); await wait(700)
  if (ask) await page.fill('.wiki-search', ask)
  await wait(3000)
  console.log(name, await page.evaluate(() => { const t = document.querySelector('.wiki-page'); return [t.scrollTop | 0, t.scrollHeight, t.scrollWidth, t.clientWidth] }))
  await shot(`${name}-${size}`)
}
console.log(await problems()); await close()
