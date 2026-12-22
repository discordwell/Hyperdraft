// look.mjs <port> <size> <id>... : a picture of each kept match as it stands
import { open } from '~/tools/browse.mjs'
const [, , port, size, ...ids] = process.argv
const { page, shot, problems, close } = await open({ size, delay: 0 })
await page.goto(`http://127.0.0.1:${port}/draft`)
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
for (const id of ids) {
  await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play .clk', { timeout: 20000 })
  await page.waitForTimeout(2200)
  await shot(`${size}-${id}`)
}
console.log(await problems()); await close()
